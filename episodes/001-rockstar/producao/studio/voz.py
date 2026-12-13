"""Narração local por CLI. A chave nunca vai para o player."""

import argparse
import base64
import json
import os
from pathlib import Path
import re
import shutil
import subprocess
import sys


ROOT = Path(__file__).resolve().parents[4]
MODEL = "eleven_multilingual_v2"


def cli():
    installed = shutil.which("elevenlabs")
    if installed:
        return installed
    cached = Path.home().glob(".npm/_npx/*/node_modules/@elevenlabs/cli/bin/cli.js")
    for entry in sorted(cached, key=lambda p: p.lstat().st_mtime, reverse=True):
        if entry.is_file() and os.access(entry, os.X_OK):
            return str(entry)
    raise RuntimeError("CLI elevenlabs ausente no PATH e no cache do npx.")


def invoke(*args, body=None, dry=False):
    env = os.environ.copy()
    if not env.get("ELEVENLABS_API_KEY") and (ROOT / ".env").is_file():
        for line in (ROOT / ".env").read_text().splitlines():
            key, _, value = line.partition("=")
            if key.strip() == "ELEVENLABS_API_KEY":
                env[key.strip()] = value.strip().strip("\"'")
    env.update(DO_NOT_TRACK="1", ELEVENLABS_RETRIES="0", ELEVENLABS_TIMEOUT_SECS="90")
    cmd = [cli(), *args, "--format", "json", "--base-url", "https://api.elevenlabs.io"]
    if body is not None:
        cmd += ["--json", "-"]
    if dry:
        cmd += ["--dry-run"]
    result = subprocess.run(cmd, env=env, capture_output=True, timeout=100,
                            input=json.dumps(body, ensure_ascii=False).encode() if body else None)
    if result.returncode:
        details = result.stderr + result.stdout
        if b"networkError" in details or b"dns error" in details:
            raise RuntimeError("Sem conexão com api.elevenlabs.io. Verifique a rede ou o DNS.")
        if b"missing_permissions" in details or b"permission" in details.lower():
            raise RuntimeError("A chave não tem permissão para esta operação.")
        if b"invalid_api_key" in details:
            raise RuntimeError("A API recusou a chave configurada.")
        if b"quota_exceeded" in details:
            raise RuntimeError("O saldo da conta é insuficiente.")
        raise RuntimeError(f"Erro da CLI em {args[0]} (código {result.returncode}).")
    return json.loads(result.stdout)


def check():
    sub = invoke("user", "subscription", "get", "--query",
                 "{tier:tier,used:character_count,limit:character_limit}")
    print(f"Plano {sub['tier']} | consumo {sub['used']} de {sub['limit']}")


def voices():
    available = invoke("voices", "search", "--category", "premade", "--page-size", "100")
    for voice in available["voices"]:
        print(voice["voice_id"], voice["name"])


def read_script(path):
    if path.suffix.lower() == ".json":
        parts = [line["texto"] for line in json.loads(path.read_text())]
    else:
        parts = path.read_text().splitlines()
    text = " ".join(s.strip() for s in parts if s.strip())
    if not text:
        raise ValueError("Roteiro vazio.")
    if len(text) > 10000:
        raise ValueError("Separe a narração em blocos de até 10 mil caracteres.")
    return text


def subtitles(alignment):
    chars = alignment["characters"]
    starts, ends = alignment["character_start_times_seconds"], alignment["character_end_times_seconds"]
    if not (len(chars) == len(starts) == len(ends) and chars):
        raise ValueError("Marcas de tempo incompletas.")
    def stamp(sec):
        minutes, ms = divmod(round(sec * 1000), 60000)
        hours, minutes = divmod(minutes, 60)
        return f"{hours:02}:{minutes:02}:{ms//1000:02},{ms%1000:03}"

    # A API também pode agrupar vários caracteres no mesmo instante.
    indices = [i for i, char in enumerate(chars) for _ in char]
    phrases = []
    for match in re.finditer(r"\S+", "".join(chars)):
        word = match[0]
        start, end = starts[indices[match.start()]], ends[indices[match.end()-1]]
        if (not phrases or len(phrases[-1][2]) + len(word) + 1 > 34
                or start - phrases[-1][1] > .48 or end - phrases[-1][0] > 3.2
                or phrases[-1][2].endswith((".", "!", "?", "…"))):
            phrases.append([start, end, word])
        else:
            phrases[-1][1] = end
            phrases[-1][2] += " " + word
    if not phrases:
        raise ValueError("Nenhuma palavra nas marcas de tempo.")
    return "".join(f"{i}\n{stamp(a)} --> {stamp(b)}\n{s}\n\n"
                   for i, (a,b,s) in enumerate(phrases, 1))


def narrate(path, voice_id, dest):
    text = read_script(path)
    if dest is not None and dest.exists():
        raise ValueError("Escolha uma pasta de saída nova para preservar os arquivos existentes.")
    if not re.fullmatch(r"[a-zA-Z0-9_-]+", voice_id):
        raise ValueError("ID de voz inválido.")
    data = invoke("text-to-speech", "convert_with_timestamps", "--voice-id", voice_id,
                  "--output-format", "mp3_44100_128",
                  body={"text": text, "model_id": MODEL}, dry=dest is None)
    if dest is None:
        if not data["dry_run"] or data["auth"]["credentials"] != "resolved" or data["body"]["text"] != text:
            raise ValueError("Não foi possível validar a credencial e o roteiro localmente.")
        print(f"Simulação local OK | {len(text)} caracteres | {MODEL} | sem consumo")
        return
    audio = base64.b64decode(data["audio_base64"], validate=True)
    if not audio:
        raise ValueError("A API devolveu áudio vazio.")
    dest.mkdir(parents=True)
    (dest / "voz.mp3").write_bytes(audio)
    timing = data.get("alignment") or data.get("normalized_alignment")
    if not timing:
        raise ValueError("MP3 salvo, mas a API não forneceu tempos. Preserve esta gravação.")
    (dest / "tempos.json").write_text(json.dumps(timing, ensure_ascii=False))
    (dest / "legendas.srt").write_text(subtitles(timing))
    print(f"Gravação e legendas salvas em {dest}")


def main():
    p = argparse.ArgumentParser(description=__doc__)
    cmds = p.add_subparsers(dest="cmd", required=True)
    cmds.add_parser("conta", help="Consulta o plano e o consumo sem gerar voz.")
    cmds.add_parser("vozes", help="Lista as vozes padrão da conta.")
    for action in ("simular", "gerar"):
        c = cmds.add_parser(action, help="Validação offline." if action == "simular"
                            else "Envia o roteiro ao ElevenLabs e consome créditos.")
        c.add_argument("roteiro", type=Path)
        c.add_argument("--voz", required=action == "gerar", default="JBFqnCBsd6RMkjVDRZzb")
        if action == "gerar":
            c.add_argument("--saida", required=True, type=Path)
    args = p.parse_args()
    if args.cmd == "conta":
        check()
    elif args.cmd == "vozes":
        voices()
    else:
        narrate(args.roteiro, args.voz, getattr(args, "saida", None))


if __name__ == "__main__":
    try:
        main()
    except (RuntimeError, ValueError, OSError, KeyError, subprocess.TimeoutExpired) as exc:
        sys.exit(str(exc))
