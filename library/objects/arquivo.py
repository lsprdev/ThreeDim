"""Detalhes de Arquivo 07 para a montagem editável no Blender. Medidas em milímetros."""

from itertools import pairwise
from math import atan2, cos, sin, tau
from random import Random

import bpy
from mathutils import Vector

PREFIXO = "Acervo · "


def material(nome, cor, aspereza=0.68, metal=0):
    mat = bpy.data.materials.new(PREFIXO + nome)
    rgb = tuple((c / 255) ** 2.2 for c in bytes.fromhex(cor)) + (1,)
    mat.diffuse_color = rgb
    if not mat.use_nodes:
        mat.use_nodes = True
    shader = mat.node_tree.nodes.get("Principled BSDF")
    shader.inputs["Base Color"].default_value = rgb
    shader.inputs["Roughness"].default_value = aspereza
    shader.inputs["Metallic"].default_value = metal
    return mat


def ajustar(obj, eixo, inferior, superior):
    # Preserva o pivô e o chanfro do móvel. Só altera os limites da malha.
    obj.location[eixo] = (inferior + superior) / 2000
    for v in obj.data.vertices:
        v.co[eixo] = (superior - inferior) / 2000 * (1 if v.co[eixo] > 0 else -1)
    obj.data.update()


def retirar(obj):
    dados = obj.data
    bpy.data.objects.remove(obj, do_unlink=True)
    if not dados.users:
        bpy.data.meshes.remove(dados)


class Frente:
    """Agrupa as peças estáticas de uma frente. A profundidade cresce para o observador."""

    def __init__(self, pai, origem, cores, mural=False):
        self.pai = pai
        self.origem = Vector(origem) / 1000
        self.cores = cores
        self.mural = mural
        self.imprimindo = False
        self.vertices, self.faces, self.indices = [], [], {}
        self.local()

    def local(self, u=0, v=0, angulo=0):
        self.u, self.v = u, v
        self.c, self.s = cos(angulo), sin(angulo)

    def ponto(self, x, z):
        return self.u + x * self.c - z * self.s, self.v + z * self.c + x * self.s

    def adicionar(self, cor, pontos, faces):
        inicio = len(self.vertices)
        for x, z, d in pontos:
            u, v = self.ponto(x, z)
            p = (-d, -u, v) if self.mural else (u, -d, v)
            self.vertices.append(Vector(p) / 1000)
        self.indices.setdefault(cor, []).extend(range(len(self.faces), len(self.faces) + len(faces)))
        self.faces.extend(tuple(inicio + i for i in face) for face in faces)

    def fechar(self, nome):
        dados = bpy.data.meshes.new(PREFIXO + nome)
        dados.from_pydata(self.vertices, [], self.faces)
        for i, (cor, faces) in enumerate(self.indices.items()):
            dados.materials.append(self.cores[cor])
            for face in faces:
                dados.polygons[face].material_index = i
        dados.update()
        obj = bpy.data.objects.new(PREFIXO + nome, dados)
        bpy.context.scene.collection.objects.link(obj)
        obj.parent = self.pai
        obj.location = self.origem - self.pai.location

    def forma(self, cor, pontos, fundo, frente=None):
        n = len(pontos)
        if self.imprimindo and frente is None:
            # A arte em relevo nasce dentro do papel. Evita lacunas no perfil das fichas.
            fundo, frente = 1.99, fundo
        if frente is None:
            self.adicionar(cor, [(x, z, fundo) for x, z in pontos], [range(n)])
            return
        faces = [range(n - 1, -1, -1), range(n, n * 2)]
        for i in range(n):
            j = (i + 1) % n
            faces.append((i, j, j + n, i + n))
        self.adicionar(cor, [(x, z, d) for d in (fundo, frente) for x, z in pontos], faces)

    def placa(self, cor, x, z, largura, altura, fundo, frente=None):
        a, b = largura / 2, altura / 2
        self.forma(cor, [(x - a, z - b), (x + a, z - b), (x + a, z + b), (x - a, z + b)], fundo, frente)

    def disco(self, cor, x, z, raio, fundo, frente=None, n=16):
        self.forma(
            cor,
            [(x + raio * cos(tau * i / n), z + raio * sin(tau * i / n)) for i in range(n)],
            fundo,
            frente,
        )

    def linha(self, cor, a, b, largura, fundo, frente=None):
        angulo = atan2(b[1] - a[1], b[0] - a[0])
        x, z = -sin(angulo) * largura / 2, cos(angulo) * largura / 2
        self.forma(
            cor,
            [(a[0] - x, a[1] - z), (b[0] - x, b[1] - z), (b[0] + x, b[1] + z), (a[0] + x, a[1] + z)],
            fundo,
            frente,
        )

    def texto(self, cor, x, z, altura, limite, texto, d):
        # A fonte interna é convertida em faces de impressão antes da exportação.
        fonte = bpy.data.curves.new(PREFIXO + "Tipo", "FONT")
        fonte.body, fonte.resolution_u, fonte.fill_mode = texto, 2, "FRONT"
        molde = bpy.data.objects.new(PREFIXO + "Tipo", fonte)
        m = molde.to_mesh()
        xs, ys = zip(*[(v.co.x, v.co.y) for v in m.vertices])
        cx, cy = (min(xs) + max(xs)) / 2, (min(ys) + max(ys)) / 2
        sy = altura / (max(ys) - min(ys))
        sx = min(sy, limite / (max(xs) - min(xs)))
        self.adicionar(
            cor,
            [(x + (u - cx) * sx, z + (v - cy) * sy, d) for u, v in zip(xs, ys)],
            [tuple(p.vertices) for p in m.polygons],
        )
        molde.to_mesh_clear()
        bpy.data.objects.remove(molde)
        bpy.data.curves.remove(fonte)

    def parafuso(self, x, z, d):
        self.disco("níquel", x, z, 4, d, d + 1.3, 10)
        self.linha("tinta", (x - 2.7, z - 1), (x + 2.7, z + 1), 1.2, d + 1.5)

    def fio(self, a, b):
        # As duas extremidades do fio entram no eixo de aço sob a cabeça da tachinha.
        angulo = atan2(b[1] - a[1], b[0] - a[0])
        pontos = []
        for x, z in (a, b):
            for i in range(8):
                r = 2 * cos(tau * i / 8)
                pontos.append((x - r * sin(angulo), z + r * cos(angulo), 11 + 2 * sin(tau * i / 8)))
        faces = [(i, (i + 1) % 8, (i + 1) % 8 + 8, i + 8) for i in range(8)]
        self.adicionar("rubro", pontos, faces)


def arquivo(pecas, cores):
    caixas = sorted((o for o in pecas if o.name.startswith("tinta")), key=lambda o: o.location.x)
    for o in pecas:
        if o.name.startswith(("ferro", "papel")):
            retirar(o)
    for coluna, caixa in enumerate(caixas):
        x = caixa.location.x * 1000
        ajustar(caixa, 1, 1158, 1710)
        f = Frente(caixa, (x, 1133.5, 0), cores)
        f.placa("tinta", 0, 34, 420, 29, -26, -20)
        f.placa("níquel", 0, 42, 413, 3, -20, -19)
        for j in range(6):
            numero = 6 - j + coluna * 6
            z = 224 + j * 340
            f.local(0, z)
            # Porta-etiqueta de chapa dobrada e cartão encaixado por cima.
            f.placa("metal", 0, 65, 168, 61, 0, 3)
            f.placa("papel", 0, 65, 134, 49, 3, 4)
            for lado in (-1, 1):
                f.placa("latão", lado * 68, 65, 7, 50, 3, 7)
                f.parafuso(lado * 77, 65, 3)
                f.placa("metal", lado * 85, -44, 36, 55, 0, 4)
                f.parafuso(lado * 85, -25, 4)
                f.parafuso(lado * 85, -63, 4)
                f.placa("níquel", lado * 85, -44, 16, 22, 4, 44)
            f.placa("latão", 0, 41, 143, 5, 3, 7)
            f.placa("níquel", 0, -44, 186, 22, 40, 51)
            f.placa("metal", 0, -44, 146, 15, 51, 52)
            for linha in (-48, -44, -40):
                f.placa("níquel", 0, linha, 138, 1.5, 52, 52.6)
            f.placa("rubro" if numero == 7 else "petróleo", -45, 65, 31, 43, 4.2)
            f.texto("papel", -45, 65, 18, 26, f"{numero:02}", 4.5)
            ini = chr(65 + (numero - 1) * 2)
            fim = "Z" if numero == 12 else chr(ord(ini) + 1)
            f.texto("tinta", 16, 65, 21, 69, f"{ini} - {fim}", 4.3)
            if j == 5:
                f.disco("metal", 164, 98, 17, 0, 4)
                f.disco("latão", 164, 98, 12, 4, 6)
                f.placa("tinta", 164, 98, 3, 14, 6.2)
                f.disco("tinta", 164, 102, 3, 6.3)
        f.fechar(f"Fichário {coluna + 1}")


def estante(pecas, cores):
    prateleiras = sorted((o for o in pecas if o.name.startswith("madeira")), key=lambda o: o.location.z)
    pastas = []
    for o in pecas:
        if o.name.startswith("papel"):
            retirar(o)
        elif o in prateleiras:
            ajustar(o, 1, 1351.5, 1707)
        elif o.dimensions.z > 2:
            ajustar(o, 1, 1338.5, 1710)
            ajustar(o, 2, 0, 2197)
        else:
            pastas.append(o)
    assert len(pastas) == 36
    rng = Random(7)
    for j, tabua in enumerate(prateleiras):
        topo = 85.5 + j * 532
        f = Frente(tabua, (-2170, 1384, topo), cores)
        f.placa("veio", 0, -28.5, 833, 4, 32.5, 33.4)
        if j == 3:
            f.placa("tábua", 0, 485.5, 852, 60, -323, 43)
            f.placa("madeira", 0, 518.5, 964, 6, -326, 52)
            f.placa("veio", 0, 483, 826, 5, 43, 44)
            for lado in (-1, 1):
                f.parafuso(lado * 404, 483, 44)
        for lado in (-1, 1):
            f.parafuso(lado * 409, -28.5, 33.4)
        faixa = [p for p in pastas if 0 < p.location.z * 1000 - topo < 250]
        assert len(faixa) == 9
        for i, pasta in enumerate(sorted(faixa, key=lambda o: o.location.x)):
            x = (i - 4) * 87
            h = pasta.dimensions.z * 1000
            d = rng.uniform(-8, 13)
            pasta.location.z = (topo + h / 2) / 1000
            ajustar(pasta, 1, 1384 - d, 1404 - d)
            cor = pasta.active_material.name
            f.local(x, 0)
            # A lombada abraça duas capas, miolo de folhas e divisórias salientes.
            for lado in (-1, 1):
                f.placa(cor, lado * 37, h / 2, 5, h, d - 296, d - 16)
            f.placa("papel", 0, h / 2, 68, h - 14, d - 287, d - 20)
            for k in (-24, -9, 5, 19):
                f.placa("areia", k, h / 2, 1.4, h - 8, d - 291, d - 20)
            f.placa("tinta", 0, 47, 34, 34, d, d + 1)
            f.disco("níquel", 0, 47, 16, d + 1, d + 3)
            f.disco("tinta", 0, 47, 11.5, d + 3.25)
            f.placa("papel", 0, 192, 54, 122, d, d + 1)
            tinta = ("petróleo", "rubro", "madeira", "tinta")[j]
            f.placa(tinta, 0, 236, 49, 27, d + 1.2)
            f.texto("papel", 0, 236, 14, 40, ("ATAS", "FOTOS", "AUTOS", "GUIAS")[j], d + 1.5)
            f.texto("tinta", 0, 195, 24, 40, f"{(3 - j) * 9 + i + 1:02}", d + 1.3)
            for v in (150, 159, 168):
                f.placa("madeira", 0, v, 38, 1.3, d + 1.2)
            for v in (12, h - 14, h - 22):
                f.placa("latão", 0, v, 68, 3, d, d + 0.6)
        f.fechar(f"Prateleira {j + 1}")


def estacao(f):
    f.placa("petróleo", 0, 8, 278, 161, 2.3)
    f.disco("areia", -85, 49, 21, 2.4)
    f.placa("tinta", 0, -48, 278, 49, 2.5)
    f.placa("areia", 0, -5, 246, 75, 2.6)
    f.placa("madeira", 0, 32, 261, 9, 2.8)
    for x in (-99, -70, 70, 99):
        f.placa("tinta", x, -16, 17, 51, 3)
        f.disco("tinta", x, 9, 8.5, 3.1)
        f.placa("papel", x, -6, 10, 23, 3.3)
    f.placa("papel", 0, 2, 90, 100, 3.2)
    f.forma("madeira", [(-56, 47), (56, 47), (0, 77)], 3.4)
    f.disco("tinta", 0, 42, 16, 3.6)
    f.disco("papel", 0, 42, 12, 3.8)
    f.linha("tinta", (-5, 49), (0, 42), 2, 4)
    f.linha("tinta", (0, 42), (9, 40), 2, 4.1)
    for x in (-24, 0, 24):
        f.placa("tinta", x, -21, 16, 52, 3.6)
        f.disco("tinta", x, 5, 8, 3.7)
        f.linha("areia", (x, -49), (x * 2, -72), 2, 3.8)
    f.texto("tinta", 0, -105, 24, 265, "ESTAÇÃO CENTRAL", 2.4)


def bilhete(f):
    f.placa("petróleo", 0, 52, 225, 37, 2.2)
    f.texto("papel", 0, 52, 18, 207, "VIA FÉRREA", 2.5)
    f.texto("tinta", 0, 9, 24, 210, "CENTRAL", 2.3)
    f.texto("tinta", -45, -35, 20, 113, "23H17", 2.3)
    f.texto("rubro", 61, -35, 22, 78, "0742", 2.3)
    for x in range(-105, 110, 15):
        f.placa("tinta", x, -68, 8, 1.7, 2.3)
    for x in (-99, 99):
        f.disco("cortiça", x, -82, 6, 2.4)


def relogio(f):
    f.disco("tinta", 0, 0, 102, 2.2, n=40)
    f.disco("papel", 0, 0, 90, 2.4, n=40)
    for i in range(60):
        x, y = sin(tau * i / 60), cos(tau * i / 60)
        r = 69 if i % 5 == 0 else 81
        f.linha("tinta", (x * r, y * r), (x * 87, y * 87), 5 if r == 69 else 2, 2.6)
    for hora, raio, largura in ((11 + 17 / 60, 45, 9), (17 / 5, 65, 5)):
        a = tau * hora / 12
        f.linha("tinta", (0, 0), (sin(a) * raio, cos(a) * raio), largura, 2.8)
    f.disco("rubro", 0, 0, 8, 3)
    f.texto("rubro", 0, -134, 26, 176, "23h17", 2.3)


def mapa(f):
    f.texto("tinta", -112, 109, 20, 278, "TRAJETO A PÉ", 2.3)
    for i in range(9):
        for j in range(4):
            x, y = -224 + i * 56, -88 + j * 49
            f.placa("areia", x, y, 46, 38, 2.2)
            if (i + j) % 3 == 0:
                f.placa("papel", x + 8, y + 6, 30, 26, 2.4)
    for caminho, cor, largura, d in [
        ([(-255, 5), (-157, -45), (35, -38), (165, -75), (255, -58)], "petróleo", 15, 2.6),
        ([(-196, -65), (-140, -65), (-140, 33), (84, 33), (84, -16), (196, -16)], "rubro", 5, 2.9),
    ]:
        for a, b in pairwise(caminho):
            f.linha(cor, a, b, largura, d)
            f.disco(cor, *a, largura / 2, d + 0.1, n=10)
    for x, z, nome in [(-196, -65, "PONTE"), (196, -16, "CENTRAL")]:
        f.disco("rubro", x, z, 10, 3.2)
        f.disco("papel", x, z, 5, 3.4)
        f.placa("tinta", x, z - 24, 94, 21, 3.5)
        f.texto("papel", x, z - 24, 12, 80, nome, 3.7)


def mala(f):
    f.placa("petróleo", 0, 9, 244, 193, 2.3)
    f.placa("tinta", 0, -1, 205, 126, 2.5)
    f.placa("madeira", 0, 0, 195, 115, 2.7)
    f.placa("areia", 0, 75, 61, 11, 2.6)
    for lado in (-1, 1):
        f.placa("areia", lado * 26, 64, 9, 19, 2.7)
        f.placa("tinta", lado * 58, 0, 14, 115, 2.9)
        f.placa("areia", lado * 58, 7, 21, 22, 3.1)
        f.placa("madeira", lado * 58, 7, 11, 11, 3.3)
    f.placa("papel", 0, 24, 61, 30, 2.9)
    f.texto("rubro", 0, 24, 17, 49, "0742", 3.1)
    f.texto("tinta", 0, -120, 18, 221, "VOLUME 0742", 2.3)


def chave(f):
    f.placa("petróleo", 0, 0, 247, 176, 2.2)
    f.disco("areia", -60, 0, 45, 2.4)
    f.disco("petróleo", -60, 0, 27, 2.6)
    f.placa("areia", 41, 0, 126, 19, 2.7)
    for x, h in [(69, 25), (93, 36)]:
        f.placa("areia", x, -h / 2, 14, h, 2.8)
    f.texto("tinta", 0, -116, 20, 220, "GUARDA-VOLUMES", 2.2)


def digital(f):
    for i in range(10):
        pontos = []
        for t in range(32):
            a = t * 5.6 / 31 - 1.15
            x, z = cos(a) * (8 + i * 8), sin(a) * (10 + i * 9)
            pontos.append((x + z * 0.18 + 4 * sin(z / 19), z + 5))
        for a, b in pairwise(pontos):
            f.linha("tinta", a, b, 3.9, 2.3)
    f.texto("rubro", 0, -119, 21, 198, "DIGITAL 02", 2.3)


def trem(f):
    f.placa("petróleo", 0, 4, 251, 182, 2.2)
    for lado in (-1, 1):
        f.linha("areia", (lado * 117, -85), (lado * 15, 7), 6, 2.4)
    f.placa("tinta", 0, 7, 148, 146, 2.6)
    f.placa("areia", 0, 11, 135, 126, 2.8)
    f.placa("rubro", 0, -24, 135, 39, 3)
    for lado in (-1, 1):
        f.placa("tinta", lado * 31, 31, 51, 51, 3.1)
        f.disco("papel", lado * 45, -24, 10, 3.2)
        f.placa("tinta", lado * 42, -69, 27, 10, 3.3)
    f.texto("tinta", 0, -115, 21, 226, "LINHA NORTE", 2.4)


def telegrama(f):
    f.texto("tinta", 0, 85, 22, 237, "TELEGRAMA", 2.2)
    for z in (62, 58, -89):
        f.placa("tinta", 0, z, 241, 2, 2.3)
    for j, linha in enumerate(("CHEGO HOJE", "ÚLTIMO TREM", "AGUARDE", "NA CENTRAL")):
        f.texto("tinta", -26, 29 - 29 * j, 15, 169, linha, 2.4)
    f.placa("rubro", 54, -116, 128, 30, 2.2)
    f.texto("papel", 54, -116, 16, 111, "URGENTE", 2.4)


def filme(f):
    f.placa("tinta", 0, 0, 240, 228, 2.2)
    for x in (-109, 109):
        for z in range(-99, 104, 22):
            f.placa("papel", x, z, 10, 13, 2.5)
    for i, z in enumerate((-54, 54)):
        f.placa("areia", 0, z, 180, 94, 2.4)
        for x in (-77, -23, 31, 77):
            f.placa("madeira", x, z, 11, 94, 2.6)
        x = -39 + i * 75
        f.disco("tinta", x, z + 19, 16, 2.7)
        f.placa("tinta", x, z + 26, 51, 6, 2.8)
        f.forma("tinta", [(x - 32, z - 47), (x + 32, z - 47), (x + 22, z), (x, z + 9), (x - 22, z)], 2.9)
    f.texto("tinta", 0, -138, 16, 220, "PLATAFORMA 03", 2.4)


def etiqueta(f):
    f.placa("areia", 0, 0, 149, 169, 2.3)
    f.texto("tinta", 0, 47, 15, 123, "DEPÓSITO", 2.6)
    f.placa("tinta", 0, 27, 125, 3, 2.6)
    f.texto("rubro", 0, -8, 32, 116, "0742", 2.6)
    f.texto("tinta", 0, -54, 16, 109, "VIA 2", 2.6)


def painel(f, segundo):
    # A cortiça recebe cada ficha contra a superfície, com os pinos atravessando o papel.
    rng = Random(73 + segundo)
    for _ in range(450):
        u, v = rng.uniform(-523, 523), rng.uniform(-470, 470)
        r = rng.uniform(0.6, 2.5)
        f.forma("grão", [(u - r, v), (u, v - r), (u + 1.5 * r, v + 0.6 * r)], 0.15)
    for lado in (-1, 1):
        f.placa("veio", lado * 544, 0, 24, 986, -14, 5)
        f.placa("veio", 0, lado * 493, 1112, 24, -14, 5)
        f.placa("latão", lado * 544, 0, 3, 946, 5, 6)
        for v in (-493, 493):
            f.parafuso(lado * 544, v, 5)
    f.placa("tinta", 0, 415, 463, 81, 0, 3)
    f.texto("papel", 0, 415, 40, 419, "INDÍCIOS" if segundo else "ARQUIVO 07", 3.4)
    for u in (-211, 211):
        f.parafuso(u, 415, 3)
    if segundo:
        fichas = [
            (telegrama, -329, 173, 284, 312, 0.068),
            (trem, -4, 162, 287, 309, -0.088),
            (filme, 322, 174, 277, 330, 0.041),
            (digital, -288, -209, 255, 320, -0.09),
            (chave, 271, -213, 300, 296, 0.08),
            (etiqueta, -18, -186, 193, 216, -0.16),
        ]
        elos = [(0, 1), (1, 2), (1, 3), (3, 5), (5, 4), (2, 4)]
        lados = (1, -1, -1, 1, -1, -1)
    else:
        fichas = [
            (estacao, -327, 175, 318, 300, 0.07),
            (bilhete, 5, 169, 266, 205, -0.105),
            (relogio, 331, 155, 276, 341, -0.05),
            (mapa, -175, -207, 561, 323, -0.042),
            (mala, 305, -215, 292, 309, 0.075),
        ]
        elos = [(0, 1), (1, 2), (0, 3), (1, 4), (2, 4)]
        lados = (-1, 1, -1, -1, -1)
    pinos = []
    for i, (desenhar, u, v, largura, altura, giro) in enumerate(fichas):
        f.local(u, v, giro)
        f.placa("papel", 0, 0, largura, altura, 0, 2)
        f.imprimindo = True
        desenhar(f)
        f.imprimindo = False
        x, z = (largura / 2 - 26) * lados[i], altura / 2 - 16
        pinos.append(f.ponto(x, z))
        f.disco("níquel", x, z, 3, -9, 18)
        f.disco("rubro", x, z, 7, 2, 6)
        f.disco("rubro", x, z, 11, 15, 23)
        f.disco("botão", x, z, 7, 23, 24)
    f.local()
    for inicio, fim in elos:
        f.fio(pinos[inicio], pinos[fim])


def murais(pecas, cores):
    molduras = sorted((o for o in pecas if o.name.startswith("tábua")), key=lambda o: -o.location.y)
    placas = sorted((o for o in pecas if o.name.startswith("areia")), key=lambda o: -o.location.y)
    for o in pecas:
        if o not in molduras and o not in placas:
            retirar(o)
    for i, (moldura, placa) in enumerate(zip(molduras, placas, strict=True)):
        ajustar(moldura, 0, 2732, 2760)
        ajustar(placa, 0, 2718, 2732)
        placa.data.materials[0] = cores["cortiça"]
        f = Frente(placa, (2718, placa.location.y * 1000, 1751), cores, mural=True)
        painel(f, i)
        f.fechar("Indícios" if i else "Arquivo 07")


def detalhar():
    sala = bpy.data.objects["Sala 07"]
    pecas = list(sala.children)
    a = [o for o in pecas if 1.94 < o.location.x < 2.51 and 1.08 < o.location.y < 1.6]
    e = [o for o in pecas if -2.66 < o.location.x < -1.66 and 1.35 < o.location.y < 1.7]
    m = [o for o in pecas if 2.61 < o.location.x < 2.8 and o.location.z > 1.2]
    if (len(a), len(e), len(m)) != (38, 78, 40):
        raise ValueError("Confira o arquivo, a estante e os murais de Turno da noite antes de detalhar.")
    cores = {
        cor: bpy.data.materials[cor]
        for cor in ("areia", "botão", "latão", "madeira", "metal", "papel", "tábua", "vinho", "tinta")
    }
    cores.update(
        {
            "veio": material("Entalhe", "AB7150", 0.36),
            "rubro": material("Carmim", "BE352B", 0.46),
            "níquel": material("Níquel escovado", "B4B8AF", 0.32, 0.72),
            "cortiça": material("Cortiça", "AC7449", 0.91),
            "grão": material("Grão", "75422C", 0.86),
            "petróleo": material("Petróleo", "286160"),
        }
    )
    arquivo(a, cores)
    estante(e, cores)
    murais(m, cores)
    bpy.context.view_layer.update()
