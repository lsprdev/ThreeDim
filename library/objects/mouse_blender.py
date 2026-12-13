"""Mouse de madeira do episódio 002. Reconstrução didática em milímetros.

Execute com Blender em segundo plano, conforme docs/08-biblioteca.md.
Apenas a cena nova é exportada. As peças móveis ficam sob pivôs próprios.
"""

import argparse
import math
import sys
from pathlib import Path

import bpy
import numpy as np
from mathutils import Vector

PI = math.pi
NAME = "ThreeDim · Mouse de madeira"
AXES = {"Z": (0, 0, 0), "X": (0, PI / 2, 0), "Y": (-PI / 2, 0, 0)}


def material(name, color, rough=0.38, metal=0, coat=0):
    mat = bpy.data.materials.new(name)
    if not mat.use_nodes:
        mat.use_nodes = True
    rgb = tuple((c / 255) ** 2.2 for c in bytes.fromhex(color)) + (1,)
    mat.diffuse_color = rgb
    bsdf = mat.node_tree.nodes.get("Principled BSDF")
    for key, val in (
        ("Base Color", rgb),
        ("Roughness", rough),
        ("Metallic", metal),
        ("Coat Weight", coat),
        ("Coat Roughness", 0.18),
    ):
        bsdf.inputs[key].default_value = val
    return mat


def palette():
    return {
        "wood": material("Nogueira • óleo de linhaça", "A15D34", 0.45, 0, 0.11),
        "brass": material("Latão • usinado", "DAAC69", 0.27, 0.87),
        "edge": material("Latão • polido", "F3CB84", 0.19, 0.94),
        "steel": material("Aço • acetinado", "A4AFBA", 0.27, 0.85),
        "iron": material("Aço • brunido", "343840", 0.34, 0.75),
        "black": material("Fenolite • preta", "191817", 0.29, 0.08),
        "seal": material("Cortiça • escura", "422517", 0.75),
        "red": material("Botão • resina vermelha", "DE190B", 0.21, 0.02, 0.46),
        "rubber": material("Borracha • grafite", "202126", 0.51),
        "copper": material("Cobre • bobina", "BD5A2E", 0.29, 0.72),
        "ivory": material("Isolante • marfim", "E4C48C", 0.54),
        "wire": material("Isolante • vinho", "762817", 0.49),
        "floor": material("Bancada • ardósia", "282E38", 0.59, 0.10),
    }


def group(name, parent=None, pos=(0, 0, 0)):
    obj = bpy.data.objects.new(name, None)
    collection.objects.link(obj)
    obj.parent = parent
    obj.location = pos
    obj.empty_display_type = "PLAIN_AXES"
    obj.empty_display_size = 3
    return obj


def mount(obj, name, parent, pos, mat):
    obj.name = name
    obj.data.name = name
    for c in list(obj.users_collection):
        c.objects.unlink(obj)
    collection.objects.link(obj)
    obj.parent = parent
    obj.location = pos
    if mat:
        obj.data.materials.append(colors[mat])
    return obj


def finish(obj, amount=0, segments=4):
    if amount:
        mod = obj.modifiers.new("Arredondamento", "BEVEL")
        mod.width = amount
        mod.segments = segments
        mod.limit_method = "ANGLE"
        mod.angle_limit = 0.42
        mod.harden_normals = True
    for p in obj.data.polygons:
        p.use_smooth = True
    normal = obj.modifiers.new("Normais da superfície", "WEIGHTED_NORMAL")
    normal.keep_sharp = True
    return obj


def box(name, parent, pos, dims, mat=None, radius=0):
    bpy.ops.mesh.primitive_cube_add(size=1)
    obj = mount(bpy.context.object, name, parent, pos, mat)
    for v in obj.data.vertices:
        v.co = tuple(a * b for a, b in zip(v.co, dims))
    obj.data.update()
    return finish(obj, radius, 9 if radius > 1.5 else 4) if mat or radius else obj


def drum(name, parent, pos, r, depth, mat=None, edge=0.15, axis="Z", n=64):
    bpy.ops.mesh.primitive_cylinder_add(vertices=n, radius=r, depth=depth)
    obj = mount(bpy.context.object, name, parent, pos, mat)
    obj.rotation_euler = AXES[axis]
    return finish(obj, edge, 6) if mat else obj


def apply(obj):
    bpy.context.view_layer.objects.active = obj
    for mod in list(obj.modifiers):
        bpy.ops.object.modifier_apply(modifier=mod.name)


def cut(obj, tool):
    apply(tool)
    mod = obj.modifiers.new("Furo", "BOOLEAN")
    mod.object = tool
    mod.operation = "DIFFERENCE"
    mod.solver = "EXACT"
    apply(obj)
    mesh = tool.data
    bpy.data.objects.remove(tool, do_unlink=True)
    if mesh.users == 0:
        bpy.data.meshes.remove(mesh)


def cable(name, parent, pts, r, mat):
    curve = bpy.data.curves.new(name, "CURVE")
    curve.dimensions = "3D"
    curve.bevel_depth = r
    curve.resolution_u = 18
    curve.bevel_resolution = 5
    curve.use_fill_caps = True
    spline = curve.splines.new("BEZIER")
    spline.bezier_points.add(len(pts) - 1)
    for pt, co in zip(spline.bezier_points, pts):
        pt.co = co
        pt.handle_left_type = pt.handle_right_type = "AUTO"
    obj = bpy.data.objects.new(name, curve)
    return mount(obj, name, parent, (0, 0, 0), mat)


def screw(parent, x, y, z, angle, radius=3.15):
    head = drum("Parafuso • fenda", parent, (x, y, z), radius, 1.15, "brass", 0.28)
    cut(head, box("Corte", parent, (x, y, z + 0.53), (radius * 2.4, 0.75, 1.12)))
    finish(head, 0.065, 3)
    head.rotation_euler.z = angle
    return head


def shell():
    case = group("01  ·  Carcaça", root)
    body = box("Caixa oca • nogueira", case, (0, 0, 28.45), (98, 113, 39.9), "wood", 3.1)
    cut(body, box("Vão", case, (0, 0, 29), (87, 102, 53), radius=2.7))
    cut(body, drum("Saída", case, (0, 54, 29), 4.6, 18, axis="Y"))
    finish(body, 0.28)
    lid = group("02  ·  Tampa e fixadores", root, (0, 0, 48.8))
    top = box("Tampa • nogueira", lid, (0, 0, 3.4), (97.8, 112.8, 6.8), "wood", 2.12)
    cut(top, drum("Vão", lid, (18, -32, 3), 9.7, 14))
    for x, angle in ((-37, 0.49), (37, -0.63)):
        cut(top, drum("Rebaixo", lid, (x, 44, 7), 3.52, 2.05))
        drum("Anel • escareado", lid, (x, 44, 6.10), 3.47, 0.18, "seal", 0.04)
        screw(lid, x, 44, 6.62, angle)
        drum("Haste • fixação", lid, (x, 44, -3), 1.6, 15, "steel")
    finish(top, 0.12)
    seal = box("Junta sob a tampa", lid, (0, 0, -0.18), (92.6, 107.5, 0.65), "seal", 0.25)
    cut(seal, box("Vão", lid, (0, 0, 0), (86.2, 101.5, 3)))
    for obj in (body, top):
        apply(obj)
        wood_uv(obj)
    switch = group("03  ·  Botão", root, (18, -32, 55.6))
    for name, pos, r, height, mat, edge in [
        ("Arruela escura", 0.16, 11.68, 0.67, "black", 0.26),
        ("Aro de latão", 0.74, 11.22, 1.22, "brass", 0.35),
        ("Friso polido", 1.30, 10.65, 0.25, "edge", 0.10),
        ("Anel interno", 1.37, 9.78, 0.38, "iron", 0.12),
        ("Bucha", 1.59, 9.23, 0.62, "black", 0.24),
        ("Folga", 1.91, 8.15, 0.09, "iron", 0.03),
    ]:
        drum(name, switch, (0, 0, pos), r, height, mat, edge, n=96)
    cap = group("Curso do botão", switch, (0, 0, 3.9))
    drum("Pino de contato", cap, (0, 0, -9.5), 2.6, 16, "steel", 0.25)
    drum("Botão vermelho", cap, (0, 0, 0), 7.62, 6.75, "red", 1.53, n=96)
    line = group("04  ·  Cabo", root, (0, 56.5, 29))
    drum("Porca da saída", line, (0, 0.25, 0), 6.15, 1.9, "brass", 0.34, "Y")
    drum("Passa-fio", line, (0, 6, 0), 4.95, 11, "rubber", 0.75, "Y")
    for i in range(6):
        drum(
            f"Alívio de tensão {i + 1:02d}",
            line,
            (0, 2.5 + 2.18 * i, 0),
            5.2 - i * 0.38,
            1.48,
            "rubber",
            0.36,
            "Y",
        )
    cable(
        "Cabo flexível",
        line,
        [
            (0, 11, 0),
            (0, 22, -1.2),
            (-6, 40, -8),
            (-30, 60, -24),
            (-70, 70, -26.65),
            (-115, 94, -26.65),
            (-121, 135, -26.65),
            (-46, 168, -26.65),
            (65, 158, -26.65),
            (141, 188, -26.65),
        ],
        2.35,
        "rubber",
    )


# Um único atlas com cortes do mesmo volume de madeira. As fibras seguem o eixo Y.
def grain_map():
    size = 1024
    pixels = np.ones((size * 2, size * 2, 4), dtype=np.float32)
    rng = np.random.default_rng(1964)
    for panel in range(3):
        v, u = np.mgrid[0:size, 0:size].astype(np.float32) / size
        if panel == 0:
            x, y, z = u * 108 - 54, v * 124 - 62, 55.6
        elif panel == 1:
            x, y, z = 49, u * 124 - 62, v * 64
        else:
            x, y, z = u * 108 - 54, -56.5, v * 64
        dist = np.sqrt((x + 17 + 0.053 * y) ** 2 + (z + 21 + 2 * np.sin(0.049 * y + 0.04 * x)) ** 2)
        dist += 0.47 * np.sin(0.092 * y + 0.13 * x) + 0.18 * np.cos(0.28 * z + 0.2 * x + 0.063 * y)
        dist += 0.095 * np.sin(0.167 * y + 0.69 * x + 0.34 * z)
        # Variação de largura entre os anéis e poros alongados.
        rings = (
            3.86 * dist
            + 1.78 * np.sin(0.392 * dist)
            + 0.46 * np.sin(1.43 * dist)
            + 0.15 * np.sin(x * 2.1 + z * 0.42)
        )
        strands = x + 0.024 * y + 0.8 * np.sin(0.033 * y + 0.13 * x) if panel == 0 else dist
        hair = np.sin(strands * 13 + 0.55 * np.sin(0.46 * y) + np.sin(strands * 1.21))
        grain = np.sin(4.76 * strands + 0.35 * np.cos(y * 0.3)) * 0.033 + hair * 0.029
        pores = np.clip(hair + 0.54 * np.cos(18 * strands + y * 0.69) - 1.27, 0, 1)
        tone = (
            0.65
            + grain * 0.62
            + 0.036 * np.cos(rings)
            + 0.034 * np.sin(0.87 * dist)
            + 0.036 * np.sin(0.21 * dist)
        )
        # Fibras interrompidas e variações longitudinais.
        for freq, weight in ((15, 0.038), (45, 0.044), (185, 0.043), (490, 0.042)):
            coord = dist if panel == 2 else strands
            band = rng.normal(0, 1, 2 * freq + 2)
            index = (coord + 80) * freq / 128
            tone += (
                weight
                * np.interp(index, np.arange(len(band)), band)
                * (0.68 + 0.31 * np.sin(y * 0.09 + coord * 0.42))
            )
        tone -= 0.127 * (0.5 + 0.5 * np.sin(rings)) ** 19 + 0.51 * pores
        tone += rng.normal(0, 0.033, u.shape)
        if panel == 2:
            tone *= 0.87
        tile = pixels[
            size * (panel // 2) : size * (panel // 2 + 1), size * (panel % 2) : size * (panel % 2 + 1)
        ]
        tile[:, :, :3] = np.clip(
            np.array([0.176, 0.098, 0.059])
            + np.maximum(tone[:, :, None], 0) ** 1.52 * np.array([0.91, 0.55, 0.296]),
            0,
            1,
        )
    tex = bpy.data.images.new("Nogueira • corte longitudinal e de topo", size * 2, size * 2, alpha=False)
    tex.pixels.foreach_set(pixels.ravel())
    tex.update()
    tex.pack()
    mat = colors["wood"]
    tree = mat.node_tree
    shader = tree.nodes.get("Principled BSDF")
    image = tree.nodes.new("ShaderNodeTexImage")
    image.location = (-640, 300)
    image.image = tex
    tree.links.new(image.outputs["Color"], shader.inputs["Base Color"])
    bump = tree.nodes.new("ShaderNodeBump")
    bump.location = (-300, -140)
    bump.inputs["Strength"].default_value = 0.29
    bump.inputs["Distance"].default_value = 0.00018
    tree.links.new(image.outputs["Color"], bump.inputs["Height"])
    tree.links.new(bump.outputs["Normal"], shader.inputs["Normal"])


def wood_uv(obj):
    bpy.context.view_layer.update()
    uv = obj.data.uv_layers.active or obj.data.uv_layers.new()
    for face in obj.data.polygons:
        axis = max(range(3), key=lambda j: abs(face.normal[j]))
        for i in face.loop_indices:
            x, y, z = obj.matrix_world @ obj.data.vertices[obj.data.loops[i].vertex_index].co
            if axis == 2:
                a, b = (x + 54) / 108, (y + 62) / 124
            elif axis == 0:
                a, b = 1 + (y + 62) / 124, z / 64
            else:
                a, b = (x + 54) / 108, 1 + z / 64
            uv.data[i].uv = (a / 2, b / 2)


def setup_studio():
    global collection
    collection = bpy.data.collections.new("Cenário • fora do GLB")
    scene.collection.children.link(collection)
    bpy.ops.mesh.primitive_plane_add(size=4)
    mount(bpy.context.object, "Bancada", None, (0, 0, 0), "floor")
    colors["floor"].use_backface_culling = True
    world = bpy.data.worlds.new("Estúdio • noite")
    if not world.use_nodes:
        world.use_nodes = True
    node = world.node_tree.nodes.get("Background")
    node.inputs["Color"].default_value = (0.28, 0.35, 0.50, 1)
    node.inputs["Strength"].default_value = 0.24
    scene.world = world

    def aim(obj, target):
        obj.rotation_euler = (Vector(target) - obj.location).to_track_quat("-Z", "Y").to_euler()

    def light(name, pos, power, rgb, width, height):
        data = bpy.data.lights.new(name, "AREA")
        data.energy = power
        data.color = rgb
        data.shape = "RECTANGLE"
        data.size = width
        data.size_y = height
        obj = bpy.data.objects.new(name, data)
        collection.objects.link(obj)
        obj.location = pos
        aim(obj, (0, 0, 0.02))

    light("Luz • janela", (-0.125, -0.112, 0.25), 1.6, (1, 0.84, 0.68), 0.18, 0.135)
    light("Luz • recorte", (0.092, 0.16, 0.14), 1.54, (0.6, 0.76, 1), 0.165, 0.041)
    light("Luz • preenchimento", (0.17, -0.17, 0.052), 0.5, (1, 0.80, 0.61), 0.11, 0.13)
    light("Luz • fio de cobre", (-0.16, 0.095, 0.080), 0.33, (1, 0.51, 0.24), 0.056, 0.14)
    cam = bpy.data.cameras.new("Macro • 62 mm")
    cam.lens = 62
    cam.clip_start = 0.001
    cam.dof.use_dof = True
    cam.dof.aperture_fstop = 17
    cam.dof.aperture_blades = 8
    lens = bpy.data.objects.new("Câmera de revisão", cam)
    collection.objects.link(lens)
    lens.location = (0.175, -0.26, 0.213)
    aim(lens, (-0.009, 0.008, 0.023))
    cam.dof.focus_distance = (lens.location - Vector((0.012, -0.018, 0.05))).length
    scene.camera = lens
    scene.render.engine = "CYCLES"
    scene.cycles.samples = 16
    scene.cycles.use_denoising = True
    scene.cycles.max_bounces = 5
    scene.render.resolution_x = 1440
    scene.render.resolution_y = 1080
    scene.render.resolution_percentage = 100
    scene.render.image_settings.file_format = "JPEG"
    scene.render.image_settings.quality = 94
    scene.view_settings.view_transform = "AgX"
    scene.view_settings.look = "AgX - Medium High Contrast"
    scene.unit_settings.system = "METRIC"
    scene.unit_settings.length_unit = "MILLIMETERS"


def build():
    global scene, root, collection, colors
    scene = bpy.context.scene
    if len(scene.objects) or bpy.data.filepath or not bpy.app.background:
        raise RuntimeError("Monte o modelo em um processo separado com a cena vazia.")
    scene.name = NAME
    collection = bpy.data.collections.new("Mouse  ·  conjuntos móveis")
    scene.collection.children.link(collection)
    colors = palette()
    root = group("Mouse de madeira")
    root["origem"] = "ThreeDim • estudo do episódio 002 • interpretação artística"
    grain_map()
    shell()
    mechanism()
    root.scale = (0.001,) * 3
    setup_studio()
    bpy.context.view_layer.update()
    bpy.ops.object.select_all(action="DESELECT")
    return scene


def mechanism():
    base = group("05  ·  Chassi", root)
    plate = box("Placa de apoio • duas aberturas", base, (0, 0, 6.65), (93, 108, 4.5), "iron", 1.45)
    for side, x, y, yaw in (("Y", 22, -20, 0), ("X", -21, 22, PI / 2)):
        slot = box("Abertura", base, (x, y, 7), (10, 32, 14), radius=1.1)
        slot.rotation_euler.z = yaw
        cut(plate, slot)
        assembly = group("06  ·  Leitura " + side, root, (x, y, 14))
        assembly.rotation_euler.z = yaw
        wheel = group("Roda " + side + " • giro local X", assembly)
        drum("Pista de contato " + side, wheel, (0, 0, 0), 14, 5.3, "rubber", 0.66, "X", 96)
        drum("Disco • latão " + side, wheel, (0, 0, 0), 12.3, 5.9, "brass", 0.35, "X", 96)
        # Perfurações passantes atravessam o aro e o disco metálico.
        for obj in list(wheel.children):
            for i in range(8):
                a = i * PI / 4
                hole = drum(
                    "Furo", wheel, (0, 8.4 * math.cos(a), 8.4 * math.sin(a)), 1.63, 9, axis="X", n=24
                )
                cut(obj, hole)
            finish(obj, 0.105, 2)
        drum("Cubo central " + side, wheel, (0, 0, 0), 4.44, 7.15, "edge", 0.28, "X")
        drum("Eixo " + side, wheel, (0, 0, 0), 1.75, 27, "steel", 0.16, "X")
        for sign in (-1, 1):
            box("Suporte " + side, assembly, (sign * 7, 0, 0.25), (3.5, 12, 10.8), "brass", 0.87)
            drum("Mancal " + side, assembly, (sign * 8, 0, 0), 3.3, 3.7, "iron", 0.26, "X")
        drum("Corpo do sensor " + side, assembly, (-13, 0, 0), 5.05, 6, "iron", 0.39, "X")
        drum("Anel do sensor " + side, assembly, (-15, 0, 0), 5.22, 1.2, "copper", 0.16, "X")
        for i in range(3):
            box("Terminal " + side, assembly, (-17.2, 2.3 * (i - 1), 3.5), (1.6, 0.91, 5), "edge", 0.18)
    finish(plate, 0.22)
    for x in (-38, 38):
        for y in (-46, 46):
            drum("Fixação • chassi", base, (x, y, 4.2), 2.68, 1.4, "steel", 0.22)
            box("Fenda • chassi", base, (x, y, 3.48), (4.8, 0.55, 0.15), "iron", 0.06).rotation_euler.z = (
                x * y * 0.001
            )
    for x in (-37, 37):
        drum("Pilar", base, (x, 44, 22), 3.16, 28, "brass", 0.37)
        drum("Inserto roscado", base, (x, 44, 35), 4, 4, "edge", 0.30)
    # A sapata estabiliza o terceiro ponto de contato sobre a bancada.
    drum("Sapata", base, (-34, -37, 2.75), 4.2, 5.5, "black", 1.32)
    switch = group("07  ·  Interruptor", root, (18, -32, 35.5))
    box("Ponte", switch, (0, 0, -5.65), (31, 12, 1.8), "steel", 0.55)
    for sign in (-1, 1):
        box("Pé da ponte", switch, (14 * sign, 0, -15.8), (2.5, 12, 21.6), "steel", 0.56)
    box("Contato momentâneo", switch, (0, 0, 0), (18, 11, 9.8), "black", 1)
    box("Lâmina flexível", switch, (0, 0, 5.4), (19, 4, 0.72), "copper", 0.18)
    for sign in (-1, 1):
        drum("Rebite", switch, (7 * sign, 0, 5.72), 1.2, 0.9, "edge", 0.24)
    board = group("08  ·  Fiação e terminais", root)
    box("Barra isolante", board, (13, 26, 14), (36, 13, 10), "seal", 1.0)
    for i in range(5):
        x = 7 * i - 1
        box(f"Borne {i + 1}", board, (x, 26, 19.25), (5, 12, 1.6), "brass", 0.37)
        screw(board, x, 26, 20.61, i * 0.85, 2.13)
        cable(
            f"Via {i + 1}",
            board,
            [(x, 30, 20), (x, 36, 22), (x * 0.45, 43, 27), (0.6 * i, 51, 29)],
            0.75,
            ("ivory", "wire", "rubber", "ivory", "wire")[i],
        )
    cable("Condutor X", board, [(-21, 5, 19), (-21, 12, 32), (-16, 26, 34), (-1, 22, 20)], 0.87, "ivory")
    cable("Condutor Y", board, [(5, -20, 19), (-1, -9, 27), (12, 4, 24), (6, 22, 20)], 0.87, "wire")
    cable("Contato • sinal", board, [(9, -32, 40), (2, -15, 37), (7, 9, 24), (13, 22, 20)], 0.82, "rubber")
    cable(
        "Contato • retorno",
        board,
        [(27, -32, 40), (33, -14, 32), (30, 14, 23), (27, 22, 20)],
        0.82,
        "ivory",
    )


def show_mechanism():
    # Estudo estático da montagem. As alterações ficam só no render de conferência.
    for part in root.children:
        if part.name.startswith(("01 ", "02 ", "03 ", "04 ")):
            for piece in part.children_recursive:
                piece.hide_render = True
    camera = scene.camera
    camera.location = (0.158, -0.179, 0.282)
    camera.rotation_euler = (Vector((0, 0, 0.015)) - camera.location).to_track_quat("-Z", "Y").to_euler()
    camera.data.dof.aperture_fstop = 22
    camera.data.dof.focus_distance = (camera.location - Vector((0, 0, 0.026))).length
    scene.render.filepath = str(Path(scene.render.filepath).with_name("mecanismo.jpg"))
    bpy.ops.render.render(write_still=True, scene=scene.name)


def export_model(folder):
    # Redução exclusiva do GLB. A superfície do arquivo de trabalho permanece editável.
    for screen in bpy.data.screens:
        for area in screen.areas:
            if area.type == "VIEW_3D":
                space = area.spaces.active
                space.clip_start = 0.0008
                space.lens = 52
                space.overlay.show_overlays = False
                space.shading.type = "MATERIAL"
                space.shading.use_scene_lights = True
                space.shading.use_scene_world = True
                view = space.region_3d
                view.view_perspective = "PERSP"
                view.view_rotation = scene.camera.rotation_euler.to_quaternion()
                view.view_location = (-0.007, 0.008, 0.022)
                view.view_distance = 0.255
    scene.render.filepath = "//previa.jpg"
    bpy.ops.wm.save_as_mainfile(filepath=str(folder / "mouse.blend"), compress=True, copy=True)
    # O nó Bump interpreta luminosidade como relevo. O glTF espera normais RGB.
    # Só o Blender usa esse relevo até que seja assado um mapa de normais.
    tree = colors["wood"].node_tree
    for link in list(tree.nodes.get("Principled BSDF").inputs["Normal"].links):
        tree.links.remove(link)
    for obj in root.children_recursive + [root]:
        obj.select_set(True)
        for mod in obj.modifiers:
            if mod.type == "BEVEL":
                mod.segments = min(mod.segments, 2 if mod.width < 0.6 else 4)
        if obj.type == "CURVE":
            obj.data.resolution_u = 10
            obj.data.bevel_resolution = 3
    bpy.context.view_layer.objects.active = root
    bpy.ops.export_scene.gltf(
        filepath=str(folder / "mouse.glb"),
        export_format="GLB",
        use_selection=True,
        export_apply=True,
        export_animations=False,
        export_extras=True,
        export_image_format="JPEG",
        export_jpeg_quality=94,
    )


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("output", type=Path)
    parser.add_argument("--preview", action="store_true")
    opts = parser.parse_args(sys.argv[sys.argv.index("--") + 1 :])
    folder = opts.output.resolve()
    folder.mkdir(exist_ok=True, parents=True)
    if not opts.preview and any((folder / name).exists() for name in ("mouse.blend", "mouse.glb")):
        raise FileExistsError("Escolha uma pasta nova para preservar a modelagem anterior.")
    if bpy.data.filepath:
        raise RuntimeError("Use um processo do Blender sem arquivo aberto.")
    bpy.ops.wm.read_factory_settings(use_empty=True)
    build()
    if opts.preview:
        scene.render.resolution_percentage = 65
        scene.cycles.samples = 5
    scene.render.filepath = str(folder / "previa.jpg")
    bpy.ops.render.render(write_still=True, scene=scene.name)
    if not opts.preview:
        export_model(folder)
    scene.render.filepath = str(folder / "previa.jpg")
    show_mechanism()


if __name__ == "__main__" and bpy.app.background:
    main()
