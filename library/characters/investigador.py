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
emotions = [
    "foco",
    "surpresa",
    "sorriso",
    "duvida",
    "tristeza",
    "raiva",
    "medo",
    "alegria",
    "choro",
    "cansaco",
    "piscar",
]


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


# Pigmentos, proporções e traços variam independentemente do figurino.
identidade = globals().get("identidade", "miguel")
paletas = {
    # pele, rubor, sombra, sulco, sobrancelha, luz, íris, lábio
    "miguel": ("BC7956", "B4604B", "864535", "7D4236", "291D22", "4A3535", "BB8541", "9F5142"),
    "lara": ("794332", "903F38", "542B2B", "4C292A", "281C24", "4E3031", "86432C", "883D42"),
    "ayumi": ("E4A27B", "D67B63", "A3604F", "AC5843", "171927", "36374A", "69412A", "BF5253"),
    "davi": ("61392E", "813F32", "442526", "381D20", "241C21", "413136", "915738", "764141"),
    "ines": ("E8AC8B", "D88267", "B56955", "A55A48", "7A3023", "B95730", "63958D", "C85F5B"),
    "raul": ("AD7254", "A65F49", "804433", "713F38", "655851", "ADA59C", "708994", "935046"),
}
pele, rubor, sombra, sulco, fio, luz, olho, boca = paletas[identidade]
# Largura da mandíbula, nariz, projeção, bochechas, órbita, canto externo e volume dos lábios.
mandibula, nariz, ponta, maca, orbita, canto, volume = {
    "miguel": (1.0, 1.0, 1.0, 3.9, 1, 1.1, 1),
    "lara": (0.93, 1.15, 0.8, 6, 1.03, 2.3, 1.27),
    "ayumi": (0.89, 0.88, 0.74, 5.6, 0.95, 3, 0.97),
    "davi": (1.07, 1.24, 0.91, 4.1, 1.01, 1.4, 1.13),
    "ines": (0.85, 0.83, 0.89, 4.2, 1.04, 1, 1),
    "raul": (1.045, 1.06, 1.17, 2.75, 0.95, 0.35, 0.81),
}[identidade]
feminino = identidade in ("lara", "ayumi", "ines")
# Largura do mento em relação ao ângulo da mandíbula, profundidade do rosto,
# altura do arco e espessura das sobrancelhas. A região dos encaixes permanece fixa.
mento, perfil_queixo, arco_superciliar, espessura = {
    "miguel": (0.98, 1, 7, 1),
    "lara": (0.91, -4, 10.3, 0.81),
    "ayumi": (1.01, -6, 4.2, 0.66),
    "davi": (1.08, 2, 3.9, 1.22),
    "ines": (0.92, -1, 8, 0.61),
    "raul": (1.025, 3, 5.3, 1.14),
}[identidade]
skin = paint("Pele", pele, 0.56)
tone = paint("Pigmento", "FFFFFF", 0.57, True)
hair = paint("Sobrancelhas", fio, 0.58)
hairlight = paint("Mecha", luz)
crease = paint("Dobra quente", sulco, 0.65)
lashes = paint("Cílios", "361D20" if feminino else "402527")
deep = rgb("341A22")
sclera = paint("Esmalte", "FFF2E1", 0.3)
iris = paint("Íris", "FFFFFF", 0.28, True)
glint = paint("Reflexo", "FFF4DD", 0.16, emit=0.65)
gold = paint("Bronze escovado", "C68549", 0.32, metal=0.67)
piping = paint("Pesponto", "465473", 0.68)
base, rose, warm, dark = map(rgb, (pele, rubor, sombra, fio))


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
            key.value = 0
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
    w, front, back = tuple(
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

    queixo = smooth(z, -65, -110)
    largura = w * (1 + (mandibula - 1) * smooth(z, 0, -88)) * (1 + (mento - 1) * queixo)
    return largura, front + perfil_queixo * queixo, back


def g(x, z, u, v, w, h):
    return exp(-(((x - u) / w) ** 2) - ((z - v) / h) ** 2)


def relief(x, z):
    a = abs(x)
    orbit = g(a, z, 35, 3, 24, 16)
    cheek = g(a, z, 50, -25, 27, 18)
    arch = g(a, z, 32, 21, 27, 10)
    jaw = g(a, z, 0, -99, 27, 12)
    lip = g(a, z, 0, -62, 30, 15)
    a_nasal = a / nariz
    nose = ponta * (
        10 * g(a_nasal, z, 0, -14, 11, 31)
        + 18 * g(a_nasal, z, 0, -30, 13, 11)
        + 9 * g(a_nasal, z, 14, -34, 6.6, 7)
        + 4 * g(a_nasal, z, 0, -40, 5, 6)
    )
    return (
        nose
        - 2.5 * orbit
        + maca * cheek
        + 4 * arch
        + (1 if feminino else 4) * jaw
        + 6 * lip
        - 3 * g(a, z, 0, -82, 22, 6)
        + 1.8 * g(a, z, 4, -49, 3, 8)
        - 2 * g(a, z, 21 - 0.45 * (z + 42), -53, 4, 15)
        - (1.2 if identidade in ("ayumi", "lara") else 5 if identidade == "raul" else 4)
        * g(a, z, 57, -52, 18, 21)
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
    c = tint(base, rose, min(0.84, 0.55 * g(a, z, 47, -26, 24, 19) + 0.75 * g(a, z, 0, -31, 19, 14)))
    c = tint(c, warm, 0.56 * g(a, z, 36, 4, 27, 17) + 0.29 * g(a, z, 0, -40, 18, 6))
    shave = smooth(z, -53, -95) * 0.64 + smooth(a, 37, 65) * smooth(z, -11, -60) * 0.35
    if feminino:
        shave = 0
    elif identidade == "raul":
        shave *= 0.55
    c = tint(c, dark, shave)
    c = tint(c, warm, 0.4 * smooth(z, 48, 93))
    if identidade == "raul":
        c = tint(c, warm, 0.43 * g(a, z, 30, -13, 22, 6) + 0.51 * g(a, z, 24 - 0.35 * (z + 55), -54, 3, 17))
    speck = rng.uniform(-0.024, 0.024) + rng.uniform(-0.095, 0.11) * shave
    return tuple(t * (1 + speck) for t in c[:3]) + (1,)


def orelha(side):
    # Duas calotas compartilham o contorno. Hélice, concha, trago e lóbulo
    # pertencem à mesma superfície fechada, sem recortes ou peças soltas.
    n, m = 80, 42
    verts, colors, faces = [], [], []

    def ponto(u, v, r, frente):
        a = 19.6 * u * (1 + 0.18 * v) + 3.8 * v
        z = -15 + 31 * v - 1.3 * u
        b = sqrt(max(0, 1 - r * r))
        # A anti-hélice se bifurca junto à fossa triangular.
        arco = 0.29 + 0.1 * cos(v * 5) - 0.36 * max(0, v) ** 2
        ramo = 0.29 - 1.01 * (v - 0.23)
        saliencia = (
            5.9 * exp(-(((r - 0.823) / 0.118) ** 2)) * smooth(v, -0.91, -0.51)
            + 4.2 * g(u, v, arco, 0.05, 0.135, 0.51)
            + 3.45 * g(u, v, ramo, 0.46, 0.127, 0.214)
            + 4.65 * g(u, v, -0.52, -0.09, 0.187, 0.163)
            + 2.4 * g(u, v, -0.03, -0.43, 0.17, 0.094)
            + 2.6 * g(u, v, 0, -0.71, 0.48, 0.28)
        )
        concha = g(u, v, -0.127, -0.036, 0.39, 0.32)
        canal = g(u, v, -0.31, -0.116, 0.16, 0.144)
        d = (
            (7.9 * b + (saliencia - 3.78 * concha - 1.83 * canal) * smooth(r, 1, 0.93))
            if frente
            else -12.5 * b
        )
        verts.append((side * (88.55 + 0.59 * a + 0.806 * d), -4.3 - 0.806 * a + 0.59 * d, z))
        c = tint(base, rose, 0.36 + 0.23 * smooth(v, 0, -1))
        c = tint(c, warm, min(1, 0.13 + 0.8 * concha + 0.65 * g(u, v, 0, 0.47, 0.4, 0.18))) if frente else c
        colors.append(tint(c, deep, canal * 0.75 if frente else 0.03))

    for frente in (True, False):
        center = len(verts)
        ponto(0, 0, 0, frente)
        for j in range(1, m + 1):
            r = sin(j / m * pi / 2)
            start = len(verts) if frente or j < m else 1 + (m - 1) * n
            for i in range(n):
                if frente or j < m:
                    ponto(r * cos(tau * i / n), r * sin(tau * i / n), r, frente)
                a, b = start + i, start + (i + 1) % n
                face = (center, a, b) if j == 1 else (a - n, a, b, b - n)
                if not frente and j == m:
                    face = (len(verts) - n + i, a, b, len(verts) - n + (i + 1) % n)
                faces.append(face[::-1] if frente == (side > 0) else face)
    return mesh("Pavilhão auricular", verts, faces, tone, colors)


surface("Rosto · " + identidade.capitalize(), tone, 176, 116, skull, color=complexion, wrap=True)
if identidade == "raul":
    # Rugas horizontais curtas, com extremidades suaves que acompanham a testa.
    for j in range(3):

        def linha(t, e, j=j):
            x = (2 * t - 1) * (41 - 5 * j)
            z = 38 + j * 5 + 1.3 * sin(0.14 * x + 0.3 * j) + 0.002 * x * x
            return x, face(x, z) + 0.1, z

        stroke("Vinco frontal", crease, linha, lambda t: 0.32 * sin(pi * t) ** 0.72, 46)
if identidade in ("ines", "lara"):
    for i in range(73 if identidade == "ines" else 14):
        x = rng.uniform(-58, 58)
        z = rng.gauss(-24, 6)
        r = rng.uniform(0.33, 1.2)

        def sarda(u, v, e, x=x, z=z, r=r):
            a = x + cos(tau * u) * v * r
            h = z + sin(tau * u) * v * r * 0.83
            return a, face(a, h) + 0.24, h

        surface(
            "Sarda",
            tone,
            9,
            1,
            sarda,
            color=lambda u, v, p: tint(base, warm, 0.87 - 0.36 * v),
            wrap=True,
            flip=True,
        )
for side in [-1, 1]:
    orelha(side)

    def naris(u, v, e, side=side):
        x = side * nariz * (10 + 4.2 * cos(tau * u) * v)
        z = -38 + 1.72 * sin(tau * u) * v + 0.29 * (abs(x) / nariz - 10)
        return x, face(x, z) + 0.37, z

    surface(
        "Narina", tone, 30, 4, naris, wrap=True, flip=side > 0, color=lambda u, v, p: tint(deep, warm, v**4)
    )

    def line(t):
        return 2 + canto * (2 * t - 1)

    def cornea(a, z):
        w = max(0, sin(pi * (a - 16) / 38))
        return face(a, z) + 0.24 + 4.25 * w**0.84 * max(0, 1 - ((z - 2) / 16) ** 2)

    def white(u, v, e, side=side):
        a = 16 + 38 * u
        z = line(u) + (v - 0.4) * 18.65 * sin(pi * u) ** 0.82
        return side * a, cornea(a, z), z

    def esclera(u, v, p):
        return tint(rgb("FFF5E9"), rgb("B47065"), min(0.86, 0.67 * abs(2 * u - 1) ** 3 + 0.4 * v**4))

    surface("Olho", tone, 40, 18, white, color=esclera, flip=side < 0)

    def disc(u, v, e, side=side):
        a = 34.4 + 7.65 * v * cos(tau * u)
        z = 2.28 + 7.45 * v * sin(tau * u)
        return side * a, cornea(a, z) + 0.245, z

    def fleck(u, v, p):
        if v <= 0.425:
            return rgb("110F19")
        light = 0.65 + 0.15 * sin(41 * tau * u) + rng.uniform(-0.16, 0.16) - 0.2 * sin(tau * u)
        edge = 0.62 * smooth(v, 0.83, 1) + 0.61 * smooth(v, 0.62, 0.425)
        return tint(tint(rgb("241C24"), rgb(olho), min(1, light)), rgb("201820"), edge)

    surface("Íris", iris, 72, 21, disc, color=fleck, wrap=True, flip=side > 0)
    for a, z, r in [(34 + side * 2.45, 4.92, 1.04), (34 - side * 3.2, -0.73, 0.42)]:
        ell("Brilho", glint, (a * side, cornea(a, z) + 0.48, z), (r, 0.33 * r, r))

    def border(t, e, upper, side=side):
        w = max(0, sin(pi * t)) ** 0.84
        amp = {
            "foco": (3.8, 3.1),
            "surpresa": (10.2, 6.8),
            "sorriso": (4.85, 2.9),
            "duvida": (7.4, 4.2) if side > 0 else (3.75, 2.7),
            "piscar": (-1.35, 0.96),
            "tristeza": (4.8 - 2 * t, 3.65),
            "raiva": (1.6 + 4.1 * t, 2.6),
            "medo": (9.5 - 1.6 * t, 4.5),
            "alegria": (4.0, 1.17),
            "choro": (0.87, -1.18),
            "cansaco": (1.4, 3.6),
        }.get(e, (6.23, 4.65))
        return line(t) + w * orbita * (amp[0] if upper else -amp[1])

    # Os cantos das duas pálpebras compartilham um arco até a pele.
    # A margem exterior mergulha no rosto gradualmente, sem o corte vertical.
    for upper in (True, False):
        k = 1 if upper else -1

        def lid(u, v, e, side=side, k=k, upper=upper):
            q = sin(pi * u) ** 0.66
            a = 16 + 38 * u + (2 * u - 1) * v * 11
            z = mix(border(u, e, upper), line(u) + k * q * (20.3 if upper else 18.7), v)
            b = face(a, z)
            # O relevo depende da distância à órbita, mesmo durante o fechamento.
            # A borda segue por cima da íris também nas misturas de duas expressões.
            lateral = max(0, sin(pi * (a - 16) / 38))
            eixo = abs(z - line((a - 16) / 38))
            y = b + 4.5 * lateral**1.07 * max(0, 1 - ((z - 2) / 17.8) ** 2) + 1.63 + 0.35 * q * sin(v * pi)
            y = mix(
                y, b - 0.042, max(smooth(eixo, 10, 19), smooth(v, 0.54, 0.96), smooth(abs(a - 35), 18, 26))
            )
            return side * a, y, z

        def lid_tone(u, v, p, upper=upper):
            c = tint(rose, warm, 0.43 if upper else 0.18)
            return tint(c, complexion(u, v, p), 0.23 + 0.77 * smooth(v, 0, 0.56))

        surface("Pálpebra", tone, 40, 12, lid, color=lid_tone, flip=side * k < 0, keys=emotions)

        def lash(t, e):
            x, y, z = lid(t, 0, e)
            return x, y + 0.04, z

        stroke(
            "Linha dos cílios",
            lashes if upper else crease,
            lash,
            lambda t, upper=upper: ((1.08 if feminino else 0.81) if upper else 0.26) * sin(t * pi) ** 0.55,
            38,
            emotions,
        )
        if upper:

            def fold(t, e):
                x, y, z = lid(0.06 + 0.88 * t, 0.27, e)
                return x, y + 0.01, z

            stroke("Dobra móvel", crease, fold, lambda t: 0.24 * sin(t * pi) ** 1.28, 26, emotions)

    def brow(t, e, side=side):
        a = 13 + 49 * t
        offset = {
            "foco": -7 + 9 * t,
            "surpresa": 10 - 4 * t,
            "duvida": (12 - 6 * t if side > 0 else -6 + 8 * t),
            "sorriso": 2 + 1.5 * side,
            "tristeza": 10 - 16 * t,
            "raiva": -10 + 16 * t,
            "medo": 13 - 13 * t,
            "alegria": 4 - 4 * t,
            "choro": 13 - 20 * t,
            "cansaco": -4,
        }.get(e, 0)
        z = (
            20
            + arco_superciliar * sin(pi * t ** (1.35 if feminino else 0.94))
            - (2 if identidade == "ayumi" else 5) * t
            + offset
            + side * 0.67
            + int(feminino) * 1.8
        )
        return side * a, face(a, z) + 2, z

    def brow_strip(t, v, e):
        x, _, z = brow(t, e)
        w = (1 - t**3) ** 0.72 * (2.9 + 1.41 * sin(pi * t)) * min(1, 0.47 + 7 * t) * espessura
        z += w * (2 * v - 1)
        return x, face(x, z) + 0.6 + 1.15 * sin(v * pi), z

    surface("Sobrancelha", hair, 32, 7, brow_strip, flip=side < 0, keys=emotions[:-1])
    for j in range(4):

        def hairline(t, e, j=j):
            return brow_strip(t * 0.97, 0.14 + j * 0.213 + 0.09 * sin(7 * t + j), e)

        stroke(
            "Fios da sobrancelha",
            hairlight if j % 3 == 0 else hair,
            hairline,
            lambda t: 0.39 * sin(pi * t) ** 0.45,
            16,
            emotions[:-1],
        )
    if identidade == "raul":
        for j in range(3):

            def wrinkle(t, e, j=j, side=side):
                x = side * (54 + 14 * t)
                z = 3 + (j - 1) * (3.5 + 5 * t) - 1.7 * t
                return x, face(x, z) + 0.13, z

            stroke("Linha de expressão", crease, wrinkle, lambda t: 0.31 * sin(pi * t) ** 0.62, 14)


def lips(t, e, upper):
    w = max(0, 1 - t * t) ** 0.69
    width, arc, open_mm, shift = {
        "sorriso": (32, 7, 5.4, 0.5),
        "surpresa": (22, -0.2, 16, -1.9),
        "foco": (26, -3, 0.5, 0),
        "duvida": (28, -1, 1.2, 0),
        "tristeza": (26, -6, 0.84, 0),
        "raiva": (28, -5, 4, 0),
        "medo": (29, -4, 7, -1),
        "alegria": (35, 9.1, 11, 1.2),
        "choro": (26, -6.6, 9, -1),
        "cansaco": (25, -2, 3.1, -1),
    }.get(e, (28, -1, 1, 0))
    z = (
        -65
        + arc * t * t
        + shift
        + {"duvida": 4 * t, "sorriso": 1.65 * t, "choro": 1.07 * sin(t * 8)}.get(e, 0)
    )
    return t * width * volume**0.31, z + open_mm * w * (0.29 if upper else -0.71)


for upper in (True, False):

    def lip(u, v, e, upper=upper):
        t = 2 * u - 1
        x, z = lips(t, e, upper)
        w = max(0, 1 - t * t) ** 0.65
        dz = (5.6 + 1.5 * exp(-(((abs(t) - 0.25) / 0.18) ** 2)) - 1.6 * t * t) if upper else -7.7
        z += dz * w * v * volume
        return x, face(x, z) + w * (1.96 + 2.15 * volume * sin(v * pi)) - 0.8 * v * v, z

    def lip_tone(u, v, p, upper=upper):
        c = tint(rgb(boca), deep, 0.28 if upper else 0.07)
        c = tint(c, deep, 0.46 * (1 - v) ** 6)
        return tint(c, complexion(u, v, p), v**3)

    surface("Lábio", tone, 42, 9, lip, color=lip_tone, flip=not upper, keys=emotions[:-1])


def opening(u, v, e):
    x, a = lips(2 * u - 1, e, False)
    _, b = lips(2 * u - 1, e, True)
    z = mix(a - 0.44, b + 0.44, v)
    return x, face(x, z) + 0.53, z


surface(
    "Boca",
    tone,
    48,
    10,
    opening,
    color=lambda u, v, p: tint(rgb("26121D"), rgb("973C49"), 0.72 * g(u, v, 0.5, 0.13, 0.28, 0.19)),
    keys=emotions[:-1],
)


def teeth(u, v, e):
    m = {"sorriso": 0.65, "surpresa": 0.24, "alegria": 0.49, "raiva": 0.91, "medo": 0.4, "choro": 0.21}.get(
        e, 0.005
    )
    w = sin(u * pi) ** 0.25
    k = m * w * (1 - 0.073 * abs(cos(u * 6 * pi)) ** 33)
    x, y, z = opening(0.094 + 0.812 * u, 1 - k * (1 - v), e)
    return x, y + 0.29, z


surface(
    "Incisivos",
    tone,
    72,
    4,
    teeth,
    color=lambda u, v, p: tint(
        rgb("FFF4DF"), rgb("B58B7E"), 0.47 * abs(cos(u * 6 * pi)) ** 25 + 0.24 * v**4
    ),
    keys=emotions[:-1],
)

# O fio de lágrima nasce sob a pálpebra e segue o relevo da bochecha.
lagrima = paint("Lágrima", "B6E4FA", 0.13, metal=0.14)
lagrima.node_tree.nodes["Principled BSDF"].inputs["Alpha"].default_value = 0.44
lagrima.surface_render_method = "BLENDED"
for side in (-1, 1):

    def agua(u, v, e, side=side):
        t = v if e == "choro" else 0
        a = tau * u
        r = (0.81 + 1.1 * exp(-(((t - 0.93) / 0.078) ** 2))) * sin(pi * v) ** 0.26 if e == "choro" else 0
        x = side * (39 + sin(3.9 * t) * 3.9 + cos(a) * r)
        z = -6.9 - (42 + side * 6) * t
        return x, face(x, z) + (0.22 + sin(a) * r + 5.2 * exp(-t * 4) if e == "choro" else -4), z

    surface("Lágrima", lagrima, 10, 26, agua, keys=["choro"], wrap=True, flip=side < 0)

if identidade == "miguel":
    for side in [-1, 1]:

        def whisker(u, v, e, side=side):
            t = 0.014 + u * 1.07
            x = side * (t * (32 if e == "alegria" else 29 if e == "sorriso" else 26) + 3.5 * (1 - v) * u)
            _, lower = lips(t * 0.93, e, True)
            aba = lower + 4.3 - 5.5 * t**4
            topo = -47 - (3.5 if e in ("sorriso", "alegria") else 8.7) * t - 3.8 * t**5
            z = mix(aba, max(aba + 1.2, topo), v)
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
nail = paint(
    "Unha",
    {"lara": "AF6D5A", "davi": "986152", "ayumi": "EA9D84", "ines": "EAAB95"}.get(identidade, "C58977"),
)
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
    "foco": [
        (68, 0),
        (98, 0.7),
        (176, 0.82),
        (198, 0),
        (237, 0),
        (258, 0.76),
        (303, 0.74),
        (325, 0),
        (694, 0),
        (695, 0.69),
        (791, 0.69),
        (792, 0),
    ],
    "surpresa": [(199, 0), (211, 1), (223, 0.9), (239, 0)],
    "sorriso": [(307, 0), (337, 0.78), (360, 0.74), (361, 0), (889, 0), (904, 0.87), (947, 0.87), (961, 0)],
    "medo": [(452, 0), (464, 1), (477, 0.78), (512, 0)],
    "alegria": [(525, 0), (541, 1), (577, 0.95), (597, 0)],
    "choro": [(597, 0), (598, 1), (694, 1), (695, 0)],
    "piscar": [
        (n + f, v)
        for n in (16, 74, 138, 190, 232, 302, 352, 435, 486, 568, 751, 835, 946)
        for f, v in [(-2, 0), (0, 1), (1, 1), (4, 0)]
    ],
}
for ob in head.children_recursive:
    if ob.type != "MESH" or not ob.data.shape_keys:
        continue
    for key in list(ob.data.shape_keys.key_blocks)[1:]:
        if key.name not in poses:
            continue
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
portrait = bpy.data.objects.new("Retrato · " + identidade.capitalize(), cam)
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
