"""Aproximação. Geometria em mm, Y para cima no GLB, frente em +Z.
Blender 5 em segundo plano. Passe a pasta dos GLBs depois de --.
"""

import random
import sys
from itertools import pairwise
from math import cos, pi, radians, sin, tau
from pathlib import Path

import bmesh
import bpy
from mathutils import Matrix, Vector

if not bpy.app.background:
    raise RuntimeError("Executar em segundo plano para preservar a cena de trabalho.")
dest = Path(sys.argv[sys.argv.index("--") + 1])
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.context.preferences.filepaths.save_version = 0
scene = bpy.context.scene
scene.unit_settings.system = "METRIC"
scene.unit_settings.length_unit = "MILLIMETERS"
materiais = {}
objetos = []


def cor(nome, hex, metal=0.0, asp=0.38):
    m = bpy.data.materials.new(nome)
    m.use_nodes = True
    shader = m.node_tree.nodes.get("Principled BSDF")

    def canal(h):
        v = int(h, 16) / 255
        return ((v + 0.055) / 1.055) ** 2.4 if v > 0.04045 else v / 12.92

    m.diffuse_color = [canal(hex[i : i + 2]) for i in (0, 2, 4)] + [1]
    shader.inputs["Base Color"].default_value = m.diffuse_color
    shader.inputs["Metallic"].default_value = m.metallic = metal
    shader.inputs["Roughness"].default_value = m.roughness = asp
    materiais[nome] = m


cor("Papel", "fff8e9", 0, 0.64)
cor("Fibra", "edd9b0", 0.15, 0.3)
cor("Aluminio", "bdd6db", 0.79, 0.27)
cor("Ouro", "f9b455", 0.88, 0.23)
cor("Onix", "07111c", 0.1, 0.49)
cor("Petroleo", "123344", 0.47, 0.3)
cor("Borracha", "164550", 0.06, 0.62)
cor("Couro", "ce311f", 0.05, 0.46)
cor("Letra", "061924", 0.08, 0.51)
cor("Cobre", "fe8538", 0.21, 0.34)
cor("Turquesa", "40edc0", 0.20, 0.34)
cor("Verde", "126459", 0.3, 0.3)


def pos(x, y, z):
    return x * 0.001, -z * 0.001, y * 0.001


def obj(nome, mesh, mat, xyz):
    o = bpy.data.objects.new(nome, mesh)
    scene.collection.objects.link(o)
    o.location = pos(*xyz)
    if not mesh.materials:
        mesh.materials.append(materiais[mat])
    objetos.append(o)
    return o


def malha(nome, bm, mat, xyz, bisel=0, segmentos=3, suave=True):
    # O bisel fica incorporado no GLB. As ilhas planas mantêm normais ponderadas.
    bm.normal_update()
    if bisel:
        arestas = [e for e in bm.edges if e.calc_face_angle(0) > radians(25)]
        bmesh.ops.bevel(
            bm,
            geom=arestas,
            offset=bisel,
            segments=segmentos,
            affect="EDGES",
            profile=0.5,
            clamp_overlap=True,
        )
        bm.normal_update()
    if suave:
        for f in bm.faces:
            f.smooth = True
    bmesh.ops.scale(bm, verts=bm.verts[:], vec=(0.001,) * 3)
    me = bpy.data.meshes.new(nome)
    bm.to_mesh(me)
    bm.free()
    me.update()
    o = obj(nome, me, mat, xyz)
    if bisel:
        m = o.modifiers.new("Realce", "WEIGHTED_NORMAL")
        m.weight = 75
        m.keep_sharp = True
    return o


def caixa(nome, xyz, medidas, mat, raio=0, bisel=0, seg=3):
    # Cantos da planta independentes do chanfro da borda.
    x, h, d = [v / 2 for v in medidas]
    bm = bmesh.new()
    if raio:
        anel = []
        for k, (cx, cy) in enumerate(
            (
                (x - raio, d - raio),
                (-x + raio, d - raio),
                (-x + raio, -d + raio),
                (x - raio, -d + raio),
            )
        ):
            for j in range(10):
                a = (k + j / 9) * pi / 2
                anel.append((cx + raio * cos(a), cy + raio * sin(a)))
        planos = [[bm.verts.new((a, b, c)) for a, b in anel] for c in (-h, h)]
        bm.faces.new(planos[0][::-1])
        bm.faces.new(planos[1])
        for i in range(len(anel)):
            bm.faces.new((planos[0][i - 1], planos[0][i], planos[1][i], planos[1][i - 1]))
    else:
        bmesh.ops.create_cube(bm, size=2, matrix=Matrix.Diagonal((x, d, h, 1)))
    return malha(nome, bm, mat, xyz, bisel, seg)


def cilindro(nome, xyz, raio, h, mat, bisel=0, lados=48):
    bm = bmesh.new()
    bmesh.ops.create_cone(
        bm, cap_ends=True, cap_tris=False, segments=lados, radius1=raio, radius2=raio, depth=h
    )
    return malha(nome, bm, mat, xyz, bisel)


def toro(nome, xyz, r, tubo, mat, esp=1):
    bm = bmesh.new()
    aneis = []
    for i in range(72):
        a = tau * i / 72
        aneis.append(
            [
                bm.verts.new(
                    (
                        (r + tubo * cos(b)) * cos(a),
                        (r + tubo * cos(b)) * sin(a),
                        esp * tubo * sin(b),
                    )
                )
                for b in [tau * j / 12 for j in range(12)]
            ]
        )
    for i in range(72):
        for j in range(12):
            bm.faces.new((aneis[i - 1][j - 1], aneis[i][j - 1], aneis[i][j], aneis[i - 1][j]))
    return malha(nome, bm, mat, xyz)


def bola(nome, xyz, raio, mat):
    bm = bmesh.new()
    bmesh.ops.create_uvsphere(bm, u_segments=48, v_segments=28, radius=raio)
    return malha(nome, bm, mat, xyz)


def plano(nome):
    bm = bmesh.new()
    bm.faces.new(
        [bm.verts.new((a, b, 0)) for a, b in [(-500, -500), (500, -500), (500, 500), (-500, 500)]]
    )
    o = malha(nome, bm, "Papel", (0, 0, 0))
    uv = o.data.uv_layers.new(name="UVMap")
    for l in o.data.loops:
        x, y, _z = o.data.vertices[l.vertex_index].co
        uv.data[l.index].uv = x + 0.5, y + 0.5
    return o


def salvar(nome, filhos):
    bpy.ops.object.select_all(action="DESELECT")
    for o in filhos:
        o.select_set(True)
    bpy.ops.export_scene.gltf(
        filepath=str(dest / (nome + ".glb")),
        export_format="GLB",
        export_yup=True,
        export_apply=True,
        use_selection=True,
        export_animations=False,
        export_extras=False,
        export_cameras=False,
        export_lights=False,
        export_materials="EXPORT",
    )


dest.mkdir(exist_ok=True, parents=True)


def conjunto(nome, filhos):
    c = bpy.data.collections.new(nome)
    scene.collection.children.link(c)
    for o in filhos:
        scene.collection.objects.unlink(o)
        c.objects.link(o)
    return c


aleatorio = random.Random(1697)
for linha in (
    ("Noite", "081232", 0.45, 0.23),
    ("Anil", "184967", 0.49, 0.28),
    ("Friso", "fccf80", 0.85, 0.18),
    ("Latão", "eba052", 0.76, 0.34),
    ("Fio", "ec7325", 0.75, 0.26),
    ("Esmalte", "872b11", 0.6, 0.28),
    ("Circuito", "06333a", 0.23, 0.38),
    ("Verniz", "257275", 0.5, 0.32),
    ("Silicio", "2a1543", 0.68, 0.14),
    ("Grafite", "27323a", 0.28, 0.39),
    ("Negro", "0b1016", 0.34, 0.28),
    ("LCD", "070d16", 0.38, 0.12),
    ("Inox", "aab7bd", 0.86, 0.26),
    ("Pewter", "556168", 0.83, 0.34),
    ("Ceramica", "bdb9a7", 0.12, 0.32),
    ("Vermelho", "df3827", 0.23, 0.3),
    ("Laranja", "ff6516", 0.19, 0.27),
    ("Acafrão", "ffbd1a", 0.14, 0.39),
    ("Tecla", "374656", 0.06, 0.44),
    ("Claro", "efebe0", 0.05, 0.32),
    ("Carvalho", "613127", 0.12, 0.32),
    ("Vidro", "1b3542", 0.56, 0.14),
    ("Granilite", "44565c", 0.35, 0.27),
    ("Azulejo", "a62e25", 0.21, 0.27),
    ("Azul", "174675", 0.55, 0.23),
    ("LuzQuente", "ffd393", 0.01, 0.25),
    ("LuzFria", "cbffff", 0.06, 0.33),
    ("Led", "13ffbf", 0.2, 0.19),
    ("Linha", "ffc372", 0.1, 0.3),
    ("Magnetismo", "30edff", 0.05, 0.36),
    ("Farol", "fff6ce", 0.01, 0.3),
    ("Rubi", "ff2221", 0.05, 0.25),
):
    cor(*linha)


def placa(nome, xyz, w, h, vertical=False):
    o = plano(nome)
    o.scale = (w * 0.001, h * 0.001, 1)
    o.location = pos(*xyz)
    if vertical:
        o.rotation_euler.x = pi / 2
    return o


def perfil(nome, pontos, mat, r, fechar=False, lados=8):
    # Tubo com os eixos locais paralelos entre si nas curvas.
    vs = [Vector((x, -z, y)) for x, y, z in pontos]
    bm = bmesh.new()
    aneis = []
    n = None
    for i, p in enumerate(vs):
        v1 = (p - vs[i - 1]).normalized() if i or fechar else (vs[1] - p).normalized()
        v2 = (vs[(i + 1) % len(vs)] - p).normalized() if i + 1 < len(vs) or fechar else v1
        tang = (v1 + v2).normalized()
        if n is None:
            n = tang.orthogonal().normalized()
        b = tang.cross(n).normalized()
        n = b.cross(tang).normalized()
        aneis.append(
            [
                bm.verts.new(p + r * (cos(tau * k / lados) * n + sin(tau * k / lados) * b))
                for k in range(lados)
            ]
        )
    for i in range(0 if fechar else 1, len(vs)):
        for j in range(lados):
            bm.faces.new((aneis[i - 1][j - 1], aneis[i - 1][j], aneis[i][j], aneis[i][j - 1]))
    if not fechar:
        bm.faces.new(aneis[0][::-1])
        bm.faces.new(aneis[-1])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
    o = malha(nome, bm, mat, (0, 0, 0))
    if nome in ("Enrolamento", "Espiral"):
        # Distância normalizada do ponto de entrada ao outro terminal.
        # O efeito de corrente acompanha o fio, inclusive nas curvas.
        dist = [0.0]
        for a, b in pairwise(vs):
            dist.append(dist[-1] + (b - a).length)
        coords = o.data.uv_layers.new(name="UVMap")
        for loop in o.data.loops:
            anel, j = divmod(loop.vertex_index, lados)
            coords.data[loop.index].uv = dist[anel] / dist[-1], j / lados
    return o


def trilha(nome, x, y, z, w, h, r, mat, esp):
    a, b = w * 0.5 - r, h * 0.5 - r
    perfil(
        nome,
        [
            (x + cx + r * cos(t), y, z + cz + r * sin(t))
            for k, (cx, cz) in enumerate([(a, b), (-a, b), (-a, -b), (a, -b)])
            for t in [(k + i / 10) * pi / 2 for i in range(11)]
        ],
        mat,
        esp,
        True,
    )


def unir(nome, de):
    # Reduz chamadas de desenho, conservando a separação por material, a UV e os pivôs móveis.
    grupo = objetos[de:]
    if len(grupo) < 2:
        grupo[0].name = nome
        return
    bpy.ops.object.select_all(action="DESELECT")
    for o in grupo:
        o.select_set(True)
    bpy.context.view_layer.objects.active = grupo[0]
    bpy.ops.object.convert(target="MESH")
    bpy.ops.object.join()
    o = bpy.context.view_layer.objects.active
    o.name = nome
    bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
    objetos[de:] = [o]


def fechar(nome):
    print("Ativo", nome, len(objetos), flush=True)
    salvar(nome, objetos)
    c = conjunto(nome, objetos)
    if nome != "Cartao":
        c.hide_viewport = c.hide_render = True
    objetos.clear()


def arco(nome, x, y, z, tam, mat):
    for i in range(4):
        r = tam * (0.25 + i * 0.14)
        perfil(
            nome,
            [(x + r * cos(t), y, z + r * sin(t)) for t in [k * 0.063 for k in range(-11, 12)]],
            mat,
            tam * 0.039,
        )
        for t in [-0.693, 0.693]:
            bola(nome, (x + r * cos(t), y, z + r * sin(t)), tam * 0.039, mat)


# Cartão ID-1 de 85,60 × 53,98 mm. Estampa, antena e encapsulamento destacáveis.
base = len(objetos)
caixa("Lamina", (0, 0.287, 0), (85.6, 0.188, 53.98), "Noite", 3.175, 0.042)
trilha("Borda", 0, 0.363, 0, 85.39, 53.8, 3.15, "Friso", 0.046)
unir("Acabamento", base)
placa("Impressao", (0, 0.392, 0), 85.56, 53.94)
placa("Luminoso", (0, 0.419, 0), 85.56, 53.94)
base = len(objetos)
arco("Aproximar", 28, 0.47, -18.2, 7.8, "Friso")
cx, cz = -24.35, -0.45
caixa("Contactos", (cx, 0.423, cz), (13.12, 0.1, 11.03), "Esmalte", 1.64, 0.039)
for k in [-1, 0, 1]:
    for j in [-1, 0, 1]:
        a = 3.94 if j else 4.54
        caixa(
            "Ilha",
            (cx + j * 4.38, 0.488, cz + k * 3.55),
            (a, 0.089, 3.34),
            "Friso" if j or k else "Ouro",
            0.98 if j * k else 0.37,
            0.035,
        )
for k in [-1, 1]:
    caixa("T", (cx, 0.484, cz + 1.75 * k), (3.2, 0.086, 0.73), "Ouro", 0.1, 0.024)
unir("MetalFace", base)
caixa("BaseCartao", (0, -0.262, 0), (85.6, 0.237, 53.98), "Noite", 3.175, 0.064)
caixa("Filme", (0, -0.089, 0), (84.96, 0.106, 53.36), "Anil", 2.95, 0.045)
trilha("Laminado", 0, -0.098, 0, 85.32, 53.68, 3.14, "Ouro", 0.075)
base = len(objetos)
# Quatro voltas contínuas ligadas a dois contatos do módulo.
pontos = [
    (cx - 3, 0.018, -4.95),
    (-27.35, 0.018, -14.8),
    (-30.5, 0.018, -18.2),
    (-30.5, 0.018, -23.85),
]
for i in range(4):
    a = 40.1 - 0.69 * i
    b = 23.85 - 0.69 * i
    r = 4 - 0.45 * i
    for k, (px, pz) in enumerate(
        [(a - r, -b + r), (a - r, b - r), (-a + r, b - r), (-a + r, -b + r)]
    ):
        for j in range(12):
            t = (k - 1 + j / 11) * pi / 2
            ponto = (px + r * cos(t), 0.056, pz + r * sin(t))
            pontos.append(ponto)
    if i != 3:
        pontos.extend([(-33, 0.056, -b), (-32.31, 0.056, -b + 0.69)])
pontos.extend([(-23.3, 0.056, -21.78), (-21.35, 0.056, -19.83), (-21.35, 0.056, -4.95)])
perfil("Enrolamento", pontos, "Fio", 0.157, False, 12)
unir("Antena", base)
base = len(objetos)
caixa("Modulo", (cx, 0.04, cz), (12.8, 0.152, 10.4), "Negro", 1, 0.034)
for i in range(14):
    for j in [-1, 1]:
        z = cz + (i - 6.5) * 0.635
        caixa("Ligacao", (cx + 5.81 * j, 0.14, z), (1.58, 0.095, 0.383), "Friso", 0.074, 0.03)
        perfil(
            "Vinculo",
            [
                (
                    cx + j * (2.14 + 3.16 * a),
                    0.26 + 0.63 * sin(pi * a),
                    cz + (i - 6.5) * (0.261 + 0.374 * a),
                )
                for a in [b * 0.1 for b in range(11)]
            ],
            "Ouro",
            0.041,
        )
for i in [-1, 1]:
    caixa("Entrada", (cx + i * 3, 0.098, cz - 5.035), (1.1, 0.137, 0.86), "Friso", 0.18, 0.04)
    perfil(
        "Conector",
        [
            (cx + 3 * i, 0.12, cz - 5),
            (cx + 3 * i, 0.33, cz - 3.4),
            (cx + i * 1.61, 0.403, cz - 1.98),
        ],
        "Friso",
        0.105,
    )
caixa("MolduraDie", (cx, 0.094, cz), (4.92, 0.19, 4.67), "Ouro", 0.165, 0.06)
caixa("Nucleo", (cx, 0.22, cz), (4.48, 0.16, 4.22), "Silicio", 0.077, 0.03)
unir("Encapsulamento", base)
placa("Die", (cx, 0.307, cz), 4.406, 4.15)
fechar("Cartao")
caixa("Cartola", (0, 0, 0), (85.6, 0.762, 53.98), "Laranja", 3.175, 0.186)
placa("Bilhete", (0, 0.402, 0), 85.56, 53.94)
fechar("Passe")

# Leitor com visor, teclado de membrana, bobina na moldura e placa lógica sob a tela.
base = len(objetos)
caixa("Saia", (0, -23.7, 32), (86, 12, 169), "Negro", 14, 4)
caixa("Corpo", (0, -15, 32), (91.2, 15, 176), "Grafite", 13, 3.2)
caixa("Rebaixo", (0, -12.41, 31), (91.6, 2.4, 175.9), "Negro", 12.7, 0.62)
caixa("Faixa", (0, -11.3, 31), (91.74, 0.57, 176.04), "Inox", 12.7, 0.25)
for x in [-26, 26]:
    for z in [-27, 90]:
        caixa("Pe", (x, -30, z), (17, 4, 12), "Onix", 5, 0.85)
for x in [-1, 1]:
    for i in range(8):
        caixa("Som", (45.56 * x, -17, 42 + i * 3.4), (0.42, 4.7, 1.37), "Negro", 0.185, 0.14)
caixa("Leitura", (0, -18.4, 119.1), (63, 2.6, 3), "Negro", 0.67, 0.33)
caixa("Leitor", (0, -16.64, 119.38), (62, 0.41, 2.9), "Inox", 0.4, 0.16)
# Teclado.
caixa("Suporte", (0, -5.96, 79.5), (89.8, 10.5, 82), "Grafite", 11, 2.3)
caixa("Painel", (0, -0.78, 79), (79.5, 2.4, 74), "Negro", 6.5, 1)
for j in range(4):
    for i in range(4):
        x, z = (i - 1.5) * 18.77, 53.8 + 16.84 * j
        m = "Tecla" if i < 3 else ["Vermelho", "Acafrão", "Verde", "Verde"][j]
        if i == 3 and j == 3:
            continue
        caixa(
            "Botao",
            (x, 0.94, z + (8.42 if i == 3 and j == 2 else 0)),
            (16.5, 4.7, 31.2 if i == 3 and j == 2 else 14.35),
            m,
            3.02,
            1.02,
        )
for x in [-36, 36]:
    caixa("Fenda", (x, -10, -42), (5, 2, 12), "Borracha", 2, 0.49)
unir("Gabinete", base)
placa("Teclado", (0, 3.34, 79.06), 75.08, 67.36)
base = len(objetos)
caixa("Tampa", (0, -3.2, -5.4), (91, 7, 99), "Grafite", 11, 2.4)
caixa("Orla", (0, 0.16, -5), (86, 1.1, 93), "Pewter", 8, 0.5)
caixa("Vidro", (0, 0.74, -5), (85.1, 1.29, 92.2), "LCD", 7.8, 0.6)
caixa("Display", (0, 1.313, 0.7), (68, 0.51, 67), "Onix", 3.5, 0.23)
arco("Sinal", -3.16, 1.406, -41.6, 9.7, "Aluminio")
for x in [-31, 31]:
    for j in range(6):
        cilindro("Grade", (x + (j - 2.5) * 1.84, 1.435, -42), 0.48, 0.15, "Onix", 0.03, 16)
unir("Moldura", base)
placa("Tela", (0, 1.612, 0.7), 66, 65)
for i in range(4):
    caixa(
        "Indicador" + str(i), ((i - 1.5) * 10.2, 1.43, 37.9), (7.16, 0.51, 1.38), "Led", 0.64, 0.19
    )
base = len(objetos)
caixa("FR4", (0, -7.76, -4.1), (85.5, 1.3, 92.3), "Circuito", 6, 0.4)
caixa("Centro", (0, -7, -0.7), (65.2, 0.42, 64), "Verniz", 2, 0.15)
for x in [-37.9, 37.9]:
    for z in [-42.2, 34.6]:
        cilindro("Arruela", (x, -6.97, z), 2.31, 0.49, "Ouro", 0.16)
        cilindro("Philips", (x, -6.46, z), 1.6, 0.6, "Inox", 0.11)
        for a in [0, pi / 2]:
            caixa("Cruz", (x, -6.15, z), (2.2, 0.066, 0.43), "Negro").rotation_euler.z = a
for x, z, d, h in [
    (-8, 1, 18, 17),
    (16, -12, 11, 14),
    (14, 15, 16, 9),
    (-18, -21, 11, 7),
    (-17, 22, 7, 6),
]:
    caixa("CI", (x, -5.85, z), (d, 1.54, h), "Negro", 0.43, 0.31)
    cilindro("Ponto", (x - d * 0.38, -5.061, z - h * 0.34), 0.64, 0.054, "Pewter", 0.03, 16)
    for s in [-1, 1]:
        for i in range(int(h) - 2):
            xx = x + s * (d * 0.5 + 0.57)
            zz = z + i + 1.5 - h / 2
            caixa("Perna", (xx, -6.25, zz), (1.46, 0.56, 0.52), "Aluminio", 0, 0.086, 2)
            perfil(
                "Pista",
                [
                    (xx, -6.79, zz),
                    (xx + 1.46 * s, -6.79, zz),
                    (xx + 4.5 * s, -6.79, zz + s * 3.04),
                    (xx + 5.7 * s, -6.79, zz + s * 3.04),
                ],
                "Latão",
                0.065,
                False,
                5,
            )
    for j in range(4):
        caixa(
            "Marca",
            (x - 0.38, -5.07, z - 1 + j * 0.66),
            (d * (0.31 + 0.13 * sin(j)), 0.05, 0.21),
            "Pewter",
        )
for x in [-31, -4, 4, 29]:
    for z in range(-27, 29, 3):
        if abs(x) < 10 and abs(z) < 15:
            continue
        m = aleatorio.choice(["Ceramica", "Noite", "Grafite"])
        caixa("SMD", (x, -6.1, z), (2.9, 1.04, 1.5), m, 0, 0.12, 2)
        for i in [-1, 1]:
            caixa("Solda", (x + 1.32 * i, -6.16, z), (0.65, 1.43, 1.57), "Inox", 0, 0.17, 2)
for i in range(32):
    x = (i - 15.5) * 1.62
    caixa("Pente", (x, -6.93, -43), (1.22, 0.61, 5.9), "Friso", 0.22, 0.19)
    perfil(
        "Bus",
        [(x, -7, -42), (x, -7, -40), (x * 0.91, -7, -37.5), (x * 0.91, -7, -32.5)],
        "Fio",
        0.16,
    )
for x in [-27.4, -8, 19]:
    for z in [25, -26.9]:
        cilindro("Lata", (x, -5.52, z), 2.66, 2.7, "Aluminio", 0.14, 24)
        cilindro("Topo", (x, -4.14, z), 2.25, 0.13, "Grafite", 0.04, 24)
for x, z in [(-12, -43), (-7, -30)]:
    cilindro("BasePino", (x, -6.61, z), 1.26, 0.58, "Pewter", 0.13, 24)
    cilindro("Estanho", (x, -6.31, z), 1.02, 0.38, "Inox", 0.12, 24)
unir("Placa", base)
placa("Pistas", (0, -6.765, -0.7), 64.93, 63.88)
placa("LeitorChip", (-8, -5.011, 1), 15.26, 12.9)
base = len(objetos)
for x, z in [(-12, -43), (-7, -30)]:
    cilindro("ContatoVertical", (x, -11.42, z), 0.62, 10.21, "Latão", 0.072, 20)
unir("ContatosLeitor", base)
base = len(objetos)
voltas = []
for i in range(4):
    a = 40.42 - i * 1.78
    r = 10.2 - i * 1.77
    for k, (x, z) in enumerate(
        [(a - r, -a + r), (a - r, a - r), (-a + r, a - r), (-a + r, -a + r)]
    ):
        for j in range(16):
            t = (k - 1 + j / 15) * pi / 2
            voltas.append((x + r * cos(t), -4.23, z + r * sin(t)))
    if i != 3:
        voltas.extend([(-24, -4.23, -a), (-21.9, -4.23, -a + 1.78)])
perfil(
    "Espiral",
    [(-12, -6.75, -43), (-12, -4.23, -40.42)]
    + voltas
    + [(-17, -4.23, -35.08), (-12, -4.23, -35.08), (-7, -6.92, -30)],
    "Fio",
    0.784,
    False,
    16,
)
unir("Bobina", base)
fechar("Terminal")

# Representação lenta do campo em linhas fechadas. A corrente permanece nas espiras metálicas.
for i in range(12):
    a = tau * i / 12
    for k in range(2):
        arco_campo = []
        for j in range(96):
            t = tau * j / 96
            altura = sin(t) * (30 + 18 * k)
            r = (39.57 + (21.8 + 12.7 * k) * cos(t)) * (1 + 0.087 * (1 - cos(4 * a)))
            arco_campo.append((cos(a) * r, altura - 4.23, sin(a) * r))
        perfil("Fluxo" + str(k), arco_campo, "Magnetismo", 0.225 - 0.064 * k, True, 8)
bola("Pulso", (0, 0, 0), 1, "Linha")
fechar("Campo")

# Café noturno. A área do balcão é larga o bastante para a órbita de produto.
caixa("Balcao", (0, -59, 0), (2400, 54, 1470), "Carvalho", 22, 7)
placa("Madeira", (0, -31.939, 0), 2380, 1455)
placa("Vitral", (0, 622, -945), 4200, 1800, True)
base = len(objetos)
for i in range(-3, 4):
    caixa("Montante", (600 * i, 575, -917), (27, 1954, 52), "Negro", 6, 4)
for i in range(3):
    caixa("Travessa", (0, 99 + 410 * i, -914), (3900, 18, 52), "Pewter", 4, 3)
for z in [-590, -544]:
    caixa("Bandeja", (0, -24, z), (2092, 14, 12), "Friso", 3, 1)
for x in [-540, -270, 230, 560]:
    y = 271 + aleatorio.randrange(155)
    cilindro("Cordao", (x, 800 + y, -571), 4, 1600, "Negro")
    cilindro("Soquete", (x, y, -571), 19, 62, "Latão", 5)
    bola("Pendente", (x, y - 45, -571), 48, "LuzQuente")
for i in range(15):
    x = -876 + i * 126
    caixa("Bar", (x, 22, -631), (85, 109, 116), "Carvalho", 7, 3)
    cilindro("Garrafa", (x, 133, -643), 34, 137, "Vidro", 10)
    cilindro("Gargalo", (x, 216, -643), 18, 67, "Vidro", 6)
    cilindro("Rolha", (x, 254, -643), 18.4, 16, "Ouro", 3)
unir("FundoCafe", base)
# Porta-menu reversível para inserção em outros usos.
base = len(objetos)
caixa("Porta", (106, 30, -120), (105, 116, 5), "Friso", 1.73, 1.4)
caixa("Apoio", (106, -29, -120), (111, 6, 50), "Inox", 4, 2)
unir("Menu", base)
placa("Patrocinio", (106, 30, -117.31), 101, 112, True)
# A luz do vapor incide sobre lâminas texturizadas que se cruzam.
placa("Vapor", (0, 0, 0), 102, 125, True)
fechar("Balcao")


# Estação subterrânea. Evocação dos carros anteriores à reforma de 1998.
def frontal(nome, xyz, xyz_tam, mat, raio=0, bisel=0):
    w, h, d = xyz_tam
    o = caixa(nome, xyz, (w, d, h), mat, raio, bisel)
    o.rotation_euler.x = pi / 2
    return o


def disco(nome, xyz, r, h, mat, bisel=0, lados=48):
    o = cilindro(nome, xyz, r, h, mat, bisel, lados)
    o.rotation_euler.x = pi / 2
    return o


def lado(nome, xyz, xyz_tam, mat, raio=0, bisel=0):
    d, h, w = xyz_tam
    o = frontal(nome, xyz, (w, h, d), mat, raio, bisel)
    o.rotation_euler.z = pi / 2
    return o


base = len(objetos)
frontal("Carro", (0, 2200, -9270), (2970, 2810, 17700), "Aluminio", 315, 62)
frontal("Teto", (0, 3374, -9325), (2660, 516, 17390), "Pewter", 184, 80)
frontal("Quadro", (0, 723, -9200), (2690, 480, 17600), "Negro", 102, 64)
frontal("Capo", (0, 2201, -387), (2980, 2830, 835), "Claro", 333, 66)
frontal("Batente", (0, 1069, 34), (2768, 354, 136), "Negro", 62, 37)
frontal("Guarda", (0, 1443, 33), (2976, 338, 53), "Vermelho", 12, 5)
frontal("FioVermelho", (0, 1191, 31), (2948, 81, 53), "Vermelho", 12, 5)
frontal("Vivo", (0, 3397, 41), (2700, 87, 27), "Vermelho", 8, 3)
frontal("Filete", (0, 3325, 44), (2821, 27, 27), "Acafrão", 6, 3)
# Porta central da cabine.
frontal("JuntaCabine", (0, 2341, 49), (1022, 2417, 38), "Pewter", 38, 10)
frontal("Escotilha", (0, 2339, 69), (991, 2405, 33), "Claro", 35, 9)
for y, h, m in [
    (3397, 86, "Vermelho"),
    (3324, 27, "Acafrão"),
    (1443, 341, "Vermelho"),
    (1191, 83, "Vermelho"),
]:
    frontal("FaixaCabine", (0, y, 89), (991, h, 18), m, 3, 3)
frontal("Destino", (0, 2961, 96), (834, 386, 44), "Negro", 61, 18)
frontal("Grelha", (0, 2125, 94), (626, 269, 29), "Ceramica", 49, 9)
for j in range(6):
    frontal("EntradaAr", (0, 2020 + 42 * j, 112), (520, 23, 17), "Pewter", 8, 5)
frontal("Engate", (0, 825, 21), (593, 279, 524), "Grafite", 76, 45)
for s in [-1, 1]:
    x = s * 940
    frontal("Caixilho", (x, 2555, 54), (720, 1262, 62), "Pewter", 120, 15)
    frontal("BorrachaJanela", (x, 2555, 78), (679, 1212, 63), "Negro", 92, 12)
    frontal("Parabrisa", (x, 2555, 114), (636, 1165, 15), "Vidro", 76, 6)
    frontal("Persiana", (x, 2964, 125), (581, 278, 9), "Onix", 36, 3)
    # Limpadores e alças.
    perfil(
        "Limpador", [(s * 1055, 1801, 154), (s * 868, 2109, 162), (s * 720, 2569, 171)], "Negro", 16
    )
    perfil("Haste", [(s * 689, 2711, 161), (s * 934, 2057, 183)], "Negro", 24)
    disco("Parafuso", (s * 1055, 1801, 147), 42, 84, "Inox", 5)
    frontal("Lataria", (x, 885, 95), (752, 355, 137), "Claro", 65, 32)
    frontal("Conjunto", (x, 888, 167), (634, 227, 20), "Pewter", 32, 8)
    frontal("Alerta", (x + s * 105, 894, 184), (242, 146, 32), "Rubi", 57, 9)
    disco("CapaFarol", (s * 769, 895, 187), 105, 47, "Negro", 12)
    disco("AnelFarol", (s * 769, 895, 212), 91, 17, "Inox", 6)
    disco("FocoFarol", (s * 769, 895, 223), 77, 12, "Farol", 5)
    for k in range(5):
        frontal("GrelhaInferior", (s * 956, 724 + k * 16, 169), (492, 9, 12), "Grafite", 3, 2)
    disco("Trava", (s * 425, 2853, 113), 12, 16, "Inox", 2)
    perfil(
        "Mangueira",
        [
            (s * (300 + 430 * t), 775 - 355 * sin(pi * t), 65 + 76 * sin(pi * t))
            for t in [j / 24 for j in range(25)]
        ],
        "Negro",
        41,
    )
    for z in [-1060, -4390, -7720, -11050, -14380]:
        lado("BatentePorta", (s * 1487, 2118, z), (28, 2151, 1549), "Negro", 31, 10)
        for j in [-1, 1]:
            lado("Porta", (s * 1507, 2120, z + j * 382), (19, 2124, 746), "Aluminio", 17, 6)
            lado("Junta", (s * 1521, 2543, z + j * 382), (23, 961, 544), "Negro", 100, 9)
            lado("Cristal", (s * 1534, 2543, z + j * 382), (12, 907, 498), "Vidro", 83, 5)
            lado("Reflexo", (s * 1542, 2911, z + j * 382), (4, 43, 446), "LuzFria")
        lado("CaixilhoLateral", (s * 1492, 2493, z - 1655), (28, 1074, 1422), "Negro", 98, 9)
        lado("Janelão", (s * 1508, 2493, z - 1655), (18, 992, 1374), "LuzQuente", 88, 6)
        lado("Banco", (s * 1520, 2137, z - 1655), (7, 277, 1365), "Pewter", 55, 3)
        lado("Travessa", (s * 1520, 2492, z - 1655), (11, 997, 49), "Inox", 3, 3)
    for j in range(4):
        lado("Nervura", (s * 1490, 1505 + j * 41, -9198), (14, 21, 17261), "Pewter", 5, 4)
    for z in [-1770, -3500, -14560, -16290]:
        lado("Eixo", (s * 842, 389, z), (640, 603, 677), "Pewter", 210, 48)
        roda = cilindro("Roda", (s * 763, 418, z), 419, 180, "Inox", 23)
        roda.rotation_euler.y = pi / 2
    for z in range(-17001, -500, 670):
        lado("Respiro", (s * 1324, 3390, z), (132, 226, 575), "Pewter", 31, 23)
unir("Linha97", base)
placa("DestinoTrem", (0, 2961, 120), 788, 337, True)
placa("NumeroTrem", (940, 2964, 132), 541, 231, True)
placa("AvisoCabine", (-940, 2964, 132), 541, 231, True)
fechar("Trem")

base = len(objetos)
caixa("Lastro", (0, -277, 0), (26711, 220, 68000), "Negro")
caixa("Plataforma", (6135, 459, 0), (9000, 1234, 65950), "Granilite", 0, 31)
caixa("Amarela", (1920, 1081, 0), (124, 8, 65599), "Acafrão")
caixa("Beirada", (1722, 1081, 0), (159, 8, 65599), "Pewter")
for j in range(4):
    caixa("FrisoPiso", (1671 + j * 35, 1087, 0), (12, 5, 65599), "Aluminio")
caixa("Teto", (0, 5530, 0), (25744, 107, 69044), "Grafite")
caixa("Parede", (-2480, 2126, 0), (129, 5893, 65000), "Pewter")
for x in [-760, 760]:
    for y, hh, d in [(-4, 59, 84), (-54, 76, 38), (-102, 38, 136)]:
        caixa("Aço", (x, y, 0), (d, hh, 65201), "Inox", 0, 4, 2)
for z in range(-18100, 17400, 620):
    caixa("Dormente", (0, -131, z), (2530, 48, 164), "Pewter", 0, 7, 2)
    for x in [-760, 760]:
        caixa("Grampo", (x, -85, z), (244, 49, 52), "Latão")
for x in [-1790, 1380, 4010, 6990]:
    caixa("Duto", (x, 4820, 0), (472, 590, 62197), "Pewter", 0, 37)
    for j in [-1, 1]:
        caixa("Calha", (x + j * 128, 4489, 0), (130, 112, 62388), "Aluminio", 0, 13)
        for z in range(-29500, 23000, 3150):
            caixa("Fluorescente", (x + j * 128, 4421, z), (85, 53, 2853), "LuzFria", 0, 16)
for i in range(18):
    caixa("Forro", (-2223 + i * 515, 4887, 0), (71, 315, 58633), "Negro")
for y in [336, 478, 600, 3500, 3785]:
    perfil("Cabo", [(-2340, y, -28021), (-2340, y, 31230)], "Negro", 52)
for z in range(-24500, 20300, 4600):
    caixa("Pilar", (4262, 2762, z), (1030, 3498, 1060), "Azulejo", 101, 24)
    caixa("PePilar", (4262, 1200, z), (1089, 251, 1116), "Inox", 106, 28)
    caixa("TopoPilar", (4262, 3996, z), (1138, 43, 1149), "Aluminio", 111, 16)
    caixa("Viga", (0, 4134, z), (25740, 333, 372), "Grafite", 0, 20)
    for j in [-1, 1]:
        caixa("BordaPainel", (4256, 2641, z + j * 535), (987, 476, 24), "Negro", 6, 6)
    caixa("PlacaParede", (-2397, 2188, z), (91, 1977, 3302), "Azul", 0, 11)
    caixa("LuzParede", (-2211, 3410, z), (85, 37, 2958), "LuzQuente", 0, 12)
    caixa("Banco", (5672, 1564, z), (873, 94, 3582), "Inox", 41, 22)
    for j in [-1, 1]:
        caixa("PesBanco", (5672, 1319, z + j * 1390), (636, 451, 83), "Grafite", 11, 7)
for z in range(-12300, 13500, 160):
    for j in range(3):
        cilindro("Tatil", (2212 + j * 91, 1088, z), 33, 13, "Acafrão", 0, 10)
unir("Metro", base)
placa("Piso", (7074, 1077, 0), 10124, 51040)
topo = placa("ParedeEsquerda", (-2406, 2450, 0), 48976, 4848, True)
topo.rotation_euler.z = pi / 2
for i, z in enumerate(range(-24500, 20300, 4600)):
    placa("Plataforma" + str(i), (4256, 2641, z + 551), 969, 440, True)
    letreiro = placa("Linha" + str(i), (-2342, 2188, z), 3267, 1900, True)
    letreiro.rotation_euler.z = pi / 2
fechar("Estacao")

# Guichê, moeda cenográfica e bloqueio de três braços.
base = len(objetos)
cilindro("FaceMoeda", (0, 0, 0), 12.48, 1.95, "Latão", 0.164, 96)
for j in range(85):
    a = j * tau / 85
    caixa(
        "Serrilha", (12.469 * cos(a), 0, -12.469 * sin(a)), (0.15, 1.53, 0.26), "Ouro", 0, 0.047, 2
    ).rotation_euler.z = a
for s in [-1, 1]:
    toro("OrlaMoeda", (0, 0.967 * s, 0), 11.93, 0.34, "Friso", 0.62)
    toro("OrlaInterna", (0, 0.96 * s, 0), 9.91, 0.094, "Friso", 0.85)
    for j in range(48):
        a = j * tau / 48
        cilindro(
            "PontoMoeda", (10.94 * cos(a), 0.961 * s, 10.94 * sin(a)), 0.177, 0.22, "Friso", 0.03, 9
        )
# Algarismo em relevo.
for x, z, w, h in [(0, 0, 1.81, 11.7), (0.064, 5.27, 6.1, 1.24)]:
    caixa("Um", (x, 1.094, z), (w, 0.346, h), "Friso", 0.17, 0.14)
caixa(
    "Serifa", (-1.56, 1.107, -4.37), (4.29, 0.36, 1.557), "Friso", 0.29, 0.14
).rotation_euler.z = 0.539
for s in [-1, 1]:
    for j in range(4):
        o = caixa(
            "Laurel",
            (s * (6.76 - 0.167 * (j - 2) ** 2), 1.022, 2 * j - 2),
            (1.19, 0.22, 2.21),
            "Ouro",
            0.566,
            0.071,
        )
        o.rotation_euler.z = s * (0.54 + 0.12 * j)
for i in range(5):
    a = tau * i / 5
    o = cilindro("Flor", (3.27 * cos(a), -0.98, -3.27 * sin(a)), 2.65, 0.31, "Inox", 0.103)
    o.scale.x = 1.59
    o.rotation_euler.z = a
cilindro("Miolo", (0, -1.08, 0), 1.4, 0.27, "Friso", 0.09)
unir("Dinheiro", base)
fechar("Moeda")

base = len(objetos)
caixa("Pedestal", (0, 435, -282), (313, 870, 1039), "Pewter", 56, 15)
caixa("PeInox", (0, 84, -282), (327, 168, 1063), "Negro", 67, 11)
caixa("PainelVertical", (0, 594, 225), (275, 608, 44), "Negro", 20, 11)
caixa("Sobretampo", (0, 883, -282), (355, 171, 1090), "Inox", 72, 38)
caixa("Tampo", (0, 960, -282), (345, 65, 1084), "Pewter", 65, 18)
caixa("Alvo", (0, 993, 0), (210, 19, 270), "Negro", 28, 6)
caixa("Toque", (0, 1004, 0), (188, 11, 246), "Acafrão", 25, 5)
for i in range(3):
    trilha("Gravura", 0, 1009.62, -0.5, 120.2 + i * 8, 89 + i * 9, 19 + i * 4, "Latão", 1.24)
for x in [-80, 80]:
    for z in [-103, 103]:
        cilindro("Tacha", (x, 1009.5, z), 5, 1.8, "Inox", 0.48)
        caixa("Fenda", (x, 1010.43, z), (7, 0.4, 1.5), "Negro")
caixa("VisorAntigo", (0, 996, -196), (208, 20, 82), "Negro", 18, 6)
caixa("Ticket", (0, 994, 175), (155, 8, 36), "Negro", 5, 3)
caixa("FendaTicket", (0, 998, 175), (67, 5, 7), "Aluminio", 3, 1.7)
for x in [-1, 1]:
    caixa("Rebite", (x * 175, 859, -275), (3, 48, 898), "Acafrão", 1, 1)
    caixa("FaixaCatraca", (x * 154, 453, -282), (20, 590, 927), "Aluminio", 9, 8)
    for j in range(4):
        caixa("FrisoCatraca", (x * 164, 217 + 24 * j, -281), (6, 5, 881), "Pewter", 1, 1)
frontal("PisoSeta", (0, 699, 254), (223, 237, 29), "Grafite", 35, 9)
frontal("Seta", (0, 699, 276), (190, 191, 22), "Negro", 23, 10)
perfil("Cubo", [(111, 821, -188), (205, 727, -188)], "Pewter", 109, False, 32)
unir("Torniquete", base)
placa("VisorCatraca", (0, 1006.52, -196), 177, 61)
placa("SetaLivre", (0, 699, 288), 175, 175, True)
placa("FaixaLeitura", (0, 1010.61, 0), 96, 62)
base = len(objetos)
for j in range(3):
    a = tau * j / 3
    x, y, z = (1 + cos(a)) * 0.5, (cos(a) - 1) * 0.5, sin(a) * 0.70710678

    def ponta(t, x=x, y=y, z=z):
        return (x * t, y * t, z * t)

    for t, u, m, r in [
        (0, 112, "Pewter", 39),
        (110, 536, "Aluminio", 24),
        (528, 553, "Grafite", 25),
    ]:
        perfil("HasteCatraca", [ponta(t), ponta(u)], m, r, False, 32)
    bola("Ponteira", ponta(550), 24.91, "Pewter")
bola("Rotor", (0, 0, 0), 91, "Inox")
unir("Tripode", base)
# Pivô para girar em torno do eixo (1,-1,0) no Three.js.
objetos[-1].location = pos(201, 732, -188)
fechar("Catraca")
base = len(objetos)
caixa("Guiche", (0, -24, 0), (1320, 48, 660), "Granilite", 26, 9)
caixa("Detalhe", (0, -19, 0), (1323, 3, 663), "Friso", 26, 0.5)
for z in [-145, 104]:
    caixa("Beira", (0, 3, z), (1260, 6, 5), "Inox", 2, 1.49)
unir("Pedra", base)
fechar("Guiche")

bpy.ops.object.select_all(action="DESELECT")
bpy.ops.wm.save_as_mainfile(filepath=str(dest / "Aproximacao.blend"), compress=True)
