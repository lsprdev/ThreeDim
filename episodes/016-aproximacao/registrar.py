"""Conferir originais e registrar as versões usadas neste episódio."""

import hashlib
import json
import struct
from pathlib import Path

base = Path(__file__).resolve().parent
raiz = base.parents[1]
local = raiz / "local" / base.name
fonte = "Blender 5.3.1 · library/objects/aproximacao.py"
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

        nos = {p["name"] for p in j["nodes"]}
        assert verificar.get(caminho.stem, set()) <= nos
        if caminho.stem == "Cafe":
            assert digest == "6da8a1a76535941501401bdab2161494b63c58f38362d9639f611eced0a71347"
        if caminho.stem == "Fone":
            assert dados == (local.parent / "013-amigo-secreto" / nome).read_bytes()
        if caminho.stem in ("Terminal", "Cartao"):
            fio = next(p for p in j["nodes"] if p["name"] in ("Bobina", "Antena"))
            primitiva = j["meshes"][fio["mesh"]]["primitives"][0]
            assert "TEXCOORD_0" in primitiva["attributes"]
        item["triangulos"] = sum(
            j["accessors"][p["indices"]]["count"] // 3 for m in j["meshes"] for p in m["primitives"]
        )
    versoes[nome] = item


verificar = {
    "Cartao": {
        "Impressao",
        "Antena",
        "Encapsulamento",
        "Die",
        "MetalFace",
        "Luminoso",
        "Filme",
        "BaseCartao",
    },
    "Passe": {"Cartola", "Bilhete"},
    "Terminal": {
        "Teclado",
        "Bobina",
        "Gabinete",
        "Moldura",
        "Placa",
        "ContatosLeitor",
        "Tela",
        "Pistas",
        "LeitorChip",
    },
    "Catraca": {"Tripode", "Torniquete", "VisorCatraca", "SetaLivre", "FaixaLeitura"},
    "Estacao": {"Metro", "Piso", "Plataforma0"},
    "Trem": {"Linha97", "DestinoTrem", "NumeroTrem"},
    "Moeda": {"Dinheiro"},
    "Guiche": {"Pedra"},
    "Balcao": {"Madeira", "Vapor", "Patrocinio", "Vitral"},
    "Campo": {"Fluxo0", "Fluxo1"},
    "Cafe": {"Base caneca", "café"},
    "Fone": {"Visor"},
}
for k in verificar:
    origem = {
        "Fone": "ThreeDim · aparelho de 013-amigo-secreto · visor com textura animada",
        "Cafe": "ThreeDim Library · caneca de Turno da Noite · escala de 65,4% e rotação em cena",
    }.get(k, fonte)
    registrar(k + ".glb", local / (k + ".glb"), origem, licenca)
registrar(
    "Aproximacao.blend", local / "Aproximacao.blend", fonte + " · coleções por elemento", licenca
)
for nome in ["soma", "locucao", "trilha", "efeitos"]:
    registrar(
        nome + ".wav",
        local / (nome + ".wav"),
        "mixar.py · PCM 24 bits a 48 kHz",
        "ThreeDim" if nome == "trilha" else "ThreeDim e ElevenLabs Creator",
    )
for ep, itens in [
    (base, None),
    (base.parent / "014-hd-ssd", ["micro", "trava"]),
    (base.parent / "015-qr-code", ["loja"]),
]:
    custos = json.loads((ep / "tomada" / "custos.json").read_text())
    for item in itens or list(custos):
        p = ep / "tomada" / (item + ".mp3")
        k = str(p.relative_to(raiz))
        registrar(k, p, ep.name + " · " + custos[item]["modelo"], "ElevenLabs Creator")
        assert versoes[k]["sha256"] == custos[item]["sha256"]
(base / "modelos.json").write_text(json.dumps(versoes, ensure_ascii=False, indent=2) + "\n")
print(
    len(verificar),
    "GLBs",
    sum(v.get("triangulos", 0) for v in versoes.values()),
    "triângulos nos arquivos",
)
