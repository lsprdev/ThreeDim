"""Investigador do ThreeDim. Aplique no Blender em segundo plano sobre uma cópia em memória de turno.blend."""

from itertools import pairwise
from math import asin, atan2, cos, exp, pi, sin, sqrt, tau
from random import Random

import bpy
from mathutils import Quaternion as Q
from mathutils import Vector as V

if not bpy.app.background:
    raise RuntimeError("Use o Blender em segundo plano.")
s = bpy.context.scene
s.frame_set(119)
obs = s.objects
root = obs["Investigador"]
head = obs["Cabeça"]
body = obs["Paletó"]
bpy.data.objects.remove(obs["pele.001"], do_unlink=True)
rng = Random(71)
emotions = ["foco", "surpresa", "sorriso", "duvida", "piscar"]


def mix(a, b, u):
    return a + (b - a) * u


def smooth(v, a, b):
    u = max(0, min(1, (v - a) / (b - a)))
    return u * u * (3 - 2 * u)


def tint(a, b, t):
    return tuple(mix(c, d, t) for c, d in zip(a, b))


def rgb(h):
    return tuple((n / 255) ** 2.2 for n in bytes.fromhex(h)) + (1,)


def paint(name, h, rough=0.55, vertex=False, metal=0, emit=0):
    m = bpy.data.materials.new(name)
    m.diffuse_color = rgb(h)
    if not m.use_nodes:
        m.use_nodes = True
    nodes = m.node_tree.nodes
    shader = nodes.get("Principled BSDF")
    shader.inputs["Roughness"].default_value = rough
    shader.inputs["Metallic"].default_value = metal
    shader.inputs["Base Color"].default_value = rgb(h)
    if emit:
        shader.inputs["Emission Color"].default_value = rgb(h)
        shader.inputs["Emission Strength"].default_value = emit
    if vertex:
        attr = nodes.new("ShaderNodeVertexColor")
        attr.layer_name = "Tom"
        m.node_tree.links.new(attr.outputs["Color"], shader.inputs["Base Color"])
    return m


skin = paint("Mel · pele", "B96F50", 0.59)
tone = paint("Sépia · pigmento", "FFFFFF", 0.57, True)
hair = paint("Café · cabelo", "291D22", 0.58)
grey = paint("Prata · têmporas", "786260")
hairlight = paint("Mecha · castanho", "4A3535")
crease = paint("Dobra quente", "874638", 0.65)
lashes = paint("Cílios", "391E20")
deep = paint("Sombra quente", "3A151B", 0.84)
sclera = paint("Esclerótica", "F8E6D6", 0.3)
iris = paint("Âmbar · íris", "FFFFFF", 0.28, True)
glint = paint("Reflexo", "FFF4DD", 0.16, emit=0.65)
gold = paint("Bronze escovado", "C68549", 0.32, metal=0.67)
piping = paint("Pesponto", "465473", 0.68)
base = rgb("C1805C")
rose = rgb("BB654D")
warm = rgb("A35943")
dark = rgb("453137")


# Coordenadas em milímetros a partir da articulação da cabeça. O rosto olha para +Y.
def mesh(name, vs, fs, material, colors=None, parent=head):
    data = bpy.data.meshes.new(name)
    data.from_pydata([tuple(c * 0.001 for c in v) for v in vs], [], fs)
    data.update()
    data.materials.append(material)
    for f in data.polygons:
        f.use_smooth = True
    if colors:
        attr = data.color_attributes.new(name="Tom", type="BYTE_COLOR", domain="POINT")
        attr.data.foreach_set("color", [v for c in colors for v in c])
        data.color_attributes.active_color = attr
    o = bpy.data.objects.new(name, data)
    s.collection.objects.link(o)
    o.parent = parent
    return o


def surface(name, material, nu, nv, point, *, color=None, wrap=False, flip=False, keys=(), parent=head):
    width = nu if wrap else nu + 1
    uv = [(i / nu, j / nv) for j in range(nv + 1) for i in range(width)]
    faces = []
    for j in range(nv):
        for i in range(nu):
            a, b = j * width + i, j * width + (i + 1) % width
            f = (a, a + width, b + width, b)
            faces.append(f[::-1] if flip else f)
    verts = [point(u, v, "") for u, v in uv]
    ob = mesh(
        name,
        verts,
        faces,
        material,
        [color(u, v, p) for (u, v), p in zip(uv, verts)] if color else None,
        parent,
    )
    if keys:
        ob.shape_key_add(name="Base")
        for channel in keys:
            key = ob.shape_key_add(name=channel, from_mix=False)
            key.data.foreach_set("co", [c * 0.001 for u, v in uv for c in point(u, v, channel)])
    return ob


def ell(name, m, p, r, parent=head):
    def point(u, v, e):
        a, b = tau * u, pi * (v - 0.5)
        return (p[0] + r[0] * cos(a) * cos(b), p[1] + r[1] * sin(a) * cos(b), p[2] + r[2] * sin(b))

    return surface(name, m, 24, 14, point, wrap=True, flip=True, parent=parent)


def stroke(name, m, fn, radius, n=22, keys=(), parent=head):
    def point(u, v, e):
        a = tau * u
        center = V(fn(v, e))
        d = (V(fn(min(1, v + 0.001), e)) - V(fn(max(0, v - 0.001), e))).normalized()
        up = V((0, 1, 0)) if abs(d.y) < 0.92 else V((1, 0, 0))
        a1 = d.cross(up).normalized()
        a2 = d.cross(a1)
        return center + radius(v) * (a1 * cos(a) + a2 * sin(a))

    return surface(name, m, 7, n, point, wrap=True, flip=True, keys=keys, parent=parent)


# Perfil do crânio, têmporas, maçãs do rosto, ângulo mandibular e queixo.
rows = [
    (-120, 0.3, 44, 43),
    (-117, 22, 71, -3),
    (-111, 36, 90, -27),
    (-101, 51, 98, -46),
    (-84, 65, 99, -62),
    (-68, 73, 99, -73),
    (-48, 77, 101, -83),
    (-28, 83, 104, -92),
    (-9, 84, 104, -100),
    (8, 83, 105, -107),
    (29, 86, 109, -111),
    (52, 87, 107, -111),
    (73, 82, 100, -104),
    (94, 73, 87, -92),
    (115, 54, 63, -72),
    (129, 33, 36, -44),
    (135, 1, 0, -2),
]


def profile(z):
    i = next((i for i in range(len(rows) - 1) if z <= rows[i + 1][0]), len(rows) - 2)
    a, b, c, d = rows[max(i - 1, 0)], rows[i], rows[i + 1], rows[min(i + 2, len(rows) - 1)]
    t = (z - b[0]) / (c[0] - b[0])
    return tuple(
        b[k]
        + 0.5
        * t
        * (
            c[k]
            - a[k]
            + t * (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k] + t * (3 * (b[k] - c[k]) + d[k] - a[k]))
        )
        for k in (1, 2, 3)
    )


def g(x, z, u, v, w, h):
    return exp(-(((x - u) / w) ** 2) - ((z - v) / h) ** 2)


def relief(x, z):
    a = abs(x)
    orbit = g(a, z, 35, 3, 24, 16)
    cheek = g(a, z, 50, -25, 27, 18)
    arch = g(a, z, 32, 21, 27, 10)
    jaw = g(a, z, 0, -99, 27, 12)
    lip = g(a, z, 0, -62, 30, 15)
    nose = (
        10 * g(a, z, 0, -14, 11, 31)
        + 18 * g(a, z, 0, -30, 13, 11)
        + 9 * g(a, z, 14, -34, 6.6, 7)
        + 4 * g(a, z, 0, -40, 5, 6)
    )
    return (
        nose
        - 2.5 * orbit
        + 3.2 * cheek
        + 4 * arch
        + 3 * jaw
        + 6 * lip
        - 3 * g(a, z, 0, -82, 22, 6)
        + 1.8 * g(a, z, 4, -49, 3, 8)
        - 2 * g(a, z, 21 - 0.45 * (z + 42), -53, 4, 15)
        - 4 * g(a, z, 57, -52, 18, 21)
    )


def face(x, z):
    w, front, back = profile(z)
    a = sqrt(max(0, 1 - (x / w) ** 2))
    return (back + front) * 0.5 + (front - back) * 0.5 * a**0.83 + relief(x, z) * a**0.4


def skull(u, v, e):
    a = tau * (u - 0.5)
    z = -120 + 255 * v
    w, front, back = profile(z)
    x = w * sin(a)
    c = cos(a)
    y = face(x, z) if c > 0 else (back + front) * 0.5 + (front - back) * 0.5 * c
    return x, y, z


def complexion(u, v, p):
    x, _, z = p
    a = abs(x)
    c = tint(base, rose, min(0.85, 0.72 * g(a, z, 44, -30, 25, 19) + 0.9 * g(a, z, 0, -31, 19, 14)))
    c = tint(c, dark, 0.56 * g(a, z, 36, 4, 27, 17) + 0.18 * g(a, z, 0, -40, 18, 6))
    shave = smooth(z, -58, -89) * 0.81 + smooth(a, 37, 65) * smooth(z, -11, -60) * 0.33
    c = tint(c, dark, max(shave, 0.5 * g(a, z, 11, -54, 20, 7)))
    c = tint(c, warm, 0.6 * smooth(z, 48, 93))
    speck = rng.uniform(-0.045, 0.045) + rng.uniform(-0.16, 0.13) * shave
    return tuple(t * (1 + speck) for t in c[:3]) + (1,)


surface("Rosto · Miguel", tone, 144, 102, skull, color=complexion, wrap=True)
for side in [-1, 1]:
    # Concha, hélice da orelha, lóbulo e trago.
    ell("Orelha", skin, (side * 83, -4, -16), (14, 13, 32))
    ell("Concha", crease, (side * 89, 5, -13), (7, 4, 19))
    stroke(
        "Hélice",
        skin,
        lambda t, e, side=side: (
            side * (86 + 10 * sin(t * 4.8 - 0.7)),
            4 + 3 * sin(t * pi),
            -12 + 25 * cos(t * 4.8 - 0.7),
        ),
        lambda t: 3.4 * sin(pi * t) ** 0.34,
    )
    stroke(
        "Anti-hélice",
        skin,
        lambda t, e, side=side: (side * (87 + 4 * sin(t * pi)), 8, -22 + 26 * t),
        lambda t: 2.1 * sin(pi * t) ** 0.4,
    )
    ell("Trago", skin, (side * 84, 11, -17), (4, 4, 8))

    # Narinas inclinadas com a sombra recuada sob a ponta.
    def naris(u, v, e, side=side):
        x = side * (10 + 4.5 * cos(tau * u) * v)
        z = -38 + 1.9 * sin(tau * u) * v + 0.36 * (abs(x) - 10)
        return x, face(x, z) + 0.65, z

    surface("Narina", deep, 24, 4, naris, wrap=True, flip=side > 0)

    # A esclera, a íris e a pupila seguem a mesma superfície curva.
    def cornea(a, z):
        return (
            face(a, z)
            + 0.25
            + 6.15 * max(0, sin(pi * (a - 16) / 38)) ** 0.85 * max(0, 1 - ((z - 2) / 14.5) ** 2)
        )

    def white(u, v, e, side=side):
        a = 16 + 38 * u
        z = 2 + (v - 0.5) * 24 * sin(pi * u) ** 0.65 + 1.3 * (2 * u - 1)
        return side * a, cornea(a, z), z

    surface("Olho", sclera, 36, 16, white, flip=side < 0)

    def disc(u, v, e, side=side):
        a = 33.6 + 8.2 * v * cos(tau * u)
        z = 2 + 8.0 * v * sin(tau * u)
        return side * a, cornea(a, z) + 0.25, z

    def fleck(u, v, p):
        if v <= 0.48:
            return rgb("150F19")
        if v >= 0.92:
            return rgb("38242A")
        return tint(
            rgb("5B3923"),
            rgb("CF9750"),
            (0.33 + 0.18 * sin(28 * tau * u) + rng.uniform(-0.16, 0.16)) * (1 - 0.52 * sin(tau * u)),
        )

    surface("Íris", iris, 56, 17, disc, color=fleck, wrap=True, flip=side > 0)
    for a, z, r in [(34 + side * 3, 5, 1.36), (34 - side * 3.8, -1, 0.56)]:
        ell("Brilho", glint, (a * side, cornea(a, z) + 0.45, z), (r, 0.44 * r, r))

    def border(t, e, upper, side=side):
        w = max(0, sin(pi * t)) ** 0.84
        amplitude = {
            "foco": (3.45, 3.15),
            "surpresa": (10.6, 6.4),
            "sorriso": (5.0, 2.1),
            "duvida": (7.6, 4.2) if side > 0 else (3.4, 2.25),
            "piscar": (-1.1, 1.1),
        }.get(e, (6.4, 4.95))
        return 2 + 1.35 * (2 * t - 1) + w * (amplitude[0] if upper else -amplitude[1])

    for upper in (True, False):
        k = 1 if upper else -1

        def lid(u, v, e, side=side, upper=upper, k=k):
            a = 16 + 38 * u + (2 * u - 1) * v * 13
            z = mix(border(u, e, upper), 2 + k * (7 + 13 * sin(pi * u)) + 1.35 * (2 * u - 1), v)
            surface_y = face(a, z)
            y = cornea(a, z) + 1.38 + 1.3 * sin(v * pi)
            y = mix(y, surface_y - 0.55, max(smooth(v, 0.47, 0.93), smooth(abs(a - 35), 15, 23)))
            return side * a, y, z

        def lid_tone(u, v, p):
            return tint(rgb("AC654B"), complexion(u, v, p), smooth(v, 0, 0.48))

        surface("Pálpebra", tone, 34, 10, lid, color=lid_tone, flip=side * k < 0, keys=emotions)

        def lash(t, e):
            x, y, z = lid(t, 0, e)
            return x, y + 0.1, z

        stroke(
            "Linha dos cílios",
            lashes if upper else crease,
            lash,
            lambda t, upper=upper: (1.09 if upper else 0.4) * sin(t * pi) ** 0.52,
            32,
            emotions,
        )

        def fold(t, e):
            x, y, z = lid(t, 0.34, e)
            return x, y + 0.08, z

        stroke("Sulco orbital", crease, fold, lambda t: 0.42 * sin(t * pi) ** 1.4, 24, emotions)

    def brow(t, e, side=side):
        a = 12 + 51 * t
        offset = {
            "foco": -9 + 13 * t,
            "surpresa": 9 - 3 * t,
            "duvida": (12 - 6 * t if side > 0 else -7 + 9 * t),
            "sorriso": 2 + 1.5 * side,
        }.get(e, 0)
        z = 20 + 7.5 * sin(pi * t) - 6 * t + offset + side * 0.75
        return side * a, face(a, z) + 2, z

    def brow_strip(t, v, e):
        x, _, z = brow(t, e)
        w = (1 - t**3) ** 0.72 * (3.1 + 1.75 * sin(pi * t)) * min(1, 0.52 + 7 * t)
        z += w * (2 * v - 1)
        return x, face(x, z) + 0.8 + 1.5 * sin(v * pi), z

    surface("Sobrancelha", hair, 32, 7, brow_strip, flip=side < 0, keys=emotions[:-1])
    for j in range(6):

        def hairline(t, e, j=j):
            return brow_strip(t * 0.96, 0.13 + j * 0.147 + 0.09 * sin(7 * t + j), e)

        stroke(
            "Pelos da sobrancelha",
            hairlight if j % 3 == 0 else hair,
            hairline,
            lambda t: 0.49 * sin(pi * t) ** 0.45,
            20,
            emotions[:-1],
        )


# Desenho dos lábios com abertura, arco do cupido e cantos independentes.
def lips(t, e, upper):
    w = max(0, 1 - t * t) ** 0.66
    x = t * {"sorriso": 32, "surpresa": 23, "foco": 26}.get(e, 28)
    z = (
        -65
        - 1.7 * t * t
        + {"foco": -1.9 * t * t, "sorriso": 8.5 * t * t + 1.8 * t, "duvida": 4 * t, "surpresa": -2}.get(
            e, 0
        )
    )
    aperture = {"surpresa": 15.4, "sorriso": 5.4, "duvida": 1.2, "foco": 0.42}.get(e, 1.0)
    z += aperture * w * (0.27 if upper else -0.73)
    return x, z


for upper in (True, False):

    def lip(u, v, e, upper=upper):
        t = 2 * u - 1
        x, z = lips(t, e, upper)
        w = max(0, 1 - t * t) ** 0.65
        dz = (5.6 + 1.6 * exp(-(((abs(t) - 0.25) / 0.18) ** 2)) - 1.5 * t * t) if upper else -7.6
        z += dz * w * v
        return x, face(x, z) + w * (2.3 + 2.4 * sin(v * pi)) - v * v * 3.6, z

    surface(
        "Lábio",
        tone,
        44,
        10,
        lip,
        color=lambda u, v, p, upper=upper: tint(rgb("883F36" if upper else "B36153"), base, v**2),
        flip=not upper,
        keys=emotions[:-1],
    )


def opening(u, v, e):
    x, a = lips(2 * u - 1, e, False)
    _, b = lips(2 * u - 1, e, True)
    z = mix(a - 1, b + 1, v)
    return x, face(x, z) + 0.65, z


surface("Boca", deep, 46, 8, opening, keys=emotions[:-1])


def teeth(u, v, e):
    x, y, z = opening(u, v, e)
    m = 0.01 if e not in ("sorriso", "surpresa") else 0.69 if e == "sorriso" else 0.23
    x, y, z = opening(0.12 + 0.76 * u, v * m + 1 - m, e)
    return x, y + (0.35 if e in ("sorriso", "surpresa") else -0.75), z


surface("Incisivos", sclera, 38, 3, teeth, keys=emotions[:-1])


# Corte curto penteado para trás, mechas prateadas e barba de fim de turno.
def hairline_z(a):
    return (
        61
        + 7 * sin(5 * a + 0.3)
        - 28 * abs(sin(a)) ** 2
        - 65 * smooth(abs(a), 1.05, 2.58)
        + 4 * sin(3 * a + 0.3)
    )


def cap(a, t):
    z = mix(hairline_z(a), 134.9, t)
    x, y, z = skull(0.5 + a / tau, (z + 120) / 255, "")
    return (
        x * (1.009 + 0.05 * smooth(t, 0, 0.17)),
        y * (1.009 + 0.055 * smooth(t, 0, 0.18)),
        z + 1 + 7.5 * sin(pi * t),
    )


surface("Cabelo", hair, 90, 20, lambda u, v, e: cap(tau * (u - 0.5), v), wrap=True)
for side in [-1, 1]:
    for i in range(25):
        a = side * (0.02 + 3.1 * i / 25)

        def strand(t, e, side=side, a=a):
            x, y, z = cap(a + 0.5 * sin(pi * t) * side * 0.38 + 0.49 * t, t)
            return x * 1.01, y * 1.005, z - 0.6

        stroke(
            "Ondas",
            hairlight if i % 4 == 0 else hair,
            strand,
            lambda t, i=i: (3.9 + 1.4 * sin(i * 6)) * sin(t * pi) ** 0.6,
            20,
        )
    for i in range(9):
        a = side * (1.05 + i * 0.04)

        def temple(t, e, side=side, a=a):
            x, y, z = cap(a + side * t * 0.59, t * 0.44)
            return x * 1.03, y * 1.028, z

        stroke("Têmpora", grey if i % 3 == 0 else hairlight, temple, lambda t: 1.03 * sin(pi * t) ** 0.48)

    # Costeletas e bigode recortado.
    def sideburn(u, v, e, side=side):
        a = side * (1.12 + u * (0.13 + 0.33 * v) - 0.16 * v)
        x, y, z = skull(0.5 + a / tau, (106 + 74 * v + 8 * u) / 255, "")
        return x * 1.023, y * 1.023, z

    surface("Costeleta", hair, 10, 9, sideburn, flip=side < 0)

    def whisker(u, v, e, side=side):
        t = 0.014 + u * 1.07
        x = side * (t * (29 if e == "sorriso" else 26) + 3.5 * (1 - v) * u)
        _, lower = lips(t * 0.93, e, True)
        z = mix(lower + 4.3 - 5.5 * t**4, -47 - (4 if e == "sorriso" else 8.7) * t - 3.8 * t**5, v)
        return x, face(x, z) + 0.4 + 2.6 * sin(v * pi) ** 0.7 * sin(u * pi) ** 0.44, z

    surface("Bigode", hair, 32, 8, whisker, flip=side < 0, keys=emotions[:-1])
    for j in range(20):

        def moustache(t, e, j=j):
            x, y, z = whisker((j + 0.45) / 22 + 0.085 * t, 1 - t, e)
            return x, y + 0.4, z

        stroke(
            "Fios",
            hairlight if j % 3 == 0 else hair,
            moustache,
            lambda t: 0.68 * sin(pi * t) ** 0.4,
            7,
            emotions[:-1],
        )

for ob in root.children_recursive:
    if ob.type == "MESH" and ob.data.materials[0].name == "pele":
        ob.data.materials[0] = skin

# Apoio interno do chapéu. A frente da aba sobe para liberar os olhos.
socket = bpy.data.objects.new("Encaixe do chapéu", None)
s.collection.objects.link(socket)
socket.parent = head
socket.location = (0, 0, 0.011)
socket.rotation_euler.x = 0.113
socket.scale = (0.925,) * 3
obs["Chapéu"].parent = socket

# Gola de camisa, gravata e lapelas com espessura e pesponto, inclusive sem o lenço.
for name in ["casaco.001", "casaco.002", "lapela", "lapela.001"]:
    bpy.data.objects.remove(obs[name], do_unlink=True)
lapel = bpy.data.materials["lapela"]
cloth = bpy.data.materials["casaco"]
ivory = paint("Camisa de linho", "D5C0A1", 0.87)
wine = paint("Gravata de seda", "9B4734", 0.43)
# O corte acompanha as seções do paletó, inclusive na dobra do peito.
cut = [
    (120, 157, 120),
    (250, 156, 116),
    (390, 185, 134),
    (472, 206, 112),
    (493, 195, 99),
    (532, 102, 71),
    (541, 83, 64),
    (565, 78, 66),
]


def chest(x, z):
    i = next(i for i in range(1, len(cut)) if cut[i][0] >= z)
    az, ax, ay = cut[i - 1]
    bz, bx, by = cut[i]
    t = (z - az) / (bz - az)
    return mix(ay, by, t) * max(0.06, 1 - abs(x / mix(ax, bx, t)) ** (2 / 0.79)) ** (0.79 / 2)


def cloth_panel(name, m, side, lo, hi, width, altitude, parent):
    def point(u, v, e):
        z = mix(lo, hi, v)
        a, b = width(v)
        x = side * mix(a, b, u)
        return x, chest(x, z) + altitude + 1.65 * sin(pi * u), z

    surface(name, m, 14, 44, point, flip=side < 0, parent=parent)
    return point


shirt = bpy.data.objects.new("Camisa", None)
s.collection.objects.link(shirt)
shirt.parent = body


def band(u, v, e):
    a = tau * u
    return (67 + 7 * (1 - v)) * sin(a), (71 + 5 * (1 - v)) * cos(a), 507 + 54 * v + 6 * sin(a) ** 2


surface("Gola", ivory, 48, 6, band, wrap=True, parent=shirt)
nail = paint("Unha", "C58977")
cloth_panel("Peitilho", ivory, 1, 288, 554, lambda t: (-68 * t, 68 * t), 3, shirt)
cloth_panel("Gravata", wine, 1, 284, 488, lambda t: (-15 * min(1, 4 * t), 15 * min(1, 4 * t)), 6, shirt)
cloth_panel("Nó", wine, 1, 484, 547, lambda t: (-12 - 11 * t, 12 + 11 * t), 8, shirt)
for side in [-1, 1]:
    cloth_panel(
        "Colarinho",
        ivory,
        side,
        455,
        557,
        lambda t: (39 - 36 * t, 39 + 74 * t * (1 - t) + 32 * t),
        11,
        shirt,
    )

    def outline(t):
        return 84 * t, 84 * t + min(61, 108 * t) * (
            1 - 0.52 * smooth(t, 0.76, 0.84) + 0.12 * smooth(t, 0.84, 0.845) - 0.22 * smooth(t, 0.87, 1)
        )

    edge = cloth_panel("Lapela", lapel, side, 227, 515, outline, 7, body)
    stroke(
        "Costura",
        piping,
        lambda t, e, edge=edge: edge(0.85, t, ""),
        lambda t: 1.3 * sin(pi * t) ** 0.28,
        42,
        parent=body,
    )
    for ob in [
        obs["Manga" if side < 0 else "Manga.001"],
        obs["Antebraço" if side < 0 else "Antebraço.001"],
        obs["Coxa" if side < 0 else "Coxa.001"],
        obs["Perna" if side < 0 else "Perna.001"],
    ]:
        textile = next(c for c in ob.children if c.name.startswith(("casaco", "terno")))
        for vertex in textile.data.vertices:
            x, y, z = vertex.co
            a = atan2(x, y)
            factor = (
                1
                + 0.037 * sin(z * 92 + 2.4 * sin(2 * a) + side) * (0.45 + 0.55 * sin(z * 17) ** 2)
                + 0.013 * sin(7 * a + z * 32)
            )
            vertex.co.x *= factor
            vertex.co.y *= factor
    for i in range(3):
        ell(
            "Botão de punho",
            gold,
            (side * 45, 0, 207 + 18 * i),
            (3, 6, 6),
            obs["Antebraço" if side < 0 else "Antebraço.001"],
        )


# O dorso afina em direção aos dedos. Os quatro tendões sobem em direção às articulações.
def mao(side):
    hand = obs["Mão" if side < 0 else "Mão.001"]
    for old in list(hand.children):
        if old.type == "MESH":
            bpy.data.objects.remove(old, do_unlink=True)

    def palma(u, v, e):
        a, t = tau * u, pi * v
        y = 41 - 60 * cos(t)
        k = sin(t) ** 0.62
        x = (42 + 9 * smooth(y, 8, 56)) * k * cos(a)
        z = (24 - 8 * smooth(y, 21, 93)) * k * sin(a) - 1
        if z > 0:
            for i in range(4):
                d = (x - (i - 1.5) * (16 + 8 * smooth(y, 16, 76))) / 7.2
                z += (1.4 + 2.9 * exp(-(((y - 76) / 10) ** 2))) * exp(-d * d) * sin(a) * k
        return x, y, z

    def cor(u, v, p):
        y = p[1]
        return tint(base, rose, 0.23 + 0.48 * exp(-(((y - 76) / 10) ** 2)))

    surface("Dorso", tone, 48, 24, palma, wrap=True, color=cor, parent=hand)

    def polegar(u, v, e):
        a = tau * u
        r = (22 - 10 * smooth(v, 0.12, 0.9)) * sin(pi * v) ** 0.44
        return (-side * (25 + 40 * v) + r * cos(a), 8 + 85 * v, -4 - 20 * v + r * sin(a))

    surface("Polegar", skin, 24, 16, polegar, wrap=True, parent=hand)

    def unha_polegar(u, v, e):
        # A unha acompanha o afunilamento da ponta, inclusive nas vistas laterais.
        a = pi / 2 + side * (0.94 + 1.26 * (u - 0.5))
        t = 0.82 + (v - 0.5) * (0.155 - 0.068 * (2 * u - 1) ** 4)
        x, y, z = polegar(a / tau, t, e)
        return x + 0.44 * cos(a), y, z + 0.44 * sin(a)

    surface("Unha do polegar", nail, 12, 10, unha_polegar, flip=side < 0, parent=hand)

    for j in range(4):
        n = j + (4 if side > 0 else 0)
        finger = obs["Dedo" if n == 0 else f"Dedo.{n:03}"]
        modelar_dedo(finger)


def modelar_dedo(finger):
    length = max(c.location.y for c in finger.children) * 1000
    for old in list(finger.children):
        bpy.data.objects.remove(old, do_unlink=True)

    # O centro da polpa continua no pivô medido pelo teste de digitação.
    def perfil(y):
        if y >= length:
            return sqrt(max(0, 81 - (y - length) ** 2)), -13
        t = y / length
        raio = 11.25 - 2.25 * smooth(t, 0.4, 1) + 1.05 * exp(-(((t - 0.44) / 0.08) ** 2))
        return raio * (0.01 + 0.99 * smooth(y, -18, -3)), 2 * sin(pi * max(t, 0)) - 13 * smooth(t, 0.41, 1)

    secoes = (
        [-18, -15, -11, -8, 0]
        + [length * i / 24 for i in range(1, 25)]
        + [length + 9 * sin(i * pi / 24) for i in range(1, 13)]
    )

    def falange(u, v, e):
        a = tau * u
        y = secoes[round(v * (len(secoes) - 1))]
        r, z = perfil(y)
        return r * cos(a), y - length, 13 + z + r * sin(a)

    def tom(u, v, p):
        k = (p[1] + length) / length
        return tint(base, rose, 0.24 + 0.4 * exp(-(((k - 0.44) / 0.12) ** 2)) + 0.34 * smooth(k, 0.75, 1))

    dedo = surface("Falange", tone, 20, len(secoes) - 1, falange, wrap=True, color=tom, parent=finger)
    dedo.location = (0, length / 1000, -0.013)

    def lamina(u, v, e):
        ang = (u - 0.5) * 1.33
        y = length - 4 + (v - 0.5) * (13 - 5 * (2 * u - 1) ** 4)
        r, z = perfil(y)
        return r * sin(ang), y, z + (r + 0.62) * cos(ang)

    surface("Unha", nail, 12, 10, lamina, flip=True, parent=finger)
    for t in (0.414, 0.465, 0.736):

        def vinco(u, e, t=t):
            a = (u - 0.5) * 1.33
            y = length * t + 0.55 * cos(pi * u * 2)
            r, z = perfil(y)
            return r * sin(a), y, z + (r + 0.07) * cos(a)

        stroke("Dobra da falange", crease, vinco, lambda u: 0.26 * sin(pi * u) ** 0.4, 10, parent=finger)


for lado in (-1, 1):
    mao(lado)


def node(name, side):
    return obs[name + (".001" if side > 0 else "")]


def pose(ob, f, pos=None, rotation=None, stretch=None):
    if pos is not None:
        ob.location = pos
        ob.keyframe_insert(data_path="location", frame=f)
    if rotation is not None:
        ob.rotation_mode = "QUATERNION"
        if ob.rotation_quaternion.dot(rotation) < 0:
            rotation = -rotation
        ob.rotation_quaternion = rotation
        ob.keyframe_insert(data_path="rotation_quaternion", frame=f)
    if stretch is not None:
        ob.scale.z = stretch
        ob.keyframe_insert(data_path="scale", frame=f)


def solve(a, b, l1, l2, hint):
    line = b - a
    d = line.length
    axis = line.normalized()
    reach = min(d, l1 + l2 - 0.00001)
    dist = (l1 * l1 + reach * reach - l2 * l2) / (2 * reach)
    bend = (hint - axis * hint.dot(axis)).normalized()
    return a + dist * axis + bend * sqrt(max(0, l1 * l1 - dist * dist))


def limb(a, b, c, proximal, distal, l1, l2, f):
    pose(proximal, f, a, (b - a).to_track_quat("Z", "Y"), (b - a).length / l1)
    pose(distal, f, b, (c - b).to_track_quat("Z", "Y"), (c - b).length / l2)


def finger_at(side, i):
    n = i + (4 if side > 0 else 0)
    return obs["Dedo" if not n else f"Dedo.{n:03}"]


def adjust(f, side):
    hip = root.location
    yaw = root.rotation_quaternion
    shoe = node("Sapato", side)
    ankle = shoe.location.copy()
    rotation = shoe.rotation_quaternion.copy()
    # A virada acontece em dois apoios sucessivos. O pé plantado mantém posição e orientação no mundo.
    if f >= 85:
        if side > 0:
            u = smooth(f, 85, 97)
            foot = V((-0.705, 0.059, 0.098)).lerp(V((0.131, 0.264, 0.098)), u)
            lift = 0.103
        else:
            u = smooth(f, 97, 116)
            foot = V((-0.235, 0.269, 0.098)).lerp(V((-0.131, 0.182, 0.098)), u)
            lift = 0.068
        foot.z += lift * sin(pi * u)
        ankle = yaw.inverted() @ (foot - hip)
        rotation = yaw.inverted() @ Q((0, 0, 1), -pi * 0.5 * (1 - u) - side * 0.085)
    leg = V((0.094 * side, 0, 0))
    thigh = node("Coxa", side)
    shin = node("Perna", side)
    hint = V((side * (0.106 - 0.31 * (smooth(f, 58, 68) - smooth(f, 103, 119))), 1, 0.021))
    knee = solve(leg, ankle, 0.45, 0.451, hint)
    limb(leg, knee, ankle, thigh, shin, 0.45, 0.451, f)
    pose(shoe, f, ankle, rotation)
    hand = node("Mão", side)
    wrist = hand.location.copy()
    arm = node("Manga", side)
    forearm = node("Antebraço", side)
    if side > 0 and 163 <= f <= 224:
        # O punho rola para deixar os outros dedos recolhidos, acima do teclado.
        # O indicador acompanha os doze milímetros de curso do botão.
        u = smooth(f, 163, 197) - smooth(f, 209, 224)
        roll = Q((0, 1, 0), -0.67)
        target = V((0.231, 0.927 + obs["botão"].location.y - 0.0165 - 0.009, 0.878))
        target -= roll @ V((-0.036, 0.082 + 0.078, -0.019))
        start = V((0.231, 0.17, 0.743)) if f < 200 else V((0.202, 0.23, 0.936))
        wrist = start.lerp(target, u) - hip
        wrist.y -= 0.046 * sin(pi * u)
        wrist.z += (0.112 if f < 200 else 0.022) * sin(pi * u)
        pose(hand, f, rotation=Q((1, 0, 0), -0.736 if f < 200 else -0.15).slerp(roll, u))
        for j in range(4):
            finger = finger_at(side, j)
            pose(finger, f, rotation=Q((1, 0, 0), -mix(0.317, (0, 0.65, 0.78, 0.86)[j], u)))
    begin = 224 if side > 0 else 186
    if f >= begin:
        u = smooth(f, begin, 239 if side > 0 else 220)
        wrist = V((0.202, 0.23, 0.936) if side > 0 else (-0.231, 0.17, 0.743)) - hip
        start = 244 if side > 0 else 239
        tick = (f - start) % 10
        pressure = sin(pi * min(1, tick / 5)) ** 2 if f >= 239 else 0
        active = ((f - start) // 10) % 3
        x = side * (0.111 - 0.006 * cos(tau * ((f - start) / 10 - 0.25) / 3))
        wrist = wrist.lerp(V((x, 0.312, 0.911 - 0.005 * pressure)) - hip, u)
        tilt = 0.184
        if side < 0:
            wrist.z += 0.126 * sin(pi * u)
            wrist.y -= 0.048 * sin(pi * u)
        pose(hand, f, rotation=Q((1, 0, 0), -mix(0.15 if side > 0 else 0.736, tilt, u)))
        for j in range(4):
            finger = finger_at(side, j)
            length = max(c.location.y for c in finger.children)
            n = j if side > 0 else 3 - j
            down = pressure if n == active else 0
            # A falange gira até a ponta do dedo tocar a tecla que está descendo.
            goal = 0.8295 - 0.0045 * down + 0.009 + 0.011 * (1 - min(1, down * 1.65))
            z = wrist.z + hip.z - 0.082 * sin(tilt) - 0.006 * cos(tilt)
            angle = (
                asin(max(-1, min(1, (z - goal) / sqrt(length**2 + 0.013**2)))) - atan2(0.013, length) - tilt
            )
            pose(finger, f, rotation=Q((1, 0, 0), -mix(0.317, angle, u)))
    shoulder = arm.location.copy()
    elbow = solve(shoulder, wrist, 0.317, 0.299, V((side * 0.41, -0.347, -1)))
    limb(shoulder, elbow, wrist, arm, forearm, 0.317, 0.299, f)
    pose(hand, f, wrist)


for frame in range(1, 361):
    s.frame_set(frame)
    for side in (-1, 1):
        adjust(frame, side)


# Testes em coordenadas do cenário original.
def bottom(ob):
    return min((ob.matrix_world @ v.co).z for v in ob.data.vertices)


gaps = []
typing_errors = []
press = []
for f in range(1, 361):
    s.frame_set(f)
    gaps.append(min(bottom(obs["sola"]), bottom(obs["sola.001"])))
    if 197 <= f <= 209:
        finger = finger_at(1, 0)
        tip = max(finger.children, key=lambda o: o.location.y)
        press.append(
            max((tip.matrix_world @ v.co).y for v in tip.data.vertices)
            - (0.927 + obs["botão"].location.y - 0.0165)
        )
    for side in [-1, 1]:
        start = 244 if side > 0 else 239
        if f >= 239 and (f - start) % 10 in (2, 3):
            n = ((f - start) // 10) % 3
            finger = finger_at(side, n if side > 0 else 3 - n)
            tip = max(finger.children, key=lambda o: o.location.y)
            x, y, z = tip.matrix_world.translation
            typing_errors.append(
                (
                    abs(x - side * (0.066 + 0.033 * n)),
                    abs(y - 0.454),
                    abs(bottom(tip) - (0.8295 - 0.0045 * sin(pi * 2 / 5) ** 2)),
                )
            )
print(
    "MEDIDAS",
    min(gaps),
    max(gaps),
    min(press),
    max(press),
    len(typing_errors),
    [max(a) for a in zip(*typing_errors)],
)

if max(abs(h) for h in gaps) > 0.0002 or max(abs(h) for h in press) > 0.0002:
    raise ValueError("Verifique o contato com o piso ou com o botão.")
if any(dx > 0.012 or dy > 0.012 or dz > 0.0002 for dx, dy, dz in typing_errors):
    raise ValueError("A ponta do dedo saiu da área da tecla.")
s.frame_set(156)
if abs(bottom(obs["terno"]) - 0.473) > 0.002:
    raise ValueError("Confira o apoio no assento.")

# As chaves faciais ficam editáveis na cópia local. O Studio aplica os mesmos
# pesos por personagem e não precisa de um GLB para cada reação.
poses = {
    "duvida": [(1, 0), (31, 0.86), (59, 0.9), (84, 0)],
    "foco": [(68, 0), (98, 0.7), (176, 0.82), (198, 0), (237, 0), (258, 0.76), (303, 0.74), (325, 0)],
    "surpresa": [(199, 0), (211, 1), (223, 0.9), (239, 0)],
    "sorriso": [(307, 0), (337, 0.78), (360, 0.74)],
    "piscar": [
        (n + f, v) for n in (16, 74, 138, 190, 232, 302, 352) for f, v in [(-2, 0), (0, 1), (1, 1), (4, 0)]
    ],
}
for ob in head.children_recursive:
    if ob.type != "MESH" or not ob.data.shape_keys:
        continue
    for key in list(ob.data.shape_keys.key_blocks)[1:]:
        track = poses[key.name]
        if key.name != "piscar" and "piscar" in ob.data.shape_keys.key_blocks:
            # Conserve o fechamento completo mesmo com a sobrancelha levantada.
            def weight(f, track=track):
                w = track[0][1]
                for (a, x), (b, y) in pairwise(track):
                    w += (y - x) * smooth(f, a, b)
                return w

            times = dict(poses["piscar"])
            track = [
                (f, weight(f) * (1 - times.get(f, 0))) for f in sorted({n for n, _ in track} | times.keys())
            ]
        for f, value in track:
            key.value = value
            key.keyframe_insert(data_path="value", frame=f)
# A câmera de retrato só existe no arquivo de estudo.
cam = bpy.data.cameras.new("Retrato · 52 mm")
portrait = bpy.data.objects.new("Retrato · Miguel", cam)
s.collection.objects.link(portrait)
portrait.parent = head
for f, point, lens in [
    (1, (0.198, 0.63, 0.005), 52),
    (71, (0.198, 0.63, 0.005), 52),
    (116, (0.255, 0.321, 0.051), 34),
]:
    portrait.location = point
    portrait.rotation_euler = (V((0, 0.042, 0.003)) - portrait.location).to_track_quat("-Z", "Y").to_euler()
    cam.lens = lens
    portrait.keyframe_insert(data_path="location", frame=f)
    portrait.keyframe_insert(data_path="rotation_euler", frame=f)
    cam.keyframe_insert(data_path="lens", frame=f)
light = obs["Brilho do monitor"].data
for f, value in [(204, 1.8), (207, 0.8), (212, 1.4)]:
    light.energy = value
    light.keyframe_insert(data_path="energy", frame=f)
cam.clip_start = 0.015
s.camera = portrait
for marker in s.timeline_markers:
    marker.camera = None
s.frame_set(1)
