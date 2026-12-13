"""Separa o arquivo editável do episódio 005 sem gravar alterações nele."""

import hashlib
import json
import runpy
import sys
from pathlib import Path

import bpy
from mathutils import Vector
from mathutils.bvhtree import BVHTree

if not bpy.app.background:
    raise RuntimeError("Execute a exportação em segundo plano.")
out = Path(sys.argv[sys.argv.index("--") + 1]).resolve()
out.mkdir(parents=True, exist_ok=False)
base = Path(__file__).resolve().parent
sys.path.insert(0, str(base))
elenco = runpy.run_path(str(base.parent / "characters" / "elenco.py"))
elenco["preparar"]("miguel")
for module in ("teclado", "terminal", "pistas", "arquivo", "mesa"):
    runpy.run_path(str(base / (module + ".py")))["detalhar"]()
sys.path.pop(0)
scene = bpy.context.scene


def check_hands():
    # Os testes de altura dos toques não detectam a travessia de outra tecla no caminho.
    def tree(obj):
        m = obj.evaluated_get(bpy.context.evaluated_depsgraph_get())
        return BVHTree.FromPolygons(
            [m.matrix_world @ v.co for v in m.data.vertices], [p.vertices[:] for p in m.data.polygons]
        )

    caps = [o for o in scene.objects if o.name.startswith("Tecla_")]
    terminal = [o for o in scene.objects["Terminal"].children if o.type == "MESH"]
    surfaces = caps + terminal
    hands = [
        o
        for hand in ("Mão", "Mão.001")
        for o in scene.objects[hand].children_recursive
        if o.name.startswith(("Falange", "Polegar", "Dorso", "Unha"))
    ]
    fixed = {o: tree(o) for o in surfaces if not o.animation_data}
    for frame in range(163, 361):
        scene.frame_set(frame)
        fingers = {o: tree(o) for o in hands}
        for obj in surfaces:
            obstacle = fixed.get(obj) or tree(obj)
            for finger, shape in fingers.items():
                if obj.name == "botão" and finger.parent.name == "Dedo.004" and 197 <= frame <= 209:
                    continue
                if obstacle.overlap(shape):
                    raise ValueError(
                        f"Contato inesperado entre {finger.name} e {obj.name} no quadro {frame}"
                    )


check_hands()


def close(name, eye, target, lens=50):
    cam = bpy.data.cameras.new(name)
    cam.clip_start = 0.005
    cam.lens = lens
    obj = bpy.data.objects.new(name, cam)
    scene.collection.objects.link(obj)
    obj.location = eye
    obj.rotation_euler = (Vector(target) - obj.location).to_track_quat("-Z", "Y").to_euler()
    return obj


close("Detalhe · Órbita 71", (0.031, 0.188, 1.115), (0.106, 0.451, 0.827))
close("Detalhe · Ficha", (0.743, 0.350, 1.55), (0.823, 0.688, 0.835), 38)
close("Detalhe · Café", (-0.756, 0.248, 1.012), (-0.657, 0.538, 0.835), 40)
close("Detalhe · Terminal", (0.044, 0.315, 1.001), (0.236, 0.475, 0.896), 46)
close("Detalhe · Mural", (1.55, -0.51, 1.56), (2.66, -0.15, 1.72), 35)
close("Detalhe · Tela", (-0.29, -0.29, 1.25), (0, 0.493, 1.095), 33)
close("Detalhe · Digitação", (-0.425, 0.246, 1.017), (-0.118, 0.448, 0.87), 40)

# O close inicial fica no caminho de Miguel ao chegar à mesa. Os marcadores
# mudam de câmera antes da passagem e preservam a atuação completa a 24 fps.
scene.timeline_markers.clear()
for first, last, label in [
    (1, 36, "Órbita 71"),
    (37, 61, "Miguel"),
    (62, 89, "Mural"),
    (90, 125, "Ficha"),
    (126, 157, "Café"),
    (158, 189, "Miguel"),
    (190, 214, "Terminal"),
    (215, 240, "Tela"),
    (241, 302, "Digitação"),
    (303, 360, "Miguel"),
]:
    camera = scene.objects["Retrato · Miguel" if label == "Miguel" else "Detalhe · " + label]
    scene.timeline_markers.new(label, frame=first).camera = camera
    if label != "Miguel":
        lens = camera.data.lens
        for frame, scale in ((first, 0.94), (last, 1.06)):
            camera.data.lens = lens * scale
            camera.data.keyframe_insert(data_path="lens", frame=frame)
elenco["marcar"](scene)
scene.camera = scene.objects["Detalhe · Órbita 71"]
scene.frame_set(1)
for area in bpy.context.screen.areas:
    if area.type == "VIEW_3D":
        view = area.spaces.active
        view.camera = scene.camera
        view.region_3d.view_perspective = "CAMERA"
        view.overlay.show_overlays = False
        view.shading.type = "MATERIAL"
bpy.context.preferences.filepaths.save_version = 0
bpy.ops.object.select_all(action="DESELECT")
bpy.context.view_layer.objects.active = scene.camera
bpy.ops.wm.save_as_mainfile(filepath=str(out / "escritorio.blend"), compress=True, copy=True)
scene.frame_set(1)
all_meshes = {o for o in scene.objects if o.type == "MESH"}
parts = []
seen = set()


def part(key, name, category, anchor, roots, animated=False):
    items = list(roots)
    meshes = {o for root in items for o in [root, *root.children_recursive] if o.type == "MESH"}
    if not meshes or seen.intersection(meshes):
        raise ValueError(f"Grupo vazio ou repetido em {key}")
    seen.update(meshes)
    pivot = bpy.data.objects.new(f"Base {key}", None)
    scene.collection.objects.link(pivot)
    pivot.location = -Vector(anchor)
    for obj in items:
        obj.parent = pivot
    parts.append(
        (
            pivot,
            animated,
            {
                "key": key,
                "name": name,
                "category": category,
                "position": [anchor[0], anchor[2], -anchor[1]],
                "meshes": len(meshes),
            },
        )
    )


# Os pivôs dos acessórios são relativos às peças articuladas do personagem.
objects = scene.objects
part("chapeu", "Chapéu de feltro", "Figurino", (0, 0.007, 0.044), [objects["Chapéu"]])
part(
    "lenco",
    "Lenço terracota",
    "Figurino",
    (0, 0, 0.175),
    [n for n in objects["Paletó"].children if n.name.startswith("lenço")],
)
part("investigador", "Miguel · Investigador", "Personagens", (0, 0, 0), [objects["Investigador"]], True)
part("cadeira", "Cadeira giratória", "Móveis", (0, -0.192, 0), [objects["Cadeira"]])

# Separar os filhos antes do grupo pai mantém cada malha em uma única peça.
table = objects["Mesa de investigação"]


def pick(parent, test):
    return [n for n in parent.children if test(n)]


def prefix(n):
    return n.name.split(".")[0]


part("terminal", "Computador CRT", "Eletrônicos", (0, 0.927, 0.757), [objects["Terminal"]], True)
part(
    "teclado",
    "Teclado mecânico",
    "Eletrônicos",
    (0, 0.454, 0.757),
    pick(table, lambda n: n.name.startswith("Tecla_") or n.name in ("baquelite.002", "junta.002")),
    True,
)
part(
    "documentos",
    "Pastas e lápis",
    "Objetos",
    (0.823, 0.691, 0.757),
    pick(table, lambda n: prefix(n) == "Pasta" or n.name == "latão.007"),
)
part(
    "caneca",
    "Caneca de café",
    "Objetos",
    (-0.647, 0.538, 0.757),
    pick(table, lambda n: prefix(n) in ("café", "papel")),
)
part(
    "luminaria",
    "Luminária vermelha",
    "Objetos",
    (-0.798, 1.036, 0.757),
    pick(
        table,
        lambda n: (
            prefix(n) in ("Cúpula", "ferro", "rubra", "metal", "Luminária · tensionadores")
            or (prefix(n) == "latão" and n.location.z > 0.8)
        ),
    ),
)
part("mesa", "Mesa de madeira", "Móveis", (0, 0.811, 0), [table])

room = objects["Sala 07"]
part(
    "arquivo",
    "Arquivo de aço",
    "Móveis",
    (2.2365, 1.503, 0),
    pick(room, lambda n: 1.94 < n.location.x < 2.51 and 1.08 < n.location.y < 1.6),
)
part(
    "estante",
    "Estante de pastas",
    "Móveis",
    (-2.17, 1.62, 0),
    pick(room, lambda n: -2.66 < n.location.x < -1.66 and 1.35 < n.location.y < 1.7),
)
part(
    "quadros",
    "Murais de investigação",
    "Objetos",
    (2.68, -0.859, 1.2385),
    pick(room, lambda n: 2.61 < n.location.x < 2.8 and n.location.z > 1.2),
)
part("sala", "Escritório chuvoso", "Cenários", (0, 0, 0), [room], True)

if seen != all_meshes:
    raise RuntimeError("Há malhas sem grupo.")
manifest = []
last = scene.frame_end
for pivot, animated, data in parts:
    scene.frame_end = last if data["key"] == "investigador" else 360
    scene.frame_set(1)
    bpy.ops.object.select_all(action="DESELECT")
    for obj in [pivot, *pivot.children_recursive]:
        obj.select_set(True)
    path = out / (data["key"] + ".glb")
    bpy.ops.export_scene.gltf(
        filepath=str(path),
        export_format="GLB",
        use_selection=True,
        export_apply=data["key"] != "investigador",
        export_morph_animation=False,
        export_texcoords=data["key"] == "mesa",
        export_animations=animated,
        export_animation_mode="SCENE",
        export_anim_scene_split_object=False,
        export_force_sampling=True,
        export_frame_range=True,
        export_optimize_animation_size=True,
        export_lights=False,
        export_cameras=False,
    )
    data["sha256"] = hashlib.sha256(path.read_bytes()).hexdigest()
    manifest.append(data)
(out / "partes.json").write_text(json.dumps(manifest, ensure_ascii=False, indent=2) + "\n", encoding="utf8")
