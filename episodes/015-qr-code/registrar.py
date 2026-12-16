"""Conferir originais e registrar as versões usadas neste episódio."""

import hashlib
import json
import struct
from pathlib import Path

base = Path(__file__).resolve().parent
raiz = base.parents[1]
local = raiz / "local" / base.name
acervo = json.loads((base.parent / "004-codigo-de-barras" / "modelos.json").read_text())
fonte = "Blender 5.3.1 · library/objects/qr_code.py"
licenca = "Malhas próprias do ThreeDim"
versoes = {}


def registrar(nome, caminho, origem, direitos):
    dados = caminho.read_bytes()
    digest = hashlib.sha256(dados).hexdigest()
    item = {"origem": origem, "licenca": direitos, "sha256": digest, "bytes": len(dados)}
    if caminho.suffix == ".glb":
        magic, version, n, length = struct.unpack_from("<4I", dados)
        assert magic == 0x46546C67 and version == 2 and n == len(dados)
        j = json.loads(dados[20 : 20 + length])
        item["gerador"] = j["asset"]["generator"]
        item["nos"] = len(j["nodes"])
        item["malhas"] = len(j["meshes"])
        if nome == "Bancada.glb":
            assert {"Modulo", "Patrocinio", "Camera", "Tapete", "Guizo", "LetraA", "LetraB"} <= {
                p["name"] for p in j["nodes"]
            }
            item["pecas"] = sorted({p["name"].split(".")[0] for p in j["nodes"]})
        if nome == "Mostruario.glb":
            assert {"Grade0", "Grade1"} <= {o["name"] for o in j["nodes"]}
        if nome == "Gato.glb":
            item.update(
                autor="Vuena",
                fonte="https://vuena.itch.io/blocky-pets-free",
                versao="Amostra pública · 4.0.1 · cat_LOD0",
                clipes=[p["name"] for p in j["animations"]],
                usados=["idle", "idle_alt", "call"],
            )
            assert len(item["clipes"]) == 13 and set(item["usados"]) <= set(item["clipes"])
        if caminho.stem in ("Mercado", "Caixa"):
            assert "glb-" + digest == acervo[caminho.stem]
        if caminho.stem == "Fone":
            assert dados == (local.parent / "013-amigo-secreto" / nome).read_bytes()
    versoes[nome] = item


for nome, origem in {
    "Bancada.glb": fonte + " · componentes móveis e câmera",
    "Mostruario.glb": fonte + " · cópias A e B para o Studio",
    "Bancada.blend": fonte + " · cena editável",
    "Mercado.glb": "ThreeDim · mercado do episódio 004",
    "Caixa.glb": "ThreeDim · caixa do episódio 004",
    "Fone.glb": "ThreeDim · telefone do episódio 013",
}.items():
    registrar(nome, local / nome, origem, licenca)
registrar(
    "Gato.glb",
    local / "Gato.glb",
    "Vuena · Cute Pets & Wildlife · gato da amostra grátis",
    "CC0 1.0 · amostra gratuita",
)
for nome in ["soma", "locucao", "efeitos", "trilha", "ambiente"]:
    registrar(
        nome + ".wav",
        local / (nome + ".wav"),
        "mixar.py · PCM 24 bits a 48 kHz",
        "ThreeDim" if nome == "trilha" else "ThreeDim e ElevenLabs Creator",
    )
for ep in [base, base.parent / "014-hd-ssd"]:
    custos = json.loads((ep / "tomada" / "custos.json").read_text())
    for item in list(custos) if ep == base else ["gato", "micro"]:
        p = ep / "tomada" / (item + ".mp3")
        k = str(p.relative_to(raiz))
        registrar(k, p, ep.name + " · " + custos[item]["modelo"], "ElevenLabs Creator")
        assert versoes[k]["sha256"] == custos[item]["sha256"]
(base / "modelos.json").write_text(json.dumps(versoes, ensure_ascii=False, indent=2) + "\n")
