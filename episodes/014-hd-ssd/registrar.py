"""Registre as versões locais depois de comparar as peças e as faixas com as fontes."""

from pathlib import Path
import hashlib, json, struct

e = Path(__file__).resolve().parent
l = e.parents[1] / "local" / e.name
versoes = {}
for nome, origem in {
    "HD.glb": "Blender 5.3.1 · reconstrução da família ST1000DM003, 1 TB e um prato",
    "SSD.glb": "Blender 5.3.1 · reconstrução do MZ-V8P1T0, 1 TB sem dissipador",
    "Historia.glb": "Blender 5.3.1 · maquete IBM 350 e esquemas históricos",
    "Detalhes.glb": "Blender 5.3.1 · malhas dos indicadores, byte e modelos explicativos",
    "Armazenamento.blend": "ThreeDim Library · fonte gerada por library/objects/armazenamento.py",
    "foto.jpg": "Tunahan Kuzgun / Unsplash · NbrmKH6kYC4 · 1200 × 800",
    "misterio.pgm": "Conversão monocromática P5 da foto, máximo 255",
    "soma.wav": "Locução, ambientes, efeitos e síntese · mixar.py",
}.items():
    dados = (l / nome).read_bytes()
    item = {"origem": origem, "sha256": hashlib.sha256(dados).hexdigest()}
    if nome.endswith(".glb"):
        magic, version, n, length = struct.unpack_from("<4I", dados)
        assert magic == 0x46546C67 and version == 2 and n == len(dados)
        j = json.loads(dados[20 : 20 + length])
        item["pecas"] = [i["name"] for i in j["nodes"]]
    if nome.endswith(".pgm"):
        assert dados[:16] == b"P5\n1200 800\n255\n" and len(dados) == 960016
        offset = 16 + 207 * 1200 + 252
        item.update(x=252, y=207, offset=offset, valor=dados[offset])
        assert dados[offset] == 214
    versoes[nome] = item
(e / "modelos.json").write_text(
    json.dumps(versoes, ensure_ascii=False, indent=2) + "\n"
)
