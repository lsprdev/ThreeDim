"""Cenário do episódio 004. Uso em segundo plano com Blender 5.3.

Coordenadas do roteiro em decímetros, Y para cima, +Z na frente.
A cena editável e cada GLB têm escala final em metros.
"""

import sys
from math import atan2, cos, hypot, pi, sin
from pathlib import Path

import bpy
from mathutils import Vector

if not bpy.app.background:
    raise RuntimeError("Use o Blender em segundo plano para preservar a sessão aberta.")
dest = Path(sys.argv[sys.argv.index("--") + 1]).resolve()
dest.mkdir(exist_ok=True, parents=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.name = "ThreeDim · Código de barras"
scene.unit_settings.system = "METRIC"
mats = {}


def paint(key, color, rough=0.36, metal=0, glow=0):
    m = bpy.data.materials.new(key)
    m.use_nodes = True
    rgb = tuple((x / 255) ** 2.2 for x in bytes.fromhex(color)) + (1,)
    m.diffuse_color = rgb
    shader = m.node_tree.nodes.get("Principled BSDF")
    for name, value in (
        ("Base Color", rgb),
        ("Metallic", metal),
        ("Roughness", rough),
        ("Emission Color", rgb),
        ("Emission Strength", glow),
    ):
        shader.inputs[name].default_value = value
    mats[key] = m


paint("Laranja", "FF6315", 0.42)
paint("Manga", "FFAD13")
paint("Casca", "EF4114")
paint("Polpa", "FF8909")
paint("Tinta", "461824")
paint("Papel", "FFFAE2", 0.63)
paint("Branco", "FFFEFA", 0.58)
paint("Preto", "100C19", 0.84)
paint("Folha", "054C54")
paint("Neve", "DDE9EB")
paint("Marinho", "26304A", 0.3, 0.24)
paint("Borracha", "101427", 0.55)
paint("Azul", "424F70", 0.3, 0.48)
paint("Aluminio", "CFD7E4", 0.23, 0.88)
paint("Dourado", "FFAD48", 0.25, 0.76)
paint("Placa", "09545A", 0.37, 0.18)
paint("Vidro", "270E20", 0.16, 0.25)
paint("Filtro", "640B1B", 0.2, 0.25, 0.25)
paint("Lente", "1876AA", 0.11, 0.48, 0.4)
paint("Tela", "0D1931", 0.45)
paint("Led", "59DFFF", 0.28, 0, 2.4)
paint("Foton", "FF1122", 0.2, 0, 5)
paint("Luz", "FFB972", 0.2, 0, 2.8)


def xyz(p):
    x, y, z = p
    return x, -z, y


def put(parent, name, p, data=None, mat=None):
    obj = bpy.data.objects.new(name, data)
    scene.collection.objects.link(obj)
    obj.parent = parent
    obj.location = xyz(p)
    if mat:
        data.materials.append(mats[mat])
    else:
        obj.empty_display_size = 0.1
    return obj


def mesh(parent, name, p, verts, faces, mat, edge=0):
    data = bpy.data.meshes.new(name)
    data.from_pydata([xyz(v) for v in verts], [], faces)
    data.update()
    obj = put(parent, name, p, data, mat)
    if edge:
        bevel = obj.modifiers.new("Bordas", "BEVEL")
        bevel.width = edge
        bevel.segments = 4
        bevel.harden_normals = True
        normal = obj.modifiers.new("Normais", "WEIGHTED_NORMAL")
        normal.keep_sharp = True
    return obj


def prism(parent, name, p, outline, d, mat, edge=0):
    n = len(outline)
    vs = [(x, y, z) for z in (-d / 2, d / 2) for x, y in outline]
    faces = [tuple(reversed(range(n))), tuple(range(n, n * 2))]
    faces.extend((i, (i + 1) % n, (i + 1) % n + n, i + n) for i in range(n))
    return mesh(parent, name, p, vs, faces, mat, edge)


def box(parent, name, p, size, mat, edge=0):
    w, h, d = size
    a, b = w / 2, h / 2
    return prism(parent, name, p, [(-a, -b), (a, -b), (a, b), (-a, b)], d, mat, edge)


def ring(parent, name, p, r, d, mat, edge=0.005, vertical=False, n=48):
    pts = [(r * cos(i * 2 * pi / n), r * sin(i * 2 * pi / n)) for i in range(n)]
    obj = prism(parent, name, p, pts, d, mat, edge)
    if vertical:
        obj.rotation_euler.x = -pi / 2
    return obj


def panel(parent, name, p, w, h, d, r, mat, edge=0.004):
    pts = []
    for k, (x, y) in enumerate([(1, 1), (-1, 1), (-1, -1), (1, -1)]):
        for j in range(9):
            a = (k + j / 8) * pi / 2
            pts.append((x * (w / 2 - r) + cos(a) * r, y * (h / 2 - r) + sin(a) * r))
    return prism(parent, name, p, pts, d, mat, edge)


# Convertemos a arte tipográfica em contornos para manter a impressão no GLB.
fonts = Path("/System/Library/Fonts/Supplemental")


def font(name):
    path = fonts / (name + ".ttf")
    return bpy.data.fonts.load(str(path)) if path.exists() else bpy.data.fonts[0]


bold = font("Arial Black")
sans = font("Arial Bold")
compact = font("DIN Condensed Bold")


def label(parent, chars, x, y, z, w, mat="Papel", face=bold):
    data = bpy.data.curves.new("Arte", "FONT")
    data.body = chars
    data.font = face
    data.align_x = "CENTER"
    data.align_y = "CENTER"
    data.resolution_u = 6
    o = put(parent, chars, (x, y, z), data, mat)
    o.rotation_euler.x = pi / 2
    bpy.context.view_layer.update()
    factor = w / max(0.001, o.dimensions.x)
    o.scale = (factor,) * 3
    return o


def ean(gtin):
    # GTIN de demonstração da GS1 com primeiro algarismo 9 (paridade LGGLGL).
    assert gtin[0] == "9" and len(gtin) == 13
    assert sum(int(d) * (1 if i % 2 == 0 else 3) for i, d in enumerate(gtin)) % 10 == 0
    left = [
        "0001101",
        "0011001",
        "0010011",
        "0111101",
        "0100011",
        "0110001",
        "0101111",
        "0111011",
        "0110111",
        "0001011",
    ]
    right = [bits.translate(str.maketrans("01", "10")) for bits in left]
    a = "".join(left[int(d)] if p == "L" else right[int(d)][::-1] for d, p in zip(gtin[1:7], "LGGLGL"))
    return "101" + a + "01010" + "".join(right[int(d)] for d in gtin[7:]) + "101"


def barcode(back):
    gtin = "9521101530018"
    bits = ean(gtin)
    assert len(bits) == 95
    group = put(back, "EAN13", (0, 0.854, 0.005))
    group["gtin"] = gtin
    group["bits"] = bits
    panel(group, "Etiqueta", (0, 0, 0), 1.048, 0.723, 0.005, 0.035, "Branco", 0.001)
    unit = 0.0089
    i = 0
    while i < 95:
        if bits[i] == "0":
            i += 1
            continue
        j = i + 1
        while j < 95 and bits[j] == "1":
            j += 1
        guard = i < 3 or 45 <= i < 50 or i >= 92
        box(
            group,
            "Barra",
            (((i + j) / 2 - 47.5) * unit, 0.043 - (0.019 if guard else 0), 0.003),
            ((j - i) * unit, 0.504 + (0.038 if guard else 0), 0.0008),
            "Preto",
        )
        i = j
    for text, x in [(gtin[0], -51.5), (gtin[1:7], -23.5), (gtin[7:], 23.5)]:
        label(
            group,
            text,
            x * unit,
            -0.271,
            0.0034,
            0.046 * len(text) + 0.006 * (len(text) - 1),
            "Preto",
            sans,
        )


def orange(face, x, y, scale):
    art = put(face, "Laranja Bahia", (x, y, 0.005))
    for i, (r, m) in enumerate([(0.489, "Casca"), (0.46, "Manga"), (0.418, "Papel")]):
        ring(art, "Casca", (0, 0, i * 0.0015), r, 0.001, m, 0, n=96)
    for k in range(10):
        a = k * pi / 5
        sector = [(0.061 * cos(a + 0.314), 0.061 * sin(a + 0.314))]
        for j in range(11):
            angle = a + 0.04 + j * 0.0548
            sector.append((0.38 * cos(angle), 0.38 * sin(angle)))
        prism(
            art,
            "Gomo",
            (0, 0, 0.005),
            sector,
            0.001,
            ["Polpa", "Laranja", "Polpa", "Manga", "Laranja"][k % 5],
        )
    leaf = [(sin(i * pi / 24) * 0.124, -0.26 * cos(i * pi / 24)) for i in range(25)]
    leaf.extend([(-sin(i * pi / 24) * 0.095, 0.26 * cos(i * pi / 24)) for i in range(1, 24)])
    prism(art, "Folha", (0.245, 0.374, 0.008), leaf, 0.001, "Folha").rotation_euler.y = 1.06
    art.scale = (scale,) * 3


def carton():
    pack = put(None, "Suco", (0, 0, 0))
    box(pack, "Cartão", (0, 1.02, 0), (1.18, 2.04, 0.98), "Laranja", 0.038)
    # Duas águas, triângulos vincados e solda de fechamento.
    for s in (-1, 1):
        flap = box(
            pack,
            "Dobra",
            (0, 2.176, s * 0.239),
            (1.168, 0.031, hypot(0.475, 0.326)),
            "Manga" if s < 0 else "Laranja",
            0.012,
        )
        flap.rotation_euler.x = s * atan2(0.326, 0.475)
        fold = prism(
            pack,
            "Vinco lateral",
            (s * 0.563, 2.016, 0),
            [(-0.476, 0), (0.476, 0), (0, 0.322)],
            0.014,
            "Casca",
            0.004,
        )
        fold.rotation_euler.z = pi / 2
    box(pack, "Solda", (0, 2.398, 0), (1.16, 0.146, 0.044), "Laranja", 0.012)
    for j in range(4):
        box(pack, "Relevo", (0, 2.37 + j * 0.022, 0), (1.138, 0.007, 0.05), "Manga", 0.002)
    cap = put(pack, "Tampa", (-0.205, 2.187, 0.258))
    cap.rotation_euler.x = -atan2(0.475, 0.326)
    for i, (r, d, z) in enumerate(
        [(0.226, 0.044, 0), (0.199, 0.055, 0.046), (0.205, 0.147, 0.14), (0.177, 0.012, 0.213)]
    ):
        ring(cap, "Tampa de rosca", (0, 0, z), r, d, "Papel" if i < 2 else "Branco", 0.006, n=72)
    for i in range(56):
        a = pi * i / 28
        box(
            cap, "Ranhura", (0.205 * cos(a), 0.205 * sin(a), 0.142), (0.01, 0.009, 0.113), "Branco", 0.003
        ).rotation_euler.y = -a
    front = put(pack, "Rótulo", (0, 0, 0.491))
    label(front, "S U C O   I N T E G R A L", 0, 1.887, 0.002, 0.846, "Tinta", sans)
    label(front, "SOL", 0, 1.578, 0.002, 1.04)
    label(front, "L A R A N J A", 0, 1.287, 0.002, 0.659, "Tinta", sans)
    orange(front, 0, 0.721, 0.951)
    label(front, "1 L", -0.407, 0.149, 0.003, 0.158)
    label(front, "100% FRUTA", 0.253, 0.15, 0.003, 0.449, "Papel", sans)
    back = put(pack, "Verso", (0, 0, -0.491))
    back.rotation_euler.z = pi
    label(back, "SOL", 0, 1.811, 0.002, 0.474)
    label(back, "SUCO INTEGRAL DE LARANJA", 0, 1.595, 0.002, 0.886, "Tinta", sans)
    for i, s in enumerate(["AGITE ANTES DE BEBER", "SEM ADIÇÃO DE AÇÚCAR"]):
        label(back, s, 0, 1.435 - i * 0.079, 0.002, 0.605, "Papel", sans)
    barcode(back)
    label(back, "L 0129     VAL 12/27", 0, 0.341, 0.002, 0.58, "Tinta", sans)
    label(back, "CONTEÚDO  1 L", 0, 0.173, 0.002, 0.39, "Papel", sans)
    for s in [1, -1]:
        side = put(pack, "Lateral", (s * 0.591, 0, 0))
        side.rotation_euler.z = s * pi / 2
        label(side, "SOL", 0, 1.738, 0.002, 0.586)
        orange(side, 0, 0.913, 0.775)
        label(side, "100% LARANJA", 0, 0.287, 0.002, 0.667, "Papel", compact)
    return pack


def scanner():
    body = put(None, "Leitor", (0, 0, 0))
    panel(body, "Base", (0, 0.113, 0), 1.58, 0.216, 1.22, 0.099, "Marinho", 0.029)
    box(body, "Pé", (0, 0.038, 0), (1.45, 0.076, 1.16), "Borracha", 0.037)
    box(body, "Suporte", (0, 0.385, -0.315), (0.946, 0.592, 0.476), "Azul", 0.091)
    head = put(body, "Cabeca", (0, 0.899, 0))
    shell = put(head, "Carcaca", (0, 0, 0))
    panel(shell, "Blindagem", (0, 0.043, -0.09), 1.54, 1.213, 0.973, 0.232, "Marinho", 0.068)
    panel(shell, "Anel", (0, 0.043, 0.346), 1.558, 1.224, 0.117, 0.236, "Aluminio", 0.019)
    panel(shell, "Moldura", (0, 0.043, 0.421), 1.549, 1.219, 0.15, 0.228, "Borracha", 0.033)
    panel(shell, "Janela", (0, 0.107, 0.499), 1.315, 0.722, 0.041, 0.147, "Vidro", 0.012)
    panel(shell, "Filtro", (0, 0.107, 0.523), 1.235, 0.647, 0.013, 0.128, "Filtro")
    panel(shell, "Abertura", (0, 0, 0.533), 1.146, 0.137, 0.015, 0.051, "Vidro")
    panel(shell, "Diodo", (0, 0, 0.543), 1.082, 0.024, 0.008, 0.009, "Foton", 0.002)
    label(shell, "PRISMA", 0, -0.39, 0.501, 0.473, "Aluminio")
    for x in [-0.56, 0.56]:
        ring(shell, "Led de estado", (x, -0.392, 0.501), 0.035, 0.009, "Led", 0.002, n=24)
    for s in [-1, 1]:
        side = put(shell, "Respiro", (0.773 * s, 0.03, -0.103))
        side.rotation_euler.z = s * pi / 2
        for j in range(7):
            panel(side, "Grade", (0.084 * (j - 3), -0.12, 0), 0.043, 0.343, 0.016, 0.021, "Borracha")
        panel(side, "Faixa", (0, 0.216, 0), 0.548, 0.031, 0.015, 0.011, "Polpa")
    board = put(head, "Circuito", (0, 0, 0))
    box(board, "Placa", (0, -0.243, 0), (1.36, 0.051, 0.951), "Placa", 0.022)
    for x in [-0.592, 0.592]:
        for z in [-0.377, 0.377]:
            ring(board, "Bucha", (x, -0.223, z), 0.049, 0.075, "Dourado", 0.004, True, 24)
            ring(board, "Allen", (x, -0.177, z), 0.027, 0.02, "Borracha", 0.002, True, 6)
    for j in range(19):
        x = (j - 9) * 0.061
        box(board, "Trilha", (x, -0.216, 0.008), (0.009, 0.004, 0.756), "Dourado")
        box(board, "Solda", (x, -0.211, -0.384), (0.042, 0.014, 0.028), "Aluminio", 0.003)
    for j in range(10):
        box(board, "Resistor", (0.559, -0.194, (j - 4.5) * 0.059), (0.106, 0.048, 0.036), "Neve", 0.005)
    chip = put(board, "Processador", (-0.372, -0.174, 0.246))
    box(chip, "Decodificador", (0, 0, 0), (0.263, 0.082, 0.305), "Borracha", 0.014)
    for i in range(9):
        for s in [-1, 1]:
            box(
                chip,
                "Terminal",
                (0.148 * s, -0.019, 0.031 * (i - 4)),
                (0.069, 0.041, 0.016),
                "Aluminio",
                0.005,
            )
    motor = put(board, "Rotor", (0.012, 0, -0.038))
    for i, (r, y, d, m, n) in enumerate(
        [
            (0.23, -0.168, 0.091, "Borracha", 48),
            (0.196, -0.105, 0.038, "Dourado", 48),
            (0.221, 0, 0.16, "Aluminio", 8),
            (0.097, 0.093, 0.028, "Borracha", 48),
            (0.047, 0.124, 0.042, "Dourado", 6),
        ]
    ):
        ring(motor, "Espelho" if i == 2 else "Eixo", (0, y, 0), r, d, m, 0.005, True, n)
    emitter = put(board, "Emissor", (-0.44, 0, -0.038))
    emitter.rotation_euler.z = pi / 2
    box(emitter, "Berço", (0, -0.132, 0), (0.219, 0.183, 0.277), "Marinho", 0.02)
    for r, z, d, m in [
        (0.105, 0, 0.315, "Dourado"),
        (0.115, 0.12, 0.043, "Aluminio"),
        (0.084, 0.158, 0.055, "Preto"),
        (0.048, 0.187, 0.024, "Foton"),
    ]:
        ring(emitter, "Laser", (0, 0, z), r, d, m)
    sensor = put(board, "Sensor", (0.371, 0, 0.164))
    box(sensor, "Receptor", (0, -0.071, -0.052), (0.25, 0.293, 0.246), "Marinho", 0.021)
    for r, z, d, m in [
        (0.147, 0.082, 0.097, "Dourado"),
        (0.132, 0.149, 0.073, "Aluminio"),
        (0.109, 0.184, 0.032, "Preto"),
        (0.095, 0.201, 0.017, "Lente"),
        (0.059, 0.211, 0.006, "Led"),
    ]:
        ring(sensor, "Fotodiodo", (0, 0, z), r, d, m, 0.002)
    for j in range(3):
        ring(board, "Capacitor", (0.204 + j * 0.106, -0.116, -0.298), 0.045, 0.197, "Azul", 0.006, True, 28)
        ring(board, "Topo", (0.204 + j * 0.106, -0.017, -0.298), 0.043, 0.016, "Aluminio", 0.003, True, 28)
    return body


def checkout():
    root = put(None, "Caixa", (0, 0, 0))
    box(root, "Balcão", (0, -0.328, 0), (7.8, 0.541, 4.94), "Marinho", 0.168)
    box(root, "Acabamento", (0, -0.097, 0), (7.8, 0.114, 4.94), "Aluminio", 0.045)
    box(root, "Esteira", (0, -0.045, 0), (7.78, 0.09, 4.69), "Borracha", 0.042)
    for s in [-1, 1]:
        box(root, "Canaleta", (0, 0.032, s * 2.315), (7.76, 0.084, 0.128), "Aluminio", 0.029)
        box(root, "Fita", (0, 0.036, s * 2.382), (7.61, 0.013, 0.009), "Led", 0.004)
        for i in range(22):
            box(root, "Guia", (s * 3.251, 0.004, (i - 10.5) * 0.173), (0.823, 0.008, 0.044), "Azul", 0.002)
    stand = put(root, "Terminal", (0, 0, -1.839))
    for r, h, y, m in [
        (0.422, 0.123, 0.062, "Marinho"),
        (0.331, 0.151, 0.127, "Azul"),
        (0.12, 2.653, 1.467, "Aluminio"),
        (0.153, 0.627, 0.438, "Marinho"),
    ]:
        ring(stand, "Coluna", (0, y, 0), r, h, m, 0.018, True)
    screen = put(stand, "Monitor", (0, 2.936, 0.194))
    panel(screen, "Terminal de venda", (0, 0, 0), 2.95, 1.649, 0.362, 0.178, "Marinho", 0.055)
    panel(screen, "Filete", (0, 0, 0.173), 2.894, 1.595, 0.055, 0.155, "Azul")
    panel(screen, "Moldura", (0, 0, 0.205), 2.85, 1.549, 0.063, 0.142, "Borracha")
    panel(screen, "Visor", (0, 0.018, 0.242), 2.644, 1.302, 0.017, 0.058, "Tela")
    label(screen, "P R I S M A", 0, -0.713, 0.239, 0.383, "Neve", sans)
    ring(screen, "Atividade", (1.223, -0.704, 0.241), 0.021, 0.008, "Led", 0.002)
    return root


def market():
    shelves = put(None, "Mercado", (0, 0, 0))
    box(shelves, "Fundo", (0, 2, -6.5), (19, 12, 0.4), "Marinho", 0.1)
    for i in range(3):
        y = i * 1.82 - 0.65
        box(shelves, "Gôndola", (0, y, -5.45), (18, 0.166, 1.23), "Azul", 0.033)
        box(shelves, "Luminária", (0, y - 0.093, -4.9), (18, 0.022, 0.077), "Led" if i == 2 else "Luz")
        for j in range(21):
            x = (j - 10) * 0.786
            h = 1.207 - 0.127 * ((j // 4 + i) % 3)
            color = ["Laranja", "Lente", "Manga", "Marinho", "Casca", "Folha"][(j // 4 + i) % 6]
            box(shelves, "Caixa de fundo", (x, y + 0.092 + h / 2, -5.31), (0.72, h, 0.662), color, 0.031)
            box(shelves, "Faixa", (x, y + 0.58, -4.97), (0.696, 0.32, 0.024), "Papel", 0.009)
    for i in [-6, -3, 0, 3, 6]:
        box(shelves, "Montante", (i, 2, -5.953), (0.211, 8, 0.167), "Borracha", 0.037)
        box(shelves, "Luz superior", (i, 5.46, -5.739), (2.448, 0.09, 0.197), "Luz", 0.038)
    return shelves


parts = [carton(), scanner(), checkout(), market()]
bpy.ops.object.select_all(action="DESELECT")
for o in scene.objects:
    if o.type == "FONT":
        o.select_set(True)
        bpy.context.view_layer.objects.active = o
bpy.ops.object.convert(target="MESH")
# Uma única malha por formato e material, compartilhada por todas as instâncias.
instances = {}
for obj in scene.objects:
    if obj.type != "MESH" or obj.data.name.startswith("Arte"):
        continue
    data = obj.data
    key = (
        data.materials[0].name,
        tuple(tuple(v.co) for v in data.vertices),
        tuple(tuple(p.vertices) for p in data.polygons),
        tuple(mod.width for mod in obj.modifiers if mod.type == "BEVEL"),
    )
    obj.data = instances.setdefault(key, data)
for part in parts:
    part.scale = (0.1,) * 3
parts[0].location.x = 0.083
parts[0].rotation_euler.z = -0.24
parts[1].location.x = -0.119
parts[1].rotation_euler.z = 0.54
bpy.ops.object.select_all(action="DESELECT")
for pos, color, energy in [
    ((0.31, -0.33, 0.61), (1, 0.82, 0.68), 5),
    ((-0.31, -0.14, 0.32), (0.51, 0.75, 1), 3),
    ((0, 0.37, 0.51), (1, 0.44, 0.22), 6),
]:
    light = bpy.data.lights.new("Painel", "AREA")
    light.energy = energy
    light.color = color
    light.size = 0.33
    obj = put(None, "Painel", (0, 0, 0), light)
    obj.location = pos
    obj.rotation_euler = (Vector((0, 0, 0.125)) - obj.location).to_track_quat("-Z", "Y").to_euler()
camera = bpy.data.cameras.new("Câmera")
scene.camera = put(None, "Câmera", (0, 0, 0), camera)
scene.camera.location = (0.32, -0.727, 0.355)
scene.camera.rotation_euler = (
    (Vector((0, 0, 0.174)) - scene.camera.location).to_track_quat("-Z", "Y").to_euler()
)
camera.clip_start = 0.002
scene.render.resolution_x = 1440
scene.render.resolution_y = 1200
scene.render.engine = "CYCLES"
scene.cycles.samples = 10
scene.cycles.use_denoising = True
scene.world = bpy.data.worlds.new("Noite")
scene.world.color = (0.064, 0.075, 0.12)
bpy.context.preferences.filepaths.save_version = 0
bpy.ops.wm.save_as_mainfile(filepath=str(dest / "caixa.blend"), compress=True, copy=True)
print("Peças", len(scene.objects))

# Congele os modificadores uma vez por malha, só após salvar o arquivo editável.
parts[0].location.x = parts[1].location.x = 0
parts[0].rotation_euler.z = parts[1].rotation_euler.z = 0
graph = bpy.context.evaluated_depsgraph_get()
baked = {}
for o in scene.objects:
    if o.type == "MESH" and o.modifiers and o.data not in baked:
        baked[o.data] = bpy.data.meshes.new_from_object(o.evaluated_get(graph))
for o in scene.objects:
    if o.type == "MESH" and o.data in baked:
        o.modifiers.clear()
        o.data = baked[o.data]
for part in parts:
    bpy.ops.object.select_all(action="DESELECT")
    for obj in (part, *part.children_recursive):
        obj.select_set(True)
    bpy.context.view_layer.objects.active = part
    bpy.ops.export_scene.gltf(
        filepath=str(dest / (part.name + ".glb")),
        export_format="GLB",
        export_apply=False,
        export_animations=False,
        export_extras=True,
        use_selection=True,
    )
