"""Separa o arquivo editável do episódio 005 sem gravar alterações nele."""

import hashlib
import json
import runpy
import sys
from pathlib import Path

import bpy
from mathutils import Vector

if not bpy.app.background:
    raise RuntimeError("Execute a exportação em segundo plano.")
out = Path(sys.argv[sys.argv.index("--") + 1]).resolve()
out.mkdir(parents=True, exist_ok=False)
runpy.run_path(str(Path(__file__).resolve().parents[1] / "characters" / "investigador.py"))
scene = bpy.context.scene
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


part("terminal", "Computador CRT", "Eletrônicos", (0, 0.927, 0.776), [objects["Terminal"]], True)
part(
    "teclado",
    "Teclado mecânico",
    "Eletrônicos",
    (0, 0.454, 0.773),
    pick(table, lambda n: prefix(n) in ("tecla", "aço", "baquelite") or n.name == "junta.002"),
    True,
)
part(
    "documentos",
    "Pastas e lápis",
    "Objetos",
    (0.823, 0.691, 0.758),
    pick(table, lambda n: prefix(n) == "Pasta" or n.name == "latão.007"),
)
part(
    "caneca",
    "Caneca de café",
    "Objetos",
    (-0.647, 0.538, 0.758),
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
            prefix(n) in ("Cúpula", "ferro", "rubra", "metal")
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
for pivot, animated, data in parts:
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
        export_texcoords=False,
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
