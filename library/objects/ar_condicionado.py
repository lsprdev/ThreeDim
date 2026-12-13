"""Quarto de Davi. Posições em metros no referencial do filme, Y para cima."""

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

grupo("Quarto")
caixa((0, 2.1, -2.05), (5.1, 4.2, 0.1), "385465")
caixa((2.55, 1.6, 0), (0.1, 3.2, 4.2), "293E52")
for i in range(25):
    x = -2.4 + i * 0.2
    caixa(
        (x, -0.032, 0),
        (0.199, 0.064, 4.1),
        ["603E30", "4D332C", "614235"][i % 3],
        0.003,
    )
caixa((0, 0.07, -1.98), (5, 0.14, 0.04), "1D2E36", 0.005)
for x in [-2.27, 2.27]:
    for j in range(8):
        caixa((x + (j - 3.5) * 0.064, 1.6, -1.948), (0.039, 3.2, 0.093), madeira, 0.005)
for x in [-1.992, 1.992]:
    caixa((x, 1.57, -1.96), (0.013, 3.14, 0.025), quente)
for x in [-1.46, -0.62, 0.22, 1.06, 1.9]:
    caixa((x, 1.6, -1.998), (0.003, 3.2, 0.008), azul)
# Janela com perfis, cortinas e cidade.
caixa((-2.55, 1.6, 0), (0.06, 3.25, 4.1), "32446B")
for i in range(20):
    h = rng.uniform(0.4, 2.4)
    z = -1.9 + 0.2 * i
    caixa((-2.51, h / 2, z), (0.025, h, 0.19), "162C45")
    for j in range(int(h / 0.078)):
        if rng.random() < 0.34:
            caixa(
                (-2.494, 0.08 + j * 0.074, z + 0.03),
                (0.012, 0.028, 0.061),
                rng.choice([quente, verde]),
            )
for z in [-2, -1.08, -0.06, 0.97, 1.95]:
    caixa((-2.45, 1.6, z), (0.1, 3.2, 0.045), preto)
for y in [0.2, 1.18, 2.92]:
    caixa((-2.45, y, 0), (0.1, 0.063, 4), preto)
for side in [-1, 1]:
    for j in range(7):
        caixa(
            (-2.29 + sin(j * 2) * 0.04, 1.62, side * (1.93 - 0.103 * j)),
            (0.15, 3.13, 0.151),
            "24415D",
            0.071,
        )
# Cama estofada e colcha com ondulações na barra.
x = -0.94
caixa((x, 0.17, -0.74), (1.5, 0.27, 2.24), "192C37", 0.08)
for j in range(11):
    caixa((x + (j - 5) * 0.143, 0.73, -1.832), (0.142, 1.22, 0.14), "496579", 0.06)
caixa((x, 0.423, -0.74), (1.52, 0.26, 2.19), "E9D5BB", 0.085)
caixa((x, 0.58, -0.35), (1.6, 0.21, 1.54), "327487", 0.104)
for j in range(15):
    z = -1.036 + j * 0.099
    caixa((x, 0.631, z), (1.592, 0.122, 0.101), "377C89", 0.048)
for j in range(32):
    p = x - 0.771 + j * 0.0496
    caixa(
        (p, 0.51, 0.372),
        (0.054, 0.316 + 0.042 * cos(j * 0.46), 0.109 + 0.031 * cos(j * 0.93)),
        "327487",
        0.027,
    )
for j in [-1, 1]:
    caixa(
        (x + j * 0.35, 0.738, -1.48),
        (0.694, 0.244, 0.596),
        marfim,
        0.12,
        rot=(0.39, 0.09 * j, 0),
    )
    caixa(
        (x + j * 0.329, 0.825, -1.236),
        (0.487, 0.172, 0.419),
        "C6653C" if j == 1 else "B9855E",
        0.084,
        rot=(0.66, 0.18 * j, 0.076),
    )
caixa((x, 0.697, -0.976), (1.606, 0.076, 0.269), "408794", 0.036)
for j in [-1, 1]:
    caixa((x, 0.736, -0.976 + j * 0.091), (1.56, 0.005, 0.009), "A0D1C8")
# Luminária de mesa em vidro opalino.
caixa((-1.925, 0.294, -1.5), (0.423, 0.556, 0.495), madeira, 0.021)
disco((-1.925, 0.605, -1.5), 0.115, 0.069, ouro)
disco((-1.925, 0.701, -1.5), 0.028, 0.16, ouro)
bola((-1.925, 0.845, -1.5), (0.159, 0.151, 0.159), quente)
# Bancada e nichos.
caixa((1.21, 0.769, -1.374), (1.61, 0.071, 1.05), madeira, 0.016)
for i in range(36):
    z = -1.865 + i * 0.028
    caixa((1.21, 0.80463, z), (1.56, 0.0002, 0.00063 + rng.random() * 0.0018), "804B31")
caixa((1.18, 0.808, -1.288), (1.435, 0.006, 0.801), "20333F", 0.003)
for xx in [0.474, 1.934]:
    for z in [-1.78, -0.956]:
        caixa((xx, 0.367, z), (0.057, 0.734, 0.07), preto, 0.008)
for j, y in enumerate([1.633, 2.176, 2.714]):
    caixa((1.17, y, -1.83), (1.38, 0.049, 0.336), madeira, 0.008)
    caixa((1.17, y - 0.029, -1.699), (1.298, 0.012, 0.016), quente, 0.002)
    for k in range(7 + j):
        h = rng.uniform(0.16, 0.35)
        caixa(
            (0.57 + k * 0.064, y + 0.025 + h / 2, -1.803),
            (0.062, h, 0.161),
            rng.choice([azul, laranja, marfim, "446473", "8C6353"]),
            0.004,
        )
        for dh in [0.04, 0.05]:
            caixa(
                (0.57 + k * 0.064, y + 0.025 + dh, -1.721), (0.056, 0.004, 0.002), ouro
            )
    if j == 1:
        continue
    disco((1.55, y + 0.094, -1.808), 0.072, 0.14, "BC623A", r2=0.103)
    for k in range(19):
        a = k * 2.4
        bola(
            (
                1.55 + 0.076 * cos(a),
                y + 0.201 + rng.random() * 0.124,
                -1.808 + 0.082 * sin(a),
            ),
            (0.033, 0.107, 0.024),
            "489A79" if k % 2 else "24675B",
            rot=(sin(a) * 0.97, 0, -cos(a) * 0.97),
        )
# Termômetro junto à cabeceira.
caixa((-0.89, 1.594, -1.956), (0.353, 0.146, 0.081), marfim, 0.023)
tela("Termometro", -0.89, 1.594, -1.914, 0.305, 0.102, preto)
# Evaporadora.
grupo("Split")
caixa((0, 0, 0), (1.154, 0.358, 0.254), "CBD3D3", 0.057)
caixa((0, 0.041, 0.098), (1.162, 0.273, 0.129), branco, 0.041)
caixa((0, -0.109, 0.128), (1.021, 0.101, 0.041), preto, 0.017)
for k in range(38):
    caixa(
        (-0.478 + k * 0.0258, -0.113, 0.153),
        (0.004, 0.062, 0.028),
        azul,
        0.001,
        rot=(0, 0.22, 0),
    )
for i in range(3):
    caixa((0, -0.129 + i * 0.017, 0.164), (0.978, 0.004, 0.029), aco, 0.001)
caixa((0, -0.161, 0.166), (1.01, 0.012, 0.073), branco, 0.005, "Aleta")
tela("PainelAr", 0.354, 0.043, 0.1634, 0.249, 0.112, branco)
for i in range(73):
    caixa((-0.51 + i * 0.014, 0.178, -0.009), (0.006, 0.004, 0.081), "879CA7", 0.001)
disco((0.484, 0.029, 0.164), 0.004, 0.003, verde, "z")
for k in range(3):
    caixa(
        (-0.432 + k * 0.021, 0.036, 0.163),
        (0.012, 0.037, 0.004),
        aco,
        0.001,
        rot=(0, 0, -0.41),
    )
# Lote de fones. A etiqueta é uma única superfície independente na caixa principal.
grupo("Lote")


def caixa_lote(x, y, z, w, h, d, destaque=False):
    caixa((x, y + h / 2, z), (w, h, d), "B37D50", 0.005)
    for i in [-1, 1]:
        caixa(
            (x + i * w * 0.25, y + h, z), (w * 0.497, 0.005, d - 0.002), "CD9864", 0.002
        )
    caixa((x, y + h + 0.002, z), (0.059, 0.003, d + 0.002), "D1A571/p", 0.001)
    for k in [1, -1]:
        caixa((x, y + h - 0.033, z + k * d * 0.5), (0.06, 0.067, 0.001), "D2A271/p")
    for k in range(26):
        caixa(
            (x + w * 0.269 + k * 0.003, y + 0.038, z + d * 0.5 + 0.001),
            (0.0005 + 0.0016 * rng.random(), 0.034, 0.001),
            "352829",
        )
    letras(
        "AIR  /  48   •   " + str(rng.randint(1000, 9999)),
        (x - w * 0.29, y + 0.039, z + d * 0.5 + 0.0016),
        0.017,
        "3B2C25",
    )
    if destaque:
        tela("Etiqueta", x, y + h * 0.531, z + d * 0.5 + 0.0015, 0.342, 0.154, "B48158")
    else:
        letras(
            "AUDIO    /    48", (x, y + h * 0.57, z + d * 0.5 + 0.0016), 0.031, "332926"
        )
        for j in range(2):
            letras(
                "↑",
                (x + w * 0.32 + j * 0.027, y + h * 0.79, z + d * 0.5 + 0.0016),
                0.042,
                "332926",
            )


caixa_lote(0.204, 0, 0, 0.53, 0.335, 0.36, True)
for i in range(4):
    caixa_lote(0.849, -0.811 + i * 0.293, 0.778, 0.54, 0.29, 0.481)
    caixa_lote(0.849, -0.811 + i * 0.293, 1.28, 0.54, 0.29, 0.48)
for i in range(3):
    caixa_lote(0.849, -0.811 + i * 0.293, 1.78, 0.54, 0.29, 0.48)
# Embalagens individuais com pictograma.
for j in range(3):
    x = -0.494 + j * 0.112
    caixa(
        (x, 0.125, -0.115),
        (0.109, 0.25, 0.224),
        ["F3DAB4", "B95637", "EFC896"][j],
        0.006,
    )
    letras("STEREO", (x, 0.045, -0.002), 0.016, "352C26")
    fio(
        [
            (x + 0.029 * cos(i * pi / 24), 0.15 + 0.032 * sin(i * pi / 24), -0.002)
            for i in range(25)
        ],
        0.003,
        preto,
    )
    for lado in [-1, 1]:
        caixa((x + lado * 0.025, 0.142, -0.002), (0.012, 0.026, 0.006), preto, 0.003)

grupo("Fone")
disco((0, 0.006, 0), 0.13, 0.012, preto)
disco((0, 0.014, 0), 0.12, 0.006, ouro)
disco((0, 0.144, -0.038), 0.009, 0.252, aco)
caixa((0, 0.268, 0), (0.059, 0.015, 0.137), preto, 0.006)
for k in range(7):
    fio(
        [
            (
                0.104 * cos(i * pi / 72),
                0.168 + 0.117 * sin(i * pi / 72),
                -0.018 + 0.006 * k,
            )
            for i in range(73)
        ],
        0.005,
        "1B2430",
    )
for k in [-1, 1]:
    fio(
        [
            (0.101 * cos(i * pi / 60), 0.169 + 0.11 * sin(i * pi / 60), 0.021 * k)
            for i in range(61)
        ],
        0.0021,
        ouro,
    )
    x = k * 0.102
    caixa((x, 0.145, 0), (0.014, 0.069, 0.044), aco, 0.006)
    disco((x, 0.105, 0), 0.071, 0.033, preto, "x")
    disco((x * 1.16, 0.105, 0), 0.06, 0.012, ouro, "x")
    disco((x * 1.224, 0.105, 0), 0.055, 0.009, "293B4C/m", "x")
    disco((x * 1.27, 0.105, 0), 0.036, 0.001, preto, "x")
    for a in [-1, 1]:
        caixa(
            (x * 1.298, 0.105, 0.007 * a), (0.001, 0.023, 0.003), ouro, rot=(0.32, 0, 0)
        )
    disco((k * 0.074, 0.105, 0), 0.061, 0.018, "17212C", "x")
    fio(
        [
            (k * 0.066, 0.105 + 0.052 * sin(i * tau / 60), 0.044 * cos(i * tau / 60))
            for i in range(60)
        ],
        0.017,
        "293445",
        fechado=True,
    )
    for j in range(7):
        disco((k * 0.127, 0.105 + 0.002 * j, 0.041), 0.001, 0.005, aco, "x", n=10)
# Controle sobre o tampo, dimensões em metros.
grupo("Controle")
caixa((0, 0.011, 0), (0.066, 0.022, 0.174), "BCCBD2", 0.0105)
caixa((0, 0.016, 0), (0.0665, 0.012, 0.175), branco, 0.0059)
caixa((0, 0.022, -0.040), (0.056, 0.002, 0.074), preto, 0.00091)
tela("Visor", 0, 0.0231, -0.04, 0.052, 0.07, preto, True)
for k in range(9):
    caixa((-0.016 + k * 0.004, 0.017, -0.0875), (0.002, 0.003, 0.0005), preto)
for x, txt in [(-0.017, "+"), (0.017, "–")]:
    disco((x, 0.0228, 0.016), 0.0128, 0.002, azul)
    disco(
        (x, 0.0244, 0.016),
        0.0116,
        0.0028,
        "305366" if x < 0 else laranja,
        "y",
        "Mais" if x < 0 else "Menos",
    )
    if x < 0:
        letras(txt, (x, 0.02595, 0.016), 0.018, "FCF1D5", True)
    else:
        caixa((x, 0.02587, 0.016), (0.010, 0.0001, 0.0015), "FCF1D5", 0, "Traco")
for z, names in [(0.041, ["MODO", "VENT."]), (0.059, ["SONO", "TIMER"])]:
    for x, txt in zip([-0.015, 0.015], names):
        caixa((x, 0.0236, z), (0.026, 0.0039, 0.0135), "BECED4", 0.0019)
        letras(txt, (x, 0.02562, z), 0.0043, azul, True)
for i in range(5):
    caixa((-0.009 + i * 0.0045, 0.0222, 0.076), (0.002, 0.0006, 0.002), aco, 0.0002)
# Dedo para o plano macro. A ponta repousa sobre a tecla laranja.
grupo("Indicador")
pele = "814630"
bola((0.013, 0.010, 0), (0.022, 0.010, 0.0097), pele)
bola((0.049, 0.013, 0), (0.027, 0.0102, 0.01), pele, rot=(0, 0, 0.084))
bola((0.089, 0.018, 0), (0.028, 0.0114, 0.011), pele, rot=(0, 0, 0.11))
bola((0.0048, 0.0182, 0), (0.0092, 0.00245, 0.0069), "CB8977/p", rot=(0, 0, 0.16))
for i in range(3):
    fio(
        [
            (
                0.028 + i * 0.0013,
                0.012 + 0.0077 * cos(j * pi / 16),
                0.0081 * sin(j * pi / 16),
            )
            for j in range(-8, 9)
        ],
        0.00022,
        "61342A",
    )
# Condensadora em corte, conjunto mecânico independente.
grupo("Condensadora")
caixa((0, 0, -0.145), (0.96, 0.618, 0.077), azul, 0.021)
for j in range(95):
    caixa((-0.462 + j * 0.00985, 0, -0.097), (0.003, 0.559, 0.041), aco, 0.001)
for i in range(12):
    y = -0.26 + i * 0.046
    fio(
        [
            (-0.437, y, -0.071),
            (0.34, y, -0.071),
            (0.413, y + 0.007, -0.071),
            (0.431, y + 0.021, -0.071),
            (0.419, y + 0.036, -0.071),
            (0.35, y + 0.041, -0.071),
            (-0.439, y + 0.041, -0.071),
        ],
        0.006,
        cobre,
    )
for y in [-1, 1]:
    caixa((0, y * 0.31, 0), (0.986, 0.031, 0.39), branco, 0.01)
    caixa((y * 0.48, 0, 0), (0.03, 0.602, 0.39), branco, 0.008)
    for i in [-1, 1]:
        caixa((y * 0.353, -0.343, 0.13 * i), (0.14, 0.039, 0.098), preto, 0.008)
# Hélice estampada com sete pás.
disco((-0.162, 0.0, 0.04), 0.07, 0.128, aco, "z")
for j in range(7):
    a = j * tau / 7
    bola(
        (-0.162 + 0.153 * cos(a), 0.153 * sin(a), 0.098),
        (0.114, 0.064, 0.016),
        "497483",
        f"Pa{j}",
        rot=(0.31, 0, a + 0.36),
    )
disco((-0.162, 0, 0.105), 0.067, 0.062, "334956", "z")
disco((-0.162, 0, 0.139), 0.041, 0.01, aco, "z")
# Vaso, conexões, acumulador e tubulações.
for x, y, r, h in [(0.299, -0.072, 0.108, 0.363), (0.141, -0.128, 0.041, 0.277)]:
    disco((x, y, 0.048), r, h, "203142/p")
    for k in [-1, 1]:
        bola((x, y + k * h / 2, 0.048), (r, 0.039, r), "263D4D/p")
        disco((x, y + k * h * 0.465, 0.048), r + 0.005, 0.012, aco)
    disco((x, -0.275, 0.048), r, 0.047, preto)
for p in [
    [
        (0.141, -0.004, 0.048),
        (0.141, 0.169, 0.048),
        (0.161, 0.189, 0.048),
        (0.383, 0.189, 0.048),
        (0.41, 0.218, 0.048),
        (0.41, 0.245, -0.064),
    ],
    [
        (0.298, 0.126, 0.048),
        (0.298, 0.239, 0.048),
        (0.282, 0.252, 0.048),
        (0.104, 0.252, -0.052),
        (0.093, -0.102, -0.051),
        (0.143, -0.102, 0.011),
    ],
]:
    fio(p, 0.012, cobre)
for i in [-1, 1]:
    caixa((0.296, i * 0.038 - 0.055, 0.157), (0.123, 0.009, 0.006), ouro)
for i in range(7):
    caixa((0.25 + i * 0.015, -0.054, 0.158), (0.007, 0.037, 0.006), marfim)
for j in range(1, 13):
    aro(-0.162, 0, 0.187, 0.023 * j, 0.0029, "324553/m")
for j in range(10):
    a = j * pi / 5
    fio(
        [(-0.162, 0, 0.187), (-0.162 + 0.278 * cos(a), 0.278 * sin(a), 0.187)],
        0.003,
        aco,
    )
aro(-0.162, 0, 0.179, 0.283, 0.01, marfim)
caixa((0.299, 0, 0.196), (0.344, 0.606, 0.031), branco, 0.014, "Tampa")
# Medidor para a metáfora visual da conta.
grupo("Medidor")
caixa((0, 0, 0), (0.388, 0.484, 0.118), "C2CFD5", 0.042)
caixa((0, 0, 0.046), (0.375, 0.471, 0.081), branco, 0.034)
caixa((0, 0.039, 0.09), (0.318, 0.274, 0.018), noite, 0.008)
tela("Leitura", 0, 0.039, 0.10, 0.298, 0.255, noite)
for x in [-1, 1]:
    for y in [-1, 1]:
        disco((0.154 * x, 0.20 * y, 0.081), 0.009, 0.013, aco, "z")
        caixa((0.154 * x, 0.20 * y, 0.088), (0.012, 0.002, 0.001), preto)
for i in range(38):
    caixa(
        (-0.124 + 0.0065 * i, -0.169, 0.087),
        (0.002 + 0.001 * sin(7 * i), 0.03, 0.001),
        preto,
    )
letras("kWh", (0, 0.199, 0.087), 0.029, azul)
disco((0.134, -0.162, 0.09), 0.009, 0.011, "F15624/l", "z", "Pulso")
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
    "Split": (-0.89, 2.328, -1.866),
    "Lote": (1.133, 0.811, -1.414),
    "Fone": (1.332, 1.151, -1.419),
    "Controle": (0.781, 0.811, -1.022),
    "Indicador": (0.798, 0.8368, -1.006),
    "Condensadora": (3.56, 1.6, 0),
    "Medidor": (3.56, 0.69, 0),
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
bpy.ops.wm.save_as_mainfile(filepath=str(out / "quarto.blend"), compress=True)
