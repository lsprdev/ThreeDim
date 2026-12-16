"""Mosaico tátil, peças de cena e câmera. Coordenadas em mm, Y para cima no GLB.
Blender 5 em segundo plano, passar a pasta de saída e matriz.json depois de --.
"""

import json
import sys
from math import cos, pi, radians, sin, tau
from pathlib import Path

import bmesh
import bpy
from mathutils import Matrix

if not bpy.app.background:
    raise RuntimeError("Executar em segundo plano para preservar a cena de trabalho.")
dest, matriz = map(Path, sys.argv[sys.argv.index("--") + 1 :])
qr = json.loads(matriz.read_text())
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.context.preferences.filepaths.save_version = 0
scene = bpy.context.scene
scene.unit_settings.system = "METRIC"
scene.unit_settings.length_unit = "MILLIMETERS"
materiais = {}
objetos = []
fonte = bpy.data.fonts.load("/System/Library/Fonts/Supplemental/Arial Black.ttf")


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
cor("Lente", "123165", 0.63, 0.1)
cor("Sinal", "ff3820", 0.15, 0.24)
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


def texto(nome, xyz, tam, s, mat):
    f = bpy.data.curves.new(nome, "FONT")
    f.body, f.font, f.size, f.align_x, f.align_y = s, fonte, tam * 0.001, "CENTER", "CENTER"
    f.extrude = 0.00055
    f.bevel_depth = 0.00017
    f.bevel_resolution = 2
    o = obj(nome, f, mat, xyz)
    bpy.context.view_layer.update()
    deps = bpy.context.evaluated_depsgraph_get()
    mesh = bpy.data.meshes.new_from_object(o.evaluated_get(deps), depsgraph=deps)
    objetos.remove(o)
    bpy.data.objects.remove(o, do_unlink=True)
    return obj(nome, mesh, mat, xyz)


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
caixa("Pe", (0, 3.4, 0), (447, 6.8, 447), "Petroleo", 29, 2)
caixa("Chassi", (0, 13.4, 0), (454, 17.4, 454), "Petroleo", 30, 4.8)
caixa("Etiqueta", (-240, 13.6, 0), (147, 17, 109), "Petroleo", 19, 3.3)
caixa("Faixa", (0, 20.3, 0), (452, 5.8, 452), "Cobre", 29, 1.9)
caixa("Filete", (0, 23, 0), (446, 3.2, 446), "Ouro", 26, 0.9)
caixa("Borda", (0, 25.8, 0), (442, 5.5, 442), "Cobre", 25, 2.2)
caixa("Reserva", (0, 28, 0), (426, 4.8, 426), "Fibra", 19, 1.6)
caixa("Papel", (0, 30, 0), (423, 5, 423), "Papel", 17, 1.9)
caixa("Botao", (-269, 25.5, 0), (77, 14, 91), "Cobre", 14, 3.3)
texto("LetraA", (-269, 33.2, -1), 79, "A", "Letra")
texto("LetraB", (-269, 33.2, -1), 79, "B", "Letra")
for x in (-1, 1):
    for z in (-1, 1):
        cilindro("Fixador", (x * 212, 28, z * 196), 4, 2.1, "Ouro", 0.6, 22)
        r = caixa("Fenda", (x * 212, 29.05, z * 196), (4.4, 0.3, 0.9), "Letra")
        r.rotation_euler.z = 0.7 * x * z
placa = objetos[:]
# Módulo de 9 mm no centro da grade de 37 × 37. Folga e chanfro mantidos no macro.
pino = caixa("Modulo", (0, 36, 0), (8.99, 7, 8.99), "Onix", 0, 0.135, 2)
inicio = len(objetos)
caixa("Tapete", (0, -12, 0), (2170, 24, 1390), "Borracha", 62, 6)
for z in (-1, 1):
    caixa("Trilho", (0, -6, z * 675), (2100, 21, 22), "Ouro", 6, 4.2)
    caixa("Calha", (0, -2, z * 650), (2100, 9, 13), "Petroleo", 4, 2.2)
for x in (-1, 1):
    caixa("Friso", (x * 1000, -1, 0), (14, 4, 1320), "Aluminio", 4, 1.2)
# Suporte de publicidade modular. Face lisa, sem inscrição neste episódio.
caixa("Pedestal", (0.0, 8, 0), (195, 16, 124), "Petroleo", 15, 4)
caixa("PedestalFriso", (0, 17, 0), (167, 7, 39), "Ouro", 8, 2)
caixa("Encosto", (0, 116, 0), (178, 202, 11), "Aluminio", 0, 4.4)
caixa("Patrocinio", (0, 117, 6.5), (162, 184, 2.4), "Papel", 0, 1.1)
# Close do guizo articulado sobre o colar.
toro("Coleira", (0, 0, 0), 84, 7, "Couro", 2.2)
toro("Argola", (0, 29, 0), 8, 2.5, "Ouro").rotation_euler.x = pi / 2
bola("Guizo", (0, 0, 0), 23, "Ouro")
toro("Emenda", (0, 0, 0), 22.4, 2.35, "Ouro")
for x in (-1, 1):
    bola("Furo", (x * 8, -10, 18), 3.6, "Letra")
caixa("Rasgo", (0, -10, 20), (15, 3, 2), "Letra", 0, 0.9)
# Lente de CFTV. O eixo óptico é vertical antes de inclinar o corpo articulado.
caixa("Camera", (0, 0, 0), (230, 218, 164), "Papel", 29, 21)
caixa("Face", (0, 103, 0), (216, 28, 151), "Petroleo", 0, 13.9)
cilindro("Bocal", (0, 126, 0), 66, 32, "Onix", 5)
for y, r, m in [
    (141, 63, "Aluminio"),
    (144, 57, "Petroleo"),
    (147, 50, "Ouro"),
    (150, 48, "Letra"),
    (153, 37, "Lente"),
]:
    cilindro("Foco", (0, y, 0), r, 6, m, 1.8)
bola("Cristal", (0, 135, 0), 36, "Lente")
cilindro("Gravando", (82, 117, -44), 9, 8, "Sinal", 2.7, 32)
for x in (-1, 1):
    for i in range(7):
        caixa("Vento", (x * 114, -43 + i * 13, 0), (3, 6, 76), "Petroleo", 0, 1.4)
cilindro("Haste", (0, -168, 0), 24, 156, "Petroleo", 5)
cilindro("BaseCamera", (0, -245, 0), 83, 22, "Papel", 5)
# Planos para decalques, luzes projetadas e sombras de contato.
plano("Decalque")
salvar("Bancada", objetos)


# Um único mostrador estático para abrir e inspecionar as duas placas no Studio.
# O filme instancia a mesma peça a partir de Bancada.glb para movê-la em cada plano.
def conjunto(nome, filhos):
    c = bpy.data.collections.new(nome)
    scene.collection.children.link(c)
    for o in filhos:
        scene.collection.objects.unlink(o)
        c.objects.link(o)
    return c


pecas = objetos[:]
quadro = []
for ix, off in enumerate((0, 15)):
    z0 = (-1 if ix == 0 else 1) * 0.244
    for o in placa:
        if o.name == ("LetraB" if ix == 0 else "LetraA"):
            continue
        p = o.copy()
        p.location.y -= z0
        scene.collection.objects.link(p)
        if ix and o.data.materials[0].name == "Cobre":
            p.data = o.data.copy()
            p.data.materials[0] = materiais["Turquesa"]
        quadro.append(p)
    bm = bmesh.new()
    dg = bpy.context.evaluated_depsgraph_get()
    mod = pino.evaluated_get(dg).data
    vertices = [v.co.copy() for v in mod.vertices]
    faces = [f.vertices[:] for f in mod.polygons]
    for iz, linha in enumerate(qr["modulos"]):
        for j, s in enumerate(linha):
            if s == "0" or (off <= iz < off + 7 and off <= j < off + 7):
                continue
            vs = [
                bm.verts.new((v.x + (j - 18) * 0.009, v.y - (iz - 18) * 0.009, v.z))
                for v in vertices
            ]
            for f in faces:
                bm.faces.new([vs[k] for k in f])
    me = bpy.data.meshes.new("Codigo")
    bm.to_mesh(me)
    bm.free()
    quadro.append(obj("Grade" + str(ix), me, "Onix", (0, 36, z0 * 1000)))
salvar("Mostruario", quadro)
conjunto("01 · Comparação para o Studio", quadro)
for nome, grupo in [("02 · Peças da placa", placa + [pino]), ("03 · Acessórios", pecas[inicio:])]:
    c = conjunto(nome, grupo)
    c.hide_viewport = c.hide_render = True
bpy.ops.object.select_all(action="DESELECT")
bpy.ops.wm.save_as_mainfile(filepath=str(dest / "Bancada.blend"), compress=True)
