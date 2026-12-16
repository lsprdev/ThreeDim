"""Acervo do episódio 014. As medidas do desenho estão em mm. A cena e o GLB usam metros.
Executar com Blender 5 em segundo plano. Informar a pasta de saída depois de --.
"""

import sys
from pathlib import Path
from random import Random
from math import pi, cos, sin, tau, radians, atan2, hypot
import bmesh, bpy
from mathutils import Matrix, Vector, geometry

if not bpy.app.background:
    raise RuntimeError("Abra em segundo plano para preservar a cena de trabalho.")
bpy.ops.wm.read_factory_settings(use_empty=True)
dest = Path(sys.argv[sys.argv.index("--") + 1])
dest.mkdir(exist_ok=True, parents=True)
scene = bpy.context.scene
scene.unit_settings.system = "METRIC"
scene.unit_settings.length_unit = "MILLIMETERS"
rng = Random(214)
mats = {}
all_parts = []
font = bpy.data.fonts.load("/System/Library/Fonts/Supplemental/Arial Bold.ttf")


def material(name, hexcode, metal=0.0, rough=0.46, light=0.0):
    color = tuple((int(hexcode[i : i + 2], 16) / 255.0) ** 2.2 for i in (0, 2, 4))
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    b = m.node_tree.nodes.get("Principled BSDF")
    b.inputs["Base Color"].default_value = (*color, 1)
    b.inputs["Metallic"].default_value = metal
    b.inputs["Roughness"].default_value = rough
    if light:
        b.inputs["Emission Color"].default_value = (*color, 1)
        b.inputs["Emission Strength"].default_value = light
    m.diffuse_color = (*color, 1)
    mats[name] = m
    return name


ink = material("Carvao", "131823", 0.2, 0.55)
cavity = material("Rebaixo", "060811", 0.15, 0.65)
diecast = material("Fundido", "313946", 0.76, 0.37)
edge = material("Fresado", "768596", 0.84, 0.26)
steel = material("Aco", "bcc4ce", 0.88, 0.245)
chrome = material("Polido", "e1e6e8", 0.96, 0.14)
disk = material("Midia", "b2bcc8", 0.96, 0.135)
al = material("Aluminio", "d9d8d2", 0.81, 0.32)
nickel = material("Niquel", "9ca7ba", 0.94, 0.195)
copper = material("Cobre", "cd7129", 0.85, 0.25)
amber = material("Kapton", "c87217", 0.4, 0.38)
gold = material("Ouro", "efb85a", 0.85, 0.225)
mold = material("Resina", "242332", 0.07, 0.68)
pwb = material("Mascara", "131923", 0.38, 0.46)
track = material("Verniz", "38414e", 0.62, 0.315)
label = material("Laser", "8a9095", 0.32, 0.5)
ceramic = material("Ceramica", "d4b999", 0.35, 0.45)
white = material("Marfim", "f8e8c9", 0.08, 0.45)
glow = material("Sinal", "62eeff", 0.13, 0.31, 2.1)
warm = material("Trecho", "ffba43", 0.22, 0.36, 2.4)
blue = material("Dopante", "245887", 0.71, 0.32)
jade = material("Fenolite", "185947", 0.46, 0.41)
cad = material("Esmalte", "abc3bc", 0.18, 0.42)
paper = material("Papel", "dfdeda", 0.04, 0.61)


# Uma malha por peça móvel. Acumular só as faces evita milhares de draw calls.
def part(name, pivot=(0, 0, 0)):
    global vv, ff, mc, sm, orig, partname
    if "vv" in globals() and vv:
        finish()
    vv = []
    ff = []
    mc = []
    sm = []
    orig = Vector(pivot)
    partname = name


def finish():
    if not vv:
        return
    mesh = bpy.data.meshes.new(partname)
    mesh.from_pydata(vv, [], ff)
    keys = list(dict.fromkeys(mc))
    for k in keys:
        mesh.materials.append(mats[k])
    idx = {k: i for i, k in enumerate(keys)}
    mesh.polygons.foreach_set("material_index", [idx[k] for k in mc])
    mesh.polygons.foreach_set("use_smooth", sm)
    mesh.update()
    ob = bpy.data.objects.new(partname, mesh)
    scene.collection.objects.link(ob)
    ob.location = orig * 0.001
    all_parts.append(ob)
    vv.clear()


def put(vertices, faces, mat, base=(0, 0, 0), az=0, smooth=None, tilt=0):
    k = len(vv)
    matx = Matrix.Rotation(az, 3, "Z") @ Matrix.Rotation(tilt, 3, "X")
    off = Vector(base) - orig
    vv.extend(tuple((matx @ Vector(v) + off) * 0.001) for v in vertices)
    ff.extend(tuple(k + a for a in f) for f in faces)
    mc.extend([mat] * len(faces))
    sm.extend(smooth if smooth is not None else [False] * len(faces))


def addbm(b, m, p, az=0, bev=0, tilt=0):
    if bev:
        bmesh.ops.bevel(
            b,
            geom=list(b.edges),
            offset=bev,
            segments=3,
            affect="EDGES",
            clamp_overlap=True,
        )
    b.normal_update()
    b.verts.index_update()
    put(
        [v.co for v in b.verts],
        [[v.index for v in f.verts] for f in b.faces],
        m,
        p,
        az,
        tilt=tilt,
    )
    b.free()


def box(p, dim, m, bev=0, az=0, tilt=0):
    b = bmesh.new()
    bmesh.ops.create_cube(b, size=1)
    bmesh.ops.scale(b, vec=dim, verts=list(b.verts))
    addbm(b, m, p, az, bev, tilt)


def cyl(p, r, h, m, n=48, bev=0, tilt=0, az=0):
    # Os aros laterais têm normais suaves, os topos são planos.
    v = []
    f = []
    smooth = []
    rings = (
        [(r, -h / 2), (r, h / 2)]
        if not bev
        else [(r - bev, -h / 2), (r, -h / 2 + bev), (r, h / 2 - bev), (r - bev, h / 2)]
    )
    for j, (radius, z) in enumerate(rings):
        v.extend(
            (radius * cos(i * tau / n), radius * sin(i * tau / n), z) for i in range(n)
        )
        if j:
            for i in range(n):
                a = (j - 1) * n + i
                b = (j - 1) * n + (i + 1) % n
                f.append((a, b, b + n, a + n))
                smooth.append(n > 12)
    f.extend([tuple(reversed(range(n))), tuple(range(len(v) - n, len(v)))])
    put(v, f, m, p, az, smooth + [False] * 2, tilt)


def ring(p, r1, r2, h, m, n=72, a=0, b=tau, tilt=0):
    v = []
    f = []
    smooth = []
    closed = abs(b - a - tau) < 1e-4
    for i in range(n + int(not closed)):
        angle = a + i * (b - a) / n
        v.extend(
            (r * cos(angle), r * sin(angle), z)
            for r, z in ((r1, -h / 2), (r2, -h / 2), (r2, h / 2), (r1, h / 2))
        )
    for i in range(n):
        for j in range(4):
            u = i * 4
            w = ((i + 1) * 4) % len(v)
            k = (j + 1) % 4
            f.append((u + j, w + j, w + k, u + k))
            smooth.append(j % 2 == 1)
    if not closed:
        f.extend([(0, 1, 2, 3), tuple(reversed(range(n * 4, n * 4 + 4)))])
        smooth.extend([False, False])
    put(v, f, m, p, 0, smooth, tilt)


def shape(points, z, h, m, bev=0):
    b = bmesh.new()
    face = b.faces.new([b.verts.new((x, y, z - h * 0.5)) for x, y in points])
    if face.normal.z < 0:
        face.normal_flip()
    v = bmesh.ops.extrude_face_region(b, geom=[face])["geom"]
    bmesh.ops.translate(
        b, vec=(0, 0, h), verts=[p for p in v if isinstance(p, bmesh.types.BMVert)]
    )
    bmesh.ops.recalc_face_normals(b, faces=list(b.faces))
    addbm(b, m, (0, 0, 0), bev=bev)


def line(a, b, w, z, h, m):
    box(
        ((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, z),
        (hypot(b[0] - a[0], b[1] - a[1]) + w * 0.2, w, h),
        m,
        0,
        atan2(b[1] - a[1], b[0] - a[0]),
    )


def path(points, w, z, h, m):
    for a, b in zip(points, points[1:]):
        line(a, b, w, z, h, m)


def mark(s, x, y, z, size, m=label, az=0):
    data = bpy.data.curves.new("Gravacao", "FONT")
    data.body = s
    data.align_x = "CENTER"
    data.align_y = "CENTER"
    data.size = size
    data.font = font
    tmp = bpy.data.objects.new("Gravacao", data)
    scene.collection.objects.link(tmp)
    obj = tmp.evaluated_get(bpy.context.evaluated_depsgraph_get())
    mesh = obj.to_mesh()
    put(
        [v.co for v in mesh.vertices],
        [list(poly.vertices) for poly in mesh.polygons],
        m,
        (x, y, z),
        az,
    )
    obj.to_mesh_clear()
    bpy.data.objects.remove(tmp, do_unlink=True)
    bpy.data.curves.remove(data)


def paraf(x, y, z, r=2.15, mat=steel):
    cyl((x, y, z), r * 1.18, 0.22, cavity, 32)
    cyl((x, y, z + 0.3), r, 0.62, mat, 40, 0.16)
    ring((x, y, z + 0.62), r * 0.7, r * 0.76, 0.03, edge, 32)
    cyl((x, y, z + 0.626), r * 0.35, 0.03, cavity, 12)
    for i in range(6):
        a = i * pi / 3
        cyl(
            (x + r * 0.365 * cos(a), y + r * 0.365 * sin(a), z + 0.628),
            r * 0.128,
            0.03,
            cavity,
            8,
        )


def save(name):
    finish()
    bpy.ops.object.select_all(action="DESELECT")
    for ob in all_parts:
        ob.select_set(True)
    bpy.context.view_layer.objects.active = all_parts[0]
    bpy.ops.export_scene.gltf(
        filepath=str(dest / (name + ".glb")),
        export_format="GLB",
        use_selection=True,
        export_yup=True,
        export_animations=False,
        export_cameras=False,
    )
    print(
        name, len(all_parts), sum(len(x.data.vertices) for x in all_parts), "vértices"
    )
    all_parts.clear()


# Barracuda 7200.14 de 1 TB. Eixo a 52,5 mm do topo. Lado do conector em -Y.
part("Chassi")
dy = 21
px, py = -12, -35
box((0, 0, 5.75), (101.6, 146.99, 8), diecast, 2.45)
box((0, 0, 9.62), (99.3, 144.1, 1.1), ink, 0.52)
ring((0, dy, 11), 47.95, 49.7, 3.2, edge, 140)
ring((0, dy, 10.42), 45.4, 47.9, 0.53, cavity, 140)
for side in (-1, 1):
    box((side * 49.78, 0, 12.8), (1.92, 144, 10.5), diecast, 0.63)
    box((side * 49.78, 0, 18.06), (1.67, 144, 0.18), edge, 0.07)
    for y in (-56, -14, 45):
        cyl((side * 50.75, y, 6.5), 1.86, 0.12, cavity, 32, 0, pi / 2, pi / 2)
    for y in (-69, 0, 69):
        x = side * 46.5
        cyl((x, y, 13.85), 4.05, 8.6, diecast, 32, 0.56)
        ring((x, y, 18.2), 1.8, 3.6, 0.14, edge, 32)
        cyl((x, y, 18.23), 1.67, 0.1, cavity, 24)
    shape(
        [
            (side * x, y)
            for x, y in [(49, 45), (49, 71), (22, 71), (23, 65), (35, 57), (44, 45)]
        ],
        12.9,
        6,
        diecast,
        0.45,
    )
    for k in range(3):
        path(
            [(side * (26 + k * 3), 70), (side * (44 + k), 55 + k * 2)], 1, 16, 0.7, edge
        )
    box((0, side * 72.18, 12.35), (98, 2.35, 11.4), diecast, 0.76)
    for y in (-68, 68):
        box((side * 27, y, 4), (34, 7, 5.5), diecast, 0.85)
for x, y in [(42, -24), (32, -66), (20, -39), (-45, -20), (4, -59), (-39, -65)]:
    cyl((x, y, 11), 3.4, 1.5, diecast, 36, 0.23)
    paraf(x, y, 11.8, 1.74)
# Rampa de estacionamento, filtro de recirculação e anteparo.
ring((0, dy, 14.1), 47.8, 49.6, 5, ink, 56, -1.01, -0.13)
shape([(27, -22), (29, -17), (33, -12), (38, -16), (35, -24)], 13.5, 5.5, white, 0.29)
for i in range(3):
    box((33, -18, 14 + i * 0.96), (8.8, 1, 0.55), ceramic, 0.11, 0.68)
paraf(35, -20, 16.37, 1.11)
ring((0, dy, 15.1), 48.4, 51.6, 3.5, paper, 36, 0.72, 1.09)
for i in range(19):
    a = 0.73 + 0.019 * i
    box((50 * cos(a), dy + 50 * sin(a), 16.92), (3.12, 0.14, 0.1), label, 0, a)
# Flex fixo, pré-amplificador e contatos.
shape(
    [(11, -56), (11, -42), (24, -34), (43, -34), (43, -48), (31, -55)],
    11.5,
    2.1,
    ink,
    0.42,
)
path(
    [(15, -45), (29, -38), (38, -38), (38, -45), (30, -48), (15, -49)],
    3.6,
    12.78,
    0.24,
    amber,
)
box((26, -43, 13), (10, 6.8, 1.45), mold, 0.22)
for i in range(10):
    box((21.7 + i * 0.93, -39.3, 13.17), (0.47, 1.6, 0.55), gold, 0.06)
mark("FLEX  04", 27, -42.9, 13.76, 0.97)
for i in range(7):
    a = -0.4 + i * 0.01
    path(
        [
            (px + 2, -39.8 + i * 0.3),
            (2, -43.5 + i * 0.3),
            (10, -47.2 + i * 0.3),
            (23, -46 + i * 0.3),
        ],
        0.37,
        12.9,
        0.58,
        copper if i % 2 else amber,
    )
# Placa inferior e conectores SATA.
box((2, -43, 1.75), (92, 50, 1.5), jade, 0.48)
for x, n in [(-23, 15), (11, 7)]:
    w = 1.28 * n + 4
    box((x, -69, 4), (w + 3, 9, 6.4), ink, 0.48)
    box((x, -73.46, 3.8), (w, 1.2, 4.12), cavity)
    for i in range(n):
        box(
            (x + (i - (n - 1) * 0.5) * 1.28, -73.52, 4.02), (0.7, 1.1, 1.68), gold, 0.06
        )
# Acionamento de bobina móvel e ímã inferior.
ring((px, py, 11.2), 12, 32, 2, edge, 64, 2.82, 4.96)
ring((px, py, 12.4), 16, 28, 0.75, cavity, 40, 2.86, 4.93)

part("Rotor", (0, dy, 0))
ring((0, dy, 13.38), 12, 47.5, 1.26, disk, 208)
for r in (12.16, 12.55, 47.14, 47.39):
    ring((0, dy, 14.016), r, r + 0.085, 0.01, chrome, 200)
cyl((0, dy, 13.3), 11.99, 5.98, nickel, 96, 0.27)
for r1, r2, z, h, m in [
    (9.25, 13.25, 14.49, 0.93, chrome),
    (7.4, 12.41, 15.25, 0.67, al),
    (6.27, 9.85, 15.75, 0.74, steel),
    (5.48, 6.06, 16.29, 0.14, cavity),
    (3.15, 5.12, 16.37, 0.27, chrome),
    (1.24, 2.88, 16.39, 0.24, nickel),
]:
    ring((0, dy, z), r1, r2, h, m, 96)
for i in range(6):
    a = i * tau / 6 + 0.15
    paraf(8.24 * cos(a), dy + 8.24 * sin(a), 16.28, 1.45)
    cyl(
        (11.45 * cos(a + 0.42), dy + 11.45 * sin(a + 0.42), 15.6),
        0.57,
        0.06,
        cavity,
        24,
    )
for i in range(3):
    ring((0, dy, 15.61), 10.38 + i * 0.17, 10.46 + i * 0.17, 0.05, nickel, 100)

# O pivô local permite escolher a trilha sem deslocar o chassi.
part("Atuador", (px, py, 0))


# A haste aponta para +X em repouso geométrico. A pose inicial é aplicada antes da exportação.
def armxy(x, y):
    return (px + x, py + y)


for z in (11.72, 15.43):
    shape(
        [
            armxy(x, y)
            for x, y in [
                (-5, -5),
                (5, -5.5),
                (29, -2.25),
                (31, -1.6),
                (31, 1.6),
                (27, 2.6),
                (4, 6),
                (-4, 5),
            ]
        ],
        z,
        1.11,
        al,
        0.27,
    )
    # Alívios e nervuras da haste
    for x, r in [(10.8, 2.32), (17.84, 1.73), (23.8, 1.19)]:
        cyl((*armxy(x, 0), z + 0.57), r + 0.26, 0.08, steel, 40)
        cyl((*armxy(x, 0), z + 0.62), r, 0.036, ink, 40)
    shape(
        [
            armxy(x, y)
            for x, y in [
                (27.8, -1.9),
                (41, -1.05),
                (46.48, -0.6),
                (46.48, 0.6),
                (31, 1.86),
                (27.8, 1.9),
            ]
        ],
        z - 0.18,
        0.28,
        chrome,
        0.055,
    )
    for side in [-1, 1]:
        path(
            [armxy(30, 1.5 * side), armxy(42, 0.68 * side), armxy(46, 0.53 * side)],
            0.19,
            z + 0.021,
            0.16,
            edge,
        )
    cyl((*armxy(29.15, 0), z + 0.59), 1.19, 0.125, nickel, 32)
    cyl((*armxy(29.15, 0), z + 0.666), 0.69, 0.06, cavity, 32)
    hdir = -1 if z > 13 else 1
    box((*armxy(45.56, 0), z - 0.17 + 0.41 * hdir), (1.83, 1.19, 0.83), edge, 0.09)
    box((*armxy(45.56, 0), z - 0.17 + 0.92 * hdir), (1.34, 0.94, 0.20), ink, 0.041)
    box((*armxy(46, 0), z - 0.17 + 1.035 * hdir), (0.28, 0.89, 0.043), gold, 0.01)
    for i in range(3):
        path(
            [
                armxy(1, -4.68 + i * 0.28),
                armxy(16, -3.14 + i * 0.28),
                armxy(29, -1.6 + i * 0.22),
                armxy(40, -0.8 + i * 0.15),
                armxy(45, -0.48 + i * 0.22),
            ],
            0.134,
            z + 0.59,
            0.068,
            copper,
        )
for r, z, h, m in [
    (7.4, 13.5, 5.1, edge),
    (6.8, 15.72, 2, steel),
    (5.68, 16.87, 0.38, cavity),
    (5.14, 17.14, 0.41, chrome),
    (4.18, 17.4, 0.26, edge),
]:
    cyl((px, py, z), r, h, m, 72, 0.09)
paraf(px, py, 17.6, 2.99)
for side in (-1, 1):
    line(armxy(-3, side * 3.6), armxy(-20, side * 10.5), 3.1, 13.68, 1.94, al)
for i in range(10):
    r = 24 + i * 0.31
    ring((px, py, 13.88), r, r + 0.26, 1.48, copper, 40, 2.7, 3.58)
    for sign in [1, -1]:
        line(
            armxy(-9.8 - i * 0.36, sign * 2.9),
            armxy(-r * 0.90, sign * r * 0.425),
            0.32,
            13.89,
            1.43,
            copper,
        )
finish()
all_parts[-1].rotation_euler.z = radians(43)
part("Ima", (px, py, 0))
ring((px, py, 16.04), 10.5, 30.7, 2.27, steel, 62, 2.84, 4.91)
ring((px, py, 17.195), 14, 27, 0.086, al, 48, 2.98, 4.75)
for a in [3.02, 3.88, 4.71]:
    x, y = armxy(28 * cos(a), 28 * sin(a))
    cyl((x, y, 15.12), 4.38, 4.59, steel, 40, 0.25)
    paraf(x, y, 17.47, 2.04)

part("Tampa")
box((0, 0, 18.56), (101.35, 146.7, 0.83), al, 0.39)
ring((0, dy, 19.03), 45, 47.3, 0.29, nickel, 180)
ring((0, dy, 19.23), 45.48, 46.7, 0.22, steel, 180)
box((0, -13, 19.44), (72, 105, 0.15), paper, 0.06)
mark("BARRACUDA", 0, 24, 19.53, 7.2, ink)
mark("1 TB    /    7200 RPM", 0, 12, 19.53, 4, ink)
mark("ST1000DM003", 0, -29, 19.53, 5, ink)
for j in range(41):
    box((-27 + 1.34 * j, -4, 19.53), (rng.uniform(0.28, 1.16), 11, 0.04), ink)
for j in range(6):
    box((0, -38 - 3 * j, 19.54), (55 if j % 2 else 49, 1, 0.04), label)
part("Fixadores")
for x in [-46.5, 46.5]:
    for y in [-69, 0, 69]:
        paraf(x, y, 19.12, 2.5)
save("HD")

# Placa M.2 2280 com chave M. Posições calibradas pela vista da PCB sem etiqueta.
part("Placa")
outline = [
    (-11, 39.52),
    (-11, -35.5),
    (-10.65, -35.5),
    (-10.65, -40),
    (-7.46, -40),
    (-7.46, -36.21),
    (-6.27, -36.21),
    (-6.27, -40),
    (10.63, -40),
    (10.63, -35.5),
    (11, -35.5),
    (11, 39.53),
    (10.53, 40),
    (2.27, 40),
]
outline.extend(
    (2.27 * cos(t * pi / 32), 40 - 2.27 * sin(t * pi / 32)) for t in range(1, 33)
)
outline.append((-10.52, 40))
shape(outline, 0, 0.8, pwb, 0.045)
for sign in (-1, 1):
    ring((0, 40, sign * 0.413), 2.3, 3, 0.024, gold, 48, pi, tau)
    for i in range(42):
        x = -10.23 + i * 0.5
        if -7.62 < x < -6.14:
            continue
        box(
            (x, -38.49 + (i % 2) * 0.12, 0.416 * sign),
            (0.32, 2.78 - (i % 2) * 0.24, 0.042),
            gold,
            0.019,
        )
for i in range(20):
    x = -9.95 + i * 0.51
    for j in range(2):
        if x > -3.31:
            continue
        ring((x, 39.46 - j * 0.67, 0.42), 0.13, 0.23, 0.025, copper, 12)
        cyl((x, 39.46 - j * 0.67, 0.418), 0.127, 0.025, cavity, 12)
for x, y in [(-9.84, -35.2), (9.86, 38.84), (9, -29), (-9.84, 6.18)]:
    ring((x, y, 0.415), 0.45, 0.71, 0.028, edge, 32)
    cyl((x, y, 0.414), 0.44, 0.03, cavity, 32)
for i in range(5):
    x = 4.4 + i * 1.13
    box((x, 39.43, 0.415), (0.63, 0.87, 0.032), gold if i % 2 == 0 else copper, 0.014)
# Vias, trilhas de cobre e pequenos passivos discretos. Os percursos são ilustrativos.
for s in (-1, 1):
    for i in range(86):
        y = -34 + i * 0.819
        x = s * (10.61 - rng.random() * 0.37)
        ring((x, y, 0.425), 0.057, 0.104, 0.034, edge, 9)
        if i % 3 == 0:
            box((s * 9.8, y, 0.43), (0.46, 0.16, 0.028), steel)
    for i in range(6):
        x = s * (8.4 + 0.21 * i)
        path(
            [
                (x * 0.79, -31.1),
                (x, -28 + i * 0.21),
                (x, 4 + i * 0.17),
                (x * 0.74, 6.5 + i * 0.2),
                (x * 0.74, 24),
            ],
            0.078,
            0.412,
            0.016,
            track,
        )
    for i in range(14):
        x = (i - 6) * 0.42
        path(
            [
                (x + s * 3.36, -36.9),
                (x + s * 3.36, -35.4 + i * 0.045),
                (x + s * 2, -34.16 + i * 0.045),
                (x + s * 2, -29.04),
            ],
            0.116,
            0.423,
            0.025,
            track,
        )


def passive(x, y, w, h, a=0):
    height = min(w * 0.8, 0.82)
    box(
        (x, y, 0.45 + height * 0.46),
        (w, h, height * 0.92),
        rng.choice([ceramic, label, ceramic, mold]),
        min(w, h) * 0.087,
        a,
    )
    for sign in [-1, 1]:
        dist = h * 0.425 * sign
        box(
            (x - dist * sin(a), y + dist * cos(a), 0.45 + height * 0.5),
            (w * 1.04, h * 0.24, height),
            steel,
            0.023,
            a,
        )


for x, y in [
    (-1.03, 5.29),
    (-4.56, 6.06),
    (2.1, 6.1),
    (7.18, 5.68),
    (9.05, 5.79),
    (-1, -4.19),
    (1.64, -4.86),
    (4.21, -4.31),
    (5.89, -4.48),
]:
    passive(x, y, 1.45, 2.32)
for x, y, nb, w, h in [
    (-9.43, 6.34, 6, 0.62, 1.02),
    (-9.34, 4.81, 5, 0.47, 0.81),
    (-2.12, 3, 4, 0.61, 1.1),
    (6.46, 2.66, 5, 0.62, 1.13),
    (6.26, 0.6, 6, 0.51, 0.94),
    (-1.75, -6.71, 13, 0.57, 1.14),
    (-2.03, -8.24, 14, 0.43, 0.86),
    (-1.72, -10.1, 11, 0.56, 1.1),
    (5.41, -11.61, 9, 0.35, 0.54),
    (-6.24, -31.66, 18, 0.54, 1.02),
    (1, -33.63, 9, 0.41, 0.89),
]:
    for j in range(nb):
        passive(x + j * w * 1.43, y, w, h)
for s in [-1, 1]:
    for y in [
        -26,
        -25,
        -21,
        -20,
        -17,
        -16,
        10.6,
        12.18,
        18,
        19,
        20,
        24,
        25.2,
        28.7,
        30,
        33,
        35.24,
    ]:
        passive(s * 9.55, y, 0.43, 0.79, pi / 2)


def chip(x, y, w, h, z, mat, code):
    box((x, y, 0.56), (w + 0.12, h + 0.12, 0.25), cavity, 0.073)
    box((x, y, z / 2 + 0.65), (w, h, z), mat, 0.118)
    for sign in (-1, 1):
        for i in range(int(w / 0.63) - 1):
            cyl(
                (x - w / 2 + 0.64 + i * 0.63, y + sign * (h / 2 - 0.11), 0.56),
                0.16,
                0.21,
                nickel,
                10,
            )
    cyl(
        (x - w * 0.43, y + h * 0.425, 0.662 + z),
        min(w * 0.041, 0.226),
        0.025,
        label,
        18,
    )
    if code:
        mark(code, x, y, 0.663 + z, min(w / (0.78 * len(code)), 1.31), label)


chip(2.84, 1.34, 5, 4.8, 0.78, mold, "S2FP")
chip(-7.88, 2.95, 2.36, 2.85, 0.49, mold, "")
chip(7.82, -32.53, 3.1, 2.82, 0.53, mold, "")
part("Elpis", (-0.53, -20.48, 0.42))
chip(-0.53, -20.48, 16.5, 16.5, 0.64, ink, "")
box((-0.53, -20.48, 1.47), (16.06, 16.06, 0.424), al, 0.21)
mark("S4LV003", -0.53, -20.03, 1.689, 1.61, edge)
mark("ELPIS", -0.53, -22.17, 1.689, 0.96, edge)
cyl((-7.46, -13.55, 1.69), 0.36, 0.01, edge, 24)
part("DRAM", (-5.81, -5.07, 0.42))
chip(-5.81, -5.07, 7.59, 12.3, 0.74, mold, "")
mark("K4F8E3D4HF", -5.87, -5.13, 1.4, 0.97, label, pi / 2)
mark("BGCH", -4.8, -5.16, 1.4, 0.78, label, pi / 2)
for j, y in enumerate([15.28, 30.47]):
    part("NAND" + str(j + 1), (0, y, 0.42))
    chip(0, y, 17.72, 14.52, 1.03, mold, "K9DUGY8J5C")
    mark("DCK0", 0, y - 1.66, 1.697, 0.91, label)
    for a in range(9):
        for b in range(9):
            if rng.random() < 0.46:
                box(
                    (-7.49 + 0.132 * a, y - 6.12 + 0.132 * b, 1.69),
                    (0.106, 0.106, 0.016),
                    label,
                )
save("SSD")

# Tela de leitura, feixe do byte e material reutilizável pelos pulsos.
part("Bit")
box((0, 0, 0), (6.74, 9.6, 1.76), edge, 0.65)
box((0, 0, 0.8), (6.26, 9.12, 0.42), pwb, 0.205)
for j in range(7):
    for side in [-1, 1]:
        box((side * 3.54, -3.39 + j * 1.12, 0.04), (0.8, 0.53, 0.41), gold, 0.08)
part("Pulso")
cyl((0, 0, 0), 0.21, 0.93, glow, 12, 0.1)
part("Fatia")
box((0, 0, 0), (20, 17, 0.76), blue, 0.24)
for i in range(16):
    box((i * 1.2 - 9, 0, 0.4), (0.068, 16.6, 0.041), edge)
    for s in (-1, 1):
        box((i * 1.2 - 9, 8.5 * s, 0), (0.66, 0.21, 0.55), gold, 0.08)
part("Canal")
cyl((0, 0, 0), 0.67, 20, steel, 32, 0.06)
cyl((0, 0, 10.17), 0.92, 0.31, gold, 32, 0.09)
part("Porta")
ring((0, 0, 0), 0.75, 1.19, 0.8, blue, 56, 0.14, pi * 1.58)
ring((0, 0, -0.31), 0.72, 1.23, 0.125, nickel, 56, 0.14, pi * 1.58)
ring((0, 0, 0), 0.674, 0.705, 0.61, amber, 48)
part("Carga")
ring((0, 0, 0), 0.711, 0.746, 0.4, warm, 60)
for i in range(7):
    a = -1.25 + 0.18 * i
    cyl(
        (0.766 * cos(a), 0.766 * sin(a), 0),
        0.055,
        0.084,
        warm,
        12,
        0.019,
        pi / 2,
        a + pi / 2,
    )
part("Trilha")
ring((0, 0, 0), 0.993, 1, 0.0009, warm, 240)
part("Setor")
ring((0, 0, 0), 0.956, 1.036, 0.001, warm, 48, -0.125, 0.125)
part("Dominio")
box((0, 0, 0), (0.34, 1.17, 0.044), blue, 0.017)
part("Lamina")
box((0, 0, 0), (1, 1, 1), glow)
save("Detalhes")

# Módulos históricos em escala de maquete. Não se inferem dimensões de engenharia.
part("Gabinete")
box((0, 0, 0), (152, 87, 8), diecast, 2)
box((0, 0, 13), (150, 86, 22), cad, 1.72)
box((0, 37, 81), (149, 9, 134), cad, 1.6)
box((0, 30, 79), (143, 6, 105), ink, 0.72)
for x in (-71, 71):
    box((x, 0, 83), (7, 83, 126), cad, 1)
    box((x, -40, 83), (4, 4, 120), al, 0.35)
box((0, 0, 143), (149, 87, 14), cad, 1.4)
box((0, -43.56, 143), (140, 1, 7), diecast, 0.38)
for i in range(28):
    box((-65 + i * 4.7, -43.1, 13), (1.26, 0.6, 12), ink, 0.175)
for i in range(6):
    box((30 + 5 * i, -44.2, 143), (3, 0.9, 2.65), warm if i % 3 == 0 else white, 0.22)
for x in [-57, -43, -29, -15]:
    cyl((x, -44.1, 143), 2, 0.74, steel, 24, 0.23, pi / 2)
cyl((-21, 0, 79), 5.3, 113, chrome, 48)
for z in [28, 131]:
    cyl((-21, 0, z), 28.55, 6, edge, 64, 0.75)
    cyl((-21, 0, z), 24.55, 7.31, steel, 64, 0.55)
for x in (32, 58):
    cyl((x, -2, 80), 2.1, 110, chrome, 32)
    for z in [26, 133]:
        cyl((x, -2, z), 4, 4, diecast)
for i in range(15):
    box((47, 24, 32 + i * 6), (31, 7, 2), edge, 0.42)
part("Carro", (45, 0, 0))
box((45, -5, 0), (33, 29, 12), diecast, 1)
box((45, -19, 0), (29, 2, 9), al, 0.64)
for x in [32, 58]:
    cyl((x, -2, 0), 4, 16, steel, 40, 0.42)
for i in range(7):
    box((35 + i * 3.4, -20.24, 0), (1.2, 1.12, 5), cavity)
part("Garra", (29, 0, 0))
for z in (-0.92, 0.92):
    box((7, 0, z), (52, 5, 0.49), steel, 0.15)
    box((-17.1, 0, z), (4, 4, 0.64), chrome, 0.22)
part("DiscoAntigo")
cyl((0, 0, 0), 30.48, 0.71, copper, 96, 0.079)
ring((0, 0, 0.37), 8, 30.27, 0.037, edge, 96)
cyl((0, 0, 0), 8.5, 1.92, steel, 48, 0.14)
for i in range(5):
    a = i * tau / 5
    cyl((6.55 * cos(a), 6.55 * sin(a), 0.99), 0.7, 0.12, ink, 18)
part("Deck")
box((0, 0, -3), (147, 99, 9), cad, 2)
box((0, 5, 1), (139, 82, 3), diecast, 1.49)
for x in [-56, -30, 30, 56]:
    cyl((x, -28, 5.5), 3.81, 6, steel, 40, 0.4)
    cyl((x, -28, 8.62), 1.5, 0.28, ink)
path(
    [(-57, 4), (-60, -27), (-56, -32), (56, -32), (60, -27), (56, 4)],
    1,
    5.5,
    3.5,
    copper,
)
box((0, -27, 6), (18, 11, 9), chrome, 0.75)
for i in range(5):
    box((-5.8 + 2.87 * i, -27, 10.61), (1.2, 7.7, 0.31), ink)
for i in range(10):
    box((-23 + i * 5.22, -42, 2.5), (4, 4, 2.8), warm if i == 4 else ink, 0.41)
part("Bobina")
cyl((0, 0, 4), 28, 3.75, ink, 80, 0.15)
cyl((0, 0, 6), 22.5, 1.5, copper, 80, 0.13)
ring((0, 0, 7.5), 24, 28, 1.47, steel, 88)
cyl((0, 0, 7.4), 8, 3.79, al, 52, 0.47)
for i in range(6):
    a = tau * i / 6
    box((16 * cos(a), 16 * sin(a), 7.51), (20, 6.1, 1.11), steel, 0.43, a)
cyl((0, 0, 9), 4.5, 1.3, ink, 32)
paraf(0, 0, 9.72)
part("PlacaRAM")
box((0, 0, 0), (87, 115, 1.7), jade, 0.68)
for i in range(53):
    box((-39 + 1.48 * i, -54, 1), (0.96, 6.41, 0.17), gold)
    x = -39 + i * 1.48
    path(
        [(x, -50), (x, -40.2), (x * 0.7, -32), (x * 0.7, 42)], 0.17, 0.93, 0.05, copper
    )
for x in [-30, -10, 10, 30]:
    for y in [-20, 4, 28]:
        box((x, y, 3.14), (12.8, 19.5, 4.56), mold, 0.71)
        for i in range(9):
            for s in [-1, 1]:
                box((x + s * 6.59, y - 8.4 + i * 2.1, 2), (1.94, 0.84, 2), steel, 0.13)
        mark("RAM", x, y, 5.46, 2.84)
for i in range(12):
    box((-37 + i * 4.4, 46, 2.1), (2.7, 5.21, 2.65), ceramic, 0.64)
part("Bateria")
cyl((21, 45.8, 3.02), 8.17, 4.55, steel, 52, 0.31)
cyl((21, 45.8, 5.34), 7.19, 0.31, al)
mark("+", 21, 46, 5.52, 7, edge)
part("Superficie")
box((0, -40.4, 1.23), (52, 11, 0.7), ink, 0.32)
part("FlashAntiga")
box((0, 0, 0), (35, 47, 5.5), mold, 1.11)
mark("FLASH", 0, 0, 2.78, 5)
for s in (-1, 1):
    for i in range(16):
        box((s * 18.9, -20 + i * 2.62, -1.8), (5, 1.44, 2.8), al, 0.25)
part("ComandoAntigo")
box((0, 0, 0), (25, 24, 4.8), ink, 1.2)
box((0, 0, 2.32), (20, 19, 0.52), mold, 0.24)
cyl((-8.3, 7.92, 2.61), 0.71, 0.12, label)
for i in range(12):
    for s in (-1, 1):
        for a in [0, pi / 2]:
            x = s * 13.12
            y = i * 1.75 - 9.62
            box(
                (x * cos(a) - y * sin(a), x * sin(a) + y * cos(a), -0.61),
                (3.75, 0.8, 1.14),
                gold,
                0.14,
                a,
            )
mark("CTRL", 0, 0, 2.62, 5.47, al)
# Corte ilustrativo da NAND plana. String com portas de controle e portas flutuantes.
part("Planar")
box((0, 0, 0), (45, 51, 3), blue, 0.44)
for i in range(7):
    y = (i - 3) * 6
    box((0, y, 1.6), (43, 4.4, 0.47), edge, 0.18)
    for j in range(7):
        x = (j - 3) * 6
        box((x, y, 2.23), (4.35, 4.09, 1.13), ceramic, 0.13)
        box((x, y, 3.3), (4.08, 3.82, 1.10), copper, 0.11)
        box((x, y, 4.21), (4.61, 4.2, 0.73), ceramic, 0.13)
    box((0, y, 5.09), (43, 3.67, 1.09), nickel, 0.22)
    box((0, y, 5.69), (43, 0.64, 0.24), gold, 0.06)
for j in range(7):
    x = (j - 3) * 6
    for s in (-1, 1):
        box((x, 22.65 * s, 2.35), (3.16, 2.92, 1.78), al, 0.19)
        cyl((x, 22.65 * s, 4.26), 1.01, 2.09, gold, 16, 0.21)
part("CargaPlana")
for a in range(4):
    cyl(((a - 1.5) * 0.89, 0, 0), 0.327, 0.57, warm, 14, 0.06, pi / 2)
save("Historia")
# Para revisar a fonte, separar famílias em coleções de mesmo nome. Sem alterar os GLBs.
por_arquivo = {
    "HD": ["Atuador", "Chassi", "Fixadores", "Ima", "Rotor", "Tampa"],
    "SSD": ["DRAM", "Elpis", "NAND1", "NAND2", "Placa"],
    "Detalhes": [
        "Bit",
        "Canal",
        "Carga",
        "Dominio",
        "Fatia",
        "Lamina",
        "Porta",
        "Pulso",
        "Setor",
        "Trilha",
    ],
}
for nome in [*por_arquivo, "Historia"]:
    col = bpy.data.collections.new(nome)
    scene.collection.children.link(col)
    for ob in list(scene.collection.objects):
        if nome == "Historia" or ob.name in por_arquivo[nome]:
            col.objects.link(ob)
            scene.collection.objects.unlink(ob)
    col.hide_viewport = nome != "HD"
    col.hide_render = nome != "HD"
bpy.ops.wm.save_as_mainfile(filepath=str(dest / "Armazenamento.blend"), compress=True)
