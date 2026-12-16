"""Testes sem rede. O servidor simulado devolve um MP3 sintético criado em memória."""
import base64
import contextlib
import io
import json
from pathlib import Path
import subprocess
import sys
import tempfile
import unittest
from unittest.mock import patch

from engine.production import elevenlabs as el


CHANNEL = el.ROOT / "channels/hightechinseconds"
EXAMPLE = CHANNEL / "audio.exemplo.json"


class Audio(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.mp3 = subprocess.check_output([
            "ffmpeg", "-v", "error", "-f", "lavfi", "-i", "sine=frequency=440:duration=1",
            "-ac", "1", "-ar", "44100", "-f", "mp3", "-",
        ])

    def setUp(self):
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.plan = Path(tmp.name) / "audio.json"
        self.folder = self.plan.parent / "tomada"
        self.spec = el.load(EXAMPLE)
        self.posts = []
        self.balance = 1000
        self.transcript = None
        self.jobs = self.read()
        out = contextlib.redirect_stdout(io.StringIO())
        out.__enter__()
        self.addCleanup(out.__exit__, None, None, None)

    def read(self):
        self.plan.write_bytes(el.encoded(self.spec))
        return el.plan(self.plan)

    def service(self, url, body=None):
        if body is None:
            if url == "/v1/user/subscription":
                return el.encoded(dict(tier="teste", character_limit=self.balance, character_count=0)), None
            if url == "/v1/models":
                return el.encoded([dict(model_id="eleven_v4", can_do_text_to_speech=True)]), None
            self.assertTrue(url.startswith("/v1/voices/"))
            return el.encoded({"voice_id": url.split("/")[-1]}), None
        self.posts.append((url, body))
        if url.startswith("/v1/sound-generation?"):
            return self.mp3, None
        self.assertIn("/with-timestamps?output_format=mp3_44100_192", url)
        chars = list(self.transcript or body["text"])
        marks = dict(characters=chars, character_start_times_seconds=[i / 100 for i in range(len(chars))],
                     character_end_times_seconds=[(i + 1) / 100 for i in range(len(chars))])
        return el.encoded(dict(audio_base64=base64.b64encode(self.mp3).decode(), alignment=marks)), "67"

    def generate(self, name, limit=1000):
        return el.generate(self.folder, self.jobs[name], limit, self.service)

    def record(self, name):
        return el.load(self.folder / "registros" / (self.jobs[name]["key"] + ".json"))

    def test_simulacao_nao_tem_rede_ou_gravacao(self):
        with patch("urllib.request.build_opener", side_effect=AssertionError), patch.object(
            sys, "argv", ["elevenlabs", str(self.plan)]
        ):
            el.main()
        self.assertFalse(self.folder.exists())
        with patch.object(sys, "argv", ["elevenlabs", str(EXAMPLE), "--gerar", "voz", "--limite", "1000"]):
            with self.assertRaisesRegex(ValueError, "exemplo"):
                el.main()

    def test_vozes_por_formato_e_por_papel(self):
        self.assertEqual(self.jobs["voz"]["voice"], "liam")
        self.assertIn("/TX3LPaxmHKxFdv7VOQHJ/", self.jobs["voz"]["path"])
        self.assertEqual(self.jobs["voz"]["body"]["language_code"], "en")
        self.spec["format"] = "16:9"
        self.spec["items"].append(dict(id="pergunta", voice="bella", text="Why?", type="speech"))
        jobs = self.read()
        self.assertEqual(jobs["voz"]["voice"], "chris")
        self.assertEqual(jobs["pergunta"]["voice"], "bella")
        self.assertNotEqual(self.jobs["voz"]["key"], jobs["voz"]["key"])
        self.assertEqual(self.jobs["giro"]["key"], jobs["giro"]["key"])
        self.jobs = jobs
        self.generate("pergunta")
        self.assertTrue((self.folder / "tempos-pergunta.json").is_file())

    def test_roteiro_evitar_formato_divergente(self):
        self.plan.with_name("roteiro.json").write_bytes(el.encoded(dict(channel=self.spec["channel"], format="16:9")))
        with self.assertRaisesRegex(ValueError, "diverge"):
            self.read()
        del self.spec["format"]
        self.assertEqual(self.read()["voz"]["voice"], "chris")

    def test_limite_e_saldo_antes_da_cobranca(self):
        with self.assertRaisesRegex(ValueError, "limite"):
            self.generate("voz", 0)
        self.balance = 1
        with self.assertRaisesRegex(ValueError, "Saldo"):
            self.generate("busca")
        self.assertEqual(self.posts, [])
        self.assertFalse(self.folder.exists())

    def test_tempos_creditos_cache_e_integridade(self):
        saved = self.generate("voz")
        self.assertEqual(self.record("voz")["credits"], 67)
        self.assertEqual(self.record("voz")["sha256"], el.digest(self.mp3))
        self.assertNotIn("text", self.record("voz"))
        self.assertEqual(self.generate("voz", 0), saved)
        self.spec["items"][0]["id"] = "outra"
        self.jobs = self.read()
        self.assertEqual(self.generate("outra"), saved)
        marks = self.folder / "tempos.json"
        self.assertEqual("".join(el.load(marks)["characters"]), self.jobs["outra"]["body"]["text"])
        marks.write_text("{}")
        with self.assertRaisesRegex(ValueError, "Restaure"):
            self.generate("outra")
        self.assertEqual(len(self.posts), 1)

    def test_efeitos_separados_e_credito_desconhecido(self):
        self.generate("giro")
        saved = self.generate("busca")
        self.assertTrue(self.posts[0][1]["loop"])
        self.assertFalse(self.posts[1][1]["loop"])
        self.assertEqual(self.posts[1][1]["duration_seconds"], 1.2)
        self.assertIsNone(self.record("busca")["credits"])
        self.assertEqual(self.record("busca")["estimate"], 48)
        self.assertFalse((self.folder / "tempos.json").exists())
        saved.write_bytes(b"")
        with self.assertRaisesRegex(ValueError, "Restaure"):
            self.generate("busca")
        self.assertEqual(len(self.posts), 2)

    def test_timeout_nao_repete_nem_sobrescreve(self):
        def timeout(url, body=None):
            if body is not None:
                self.posts.append(url)
                raise TimeoutError
            return self.service(url)
        with self.assertRaisesRegex(RuntimeError, "pendente"):
            el.generate(self.folder, self.jobs["voz"], 1000, timeout)
        self.assertEqual(self.record("voz")["state"], "pending")
        with self.assertRaisesRegex(ValueError, "pendente"):
            self.generate("voz")
        self.spec["items"][0]["text"] += " Another line."
        self.jobs = self.read()
        with self.assertRaisesRegex(ValueError, "pendente"):
            self.generate("voz")
        self.assertEqual(len(self.posts), 1)

    def test_alinhamento_invalido_preserva_audio_e_custo(self):
        self.transcript = "Different words."
        with self.assertRaisesRegex(RuntimeError, "pendente"):
            self.generate("voz")
        self.assertEqual(self.record("voz")["credits"], 67)
        self.assertEqual(self.record("voz")["state"], "pending")
        self.assertEqual((self.folder / "voz.mp3").read_bytes(), self.mp3)
        with self.assertRaisesRegex(ValueError, "pendente"):
            self.generate("voz")
        self.assertEqual(len(self.posts), 1)

    def test_recusa_itens_ambiguos(self):
        for index, change in [(0, {"id": "busca"}), (0, {"id": "../voz"}), (0, {"voice": "x"}),
                              (0, {"voiec": "bella"}), (0, {"text": ""}), (0, {"seconds": 1}),
                              (1, {"seconds": 31}), (1, {"influence": True}), (1, {"loop": "não"})]:
            self.spec = el.load(EXAMPLE)
            self.spec["items"][index].update(change)
            with self.subTest(change=change), self.assertRaises(ValueError):
                self.read()

    def test_tomada_anterior_e_pasta_ligada(self):
        other = self.folder.with_name("anterior")
        other.mkdir()
        self.folder.symlink_to(other)
        with self.assertRaisesRegex(ValueError, "próprio episódio"):
            self.generate("voz")
        self.folder.unlink()
        self.folder.mkdir()
        (self.folder / "voz.mp3").write_bytes(self.mp3)
        with self.assertRaisesRegex(ValueError, "outra|diferente"):
            self.generate("voz")
        self.assertEqual(self.posts, [])
