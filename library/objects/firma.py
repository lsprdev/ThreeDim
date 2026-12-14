"""Escritório, celulares, cartão de mesa e notebook para a biblioteca. Utilitários de malha adaptados do 006."""

import sys
from math import cos, pi, sin, tau
from pathlib import Path
from random import Random

import bmesh
import bpy
from mathutils import Matrix, Vector

if not bpy.app.background:
    raise RuntimeError("Execute em segundo plano.")
bpy.ops.wm.read_factory_settings(use_empty=True)
out = Path(sys.argv[sys.argv.index("--") + 1])
out.mkdir(parents=True, exist_ok=True)
s = bpy.context.scene
s.unit_settings.system = "METRIC"
rng = Random(73)
materiais = {}
grupos = {}
fixos = {}
font = bpy.data.fonts.load("/System/Library/Fonts/Supplemental/Arial Bold.ttf")


def v(x, y, z):
    return Vector((x, -z, y))


def mat(nome):
    if nome not in materiais:
        cor = nome.split("/")[0]
        rgb = [(int(cor[i : i + 2], 16) / 255) ** 2.2 for i in (0, 2, 4)]
        m = bpy.data.materials.new(nome)
        m.diffuse_color = (*rgb, 1)
        m.roughness = 0.32 if "/p" in nome or "/m" in nome else 0.72
        m.metallic = 0.7 if "/m" in nome else 0
        m.use_nodes = True
        bs = m.node_tree.nodes["Principled BSDF"]
        bs.inputs["Base Color"].default_value = (*rgb, 1)
        bs.inputs["Metallic"].default_value = 0.7 if "/m" in nome else 0
        bs.inputs["Roughness"].default_value = (
            0.32 if "/p" in nome or "/m" in nome else 0.72
        )
        if "/l" in nome:
            bs.inputs["Emission Color"].default_value = (*rgb, 1)
            bs.inputs["Emission Strength"].default_value = 2.9
        materiais[nome] = m
    return materiais[nome]


def grupo(nome):
    global pai
    pai = bpy.data.objects.new(nome, None)
    s.collection.objects.link(pai)
    grupos[nome] = pai
    return pai


def criar(bm, p, m, nome="", rot=(0, 0, 0), liso=False):
    me = bpy.data.meshes.new(nome or m)
    bm.normal_update()
    bm.to_mesh(me)
    bm.free()
    ob = bpy.data.objects.new(nome or "Peça", me)
    ob.location = v(*p)
    ob.rotation_euler = v(*rot)
    ob.parent = pai
    s.collection.objects.link(ob)
    ob.data.materials.append(mat(m))
    if liso:
        for face in me.polygons:
            face.use_smooth = True
    if not nome:
        fixos.setdefault((pai.name, m), []).append(ob)
    return ob


def caixa(p, d, m, r=0, nome="", rot=(0, 0, 0)):
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1, matrix=Matrix.Diagonal((d[0], d[2], d[1], 1)))
    if r:
        bmesh.ops.bevel(
            bm,
            geom=list(bm.edges),
            offset=min(r, min(d) * 0.488),
            segments=5 if r > 0.01 else 3,
            profile=0.5,
            affect="EDGES",
        )
    ob = criar(bm, p, m, nome, rot, bool(r))
    if r:
        mod = ob.modifiers.new("Normais", "WEIGHTED_NORMAL")
        mod.weight = 80
    return ob


def disco(p, r, h, m, eixo="y", nome="", r2=None, n=40):
    bm = bmesh.new()
    bmesh.ops.create_cone(
        bm,
        cap_ends=True,
        cap_tris=False,
        segments=n,
        radius1=r,
        radius2=r if r2 is None else r2,
        depth=h,
    )
    ob = criar(
        bm,
        p,
        m,
        nome,
        {"z": (pi / 2, 0, 0), "x": (0, 0, -pi / 2), "y": (0, 0, 0)}[eixo],
    )
    for f in ob.data.polygons:
        f.use_smooth = len(f.vertices) == 4
    return ob


def bola(p, d, m, nome="", rot=(0, 0, 0)):
    bm = bmesh.new()
    bmesh.ops.create_uvsphere(
        bm,
        u_segments=32,
        v_segments=18,
        radius=1,
        matrix=Matrix.Diagonal((d[0], d[2], d[1], 1)),
    )
    return criar(bm, p, m, nome, rot, True)


def fio(pontos, r, m, nome="", fechado=False):
    cr = bpy.data.curves.new("Perfil", "CURVE")
    cr.dimensions = "3D"
    cr.bevel_depth = r
    cr.bevel_resolution = 2
    cr.resolution_u = 4
    cr.use_fill_caps = True
    pol = cr.splines.new("POLY")
    pol.points.add(len(pontos) - 1)
    for a, b in zip(pol.points, pontos):
        a.co = (*v(*b), 1)
    pol.use_cyclic_u = fechado
    ob = bpy.data.objects.new(nome or "Friso", cr)
    s.collection.objects.link(ob)
    ob.parent = pai
    cr.materials.append(mat(m))
    if not nome:
        fixos.setdefault((pai.name, m), []).append(ob)
    return ob


def aro(x, y, z, r, esp, m):
    fio(
        [(x + r * cos(i * tau / 80), y + r * sin(i * tau / 80), z) for i in range(80)],
        esp,
        m,
        fechado=True,
    )


def tela(nome, x, y, z, w, h, cor, topo=False):
    bm = bmesh.new()
    vs = [
        bm.verts.new(v(a * w / 2, 0 if topo else b * h / 2, -b * h / 2 if topo else 0))
        for a, b in [(-1, -1), (1, -1), (1, 1), (-1, 1)]
    ]
    face = bm.faces.new(vs)
    uv = bm.loops.layers.uv.new()
    for loop, par in zip(face.loops, [(0, 0), (1, 0), (1, 1), (0, 1)]):
        loop[uv].uv = par
    return criar(bm, (x, y, z), cor, nome)


def letras(txt, p, tam, cor, topo=False):
    data = bpy.data.curves.new("Letras", "FONT")
    data.body = txt
    data.align_x = "CENTER"
    data.align_y = "CENTER"
    data.font = font
    data.size = tam
    data.materials.append(mat(cor))
    ob = bpy.data.objects.new(txt, data)
    s.collection.objects.link(ob)
    ob.location = v(*p)
    if not topo:
        ob.rotation_euler.x = pi / 2
    ob.parent = pai
    fixos.setdefault((pai.name, cor), []).append(ob)
    return ob


branco = "F0F2ED/p"
marfim = "ECE4D8"
noite = "152434"
preto = "101723"
aco = "A1B3BF/m"
azul = "264455"
laranja = "F5793E"
ouro = "D9A467/m"
cobre = "CE703D/m"
verde = "71E1ED/l"
quente = "FFA553/l"
madeira = "A36742"

# As duas estações estão voltadas para +Z na câmera do filme.
grupo("Firma")
c = caixa
tampo = "BD7950"
ferro = "192E3B/m"
parede = "216068"
for i in range(26):
    c(
        (i * 0.24 - 3, -0.03, 0),
        (0.238, 0.06, 7),
        ["965C42", "754439", "855540"][i % 3],
        0.002,
    )
c((0, 1.85, -3.1), (6.3, 3.7, 0.1), parede)
c((0, 1.85, 3.12), (6.3, 3.7, 0.1), "2A4856")
for lado in [-1, 1]:
    c((3 * lado, 1.85, 0), (0.1, 3.7, 6.3), "264758")
    c((2.935 * lado, 1.82, 0), (0.028, 2.24, 4.8), "FFE7B3/l")
    for j in range(26):
        c(
            (2.87 * lado, 0.75 + j * 0.087, 0),
            (0.115, 0.025, 4.8),
            "CD9170",
            0.006,
            rot=(0, 0, 0.3 * lado),
        )
    for j in range(4):
        c((2.79 * lado, 1.8, j * 1.6 - 2.4), (0.105, 2.38, 0.063), ferro)
for i in range(17):
    c((1.43 + 0.094 * i, 1.72, -3), (0.059, 3.44, 0.08), madeira, 0.009)
c((1.35, 1.72, -2.99), (0.017, 3.44, 0.04), quente)
for y in [0.37, 1.01, 1.65, 2.29]:
    c((-1.74, y, -2.83), (2.13, 0.05, 0.39), tampo, 0.009)
    for j in range(12):
        x = -2.64 + j * 0.097
        h = rng.uniform(0.26, 0.41)
        c(
            (x, y + 0.025 + h / 2, -2.83),
            (0.092, h, 0.24),
            rng.choice([azul, laranja, "E6BF7F", "729D8D"]),
            0.005,
        )
        c((x, y + 0.148, -2.708), (0.074, 0.095, 0.006), marfim)
        disco((x, y + 0.082, -2.704), 0.012, 0.006, preto, "z")
for x in [-1.63, 1.66]:
    disco((x, 2.88, -1.06), 0.009, 1.46, preto)
    disco((x, 2.18, -1.06), 0.25, 0.19, "DC5831", r2=0.095)
    disco((x, 2.08, -1.06), 0.207, 0.012, quente)
c((0.26, 1.64, -2.99), (1.14, 1.31, 0.07), ferro, 0.02)
c((0.26, 1.64, -2.948), (1.07, 1.23, 0.02), "F7DFA9")
disco((0.26, 1.781, -2.924), 0.378, 0.008, "EF5B36", "z")
for i in range(6):
    c((0.26, 1.26 + i * 0.045, -2.911), (0.81, 0.021, 0.01), "115961")
for x, z in [(-1.52, -1.74), (1.55, -0.16)]:
    disco((x, 0.254, z), 0.166, 0.508, "DF6C48", r2=0.241)
    for j in range(20):
        a = j * 2.4
        h = rng.uniform(0.29, 0.71)
        bola(
            (x + 0.18 * sin(a), 0.47 + h * 0.77, z + 0.18 * cos(a)),
            (0.094, h, 0.055),
            rng.choice(["256453", "43A375", "689940"]),
            rot=(0.5 * cos(a), 0, -0.5 * sin(a)),
        )
for idx, (x, z) in enumerate([(0, 0), (0.48, -1.65)]):
    # Tampo, cadeira e material de expediente
    c((x, 0.751, z + 0.614), (1.78, 0.065, 0.742), tampo, 0.014)
    c((x, 0.70, z + 0.614), (1.7, 0.045, 0.68), ferro, 0.008)
    for u in [-0.79, 0.79]:
        for w in [0.32, 0.88]:
            c((x + u, 0.35, z + w), (0.055, 0.70, 0.055), ferro, 0.006)
    c((x, 0.44, z - 0.066), (0.49, 0.085, 0.49), azul, 0.041)
    c((x, 0.766, z - 0.266), (0.48, 0.708, 0.099), azul, 0.044)
    disco((x, 0.21, z - 0.05), 0.04, 0.42, ferro)
    disco((x, 0.025, z - 0.05), 0.242, 0.05, ferro)
    disco((x + 0.61, 0.853, z + 0.47), 0.051, 0.139, branco)
    disco((x + 0.61, 0.923, z + 0.47), 0.044, 0.0008, "542817")
    aro(x + 0.664, 0.857, z + 0.47, 0.034, 0.009, branco)
    for j in range(4):
        c(
            (x - 0.63, 0.795 + j * 0.024, z + 0.58),
            (0.218, 0.023, 0.267),
            [azul, laranja, marfim, azul][j],
            0.004,
            rot=(0, 0.03 * j, 0),
        )
    disco((x - 0.62, 0.836, z + 0.852), 0.043, 0.104, ouro)
    for j in range(5):
        disco(
            (x - 0.62 + sin(j * 3) * 0.025, 0.876, z + 0.852 + cos(j * 3) * 0.026),
            0.005,
            0.18,
            [preto, laranja, branco][j % 3],
        )
# Bloco de pedidos e suporte de mesa com cartão articulado.
c((0.288, 0.789, 0.612), (0.235, 0.011, 0.318), "1D4047", 0.006)
tela("Pedidos", 0.288, 0.795, 0.612, 0.21, 0.29, branco, True).rotation_euler.z = pi
c((0.288, 0.799, 0.461), (0.142, 0.018, 0.046), ouro, 0.005)
# Um crachá identifica o telefone de Raul.
c((-0.367, 0.786, 0.478), (0.092, 0.005, 0.144), azul, 0.002)
tela("Cracha", -0.367, 0.789, 0.478, 0.087, 0.138, branco, True).rotation_euler.z = pi
fio(
    [
        (-0.37, 0.793, 0.553),
        (-0.365, 0.787, 0.61),
        (-0.49, 0.787, 0.79),
        (-0.505, 0.787, 0.748),
        (-0.395, 0.789, 0.55),
    ],
    0.004,
    "ED6737",
)
grupo("Cartao")
c((0, 0, 0), (0.132, 0.192, 0.003), "FDE9CF", 0.0014)
tela("Patrocinio", 0, 0, 0.00155, 0.131, 0.191, marfim)
for nome, cor in [("Meu", "E76D37"), ("Chefe", "284653")]:
    grupo(nome)
    c((0, 0, 0), (0.088, 0.176, 0.012), cor, 0.006)
    c((0, 0, 0.0047), (0.085, 0.172, 0.0053), preto, 0.0025)
    tela("Tela" + nome, 0, 0, 0.00745, 0.079, 0.165, preto)
    disco((0, 0.077, 0.0077), 0.003, 0.0006, "080D17", "z")
    c((0.044, 0.023, 0), (0.002, 0.032, 0.005), aco, 0.0007)
    c((-0.044, 0.028, 0), (0.002, 0.015, 0.005), aco, 0.0007)
    c((-0.044, 0.008, 0), (0.002, 0.015, 0.005), aco, 0.0007)
grupo("Laptop")
c((0, 0.012, 0.44), (0.47, 0.024, 0.282), "9BA9BE/m", 0.009)
c((0, 0.025, 0.472), (0.429, 0.005, 0.173), noite, 0.002)
for i in range(17):
    for j in range(6):
        x, z = (i - 8) * 0.024, 0.41 + j * 0.025
        c((x, 0.036, z), (0.022, 0.017, 0.023), "23354D", 0.003, "Tecla_%d_%d" % (i, j))
        letras(
            "QWERTYUIOPASDFGHJ"[(i + 4 * j) % 17], (x, 0.0446, z), 0.009, marfim, True
        ).rotation_euler.z = pi
c((0, 0.0245, 0.345), (0.151, 0.001, 0.073), "8797AE/m", 0.0004)
c((0, 0.167, 0.578), (0.47, 0.312, 0.016), preto, 0.007)
tela("Conversa", 0, 0.17, 0.5695, 0.447, 0.274, noite).rotation_euler.z = pi
disco((0, 0.315, 0.569), 0.003, 0.004, verde, "z")
c((0, 0.178, 0.588), (0.076, 0.059, 0.003), aco, 0.001)
# Aplicar modificadores e agrupar apenas as superfícies que não animam separadamente.
bpy.context.view_layer.update()
deps = bpy.context.evaluated_depsgraph_get()
for (g, material), obs in fixos.items():
    partes = []
    for obj in obs:
        mesh = bpy.data.meshes.new_from_object(obj.evaluated_get(deps), depsgraph=deps)
        mesh.transform(obj.matrix_local)
        partes.append(mesh)
    bm = bmesh.new()
    for mesh in partes:
        bm.from_mesh(mesh)
    for obj in obs:
        bpy.data.objects.remove(obj, do_unlink=True)
    pai = grupos[g]
    modelo = criar(bm, (0, 0, 0), material, "Detalhe_" + g)
    for mesh in partes:
        bpy.data.meshes.remove(mesh)
bpy.context.view_layer.update()
# Conferir a cena montada no arquivo editável, com um GLB separado por conjunto.
lugares = {
    "Meu": (0, 0.79, 0.475),
    "Chefe": (-0.25, 0.79, 0.48),
    "Cartao": (0.288, 0.798, 0.602),
    "Laptop": (0.48, 0.7835, -1.65),
}
for nome, raiz in grupos.items():
    bpy.ops.object.select_all(action="DESELECT")
    for obj in (raiz, *raiz.children_recursive):
        obj.select_set(True)
    bpy.context.view_layer.objects.active = raiz
    bpy.ops.export_scene.gltf(
        filepath=str(out / (nome + ".glb")),
        export_format="GLB",
        use_selection=True,
        export_animations=False,
        export_apply=True,
        export_texcoords=True,
        export_cameras=False,
    )
for nome, xyz in lugares.items():
    grupos[nome].location = v(*xyz)
for nome in ["Meu", "Chefe", "Cartao"]:
    grupos[nome].rotation_euler = v(-pi / 2, pi, 0)
s.world = bpy.data.worlds.new("Noite")
s.world.color = (0.05, 0.09, 0.16)
for p, cor, forca in [
    ((-1.9, 2, 1.86), (0.28, 0.63, 1), 100),
    ((1.56, 2.92, 1.4), (1, 0.64, 0.38), 100),
]:
    bpy.ops.object.light_add(type="AREA", location=v(*p))
    ob = bpy.context.object
    ob.data.energy = forca
    ob.data.color = cor
    ob.data.size = 1.8
    ob.rotation_euler = (
        (v(0, 1.42, -1.06) - ob.location).to_track_quat("-Z", "Y").to_euler()
    )
bpy.ops.object.camera_add(location=v(-0.22, 1.603, 3.64))
s.camera = bpy.context.object
s.camera.data.lens = 34
s.camera.rotation_euler = (
    (v(0, 1.42, -1.06) - s.camera.location).to_track_quat("-Z", "Y").to_euler()
)
for area in bpy.context.screen.areas:
    if area.type == "VIEW_3D":
        space = area.spaces.active
        space.overlay.show_overlays = False
        space.region_3d.view_perspective = "CAMERA"
        space.shading.type = "MATERIAL"
bpy.ops.outliner.orphans_purge(do_recursive=True)
bpy.context.preferences.filepaths.save_version = 0
bpy.ops.wm.save_as_mainfile(filepath=str(out / "firma.blend"), compress=True)
