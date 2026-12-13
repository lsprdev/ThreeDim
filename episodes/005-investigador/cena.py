"""Estudo de atuação em um escritório com chuva. Toda a geometria é feita no Blender.
Executar em segundo plano. Consulte a documentação deste episódio.
"""

import sys
from math import cos, pi, sin, sqrt
from pathlib import Path
from random import Random

import bpy
from mathutils import Euler
from mathutils import Quaternion as Q
from mathutils import Vector as V

FPS = 24
N = 360
if not bpy.app.background:
    raise RuntimeError("Use o Blender em segundo plano.")
out = Path(sys.argv[sys.argv.index("--") + 1]).resolve()
out.mkdir(parents=True, exist_ok=True)
if (out / "turno.blend").exists():
    raise FileExistsError("Escolha outra pasta para preservar o arquivo editável.")
bpy.ops.wm.read_factory_settings(use_empty=True)
s = bpy.context.scene
s.name = "ThreeDim · Turno da noite"
s.render.fps = FPS
s.frame_end = N
s.render.resolution_x = 450
s.render.resolution_y = 800
s.render.resolution_percentage = 100
s.view_settings.view_transform = "AgX"
s.view_settings.look = "AgX - Medium High Contrast"
s.world = bpy.data.worlds.new("Meia-noite")
s.world.color = (0.021, 0.034, 0.078)
s.render.image_settings.file_format = "JPEG"
s.render.image_settings.quality = 95
s.render.use_persistent_data = True
s.eevee.taa_render_samples = 6
s.cycles.samples = 5
s.cycles.max_bounces = 3
s.cycles.use_denoising = True
s.cycles.device = "GPU"
rng = Random(5)
tau = 2 * pi
O = (0, 0, 0)
mats = {}


def paint(k, value, rough=0.48, metal=0, energy=0):
    m = bpy.data.materials.new(k)
    rgb = tuple((a / 255) ** 2.2 for a in bytes.fromhex(value)) + (1,)
    m.diffuse_color = rgb
    if not m.use_nodes:
        m.use_nodes = True
    shader = m.node_tree.nodes.get("Principled BSDF")
    for prop, val in [
        ("Base Color", rgb),
        ("Metallic", metal),
        ("Roughness", rough),
        ("Emission Color", rgb),
        ("Emission Strength", energy),
    ]:
        shader.inputs[prop].default_value = val
    mats[k] = m


for a in [
    ("tinta", "243455"),
    ("tábua", "533530"),
    ("madeira", "86513C", 0.37),
    ("veio", "AB7150", 0.36),
    ("chão", "432F30"),
    ("piso", "352B32"),
    ("ferro", "152030", 0.28, 0.43),
    ("metal", "697C91", 0.26, 0.65),
    ("latão", "D69857", 0.26, 0.7),
    ("junta", "0E121E", 0.64),
    ("casaco", "2A3855", 0.79),
    ("lapela", "41516D", 0.7),
    ("feltro", "322D38", 0.81),
    ("terno", "1B2337", 0.75),
    ("lenço", "B3411E", 0.73),
    ("pele", "FFFFEC", 0.32),
    ("couro", "352225", 0.37),
    ("sola", "13131B", 0.44),
    ("café", "23100E", 0.21),
    ("parede", "2D485D", 0.78),
    ("azulejo", "4C6077"),
    ("areia", "DBAF79"),
    ("papel", "E7D8BB", 0.75),
    ("vinho", "832A32"),
    ("tijolo", "5B3C38"),
    ("baquelite", "DBAB80", 0.33),
    ("aço", "617081", 0.33, 0.21),
    ("tecla", "15243A", 0.47),
    ("rubra", "B32620", 0.29, 0.2),
    ("botão", "EF602E", 0.29),
    ("tela", "071529", 0.22, 0.24),
    ("bocal", "FFD67C", 0.4, 0, 4),
    ("sinal", "FF4716", 0.32, 0, 3.5),
    ("fria", "87D8FF", 0.4, 0, 3.5),
    ("fosco", "FFA464", 0.48, 0, 1.9),
    ("janela", "4185D9", 0.53, 0, 0.72),
    ("chuva", "92D4FF", 0.29, 0, 0.79),
    ("prédio", "142643", 0.52, 0, 0.24),
    ("céu", "273D6E", 0.48, 0, 0.71),
    ("pixel", "60D5FF", 0.5, 0, 1.8),
    ("sombra", "1A3357", 0.51, 0, 0.49),
    ("luz", "FFBF73", 0.39, 0, 1.6),
    ("fundo", "204987", 0.48, 0, 0.82),
]:
    paint(*a)


def obj(name, p=O, parent=None, data=None):
    o = bpy.data.objects.new(name, data)
    s.collection.objects.link(o)
    o.parent = parent
    o.location = p
    if data is None:
        o.empty_display_size = 0.04
    return o


def mesh(k, p, vs, fs, parent=None, edge=0, smooth=False):
    m = bpy.data.meshes.new(k)
    m.from_pydata(vs, [], fs)
    m.update()
    o = obj(k, p, parent, m)
    m.materials.append(mats[k])
    if edge:
        b = o.modifiers.new("Chanfrar", "BEVEL")
        b.width = edge
        b.segments = 3
        b.harden_normals = True
        o.modifiers.new("Normais", "WEIGHTED_NORMAL")
    if smooth:
        for poly in m.polygons:
            poly.use_smooth = True
    return o


faces = [(0, 3, 2, 1), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)]


def corners(p, d):
    x, y, z = p
    a, b, c = [q / 2 for q in d]
    return [
        (x + i * a, y + j * b, z + h * c) for h in [-1, 1] for i, j in [(-1, -1), (1, -1), (1, 1), (-1, 1)]
    ]


def box(k, p, d, e=0, parent=None):
    return mesh(k, p, corners(O, d), faces, parent, e)


def batch(k, parts, parent=None):
    vs = []
    fs = []
    for p, d in parts:
        n = len(vs)
        vs.extend(corners(p, d))
        fs.extend(tuple(n + i for i in f) for f in faces)
    if vs:
        return mesh(k, O, vs, fs, parent)


# Perfis elípticos para tecido, extremidades, molduras e luminárias.
def profile(k, p, rows, parent=None, n=24, power=1):
    vs = []
    fs = []

    def f(v):
        return abs(v) ** power * (1 if v >= 0 else -1)

    for row in rows:
        z, x, y, *off = row
        for i in range(n):
            a = tau * i / n
            vs.append((x * f(cos(a)), y * f(sin(a)) + (off[0] if off else 0), z))
    for j in range(len(rows) - 1):
        for i in range(n):
            l = n * j + i
            r = n * j + (i + 1) % n
            fs.append((l, r, r + n, l + n))
    fs.extend([tuple(range(n - 1, -1, -1)), tuple(range(len(vs) - n, len(vs)))])
    return mesh(k, p, vs, fs, parent, smooth=True)


def oval(k, p, r, parent=None):
    a, b, c = r
    return profile(
        k,
        p,
        [
            (c * sin(j * pi / 14), a * max(0.002, cos(j * pi / 14)), b * max(0.002, cos(j * pi / 14)))
            for j in range(-7, 8)
        ],
        parent,
        20,
    )


def rod(k, a, b, r, parent=None, r2=None, n=16):
    v = V(b) - V(a)
    h = v.length
    u = r if r2 is None else r2
    o = profile(
        k,
        a,
        [(0, 0.94 * r, 0.94 * r), (0.04 * h, r, r), (0.96 * h, u, u), (h, 0.94 * u, 0.94 * u)],
        parent,
        n,
    )
    o.rotation_euler = v.to_track_quat("Z", "Y").to_euler()
    return o


def letters(k, p, string, size, parent=None):
    d = bpy.data.curves.new("Tipografia", "FONT")
    d.body = string
    d.size = size
    d.align_x = "CENTER"
    d.align_y = "CENTER"
    d.resolution_u = 4
    d.materials.append(mats[k])
    o = obj(string, p, parent, d)
    o.rotation_euler.x = pi / 2
    return o


def lamp(name, point, target, color, power, size, kind="AREA"):
    d = bpy.data.lights.new(name, kind)
    d.color = color
    d.energy = power
    if kind == "AREA":
        d.shape = "DISK"
        d.size = size
    else:
        d.shadow_soft_size = size
    o = obj(name, point, None, d)
    o.rotation_euler = (V(target) - V(point)).to_track_quat("-Z", "Y").to_euler()
    return o


def rot(o, x=0, y=0, z=0):
    o.rotation_euler = (x, y, z)
    return o


def key(o, frame, p=None, q=None, scale=None):
    if p is not None:
        o.location = p
        o.keyframe_insert(data_path="location", frame=frame)
    if q is not None:
        o.rotation_mode = "QUATERNION"
        if o.rotation_quaternion.dot(q) < 0:
            q = -q
        o.rotation_quaternion = q
        o.keyframe_insert(data_path="rotation_quaternion", frame=frame)
    if scale is not None:
        o.scale = (scale,) * 3
        o.keyframe_insert(data_path="scale", frame=frame)


def ease(t, a, b):
    u = max(0, min(1, (t - a) / (b - a)))
    return u * u * (3 - 2 * u)


def mix(a, b, t):
    return V(a).lerp(V(b), t)


def office():
    room = obj("Sala 07")
    for i in range(37):
        box(
            ["chão", "tábua", "piso", "chão", "tábua"][i % 5],
            (-4 + i * 0.207, 0, -0.035),
            (0.205, 8, 0.07),
            0.003,
            room,
        )
    box("parede", (0, -3.7, 1.8), (8, 0.1, 3.6), 0, room)
    box("parede", (0, 0, 3.46), (8, 8, 0.1), 0, room)
    for x in [-2.88, 2.82]:
        for a, b in [(-4, -0.63), (0.68, 3.1)] if x < 0 else [(-4, 3.1)]:
            box("parede", (x, (a + b) / 2, 1.74), (0.12, b - a, 3.5), 0, room)
            for z in [0.09, 1.016]:
                box("tábua", (x, (a + b) / 2, z), (0.178, b - a, 0.085), 0.01, room)
    # Porta aberta e luz do corredor.
    box("tábua", (-2.88, 0.02, 2.91), (0.164, 1.41, 1.15), 0, room)
    for y in [-0.643, 0.697]:
        box("madeira", (-2.87, y, 1.199), (0.229, 0.123, 2.407), 0.014, room)
    box("madeira", (-2.87, 0.02, 2.384), (0.219, 1.5, 0.13), 0.015, room)
    door = obj("Porta", (-2.8, 0.594, 0), room)
    rot(door, z=1.7)
    box("madeira", (0, -0.608, 1.163), (0.079, 1.216, 2.326), 0.017, door)
    box("fosco", (0, -0.611, 1.483), (0.082, 0.966, 1.295), 0.009, door)
    for i in range(8):
        box("tábua", (0, -0.613, 1.025 + i * 0.134), (0.098, 0.982, 0.031), 0.003, door)
    rod("latão", (-0.116, -1.104, 0.879), (0.116, -1.104, 0.879), 0.046, door)
    box("tijolo", (-4.4, 0, 1.78), (0.12, 8, 3.66), 0, room)
    box("fosco", (-4.322, -0.443, 1.69), (0.057, 2.51, 2.25), 0.018, room)
    for y in [-1.45, -0.91, -0.39, 0.12, 0.62]:
        box("tábua", (-4.267, y, 1.69), (0.075, 0.055, 2.27), 0, room)
    for k in range(3):
        box("tábua", (-4.267, -0.39, 0.65 + k * 1.054), (0.081, 2.512, 0.065), 0, room)
    # Janela, persianas, chuva em dois planos e prédios distantes.
    for x in [-3.22, 3.22]:
        box("parede", (x, 1.975, 1.747), (2.94, 0.16, 3.52), 0, room)
    box("parede", (0, 1.975, 0.379), (3.51, 0.16, 0.758), 0, room)
    box("parede", (0, 1.975, 3.254), (3.51, 0.16, 0.677), 0, room)
    box("madeira", (0, 1.883, 0.77), (3.711, 0.329, 0.081), 0.013, room)
    for z in [0.82, 1.82, 2.91]:
        box("ferro", (0, 1.935, z), (3.556, 0.114, 0.052), 0.01, room)
    for x in [-1.741, -0.867, 0, 0.867, 1.741]:
        box("ferro", (x, 1.938, 1.849), (0.066, 0.119, 2.14), 0.008, room)
    for j in range(7):
        rot(box("aço", (0, 1.8, 2.88 - j * 0.099), (3.48, 0.134, 0.021), 0.004, room), x=-0.51)
    for x in [-1.457, 1.46]:
        rod("ferro", (x, 1.77, 2.957), (x, 1.77, 2.073), 0.006, room)
    box("céu", (0, 10, 3), (28, 0.15, 17), 0, room)
    city = {k: [] for k in ["prédio", "janela", "luz", "sinal"]}
    for i in range(20):
        x = -9 + i * 0.94
        y = rng.uniform(5.1, 8)
        h = rng.uniform(1.1, 5.1)
        city["prédio"].append(((x, y, h / 2), (0.89, 0.95, h)))
        city["prédio"].append(((x + 0.087, y, h + 0.084), (0.53, 0.421, 0.172)))
        if i % 3 == 1:
            city["sinal"].append(((x, y, h + 0.205), (0.029, 0.038, 0.075)))
        for j in range(int(h / 0.22)):
            for k in range(4):
                if rng.random() < 0.42:
                    city["janela" if rng.random() < 0.67 else "luz"].append(
                        ((x - 0.314 + 0.199 * k, y - 0.483, j * 0.22 + 0.119), (0.107, 0.017, 0.113))
                    )
    for k, boxes in city.items():
        batch(k, boxes, room)
    for layer in range(2):
        drops = []
        pattern = [
            (rng.uniform(-2.6, 2.6), rng.uniform(0, 0.176), rng.uniform(0, 2.5), rng.uniform(0.045, 0.115))
            for _ in range(144)
        ]
        for j in [-1, 0, 1, 2]:
            for x, y, z, length in pattern:
                drops.append(((x, y, z + 2.5 * j), (0.0031, 0.0026, length)))
        rain = batch("chuva", drops, room)
        rain.name = "Chuva " + str(layer)
        rain.rotation_euler.y = 0.096
        for f in range(1, N + 1):
            key(rain, f, (0, 2.174 + layer * 0.56, -2.5 * ((f * (0.061 + layer * 0.018)) % 1)))
    shelves(room)
    return room


def shelves(room):
    # Arquivo de aço e pastas ao lado da janela.
    for i in range(2):
        x = 1.993 + i * 0.487
        box("tinta", (x, 1.503, 1.07), (0.484, 0.69, 2.14), 0.021, room)
        for j in range(6):
            z = 0.224 + j * 0.34
            box("aço", (x, 1.154, z), (0.451, 0.041, 0.32), 0.011, room)
            box("ferro", (x, 1.118, z - 0.044), (0.195, 0.054, 0.039), 0.007, room)
            box("papel", (x, 1.129, z + 0.061), (0.132, 0.013, 0.048), 0.004, room)
    for j in range(4):
        x = -2.17
        z = 0.057 + j * 0.532
        box("madeira", (x, 1.628, z), (0.859, 0.553, 0.057), 0.012, room)
        for i in range(9):
            h = 0.338 + rng.random() * 0.11
            pos = x + (i - 4) * 0.087
            box(
                ["tinta", "vinho", "tábua", "areia"][rng.randrange(4)],
                (pos, 1.603, z + h / 2 + 0.034),
                (0.079, 0.438, h),
                0.008,
                room,
            )
            box("papel", (pos, 1.379, z + 0.208), (0.05, 0.01, 0.097), 0, room)
    for x in [-2.622, -1.722]:
        box("tábua", (x, 1.615, 1.094), (0.054, 0.553, 2.197), 0.008, room)
    for i in range(2):
        x = 2.753
        y = -0.229 - i * 1.26
        box("tábua", (x, y, 1.751), (0.071, 1.14, 1.025), 0.008, room)
        box("areia", (x - 0.041, y, 1.751), (0.029, 1.056, 0.95), 0, room)
        for j in range(6):
            off = y + (j % 3 - 1) * 0.301
            z = 1.946 - j // 3 * 0.365 + rng.uniform(-0.034, 0.034)
            rot(
                box("papel", (x - 0.077, off, z), (0.016, 0.239, 0.312), 0.002, room),
                x=rng.uniform(-0.09, 0.09),
            )
            box("tinta", (x - 0.086, off, z + 0.05), (0.006, 0.189, 0.145), 0, room)
            rod("rubra", (x - 0.092, off, z + 0.151), (x - 0.117, off, z + 0.151), 0.014, room)


def desk():
    table = obj("Mesa de investigação")
    box("madeira", (0, 0.811, 0.717), (2.234, 0.93, 0.08), 0.019, table)
    box("tábua", (0, 0.806, 0.665), (2.17, 0.863, 0.057), 0.014, table)
    for x in [-0.841, 0.841]:
        box("tábua", (x, 0.763, 0.327), (0.456, 0.767, 0.654), 0.027, table)
        for j in range(3):
            z = 0.118 + 0.207 * j
            box("madeira", (x, 0.375, z), (0.429, 0.035, 0.191), 0.012, table)
            box("latão", (x, 0.347, z + 0.026), (0.136, 0.023, 0.03), 0.006, table)
    box("junta", (0, 0.697, 0.762), (1.16, 0.61, 0.009), 0.004, table)
    box("couro", (0, 0.697, 0.768), (1.14, 0.596, 0.008), 0.003, table)
    # Pastas, fichas, lápis e café.
    for i in range(4):
        pos = obj("Pasta", (0.823, 0.691, 0.758 + i * 0.021), table)
        pos.rotation_euler.z = rng.uniform(-0.23, 0.23)
        box("areia", (0, 0, 0.005), (0.32, 0.406, 0.018), 0.006, pos)
        box("papel", (0, -0.01, 0.014), (0.281, 0.379, 0.005), 0.002, pos)
        box("vinho", (-0.075, 0.156, 0.017), (0.091, 0.017, 0.002), 0, pos)
        batch(
            "aço",
            [
                ((-0.03, 0.104 - j * 0.023, 0.017), (0.199 + 0.03 * sin(j * 2), 0.003, 0.002))
                for j in range(8)
            ],
            pos,
        )
    rod("latão", (0.656, 0.494, 0.861), (0.879, 0.765, 0.867), 0.008, table)
    prof = [
        (0, 0.049, 0.049),
        (0.012, 0.058, 0.058),
        (0.147, 0.063, 0.063),
        (0.15, 0.06, 0.06),
        (0.15, 0.056, 0.056),
        (0.111, 0.055, 0.055),
    ]
    profile("papel", (-0.647, 0.538, 0.758), prof, table)
    rod("café", (-0.647, 0.538, 0.873), (-0.647, 0.538, 0.887), 0.056, table)
    for j in range(15):

        def handle(u):
            return (-0.698 - 0.048 * sin(u * pi), 0.538, 0.841 + 0.043 * cos(u * pi))

        rod("papel", handle(j / 15), handle((j + 1) / 15), 0.008, table, n=8)
    # Luminária de leitura em esmalte vermelho.
    rod("ferro", (-0.798, 1.036, 0.757), (-0.798, 1.036, 0.798), 0.169, table)
    rod("rubra", (-0.798, 1.036, 0.798), (-0.798, 1.036, 0.838), 0.153, table, 0.081)
    for dx in [-0.037, 0.037]:
        a = (-0.798 + dx, 1.036, 0.824)
        b = (-0.976 + dx, 1.064, 1.198)
        c = (-0.669 + dx, 0.919, 1.556)
        rod("ferro", a, b, 0.014, table)
        rod("metal", b, c, 0.012, table)
        oval("latão", b, (0.031, 0.031, 0.031), table)
    shade = obj("Cúpula", (-0.642, 0.883, 1.526), table)
    rot(shade, -0.32, -0.28)
    profile(
        "rubra",
        O,
        [
            (-0.166, 0.187, 0.187),
            (-0.152, 0.188, 0.188),
            (-0.043, 0.111, 0.111),
            (-0.016, 0.082, 0.082),
            (0.018, 0.075, 0.075),
            (0.054, 0.056, 0.056),
        ],
        shade,
        36,
    )
    rod("latão", (0, 0, 0.04), (0, 0, 0.105), 0.044, shade)
    rod("bocal", (0, 0, -0.176), (0, 0, -0.166), 0.181, shade)
    # Terminal CRT, moldura e interruptor com curso próprio.
    crt = obj("Terminal", (0, 0.927, 0.776), table)
    box("ferro", (0, 0.01, 0.031), (0.47, 0.384, 0.058), 0.018, crt)
    box("baquelite", (0, 0.061, 0.301), (0.62, 0.453, 0.509), 0.053, crt)
    box("tinta", (0, 0.039, 0.315), (0.649, 0.09, 0.533), 0.022, crt)
    box("baquelite", (0, -0.194, 0.322), (0.683, 0.389, 0.546), 0.046, crt)
    box("tinta", (0, -0.389, 0.352), (0.601, 0.044, 0.427), 0.018, crt)
    box("tela", (0, -0.409, 0.352), (0.559, 0.032, 0.386), 0.015, crt)
    for i in range(10):
        box("couro", (-0.176, -0.391, 0.077 + 0.005 * i), (0.207, 0.006, 0.0026), 0, crt)
        for sign in [-1, 1]:
            box("tinta", (0.341 * sign, -0.294 + 0.016 * i, 0.423), (0.004, 0.009, 0.149), 0, crt)
    box("junta", (0.231, -0.391, 0.102), (0.084, 0.013, 0.057), 0.006, crt)
    button = box("botão", (0.231, -0.407, 0.102), (0.065, 0.033, 0.041), 0.006, crt)
    signal = rod("sinal", (0.164, -0.397, 0.103), (0.164, -0.405, 0.103), 0.009, crt)
    key(button, 1, button.location)
    for f in (197, 201, 205, 209):
        key(button, f, (0.231, -0.407 + (0.012 if f in (201, 205) else 0), 0.102))
    glow = obj("Imagem CRT", (0, -0.426, 0.352), crt)
    box("fundo", O, (0.532, 0.001, 0.358), 0, glow)
    for f, factor in [(1, 0.0001), (201, 0.0001), (203, 0.56), (205, 1), (207, 0.96), (209, 1)]:
        key(glow, f, scale=factor)
        key(signal, f, scale=factor)
    letters("pixel", (0, -0.002, 0.132), "A R Q U I V O    /    0 7", 0.032, glow)
    box("pixel", (0, -0.002, 0.098), (0.469, 0.001, 0.0018), 0, glow)
    for j in range(3):
        box("sombra", (-0.121 + j * 0.126, -0.002, 0.008), (0.093, 0.001, 0.122), 0, glow)
    # Emblema de impressão digital em linhas.
    ink = []
    for i in range(9):
        for j in range(20):
            a = pi * (-0.24 + 1.49 * j / 19)
            ink.append(
                (
                    (-0.121 + (0.009 + i * 0.004) * cos(a), -0.003, 0.008 + (0.014 + i * 0.005) * sin(a)),
                    (0.0031, 0.0007, 0.0039),
                )
            )
    batch("pixel", ink, glow)
    for j in range(9):
        box(
            "pixel", (0.103, -0.004, 0.071 - j * 0.016), (0.184 + 0.036 * sin(j * 3), 0.001, 0.004), 0, glow
        )
    bar = box("luz", (0, -0.006, -0.123), (0.46, 0.001, 0.011), 0, glow)
    for f, factor in [(1, 0.001), (205, 0.001), (353, 1)]:
        bar.scale.x = factor
        bar.location.x = -0.23 * (1 - factor)
        bar.keyframe_insert(data_path="scale", frame=f)
        bar.keyframe_insert(data_path="location", frame=f)
    # Teclado de molas.
    keys = {}
    box("baquelite", (0, 0.454, 0.789), (0.532, 0.174, 0.032), 0.011, table)
    box("junta", (0, 0.454, 0.805), (0.512, 0.161, 0.008), 0.003, table)
    for row in range(5):
        for col in range(15):
            x = (col - 7) * 0.033
            if row == 0 and abs(col - 7) < 3:
                continue
            k = "tecla" if row != 4 and col not in [0, 14] else "aço"
            keycap = box(k, (x, 0.39 + 0.032 * row, 0.818), (0.03, 0.029, 0.023), 0.004, table)
            keys[col, row] = keycap
            box("papel", (-0.002, 0, 0.0117), (0.008, 0.002, 0.0004), 0, keycap)
    box("tecla", (0, 0.39, 0.818), (0.161, 0.029, 0.024), 0.003, table)
    # Cadeira.
    seat = obj("Cadeira", (0, -0.192, 0))
    rod("ferro", (0, 0, 0.038), (0, 0, 0.428), 0.044, seat)
    for j in range(5):
        x = 0.283 * sin(j * tau / 5)
        y = 0.283 * cos(j * tau / 5)
        rod("ferro", (0, 0, 0.124), (x, y, 0.065), 0.021, seat)
        oval("junta", (x, y, 0.037), (0.032, 0.029, 0.037), seat)
    box("couro", (0, 0, 0.424), (0.493, 0.455, 0.098), 0.046, seat)
    for x in [-0.181, 0.181]:
        rod("metal", (x, -0.178, 0.422), (x, -0.268, 0.94), 0.015, seat)
    rot(box("couro", (0, -0.246, 0.843), (0.488, 0.104, 0.395), 0.05, seat), x=0.12)
    return keys


def character():
    root = obj("Investigador")
    body = obj("Paletó", O, root)
    head = obj("Cabeça", O, body)
    oval("terno", (0, 0, 0.011), (0.17, 0.121, 0.12), root)
    # Corte do casaco. Interrompido na cintura para preservar a dobra ao sentar.
    profile(
        "casaco",
        O,
        [
            (-0.063, 0.172, 0.119),
            (-0.061, 0.175, 0.124),
            (-0.014, 0.178, 0.123),
            (0.12, 0.157, 0.12),
            (0.25, 0.156, 0.116),
            (0.39, 0.185, 0.134),
            (0.472, 0.206, 0.112),
            (0.493, 0.195, 0.099),
            (0.532, 0.102, 0.071),
            (0.541, 0.083, 0.064),
        ],
        body,
        36,
        0.79,
    )
    profile(
        "lenço",
        O,
        [
            (0.311, 0.016, 0.041, 0.081),
            (0.451, 0.103, 0.107, 0.036),
            (0.518, 0.103, 0.106, 0.026),
            (0.55, 0.087, 0.09, 0.01),
            (0.598, 0.082, 0.085, 0.008),
        ],
        body,
    )
    for side in [-1, 1]:
        lapel = box("lapela", (side * 0.077, 0.114, 0.37), (0.067, 0.034, 0.281), 0.011, body)
        rot(lapel, -0.083, side * 0.421, -side * 0.22)
        collar = box("casaco", (side * 0.114, 0.045, 0.506), (0.045, 0.146, 0.131), 0.016, body)
        rot(collar, 0.19, side * 0.154, -side * 0.314)
        for j in range(3):
            y = 0.133 - 0.01 * sin(pi * j / 3)
            rod(
                "latão",
                (side * 0.056, y, 0.044 + j * 0.089),
                (side * 0.056, y + 0.008, 0.044 + j * 0.089),
                0.011,
                body,
            )
    # Lenço com costuras.
    for j in range(3):
        oval("lenço", (0, 0.006, 0.493 + j * 0.032), (0.111, 0.124, 0.047), body)
    for j in range(2):
        rot(
            box("lenço", (-0.107 + j * 0.019, 0.143, 0.327), (0.047, 0.017, 0.29 - j * 0.055), 0.007, body),
            -0.075,
            -0.235,
            -0.17,
        )
    rod("pele", (0, 0, 0.549), (0, 0, 0.674), 0.063, body)
    profile(
        "pele",
        O,
        [
            (-0.121, 0.027, 0.041, 0.032),
            (-0.107, 0.05, 0.062, 0.028),
            (-0.069, 0.077, 0.087, 0.018),
            (-0.018, 0.089, 0.104, 0.008),
            (0.035, 0.094, 0.113),
            (0.082, 0.084, 0.107),
            (0.119, 0.059, 0.078),
            (0.133, 0.018, 0.029),
        ],
        head,
        36,
        0.92,
    )
    hat = obj("Chapéu", (0, 0.007, 0.054), head)
    rot(hat, -0.092, 0.055, 0.034)
    profile(
        "feltro",
        O,
        [(-0.01, 0.19, 0.214), (-0.005, 0.196, 0.217), (0.001, 0.196, 0.217), (0.009, 0.098, 0.116)],
        hat,
        48,
    )
    profile(
        "feltro",
        O,
        [
            (0, 0.116, 0.139),
            (0.017, 0.116, 0.14),
            (0.11, 0.103, 0.124),
            (0.129, 0.091, 0.109),
            (0.114, 0.071, 0.089),
            (0.108, 0.009, 0.012),
        ],
        hat,
        40,
        0.85,
    )
    profile("couro", O, [(0.009, 0.118, 0.142), (0.044, 0.115, 0.14), (0.047, 0.114, 0.139)], hat, 40, 0.85)
    box("latão", (0.115, 0.001, 0.027), (0.004, 0.063, 0.021), 0.002, hat)
    limbs = {}
    for side in [-1, 1]:
        arm = obj("Manga", O, root)
        sleeve = obj("Antebraço", O, root)
        thigh = obj("Coxa", O, root)
        shin = obj("Perna", O, root)
        shoe = obj("Sapato", O, root)
        hand = obj("Mão", O, root)
        for parent, color, prof in [
            (
                arm,
                "casaco",
                [
                    (-0.08, 0.019),
                    (-0.066, 0.057),
                    (-0.014, 0.08),
                    (0.034, 0.079),
                    (0.184, 0.061),
                    (0.198, 0.064),
                    (0.22, 0.059),
                    (0.296, 0.054),
                    (0.341, 0.029),
                ],
            ),
            (
                sleeve,
                "casaco",
                [
                    (-0.046, 0.03),
                    (0, 0.058),
                    (0.025, 0.065),
                    (0.044, 0.061),
                    (0.058, 0.064),
                    (0.105, 0.059),
                    (0.26, 0.045),
                    (0.271, 0.046),
                ],
            ),
            (
                thigh,
                "terno",
                [
                    (-0.076, 0.034),
                    (-0.031, 0.084),
                    (0.042, 0.091),
                    (0.17, 0.089),
                    (0.366, 0.069),
                    (0.45, 0.064),
                    (0.482, 0.02),
                ],
            ),
            (
                shin,
                "terno",
                [
                    (-0.059, 0.017),
                    (-0.031, 0.055),
                    (0.025, 0.069),
                    (0.118, 0.065),
                    (0.308, 0.056),
                    (0.331, 0.06),
                    (0.368, 0.052),
                    (0.409, 0.066),
                    (0.427, 0.058),
                ],
            ),
        ]:
            profile(color, O, [(z, r, r * 0.978) for z, r in prof], parent)
        rod("areia", (0, 0, 0.263), (0, 0, 0.294), 0.041, sleeve)
        # Sapato com salto, sola e gáspea.
        profile(
            "sola",
            O,
            [
                (-0.098, 0.058, 0.132, 0.057),
                (-0.09, 0.063, 0.145, 0.057),
                (-0.07, 0.064, 0.146, 0.057),
                (-0.061, 0.06, 0.141, 0.057),
            ],
            shoe,
            24,
            0.71,
        )
        profile(
            "couro",
            O,
            [
                (-0.065, 0.063, 0.144, 0.057),
                (-0.039, 0.061, 0.139, 0.057),
                (-0.023, 0.06, 0.124, 0.046),
                (0.012, 0.058, 0.088, 0.016),
                (0.038, 0.053, 0.065),
                (0.086, 0.051, 0.054),
            ],
            shoe,
            28,
            0.8,
        )
        for j in range(3):
            rod(
                "tábua",
                (-0.032, 0.078 + j * 0.016, 0.026 - j * 0.01),
                (0.032, 0.078 + j * 0.016, 0.026 - j * 0.01),
                0.003,
                shoe,
                n=8,
            )
        oval("pele", (0, 0.046, -0.001), (0.051, 0.069, 0.026), hand)
        rot(
            oval("pele", (-side * 0.044, 0.05, -0.013), (0.017, 0.048, 0.017), hand),
            x=-0.312,
            z=side * 0.427,
        )
        fingers = []
        for j in range(4):
            finger = obj("Dedo", ((j - 1.5) * 0.024, 0.082, -0.006), hand)
            length = [0.078, 0.083, 0.074, 0.065][j if side == 1 else 3 - j]
            oval("pele", (0, 0.026, 0), (0.012, 0.036, 0.012), finger)
            rod("pele", (0, 0.05, 0), (0, length, -0.013), 0.011, finger, 0.009, n=12)
            oval("pele", (0, length, -0.013), (0.009, 0.009, 0.009), finger)
            fingers.append(finger)
        limbs[side] = (arm, sleeve, thigh, shin, shoe, hand, fingers)
    return root, body, head, limbs


def joint(a, b, l1, l2, pole):
    ab = b - a
    d = max(0.001, ab.length)
    axis = ab.normalized()
    reach = min(d, l1 + l2 - 0.00001)
    along = (l1 * l1 + reach * reach - l2 * l2) / (2 * reach)
    bend = (pole - axis * axis.dot(pole)).normalized()
    return a + axis * along + bend * sqrt(max(0, l1 * l1 - along * along))


def link(o, f, a, b):
    key(o, f, a, (b - a).to_track_quat("Z", "Y"))


def gait(f, side):
    # Apoio fixo no mundo. A trajetória sobe apenas na fase de balanço.
    step = max(0, min(8, (f - 1) / 12))
    x = -3.76 + 0.47 * step
    foot = -3.76 + side * 0.235
    lift = 0
    swing = 0
    for j in range(8):
        if (j % 2 == 0) == (side < 0):
            v = ease(step, j, j + 1)
            foot = foot + (min(0, -3.76 + 0.47 * (j + 1.5)) - foot) * v
            if j < step < j + 1:
                lift = 0.105 * sin(v * pi)
                swing = 0.26 * sin(v * tau)
    return x, foot, lift, swing


def animate(keys):
    root, body, head, limbs = character()
    for f in range(1, N + 1):
        t = (f - 1) / FPS
        turn = ease(f, 89, 120)
        sit = ease(f, 119, 152)
        reach = ease(f, 163, 199) - ease(f, 211, 237)
        typing = ease(f, 199, 236)
        walk = 1 - ease(f, 86, 100)
        stride = pi * (f - 1) / 12
        angle = -pi * 0.5 * (1 - turn)
        yaw = Q((0, 0, 1), angle)
        x0 = gait(f, -1)[0]
        hip = V((x0, 0.164, 0.946)) + V((0, 0.029 * sin(stride) * walk, -0.017 * cos(2 * stride) * walk))
        hip.y += 0.044 * turn - 0.326 * sit
        # Ao passar pela caneca, afasta o tronco e recolhe o braço esquerdo.
        clearance = ease(f, 58, 68) - ease(f, 103, 119)
        hip.y -= 0.036 * clearance + 0.027 * (ease(f, 58, 68) - ease(f, 81, 89))
        hip.z -= 0.365 * sit
        key(root, f, hip, yaw)
        lean = (
            0.039
            + 0.267 * (ease(f, 117, 134) - ease(f, 138, 161))
            + 0.138 * sit
            + 0.189 * reach
            + 0.014 * sin(3 * t)
        )
        upper = Euler(
            (
                -lean,
                0.034 * walk * sin(stride),
                0.106 * walk * cos(stride) + 0.031 * sin(t * 2) + 0.184 * reach,
            )
        ).to_quaternion()
        key(body, f, O, upper)
        key(
            head,
            f,
            (0, 0.02, 0.699),
            Euler(
                (
                    lean - 0.078 - 0.143 * typing + 0.09 * reach + 0.058 * sin(3 * t),
                    0.023 * sin(t * 3),
                    0.19 * sin(1.7 * t) * walk + 0.335 * (ease(f, 70, 96) - turn) - 0.21 * reach,
                )
            ).to_quaternion(),
        )
        for side, (arm, sleeve, thigh, shin, shoe, hand, fingers) in limbs.items():
            _, footx, lift, swing = gait(f, side)
            leg = V((side * 0.094, 0, 0))
            pivot = ease(f, 88 if side == -1 else 97, 113 if side == -1 else 120)
            ankle = V((footx, 0.164 - side * 0.105, 0.098 + lift)).lerp(
                V((side * 0.131, 0.216, 0.098)), pivot
            )
            ankle.z += 0.054 * sin(pivot * pi)
            ankle.y += 0.09 * (ease(f, 85, 90) - ease(f, 103, 118)) if side == 1 else 0
            ankle.y += sit * (0.048 if side == 1 else -0.034)
            ankle = yaw.inverted() @ (ankle - hip)
            knee = joint(leg, ankle, 0.45, 0.451, V((side * (0.106 - 0.31 * clearance), 1, 0.021)))
            link(thigh, f, leg, knee)
            link(shin, f, knee, ankle)
            key(shoe, f, ankle, Euler((swing, 0, -side * 0.085)).to_quaternion())
            shoulder = upper @ V((0.202 * side, 0, 0.453))
            u = -0.265 * side * cos(stride) * walk
            wrist = shoulder + V((side * 0.086, u, -sqrt(0.566**2 - u**2)))
            rest = V((side * 0.231, 0.17, 0.743)) - hip
            wrist = mix(wrist, rest, ease(f, 122, 151))
            point = side == 1 and reach > 0.001
            typing_hand = ease(f, 214 if side == 1 else 186, 239 if side == 1 else 217)
            phase = (f - (244 if side == 1 else 239)) % 10
            tap = sin(pi * min(1, phase / 5)) ** 2 if f >= 239 else 0
            active = int((f - (244 if side == 1 else 239)) // 10) % 3
            index = active if side == 1 else 3 - active
            dest = V(
                (
                    side * (0.102 + 0.007 * sin(t * 5 + side)),
                    0.306 + 0.007 * sin(t * 9 + side),
                    0.91 - 0.006 * tap,
                )
            )
            target = dest - hip
            wrist = mix(wrist, target, typing_hand)
            tilt = -1.386 + 0.65 * ease(f, 112, 155) + 0.174 * walk * cos(stride) * side
            if side == -1:
                wrist = mix(wrist, (-0.196, 0.24 + u * 0.12 - 0.23 * turn, 0.165), clearance)
                tilt = tilt * (1 - clearance) - 0.64 * clearance
            tilt = tilt * (1 - typing_hand) - 0.184 * typing_hand
            if point:
                wrist = mix(
                    wrist,
                    V((0.267, 0.334 + 0.012 * (ease(f, 197, 201) - ease(f, 205, 209)), 0.897)) - hip,
                    reach,
                )
                tilt = tilt * (1 - reach)
            wrist.z += 0.074 * sin(pi * reach) + 0.091 * sin(pi * typing_hand) * (1 - reach)
            elbow = joint(shoulder, wrist, 0.317, 0.299, V((side * 0.41, -0.347, -1)))
            link(arm, f, shoulder, elbow)
            link(sleeve, f, elbow, wrist)
            key(hand, f, wrist, Q((1, 0, 0), tilt))
            for j, finger in enumerate(fingers):
                curl = (
                    0.317 * (1 - typing_hand) + (0.102 + 0.233 * (tap if index == j else 0)) * typing_hand
                )
                if point:
                    curl = curl * (1 - reach) + reach * (0.018 if j == 0 else 1.25)
                key(finger, f, None, Q((1, 0, 0), -curl))
            if f >= 239:
                for j in range(3):
                    cap = keys[7 + side * (2 + j), 2]
                    key(
                        cap,
                        f,
                        (cap.location.x, cap.location.y, 0.818 - (0.0045 * tap if j == active else 0)),
                    )


def illuminate():
    lamp("Luz da rua", (0.81, 1.667, 2.33), (-0.13, -0.39, 0.815), (0.135, 0.41, 1), 96, 2.6)
    lamp("Corredor", (-3.32, -0.347, 1.943), (-1.988, 0.26, 1.28), (1, 0.396, 0.123), 85, 1.4)
    lamp("Âmbar", (-0.581, 0.805, 1.308), (-0.386, 0.346, 0.752), (1, 0.435, 0.136), 12, 0.128, "POINT")
    lamp("Rebatimento", (1.731, -1.36, 2.26), (0, 0, 0.87), (0.231, 0.433, 0.916), 43, 2.6)
    lamp("Luz de recorte", (-1.738, -0.968, 2.6), (-0.361, 0.115, 0.715), (0.327, 0.61, 1), 39, 1.61)
    pc = lamp("Brilho do monitor", (0, 0.447, 1.088), (0, -0.22, 1.14), (0.159, 0.654, 1), 0, 0.5)
    for f, w in [(1, 0), (200, 0), (204, 9), (207, 5), (212, 8)]:
        pc.data.energy = w
        pc.data.keyframe_insert(data_path="energy", frame=f)


shots = [
    (
        1,
        "Entrada",
        (-0.744, -0.584, 1.13),
        (-0.529, -0.561, 1.24),
        (-3.633, 0.153, 1.376),
        (-2.62, 0.16, 1.395),
    ),
    (
        34,
        "Passos",
        (-2.233, -0.646, 0.152),
        (-0.965, -0.626, 0.137),
        (-2.582, 0.141, 0.237),
        (-1.567, 0.16, 0.283),
    ),
    (
        59,
        "O escritório",
        (-2.686, -1.384, 1.361),
        (-1.416, -1.656, 1.455),
        (-1.16, 0.262, 1.324),
        (-0.081, 0.416, 1.326),
    ),
    (106, "Cadeira", (1.984, -0.479, 1.199), (1.663, -0.28, 1.084), (0, 0.148, 1.104), (0, 0.16, 0.866)),
    (
        154,
        "Terminal",
        (0.728, -0.878, 1.495),
        (0.537, -0.698, 1.35),
        (0.082, 0.455, 0.979),
        (0.163, 0.473, 0.963),
    ),
    (
        190,
        "Contato",
        (0.013, 0.302, 1.002),
        (0.077, 0.299, 0.972),
        (0.245, 0.467, 0.911),
        (0.23, 0.474, 0.922),
    ),
    (
        215,
        "Tela",
        (-0.807, -0.518, 1.39),
        (-0.695, -0.437, 1.334),
        (-0.038, 0.506, 1.074),
        (-0.061, 0.47, 1.099),
    ),
    (
        242,
        "Teclas",
        (0.427, 0.421, 0.942),
        (0.339, 0.19, 1.079),
        (0.058, 0.374, 0.896),
        (0.04, 0.386, 0.883),
    ),
    (
        287,
        "Reflexo",
        (0.64, 0.422, 1.253),
        (0.543, 0.441, 1.294),
        (0.014, 0.034, 1.195),
        (0.012, 0.024, 1.208),
    ),
    (
        323,
        "Madrugada",
        (1.002, -1.477, 1.479),
        (1.252, -2.391, 1.571),
        (0.058, 0.33, 1.151),
        (0.062, 0.241, 1.105),
    ),
]


def camera():
    data = bpy.data.cameras.new("Lente")
    data.sensor_fit = "VERTICAL"
    data.sensor_height = 36
    data.lens = 39
    data.clip_start = 0.012
    cam = obj("Camera", data=data)
    s.camera = cam
    for i, (start, name, p, q, a, b) in enumerate(shots):
        s.timeline_markers.new(name, frame=start)
        end = shots[i + 1][0] - 1 if i + 1 < len(shots) else N
        for f in range(start, end + 1):
            u = (f - start) / (end - start)
            pos = mix(p, q, u)
            target = mix(a, b, u)
            key(cam, f, pos, (target - pos).to_track_quat("-Z", "Y"))


def build():
    office()
    keys = desk()
    illuminate()
    animate(keys)
    camera()
    bpy.ops.object.select_all(action="DESELECT")
    for o in s.objects:
        if o.type == "FONT":
            o.select_set(True)
            bpy.context.view_layer.objects.active = o
    bpy.ops.object.convert(target="MESH")
    bpy.ops.object.select_all(action="DESELECT")
    s.frame_set(346)
    s.render.engine = "BLENDER_EEVEE"
    bpy.context.preferences.filepaths.save_version = 0
    for a in bpy.context.screen.areas:
        if a.type == "VIEW_3D":
            a.spaces.active.region_3d.view_perspective = "CAMERA"
            a.spaces.active.overlay.show_overlays = False
    bpy.ops.wm.save_as_mainfile(filepath=str(out / "turno.blend"), compress=True, copy=True)


build()
