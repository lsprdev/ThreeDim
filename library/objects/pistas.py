"""Objetos do Arquivo 07. Executar no Blender antes de separar as peças de Turno da noite."""

from math import cos, pi, sin, sqrt, tau
from random import Random

import bpy

PREFIXO = "Pista · "
TAMPO = 0.757
APOTEMA = 5.6  # Distância do eixo do lápis à face plana.
PAUTA = 0.1
ESPESSURA = 19  # As medidas de modelagem abaixo são em milímetros.


def materiais():
    paleta = {}
    for nome, cor, aspereza, metal in [
        ("cartão", "C99256", 0.83, 0),
        ("fibra", "AD764A", 0.84, 0),
        ("papel", "F5E6C5", 0.82, 0),
        ("corte", "D7BB90", 0.86, 0),
        ("linho", "704035", 0.76, 0),
        ("petróleo", "164549", 0.72, 0),
        ("pauta", "81A09B", 0.74, 0),
        ("rubro", "AD3525", 0.68, 0),
        ("latão", "DAA65C", 0.32, 0.72),
        ("grafite", "29252D", 0.37, 0.15),
        ("cedro", "E8B277", 0.76, 0),
        ("verniz", "EE9628", 0.29, 0),
        ("borracha", "CA6D5F", 0.84, 0),
        ("couro", "64362A", 0.61, 0),
        ("louça", "FAE7BF", 0.19, 0),
        ("esmalte", "15525A", 0.22, 0),
        ("mel", "BF6928", 0.28, 0),
        ("café", "31140D", 0.13, 0),
        ("espuma", "BF7844", 0.38, 0),
    ]:
        mat = bpy.data.materials.new(PREFIXO + nome)
        mat.diffuse_color = tuple((c / 255) ** 2.2 for c in bytes.fromhex(cor)) + (1,)
        mat.roughness = aspereza
        mat.metallic = metal
        if not mat.use_nodes:
            mat.use_nodes = True
        shader = mat.node_tree.nodes.get("Principled BSDF")
        shader.inputs["Base Color"].default_value = mat.diffuse_color
        shader.inputs["Metallic"].default_value = metal
        shader.inputs["Roughness"].default_value = aspereza
        paleta[nome] = mat
    return paleta


class Malha:
    """Agrupa os sólidos de uma peça em uma malha com materiais por face."""

    def __init__(self):
        self.vertices = []
        self.faces = []
        self.acabamentos = []

    def adicionar(self, mat, pontos, faces, suave=False):
        inicio = len(self.vertices)
        self.vertices.extend(pontos)
        for face in faces:
            self.faces.append(tuple(inicio + i for i in face))
            self.acabamentos.append((mat, suave))

    def perfis(self, mat, aneis, suave=True, fechar=True):
        n = len(aneis[0])
        topo = n * (len(aneis) - 1)
        inicio = len(self.vertices)
        self.adicionar(
            mat,
            [v for anel in aneis for v in anel],
            (
                (k + i, k + (i + 1) % n, k + (i + 1) % n + n, k + i + n)
                for k in range(0, topo, n)
                for i in range(n)
            ),
            suave,
        )
        if not fechar:
            return
        self.faces.extend(
            (tuple(reversed(range(inicio, inicio + n))), tuple(range(inicio + topo, inicio + topo + n)))
        )
        self.acabamentos.extend([(mat, False)] * 2)

    def torno(self, mat, perfil, n=48, x=0, y=0, fechar=True):
        self.perfis(
            mat,
            [
                [(x + r * cos(i * tau / n), y + r * sin(i * tau / n), z) for i in range(n)]
                for z, r in perfil
            ],
            fechar=fechar,
        )

    def placa(self, mat, x, y, z, largura, altura, topo, angulo=0, raio=0):
        contorno = []
        for i, (sx, sy) in enumerate(((1, 1), (-1, 1), (-1, -1), (1, -1))):
            for j in range(4 if raio else 1):
                a = (i + j / 3) * pi / 2
                u = sx * (largura / 2 - raio) + raio * cos(a)
                v = sy * (altura / 2 - raio) + raio * sin(a)
                contorno.append(
                    (x + u * cos(angulo) - v * sin(angulo), y + u * sin(angulo) + v * cos(angulo))
                )
        self.perfis(mat, [[(u, v, h) for u, v in contorno] for h in (z, topo)], False)

    def texto(self, mat, texto, x, y, z, largura, altura, angulo=0):
        # A face posterior da tinta entra no suporte. Usa a fonte interna do Blender.
        fonte = bpy.data.curves.new(PREFIXO + "tipos", "FONT")
        fonte.body = texto
        fonte.align_x = fonte.align_y = "CENTER"
        fonte.resolution_u = 3
        fonte.extrude = 0.01
        tipo = bpy.data.objects.new(PREFIXO + "matriz", fonte)
        bpy.context.scene.collection.objects.link(tipo)
        try:
            avaliado = tipo.evaluated_get(bpy.context.evaluated_depsgraph_get())
            malha = avaliado.to_mesh()
            vx, vy, _ = zip(*(v.co for v in malha.vertices))
            cx, cy = (max(vx) + min(vx)) / 2, (max(vy) + min(vy)) / 2
            sx, sy = largura / (max(vx) - min(vx)), altura / (max(vy) - min(vy))
            pontos = []
            for ponto in malha.vertices:
                u, v, h = ponto.co
                u, v = (u - cx) * sx, (v - cy) * sy
                pontos.append(
                    (
                        x + u * cos(angulo) - v * sin(angulo),
                        y + u * sin(angulo) + v * cos(angulo),
                        z + h * 15,
                    )
                )
            self.adicionar(mat, pontos, (p.vertices for p in malha.polygons))
            avaliado.to_mesh_clear()
        finally:
            bpy.data.objects.remove(tipo, do_unlink=True)
            bpy.data.curves.remove(fonte)

    def aplicar(self, obj, nome, paleta):
        dados = bpy.data.meshes.new(PREFIXO + nome)
        dados.from_pydata([(x / 1000, y / 1000, z / 1000) for x, y, z in self.vertices], [], self.faces)
        indices = {}
        for face, (mat, suave) in zip(dados.polygons, self.acabamentos, strict=True):
            if mat not in indices:
                indices[mat] = len(indices)
                dados.materials.append(paleta[mat])
            face.material_index = indices[mat]
            face.use_smooth = suave
        dados.update()
        obj.data = dados


def pasta(i):
    m = Malha()
    cor = ("rubro", "linho", "petróleo", "cartão")[i]
    m.placa(cor, 0, 0, 0, 320, 406, 1.6, raio=5)
    # O corte das folhas forma estratos irregulares entre as capas de cartão.
    for j in range(10):
        m.placa(
            ("papel", "corte", "papel", "papel", "corte")[j % 5],
            sin(j * 7),
            cos(j * 4),
            1.6 + 1.5 * j,
            308 + j % 3,
            393 + j % 4,
            3.1 + 1.5 * j,
            raio=2,
        )
    m.placa(cor, 0, 0, 16.6, 320, 406, 18.1, raio=5)
    m.placa("linho", -155, 0, 0.15, 13, 402, 18.7, raio=2)
    m.placa("fibra", -146, 0, 18, 1.4, 399, 18.35)
    for j in range(-24, 25):
        m.placa("fibra", -152, 8 * j, 18.6, 0.8, 5.2, 18.87)
    y = -126 + 84 * i
    m.placa(cor, 167, y, 15, 25, 72, 17.9, raio=4)
    m.placa("papel", 168, y, 17.8, 14, 57, 18.2, raio=1.4)
    m.texto("petróleo", f"0{i + 4}", 168, y, 18.2, 19, 9, -pi / 2)
    m.placa("papel", 0, 0, 18.1, 282, 378, ESPESSURA, raio=1)
    return m


def ficha(m):
    z = ESPESSURA
    tinta = "petróleo"
    m.placa(tinta, -68, 160, z, 108, 27, z + 0.22)
    m.texto("papel", "ARQUIVO 07", -68, 160, z + 0.22, 94, 14)
    m.texto(tinta, "DIVISÃO FERROVIÁRIA", 57, 165, z, 111, 9)
    m.texto(tinta, "BOLETIM   /   TURNO DA NOITE", 57, 153, z, 104, 5)
    m.placa(tinta, 0, 138, z, 244, 1.8, z + 0.2)
    m.texto(tinta, "Estação Central", -39, 112, z, 164, 24)
    m.texto("rubro", "23h17", 85, 111, z, 63, 16)
    m.placa("rubro", 85, 98, z, 69, 1.9, z + 0.17, -0.055)

    # Diagrama do ramal com a estação circulada à mão.
    m.placa(tinta, 0, 48, z, 244, 72, z + 0.16)
    for j in range(-5, 6):
        m.placa("pauta", 20 * j, 48, z + 0.13, 0.31, 70, z + 0.26)
    for y in (28, 48, 68):
        m.placa("pauta", 0, y, z + 0.12, 242, 0.31, z + 0.25)
    for x, y, comprimento, a in [(-83, 38, 60, 0), (-44, 48, 30, pi / 4), (39, 58, 148, 0)]:
        m.placa("papel", x, y, z + 0.14, comprimento, 3, z + (0.4 if a else 0.38), a)
    for x, y, local in [(-91, 38, "CAIS"), (-16, 58, "CENTRAL"), (52, 58, "LAPA"), (97, 58, "NORTE")]:
        m.torno("papel", [(z + 0.15, 5), (z + 0.44, 5)], 20, x, y)
        m.torno("rubro" if x == -16 else tinta, [(z + 0.4, 3), (z + 0.57, 3)], 20, x, y)
        m.texto("papel", local, x, y - 15, z + 0.31, len(local) * 5.9, 6)
    traco = []
    for j in range(54):
        a = j * tau / 48
        r = 1 + 0.4 * sin(4 * a)
        traco.append(
            [
                (-16 + (32 + j / 24 + d) * cos(a), 50 + (21 + j / 28 + d) * sin(a), z + h)
                for d, h in [(-r, 0.14), (-r, 0.61 + j * 0.001), (r, 0.61 + j * 0.001), (r, 0.14)]
            ]
        )
    m.perfis("rubro", traco, False)

    # Marca seca do fundo da caneca, com trechos claros onde o papel absorveu menos.
    rng = Random(17)
    for j in range(93):
        a = tau * j / 93
        if 0.56 < a < 1.6 or rng.random() < 0.12:
            continue
        r = 45 + rng.uniform(-0.4, 0.4)
        m.placa(
            "corte",
            -72 + r * cos(a),
            -99 + r * sin(a),
            z,
            rng.uniform(0.5, 2.3),
            3.35,
            z + rng.uniform(0.04, 0.08),
            a,
        )
    m.texto(tinta, "RELATO DO GUARDA", -75, -7, z, 92, 7)
    for j in range(9):
        m.placa("pauta", 0, -17 - 16 * j, z, 244, 0.56, z + PAUTA)
    m.texto(tinta, "Último trem sem passageiros.", -51, -25, z, 136, 8)
    m.texto(tinta, "Luz acesa na plataforma 3.", -58, -41, z, 122, 8)
    # Dupla borda com falhas na tinta do carimbo.
    a = 0.22
    for largura, altura, traco in [(86, 34, 1.6), (79, 27, 0.7)]:
        for lado in (-1, 1):
            v, u = altura * lado / 2, largura * lado / 2
            m.placa("rubro", 75 - v * sin(a), -46 + v * cos(a), z, largura, traco, z + 0.26, a)
            m.placa("rubro", 75 + u * cos(a), -46 + u * sin(a), z, traco, altura, z + 0.28, a)
    m.texto("rubro", "SIGILOSO", 75, -46, z + 0.09, 68, 13, a)
    for j in range(31):
        u, v = (j * 17 % 79) - 39, (-1) ** j * 17
        m.placa(
            "papel",
            75 + u * cos(a) - v * sin(a),
            -46 + u * sin(a) + v * cos(a),
            z + 0.22,
            0.65 + j % 4 * 0.38,
            1.1,
            z + 0.34,
            a,
        )
    m.texto(tinta, "FOLHA  01  /  04", 87, -170, z, 63, 6)
    for y in (-123, 123):
        m.torno("latão", [(z - 1, 5), (z + 0.7, 5), (z + 1, 4.4)], 24, -131, y)
        m.torno("linho", [(z + 0.95, 2.7), (z + 1.03, 2.7)], 20, -131, y)


def lapis():
    m = Malha()
    raio = APOTEMA

    def eixo(mat, perfil, n=24):
        m.perfis(
            mat,
            [[(x, r * cos(i * tau / n), r * sin(i * tau / n)) for i in range(n)] for x, r in perfil],
            n != 6,
        )

    eixo("grafite", [(-108, 0.16), (-107.8, 0.29), (-103, 1.07)])
    eixo("cedro", [(-103, 1.07), (-100, 1.81), (-85, raio * 2 / sqrt(3))], 6)
    eixo("verniz", [(-85, raio * 2 / sqrt(3)), (82, raio * 2 / sqrt(3))], 6)
    m.texto("petróleo", "BRASIL   •   2 HB", 30, 0, raio, 53, 3.6)
    for x in (65, 68):
        m.placa("rubro", x, 0, raio - 0.1, 1.4, 6.3, raio + 0.07)
    # As nervuras da virola têm o mesmo raio de apoio que a face inferior do lápis.
    eixo(
        "latão",
        [
            (82, 5.4),
            (82.3, raio),
            (83, raio),
            (83.2, 5.38),
            (95, 5.38),
            (95.4, raio),
            (96.4, raio),
            (96.7, 5.18),
        ],
    )
    for x in (84, 85.5, 92, 93.5):
        eixo("latão", [(x, 5.35), (x + 0.24, raio), (x + 0.8, raio), (x + 1, 5.35)])
    eixo("rubro", [(87.5, 5.43), (91, 5.43)])
    eixo("borracha", [(96.7, 5.1), (106, 5.2), (107, 5), (107.8, 4.3), (108, 3.4)])
    return m


def caneca():
    m = Malha()
    # Porta-copo de couro com pesponto. A face superior recebe o anel de apoio da louça.
    m.torno("couro", [(0, 63), (0.6, 64), (3.5, 64), (4, 63)], 80)
    for i in range(64):
        a = tau * i / 64
        m.placa("cedro", 60.6 * cos(a), 60.6 * sin(a), 3.9, 0.83, 3.8, 4.34, a)
    m.torno("corte", [(4, 45), (7.8, 45), (8.4, 46)], 80)
    m.torno(
        "louça",
        [
            (8.4, 46),
            (9, 49),
            (11, 53),
            (15, 56),
            (19, 57.9),
            (24, 58.8),
            (31, 59),
            (134, 59),
            (139, 59.8),
            (141, 59.7),
            (142.3, 58.8),
            (143, 57),
            (142.6, 55.3),
            (141.7, 54),
            (140, 53),
            (135, 53),
            (118, 53),
            (25, 52),
            (19, 50),
            (16, 44),
        ],
        80,
    )
    for mat, h, e in [("esmalte", 32, 5.5), ("mel", 40.2, 1.6), ("mel", 118, 1.6), ("esmalte", 123, 9)]:
        m.torno(mat, [(h, 58.96), (h + 0.15, 59.2), (h + e - 0.15, 59.2), (h + e, 58.96)], 80, fechar=False)

    aneis = []
    for i in range(33):
        t = pi * i / 32
        raio = 8.4 + 4.5 * cos(t) ** 12
        aneis.append(
            [
                (
                    -56 - (40 - raio * sin(a)) * sin(t),
                    1.2 * raio * cos(a),
                    81 + (34 - raio * sin(a)) * cos(t),
                )
                for a in (tau * j / 16 for j in range(16))
            ]
        )
    m.perfis("louça", aneis)

    # A marca acompanha a curvatura do esmalte, sem planos de textura.
    inicio = len(m.vertices)
    m.texto("esmalte", "CENTRAL", 0, 78, 0.1, 65, 13)
    m.texto("mel", "CAFÉ", 0, 97, 0.1, 29, 10)
    for lado in (-1, 1):
        # Subdivisão dos filetes para que o esmalte não oculte o meio da linha.
        for x, y, largura in [(24, 93, 8), (24, 96, 11), (24, 99, 14), (16, 61, 16)]:
            m.perfis(
                "esmalte",
                [
                    [
                        (lado * x + i * largura / 4, y + v, h)
                        for v, h in [(-0.8, -0.2), (0.8, -0.2), (0.8, 0.27), (-0.8, 0.27)]
                    ]
                    for i in range(-2, 3)
                ],
                False,
            )
    m.placa("mel", 0, 61, -0.25, 6, 6, 0.32, pi / 4)
    for i in range(inicio, len(m.vertices)):
        x, z, d = m.vertices[i]
        m.vertices[i] = ((59 + d) * sin(x / 59), -(59 + d) * cos(x / 59), z)
    return m


def cafe():
    m = Malha()
    # A borda sobe em contato com a parede interna. Bolhas menores se agrupam junto à borda.
    m.torno(
        "café",
        [
            (16, 44),
            (19, 50),
            (25, 52),
            (118, 53),
            (123, 53),
            (122.4, 52.4),
            (121.7, 51.8),
            (121, 50.1),
            (120.8, 49),
        ],
        80,
    )
    rng = Random(717)
    for i in range(53):
        t = i * tau / 53
        if 1.3 < t < 2.4 or 4.5 < t < 5.3:
            continue
        for j in range(1 + i % 3):
            a = t + 0.05 * j
            d = 48.5 - 2.9 * j + rng.uniform(-0.9, 0.9)
            r = rng.uniform(0.85, 2.1) / (1 + 0.5 * j)
            x, y = d * cos(a), d * sin(a)
            m.torno("espuma", [(120.5, r), (120.91, r), (120.97, 0.69 * r)], 10, x, y)
            m.torno("café", [(120.92, 0.7 * r), (121.05, 0.6 * r), (121.25, 0.28 * r)], 10, x, y)
    return m


def detalhar():
    mesa = bpy.data.objects["Mesa de investigação"]
    paleta = materiais()
    pastas = sorted((o for o in mesa.children if o.name.startswith("Pasta")), key=lambda o: o.location.z)
    for i, raiz in enumerate(pastas):
        raiz.location.z = TAMPO + i * ESPESSURA / 1000
        conjunto, *resto = raiz.children
        for filho in resto:
            bpy.data.objects.remove(filho, do_unlink=True)
        m = pasta(i)
        if raiz == pastas[-1]:
            ficha(m)
        nome = f"Arquivo 0{i + 4}"
        conjunto.name = PREFIXO + nome
        conjunto.location = (0, 0, 0)
        conjunto.modifiers.clear()
        m.aplicar(conjunto, nome, paleta)

    folha = pastas[-1]
    a = folha.rotation_euler.z
    objeto = bpy.data.objects["latão.007"]
    objeto.rotation_euler = (0, 0, a + 0.325)
    # A primeira nervura da virola coincide com a sexta linha da pauta.
    recuo = (97 + 82.65 * sin(0.325)) / 1000
    objeto.location = (
        folha.location.x - 0.008 * cos(a) + recuo * sin(a),
        folha.location.y - 0.008 * sin(a) - recuo * cos(a),
        TAMPO + (len(pastas) * ESPESSURA + APOTEMA + PAUTA) / 1000,
    )
    lapis().aplicar(objeto, "Lápis HB", paleta)

    corpo, *segmentos = sorted(
        (o for o in mesa.children if o.name.split(".")[0] == "papel"), key=lambda o: o.location.z
    )
    for segmento in segmentos:
        bpy.data.objects.remove(segmento, do_unlink=True)
    corpo.location.z = TAMPO
    caneca().aplicar(corpo, "Caneca Central", paleta)
    liquido = bpy.data.objects["café"]
    liquido.location = corpo.location
    liquido.rotation_euler = (0, 0, 0)
    cafe().aplicar(liquido, "Café", paleta)
    bpy.context.view_layer.update()
