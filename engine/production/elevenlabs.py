"""Planeja voz e efeitos por canal. Só --gerar ITEM envia um POST, sem repetição."""
import argparse
import base64
import hashlib
import json
import math
import os
from pathlib import Path
import re
import shutil
import subprocess
from urllib import error, request

ROOT = Path(__file__).resolve().parents[2]


def load(path):
    return json.loads(path.read_text(encoding="utf8"))


def encoded(data):
    return json.dumps(data, sort_keys=True, allow_nan=False, ensure_ascii=False).encode()


def digest(data):
    return hashlib.sha256(data).hexdigest()


def identifier(value):
    if not isinstance(value, str) or not re.fullmatch(r"[a-z0-9]+(?:[-_][a-z0-9]+)*", value):
        raise ValueError("Identificador inválido no plano de som.")
    return value


def positive(value):
    if type(value) not in (float, int) or not math.isfinite(value) or value <= 0:
        raise ValueError("Valor numérico positivo esperado.")
    return value


def fields(entry, allowed):
    if not isinstance(entry, dict) or entry.keys() - allowed:
        raise ValueError("Campo desconhecido no plano de som. Confira o exemplo do canal.")


def plan(file, root=ROOT):
    spec = load(file)
    fields(spec, {"channel", "format", "voice", "items"})
    if not isinstance(spec["items"], list):
        raise ValueError("Use uma lista de itens de áudio.")
    channel = identifier(spec["channel"])
    profile = load(root / "channels" / channel / "canal.json")
    story_path = file.with_name("roteiro.json")
    story = load(story_path) if file.name == "audio.json" and story_path.is_file() else {}
    fmt = spec.get("format", story.get("format", profile["format"]))
    if story and (story.get("channel") != channel or story.get("format", profile["format"]) != fmt):
        raise ValueError("Canal ou formato do áudio diverge do roteiro.")
    if channel != profile["id"] or fmt not in profile["formats"]:
        raise ValueError("Confira o canal e o formato.")
    speech = profile["speech"]
    output = speech["outputFormat"]
    if output not in ("mp3_44100_128", "mp3_44100_192"):
        raise ValueError("Use uma saída MP3 a 44,1 kHz.")
    narrator = profile.get("voiceByFormat", {}).get(fmt, profile["voice"])
    default = spec.get("voice", story.get("voice", narrator))
    if identifier(default) not in profile["voices"]:
        raise ValueError("Confira a voz principal no canal.")
    result = {}
    for item in spec["items"]:
        basic = {"id", "type", "text"}
        fields(item, basic | {"voice", "seconds", "loop", "influence"})
        name = identifier(item["id"])
        text = item["text"]
        if name in result or not isinstance(text, str) or not text.strip():
            raise ValueError("Item repetido ou texto vazio em " + name)
        kind = item["type"]
        if kind == "speech":
            fields(item, basic | {"voice"})
            alias = identifier(item.get("voice", default))
            if alias not in profile["voices"]:
                raise ValueError("Voz desconhecida em " + name)
            voice = profile["voices"][alias]["id"]
            if not re.fullmatch(r"[A-Za-z0-9_-]+", voice):
                raise ValueError("Voz inválida em " + alias)
            endpoint = "/v1/text-to-speech/" + voice + "/with-timestamps"
            body = dict(text=text, model_id=speech["model"], voice_settings=speech["settings"])
            if speech["model"] != "eleven_multilingual_v2":
                body["language_code"] = profile["language"].split("-")[0]
            estimate = math.ceil(len(text) * positive(speech["creditsPerCharacter"]))
        elif kind == "effect":
            fields(item, basic | {"seconds", "loop", "influence"})
            alias = None
            fx = profile["effects"]
            seconds = positive(item["seconds"])
            loop = item.get("loop", False)
            influence = item.get("influence", fx["promptInfluence"])
            if (not 0.5 <= seconds <= 30 or type(loop) is not bool
                    or type(influence) not in (int, float) or not 0 <= influence <= 1):
                raise ValueError("Confira duração, loop e influência em " + name)
            endpoint = "/v1/sound-generation"
            body = dict(text=text, model_id=fx["model"], duration_seconds=seconds,
                        prompt_influence=influence, loop=loop)
            estimate = math.ceil(seconds * positive(fx["creditsPerSecond"]))
        else:
            raise ValueError("Use speech ou effect.")
        path = endpoint + "?output_format=" + output
        key = digest(encoded([channel, profile["language"], path, body]))
        result[name] = dict(key=key, name=name, kind=kind, voice=alias, path=path,
                            body=body, estimate=estimate)
    if not result:
        raise ValueError("O plano está vazio.")
    return result


class NoRedirect(request.HTTPRedirectHandler):
    def redirect_request(self, *args, **kwargs):
        return None


def api(path, body=None):
    key = os.environ.get("ELEVENLABS_API_KEY")
    if not key and (ROOT / ".env").is_file():
        for line in (ROOT / ".env").read_text().splitlines():
            if line.startswith("ELEVENLABS_API_KEY="):
                key = line.partition("=")[2].strip().strip("'\"")
                break
    if not key:
        raise ValueError("Configure ELEVENLABS_API_KEY na raiz. A simulação funciona sem a chave.")
    headers = {"xi-api-key": key, "Content-Type": "application/json"}
    req = request.Request("https://api.elevenlabs.io" + path, headers=headers,
                          data=encoded(body) if body is not None else None)
    try:
        with request.build_opener(NoRedirect()).open(req, timeout=180) as r:
            return r.read(), r.headers.get("x-character-count")
    except error.HTTPError as exc:
        raise RuntimeError("ElevenLabs respondeu HTTP " + str(exc.code)) from None
    except (OSError, ValueError):
        raise RuntimeError("Falha de conexão com o ElevenLabs.") from None


def consult(jobs, call=api):
    def get(url):
        return json.loads(call(url)[0])
    account = get("/v1/user/subscription")
    remaining = max(0, account["character_limit"] - account["character_count"])
    voices = {j["path"].split("/")[3]: j for j in jobs if j["voice"]}
    if voices:
        models = {m["model_id"] for m in get("/v1/models") if m["can_do_text_to_speech"]}
        for vid, job in voices.items():
            if job["body"]["model_id"] not in models:
                raise ValueError("Modelo de fala indisponível.")
            if get("/v1/voices/" + vid)["voice_id"] != vid:
                raise ValueError("Verifique a voz " + job["voice"])
    print("Plano", account["tier"], "·", len(voices), "voz(es) conferida(s) · saldo",
          "suficiente" if remaining >= sum(j["estimate"] for j in jobs) else "insuficiente")
    return remaining


def paths(folder, name):
    timing = "tempos.json" if name == "voz" else "tempos-" + name + ".json"
    return folder / (name + ".mp3"), folder / timing


def status(folder, job):
    records = folder / "registros"
    record = records / (job["key"] + ".json")
    if folder.is_symlink() or records.is_symlink() or record.is_symlink():
        raise ValueError("Use a pasta de tomadas do próprio episódio.")
    if record.exists():
        receipt = load(record)
        if receipt.get("state") != "complete":
            raise ValueError("Geração pendente. Confira histórico e créditos antes de repetir.")
        name = identifier(receipt["name"])
        audio, marks = paths(folder, name)
        if (audio.is_symlink() or not audio.is_file() or digest(audio.read_bytes()) != receipt["sha256"]
                or job["voice"] and (marks.is_symlink() or not marks.is_file()
                                     or digest(marks.read_bytes()) != receipt["alignment"])):
            raise ValueError("Restaure a tomada e os tempos do registro. Nenhuma repetição automática.")
        return audio
    audio, marks = paths(folder, job["name"])
    if (records / (job["name"] + ".pendente")).exists():
        raise ValueError("Geração pendente com este id. Confira o histórico antes de repetir.")
    if audio.exists() or audio.is_symlink() or (job["voice"] and (marks.exists() or marks.is_symlink())):
        raise ValueError("Já existe uma tomada diferente. Confira o original ou use outro id para a revisão.")
    return None


def save_new(path, data):
    with path.open("xb") as file:
        file.write(data)


def update_receipt(record, meta):
    tmp = record.with_suffix(".tmp")
    save_new(tmp, encoded(meta))
    tmp.replace(record)


def validate_timing(times, text):
    chars = times["characters"]
    starts, ends = times["character_start_times_seconds"], times["character_end_times_seconds"]
    if (not all(isinstance(values, list) for values in (chars, starts, ends))
            or chars != list(text) or len(starts) != len(chars) or len(ends) != len(chars)
            or any(type(t) not in (int, float) or not math.isfinite(t) for t in starts + ends)
            or any(a < 0 or b < a for a, b in zip(starts, ends))
            or any(a > b for a, b in zip(starts, starts[1:]))):
        raise ValueError("Confira o alinhamento retornado.")


def generate(folder, job, limit, call=api):
    cached = status(folder, job)
    if cached:
        return cached
    if limit < job["estimate"]:
        raise ValueError("A estimativa supera o limite da tomada.")
    if not shutil.which("ffprobe"):
        raise ValueError("Instale o ffprobe antes de gerar áudio.")
    if consult([job], call) < job["estimate"]:
        raise ValueError("Saldo insuficiente. Nenhuma geração iniciada.")
    audio, marks = paths(folder, job["name"])
    records = folder / "registros"
    records.mkdir(parents=True, exist_ok=True)
    record = records / (job["key"] + ".json")
    meta = dict(state="pending", name=job["name"], model=job["body"]["model_id"],
                voice=job["voice"], estimate=job["estimate"])
    # Reserve tanto o nome de saída quanto o conteúdo antes de qualquer POST.
    pending = records / (job["name"] + ".pendente")
    save_new(pending, job["key"].encode())
    try:
        if audio.exists() or (job["voice"] and marks.exists()):
            raise ValueError("Uma tomada foi criada durante a consulta. Confira o arquivo.")
        save_new(record, encoded(meta))
    except Exception:
        pending.unlink()
        raise
    try:
        raw, billed = call(job["path"], job["body"])
        meta["credits"] = int(billed) if billed is not None and str(billed).isdigit() else None
        if job["voice"]:
            result = json.loads(raw)
            raw = base64.b64decode(result["audio_base64"], validate=True)
        save_new(audio, raw)
        meta["sha256"] = digest(raw)
        if job["voice"]:
            times = result["alignment"]
            validate_timing(times, job["body"]["text"])
            alignment = encoded(times)
            save_new(marks, alignment)
            meta["alignment"] = digest(alignment)
        probe = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "stream=codec_name",
                                "-of", "csv=p=0", str(audio)], capture_output=True, check=True)
        if probe.stdout.strip() != b"mp3":
            raise ValueError("Formato de áudio inesperado.")
    except Exception as exc:
        update_receipt(record, meta)
        raise RuntimeError("Tomada pendente. Não reenvie. Confira o histórico do ElevenLabs.") from exc
    update_receipt(record, {**meta, "state": "complete"})
    pending.unlink()
    print("Créditos registrados", meta["credits"] if meta["credits"] is not None else "a conferir")
    return audio


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("plano", type=Path)
    actions = parser.add_mutually_exclusive_group()
    actions.add_argument("--consultar", action="store_true", help="Só GET de plano, modelos e vozes")
    actions.add_argument("--gerar", metavar="ITEM", help="Uma tomada paga do episódio")
    parser.add_argument("--limite", type=int, default=0, help="Teto da estimativa deste item, em créditos")
    args = parser.parse_args()
    file = args.plano.resolve()
    items = plan(file)
    folder = file.parent / "tomada"
    if args.gerar is not None:
        if file.parent.parent != ROOT / "episodes" or file.name != "audio.json":
            raise ValueError("Use episodes/<id>/audio.json para gravar. O exemplo serve para simular.")
        identifier(file.parent.name)
        print(generate(folder, items[args.gerar], args.limite))
        return
    new = {}
    for job in items.values():
        existing = status(folder, job)
        if not existing:
            new[job["key"]] = job
        print(job["name"], "·", job["voice"] or job["body"]["model_id"], "·",
              "reutilizar " + str(existing) if existing else str(job["estimate"]) + " créditos estimados")
    print("Estimativa sem repetir tomadas", sum(j["estimate"] for j in new.values()), "· sem geração")
    if args.consultar and new:
        consult(list(new.values()))


if __name__ == "__main__":
    try:
        main()
    except (ValueError, RuntimeError, KeyError, OSError, TypeError) as exc:
        raise SystemExit(str(exc)) from None
