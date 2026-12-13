"""Gera fontes editáveis e GLBs autônomos para a ThreeDim Library."""

import hashlib
import json
import sys
from importlib import import_module
from math import cos, isfinite, radians, sin
from pathlib import Path

import bpy
from mathutils import Vector

# O azimute parte da frente (-Y no Blender) em direção a +X.
MODELOS = [
    ("sala", "poltrona", "Poltrona de couro", "Móveis", (30, 18)),
    ("sala", "mesa-lateral", "Mesa lateral de marchetaria", "Móveis", (14, 31)),
    ("sala", "luminaria-piso", "Luminária de piso", "Móveis", (28, 9)),
    ("sala", "planta", "Planta em vaso de cerâmica", "Objetos", (-18, 18)),
    ("cotidiano", "despertador", "Despertador de dois sinos", "Objetos", (20, 13)),
    ("cotidiano", "mala", "Mala de viagem", "Objetos", (28, 18)),
    ("cotidiano", "caderno", "Caderno de espiral", "Objetos", (-12, 64)),
    ("cotidiano", "caneta", "Caneta-tinteiro Íris", "Objetos", (20, 39)),
    ("tecnologia", "celular", "Celular", "Eletrônicos", (18, 61)),
    ("tecnologia", "notebook", "Notebook", "Eletrônicos", (24, 27)),
    ("tecnologia", "pendrive", "Pendrive USB", "Eletrônicos", (37, 37)),
    ("tecnologia", "disquete", "Disquete de 3½ polegadas", "Eletrônicos", (19, 58)),
    ("investigacao", "lanterna", "Lanterna portátil", "Objetos", (31, 19)),
    ("investigacao", "gravador", "Gravador portátil", "Eletrônicos", (21, 47)),
    ("investigacao", "fita", "Fita cassete", "Objetos", (16, 58)),
    ("investigacao", "camera", "Câmera analógica", "Eletrônicos", (25, 19)),
]


def medir(cena):
    grafo = bpy.context.evaluated_depsgraph_get()
    inferior = Vector((1e6,) * 3)
    superior = -inferior
    malhas = 0
    for obj in cena.objects:
        if obj.type == "EMPTY":
            continue
        if obj.type != "MESH":
            raise ValueError(f"Objeto inesperado em {cena.name} · {obj.name}")
        malhas += 1
        avaliado = obj.evaluated_get(grafo)
        matriz = avaliado.matrix_world
        for v in avaliado.data.vertices:
            for eixo, valor in enumerate(matriz @ v.co):
                if not isfinite(valor):
                    raise ValueError(f"Coordenada inválida em {obj.name}")
                inferior[eixo] = min(valor, inferior[eixo])
                superior[eixo] = max(valor, superior[eixo])
    medidas = superior - inferior
    if abs(inferior.z) > 0.0001 or min(medidas) <= 0:
        raise ValueError(f"Confira o apoio de {cena.name} · {inferior} a {superior}")
    return malhas, (superior + inferior) / 2, medidas


def enquadrar(centro, medidas, vista):
    az, el = map(radians, vista)
    direcao = Vector((cos(el) * sin(az), -cos(el) * cos(az), sin(el)))
    for tela in bpy.data.screens:
        for area in tela.areas:
            if area.type != "VIEW_3D":
                continue
            espaco = area.spaces.active
            espaco.clip_start = 0.0002
            espaco.overlay.show_floor = False
            espaco.overlay.show_axis_x = espaco.overlay.show_axis_y = False
            espaco.shading.type = "MATERIAL"
            regiao = espaco.region_3d
            regiao.view_rotation = direcao.to_track_quat("Z", "Y")
            regiao.view_location = centro
            regiao.view_distance = max(medidas) * 2.2


def exportar(saida, modulo, chave, nome, categoria, vista):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    cena = bpy.context.scene
    cena.name = nome
    cena.unit_settings.system = "METRIC"
    import_module(modulo).construir(chave)
    fontes = []
    if chave in {"poltrona", "mesa-lateral", "luminaria-piso", "mala", "camera"}:
        fontes = import_module("superficies").aplicar(cena, chave)
        if not fontes:
            raise ValueError(f"Faltam materiais em {chave}")
    malhas, centro, medidas = medir(cena)
    # Centraliza o pivô em planta. O pé permanece no piso, inclusive ao girar a peça.
    deslocamento = Vector((centro.x, centro.y, centro.z - medidas.z / 2))
    for obj in cena.objects:
        if obj.parent is None:
            obj.location -= deslocamento
        obj.select_set(False)
    bpy.context.view_layer.update()
    enquadrar(centro - deslocamento, medidas, vista)
    glb = saida / (chave + ".glb")
    bpy.ops.wm.save_as_mainfile(filepath=str(glb.with_suffix(".blend")), compress=True)
    bpy.ops.export_scene.gltf(
        filepath=str(glb),
        export_format="GLB",
        export_apply=True,
        export_texcoords=bool(fontes),
        export_animations=False,
        export_lights=False,
        export_cameras=False,
    )
    return {
        "key": chave,
        "name": nome,
        "category": categoria,
        "view": vista,
        "size": [round(medidas[i], 6) for i in (0, 2, 1)],
        "meshes": malhas,
        **({"version": 2, "textures": fontes} if fontes else {}),
        "sha256": hashlib.sha256(glb.read_bytes()).hexdigest(),
    }


if __name__ == "__main__":
    if not bpy.app.background:
        raise RuntimeError("Gere os avulsos em segundo plano para preservar a sessão aberta.")
    pasta, *chaves = sys.argv[sys.argv.index("--") + 1 :]
    destino = Path(pasta).resolve()
    if set(chaves) - {m[1] for m in MODELOS}:
        raise ValueError("Peça desconhecida")
    destino.mkdir(parents=True, exist_ok=False)
    sys.path.insert(0, str(Path(__file__).resolve().parent))
    itens = [exportar(destino, *m) for m in MODELOS if not chaves or m[1] in chaves]
    (destino / "avulsos.json").write_text(
        json.dumps(itens, ensure_ascii=False, indent=2) + "\n", encoding="utf8"
    )
