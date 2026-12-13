"""Gera os atores sobre uma cópia em memória da base de Turno da noite."""

import hashlib
import json
import runpy
import sys
from pathlib import Path

import bmesh
import bpy
from mathutils import Vector

PASTA = Path(__file__).resolve().parent
ATORES = {"lara": "Lara", "ayumi": "Ayumi", "davi": "Davi", "ines": "Inês", "raul": "Raul"}
ACOES = json.loads((PASTA / "acoes.json").read_text())


def preparar(identidade):
    if not bpy.app.background:
        raise RuntimeError("Use o Blender em segundo plano.")
    ctx = runpy.run_path(str(PASTA / "investigador.py"), init_globals={"identidade": identidade})
    for modulo, funcao in [("penteados", "pentear"), ("figurinos", "vestir")]:
        runpy.run_path(str(PASTA / (modulo + ".py")))[funcao](ctx, identidade)
    runpy.run_path(str(PASTA / "atuacao.py"))["animar"](ctx)
    cena = ctx["s"]
    if cena.frame_end != max(m["last"] for m in ACOES):
        raise ValueError("Movimentos fora da faixa de exportação")
    orelhas = [o for o in ctx["head"].children if o.name.startswith("Pavilhão auricular")]
    assert len(orelhas) == 2
    for ob in orelhas:
        bm = bmesh.new()
        bm.from_mesh(ob.data)
        if not all(e.is_manifold and e.is_contiguous for e in bm.edges) or bm.calc_volume(signed=True) <= 0:
            raise ValueError(f"Revise as bordas e a orientação de {ob.name}")
        bm.free()
    return ctx


def marcar(cena):
    for m in ACOES:
        if m["first"] > 360:
            cena.timeline_markers.new(m["label"], frame=m["first"])


def exportar(pasta, chave):
    ctx = preparar(chave)
    cena, raiz = ctx["s"], ctx["root"]
    cena.timeline_markers.clear()
    marcar(cena)
    cena.name = ATORES[chave]
    # Os apoios são compartilhados no Studio. Uma única cópia de cada ator no disco.
    membros = {raiz, *raiz.children_recursive}
    for obj in list(cena.objects):
        if obj not in membros:
            bpy.data.objects.remove(obj, do_unlink=True)
    cena.frame_set(792)
    bpy.ops.object.select_all(action="DESELECT")
    bpy.context.view_layer.objects.active = raiz
    for tela in bpy.data.screens:
        for area in tela.areas:
            if area.type != "VIEW_3D":
                continue
            espaco = area.spaces.active
            espaco.clip_start = 0.001
            espaco.shading.type = "MATERIAL"
            espaco.overlay.show_overlays = False
            r = espaco.region_3d
            r.view_perspective = "PERSP"
            r.view_rotation = Vector((-0.31, -1, -0.084)).to_track_quat("-Z", "Y")
            r.view_location = Vector((0, 0, 1))
            r.view_distance = 3.4
    arquivo = pasta / (chave + ".glb")
    bpy.ops.wm.save_as_mainfile(filepath=str(arquivo.with_suffix(".blend")), compress=True, copy=True)
    cena.frame_set(1)
    bpy.ops.export_scene.gltf(
        filepath=str(arquivo),
        export_format="GLB",
        export_apply=False,
        export_morph_animation=False,
        export_texcoords=False,
        export_animations=True,
        export_animation_mode="SCENE",
        export_anim_scene_split_object=False,
        export_force_sampling=True,
        export_frame_range=True,
        export_optimize_animation_size=True,
        export_lights=False,
        export_cameras=False,
    )
    return {
        "key": chave,
        "name": ATORES[chave],
        "category": "Personagens",
        "meshes": sum(obj.type == "MESH" for obj in membros),
        "sha256": hashlib.sha256(arquivo.read_bytes()).hexdigest(),
    }


if __name__ == "__main__":
    if not bpy.app.background:
        raise RuntimeError("Exporte em segundo plano.")
    saida, *chaves = sys.argv[sys.argv.index("--") + 1 :]
    base = bpy.data.filepath
    pasta = Path(saida).resolve()
    pasta.mkdir(parents=True, exist_ok=False)
    manifesto = []
    for chave in chaves or ATORES:
        bpy.ops.wm.open_mainfile(filepath=base, load_ui=False, use_scripts=False)
        manifesto.append(exportar(pasta, chave))
    (pasta / "elenco.json").write_text(json.dumps(manifesto, ensure_ascii=False, indent=2) + "\n")
