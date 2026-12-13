"""Mobiliário de leitura. Todas as medidas de oficina estão em milímetros."""

from math import atan2, copysign, cos, exp, pi, sin, tau
from random import Random

import bpy
from acabamento import acabamento
from mathutils import Vector
from pistas import Malha


class Oficina(Malha):
    def soldar(self, inicio):
        """Fecha a última superfície, sem unir peças que apenas se tocam."""
        unicos = {}
        novos = []
        for p in self.vertices[inicio:]:
            chave = tuple(round(v, 6) for v in p)
            novos.append(inicio + unicos.setdefault(chave, len(unicos)))
        self.vertices[inicio:] = list(unicos)
        self.faces = [tuple(novos[i - inicio] if i >= inicio else i for i in face) for face in self.faces]

    def montar(self, nome):
        dados = bpy.data.meshes.new(nome)
        obj = bpy.data.objects.new(nome, dados)
        self.aplicar(obj, nome, {mat: mat for mat, _ in self.acabamentos})
        bpy.data.meshes.remove(dados)
        obj.data.name = nome
        bpy.context.scene.collection.objects.link(obj)

    def tubo(self, material, caminho, raio, n=10):
        # Transporte a normal entre anéis, inclusive nas curvas do vivo de couro.
        p = list(map(Vector, caminho))
        aneis = []
        u = None
        for i, ponto in enumerate(p):
            tangente = (p[min(i + 1, len(p) - 1)] - p[max(i - 1, 0)]).normalized()
            u = (tangente.orthogonal() if u is None else u - tangente * u.dot(tangente)).normalized()
            v = tangente.cross(u)
            aneis.append([ponto + raio * (cos(tau * k / n) * u + sin(tau * k / n) * v) for k in range(n)])
        self.perfis(material, aneis)


def arco(rx, ry, z, x=0, y=0, n=48, potencia=1):
    def curva(t):
        return copysign(abs(t) ** potencia, t)

    return [(x + rx * curva(cos(i * tau / n)), y + ry * curva(sin(i * tau / n)), z) for i in range(n)]


BOTOES = [(x, y) for x in (-125, 0, 125) for y in (-73, 80)]


def altura(x, y, costas):
    if not costas:
        # Centro do assento ligeiramente comprimido, com mais volume junto ao debrum.
        return 78 - 8 * exp(-((x / 129) ** 2 + ((y - 24) / 119) ** 2)) + 1.4 * sin(x / 36) * cos(y / 59)
    h = 81 - 5 * ((x / 218) ** 2 + (y / 151) ** 2)
    for bx, by in BOTOES:
        d = (x - bx) ** 2 + (y - by) ** 2
        ang = atan2(y - by, x - bx)
        # A tração de cada botão comprime a espuma e forma pequenas dobras radiais.
        h -= 18 * exp(-d / 620) + 5 * exp(-d / 2440)
        h -= 2.6 * exp(-d / 1400) * (sin(3 * ang + bx * 0.07 + by) ** 6)
    return h


def almofada(c, couro, orientar, costas):
    # Tampa quadriculada. Os 192 pontos da borda se ligam ao mesmo perímetro do fole.
    inicio = len(c.vertices)
    n = 48

    def ponto(i, j):
        x = (i / n * 2 - 1) * 205
        y = (j / n * 2 - 1) * (143 if costas else 197)
        return x, y, altura(x, y, costas)

    borda = (
        [(n, j) for j in range(n // 2, n)]
        + [(i, n) for i in range(n, 0, -1)]
        + [(0, j) for j in range(n, 0, -1)]
        + [(i, 0) for i in range(n)]
        + [(n, j) for j in range(n // 2)]
    )
    aneis = []
    for h, r in [
        (-71, 113),
        (-69, 42),
        (-62, 19),
        (-52, 6),
        (-41, 2),
        (-19, 0),
        (19, 0),
        (40, 2),
        (53, 7),
        (61, 17),
        (67, 31),
    ]:
        aneis.append(arco(284 - r, (214 if costas else 274) - r, h, n=4 * n, potencia=0.34))
    contorno = aneis[-1]
    for k in (0.25, 0.5, 0.75, 1):
        anel = []
        for (u, v, _), (i, j) in zip(contorno, borda, strict=True):
            x, y, z = ponto(i, j)
            anel.append((u * (1 - k) + x * k, v * (1 - k) + y * k, 67 + (z - 67) * (2 * k - k * k)))
        aneis.append(anel)
    c.perfis(couro, [[orientar(p) for p in anel] for anel in aneis], fechar=False)
    c.faces.append(tuple(reversed(range(inicio, inicio + 4 * n))))
    c.acabamentos.append((couro, False))
    c.adicionar(
        couro,
        [orientar(ponto(i, j)) for j in range(n + 1) for i in range(n + 1)],
        [(a, a + 1, a + n + 2, a + n + 1) for j in range(n) for i in range(n) for a in [j * (n + 1) + i]],
        True,
    )
    c.soldar(inicio)


def poltrona(madeira, metal, feltro):
    couro = acabamento("Telha", "A64B2B", 0.41)
    cera = acabamento("Debrum", "793122", 0.49)
    linha = acabamento("Pesponto", "DA9662", 0.72)
    estrutura = Oficina()
    base = Oficina()
    for lado in (-1, 1):
        x = lado * 316
        for frente in (-1, 1):
            y = frente * 259
            # As pernas traseiras sobem até o alto do encosto.
            perfil = [(8, 20, y), (289, 26, frente * 211), (536, 21, -170 if frente < 0 else 278)]
            if frente > 0:
                perfil.extend([(804, 17, 357), (810, 13, 357)])
            estrutura.perfis(madeira, [arco(r, r, h, x, t, 24) for h, r, t in perfil])
            estrutura.torno(feltro, [(0, 17), (3, 19), (8, 19)], 24, x, y)
            estrutura.torno(metal, [(6, 20), (8, 21), (36, 21), (37, 20)], 32, x, y)
            estrutura.tubo(metal, [(x, frente * 211, 285), (x + 27 * lado, frente * 211, 285)], 8, 24)
        estrutura.tubo(madeira, [(x, -211, 286), (x, 211, 286)], 24, 28)
        # Apoios largos de madeira moldada, com sulco de latão nas extremidades.
        estrutura.perfis(
            madeira,
            [
                arco(w, d, z, x, 12, 64, 0.36)
                for w, d, z in [
                    (32, 289, 523),
                    (39, 299, 527),
                    (42, 304, 538),
                    (41, 302, 554),
                    (36, 298, 562),
                    (22, 270, 565),
                ]
            ],
        )
        for y in (-171, 277):
            estrutura.torno(metal, [(562, 6), (565, 6), (566, 5)], 20, x, y)
        base.tubo(madeira, [(-319, lado * 208, 286), (319, lado * 208, 286)], 23, 32)
    for h in (455, 665, 779):
        y = 278 + (h - 536) * 0.295
        estrutura.tubo(madeira, [(-317, y, h), (317, y, h)], 17, 24)
        for x in (-126, 126):
            estrutura.tubo(madeira, [(x, y, h), (x, y - 51, h)], 13, 20)
            estrutura.tubo(metal, [(x, y + 14, h), (x, y + 19, h)], 7, 20)
    estrutura.montar("Braços e montantes · nogueira")
    for y in range(-192, 205, 55):
        base.placa(madeira, 0, y, 290, 632, 48, 309, raio=6)
    base.montar("Estrado de ripas")
    for costas in (False, True):
        c = Oficina()

        def orientar(p, costas=costas):
            x, y, z = p
            if costas:
                return x, 223 + 0.277 * y - 0.961 * z, 646 + 0.961 * y + 0.277 * z
            return x, y - 39, 377 + z

        def contorno(h, recuo, costas=costas, orientar=orientar):
            return [
                orientar(p)
                for p in arco(284 - recuo, (214 if costas else 274) - recuo, h, n=192, potencia=0.34)
            ]

        almofada(c, couro, orientar, costas)
        for h in (-48, 48):
            pontos = contorno(h, 3)
            c.tubo(cera, pontos + [pontos[0]], 3)
        # Pontos separados seguem o perímetro da almofada.
        pontos = contorno(61, 17)
        for a, b in zip(pontos, pontos[1:] + [pontos[0]], strict=True):
            a, b = Vector(a), Vector(b)
            count = max(1, round((b - a).length / 11))
            for j in range(count):
                c.tubo(linha, [a.lerp(b, j / count), a.lerp(b, (j + 0.59) / count)], 0.73, 5)
        if costas:
            for x, y in BOTOES:
                c.perfis(
                    cera,
                    [
                        [orientar(p) for p in arco(r, r, h, x, y, 24)]
                        for h, r in [(51, 7), (62, 11), (65, 10), (67, 7)]
                    ],
                )
        c.montar("Encosto inclinado" if costas else "Assento · couro pespontado")


def mesa(madeira, metal, feltro):
    a = Oficina()
    for i in range(3):
        t = i * tau / 3 + pi / 2

        def anel(h, r, d, t=t):
            return arco(r, r, h, d * cos(t), d * sin(t), 32)

        for material, perfil in [
            (feltro, [(0, 12, 224), (4.5, 13.5, 223)]),
            (metal, [(4, 14, 223), (6, 15, 223), (44, 16, 218)]),
            (madeira, [(43, 15, 218), (351, 21, 174), (483, 23, 155)]),
            (metal, [(480, 24, 155), (492, 25, 154), (497, 29, 154)]),
        ]:
            a.perfis(material, [anel(*p) for p in perfil])
        a.tubo(metal, [(0, 0, 232), (191 * cos(t), 191 * sin(t), 232)], 7, 16)
    a.torno(madeira, [(216, 29), (219, 35), (245, 35), (248, 29)])
    a.torno(metal, [(226, 36), (237, 36)])
    a.montar("Tripé · travessas e sapatas")
    b = Oficina()
    perfil = [(495, 236), (498, 249), (521, 274), (530, 275), (536, 274), (540, 270)]
    b.perfis(madeira, [arco(r, r, h, n=96) for h, r in perfil], fechar=False)
    b.faces.append(tuple(reversed(range(96))))
    b.acabamentos.append((madeira, False))
    # Marchetaria em leque coplanar, com filetes concêntricos no mesmo nível do tampo.
    tons = [
        acabamento("Lâmina " + str(i), cor, 0.38)
        for i, cor in enumerate(("AB6637", "B47448", "A66037", "B87141"))
    ]
    for i in range(96):
        s, t = tau * i / 96, tau * (i + 1) / 96
        for r1, r2, mat in [
            (21, 237, tons[(i // 4) % 4]),
            (237, 240, metal),
            (240, 259, madeira),
            (259, 262, metal),
            (262, 270, madeira),
        ]:
            b.adicionar(
                mat,
                [(r * cos(ang), r * sin(ang), 540) for r, ang in [(r1, s), (r2, s), (r2, t), (r1, t)]],
                [(0, 1, 2, 3)],
            )
    b.adicionar(metal, arco(21, 21, 540, n=96), [range(96)])
    b.soldar(0)
    b.torno(metal, [(523, 274), (524, 276), (528, 276), (529, 274)], 96)
    b.montar("Tampo · marchetaria a 540 mm")


def coluna(madeira, metal, feltro):
    porcelana = acabamento("Marfim", "E2C79F", 0.3)
    tecido = acabamento("Linho iluminado", "FFCE80", 0.96, brilho=0.58)
    dobra = acabamento("Pregas de linho", "F2AE69", 0.97, brilho=0.32)
    bulbo = acabamento("Leitoso", "FFEAD3", 0.25, brilho=2)
    a = Oficina()
    a.torno(feltro, [(0, 139), (5, 143)], 72)
    a.torno(porcelana, [(5, 146), (9, 151), (32, 151), (38, 147), (41, 132)], 72)
    a.torno(metal, [(38, 93), (43, 91), (50, 68), (51, 47), (65, 32), (75, 29), (79, 18)])
    a.torno(madeira, [(74, 22), (139, 28), (161, 27), (235, 23), (1000, 15), (1090, 15), (1202, 19)])
    # Caneluras e duas golas torneadas acompanham a haste de madeira.
    for i in range(16):
        t = i * tau / 16
        a.tubo(
            madeira,
            [
                (r * cos(t), r * sin(t), h)
                for h, r in [(153, 26), (161, 27), (235, 23), (1000, 15), (1071, 14)]
            ],
            1.45,
            6,
        )
    for h, r in [(157, 29), (1074, 17)]:
        a.torno(metal, [(h - 6, r - 2), (h - 4, r + 1), (h + 4, r + 1), (h + 6, r - 2)])
    for h, r in ((86, 26), (140, 29), (1090, 17), (1100, 17), (1197, 21)):
        a.torno(metal, [(h - 4, r), (h - 3, r + 1), (h + 3, r + 1), (h + 4, r)])
    a.torno(metal, [(1200, 20), (1230, 31), (1245, 30), (1253, 17), (1299, 16)])
    a.torno(feltro, [(1287, 18), (1290, 22), (1321, 22)])
    a.torno(bulbo, [(1319, 17), (1340, 24), (1360, 33), (1379, 35), (1395, 30), (1408, 18), (1412, 6)])
    a.tubo(metal, [(11, 0, 1302), (49, 0, 1302)], 4)
    for i in range(51):
        h = 1301 - 5 * i
        a.torno(metal, [(h - 2.6, 1.4), (h, 2.3), (h + 2.6, 1.4)], 8, 49)
    a.torno(madeira, [(1016, 4), (1019, 9), (1023, 11), (1032, 10), (1044, 5), (1052, 5)], 24, 49)
    a.montar("Coluna de madeira · soquete e corrente")
    b = Oficina()
    for i in range(3):
        t = tau * i / 3
        b.tubo(metal, [(0, 0, 1275), (258 * cos(t), 258 * sin(t), 1183)], 3)
    for h, r in ((1182, 260), (1566, 152)):
        inicio = len(b.vertices)
        b.torno(
            madeira,
            [(h - 5, r + 4), (h + 5, r + 4), (h + 5, r - 10), (h - 5, r - 10), (h - 5, r + 4)],
            120,
            fechar=False,
        )
        b.soldar(inicio)
    inicio = len(b.vertices)
    for i in range(120):
        perfil = [(1182, 260), (1566, 152), (1566, 150), (1182, 258)]

        def borda(k, perfil=perfil):
            return [
                ((r - 8 * (k % 2)) * cos(k * tau / 120), (r - 8 * (k % 2)) * sin(k * tau / 120), z)
                for z, r in perfil
            ]

        b.adicionar(
            tecido if i % 2 else dobra,
            borda(i) + borda(i + 1),
            [(0, 4, 5, 1), (2, 6, 7, 3), (1, 5, 6, 2), (3, 7, 4, 0)],
        )
    b.soldar(inicio)
    for h, r in [(1188, 259), (1561, 154)]:
        inicio = len(b.vertices)
        b.torno(
            metal,
            [(h - 2, r - 1), (h - 1, r + 1), (h + 1, r + 1), (h + 2, r - 1), (h - 2, r - 1)],
            120,
            fechar=False,
        )
        b.soldar(inicio)
    b.montar("Cúpula plissada · 60 pregas")


def planta():
    rng = Random(742)
    esmalte = acabamento("Petróleo", "14666B", 0.24)
    friso = acabamento("Aveia", "F6D495", 0.38)
    barro = acabamento("Argila", "BC6646", 0.85)
    terra = acabamento("Substrato", "493228", 0.97)
    pedra = acabamento("Seixo", "BB8860", 0.83)
    a = Oficina()
    a.torno(barro, [(0, 53), (3, 56), (11, 57)])
    a.torno(
        esmalte,
        [
            (9, 55),
            (11, 63),
            (21, 69),
            (108, 79),
            (122, 78),
            (129, 75),
            (130, 71),
            (126, 68),
            (113, 68),
            (107, 67),
        ],
        72,
    )
    for h, r in [(18, 68), (103, 78.7), (109, 79), (121, 78.4)]:
        inicio = len(a.vertices)
        a.torno(friso, [(h - 1, r - 1.5), (h, r + 1), (h + 1, r - 1.5), (h - 1, r - 1.5)], 72, fechar=False)
        a.soldar(inicio)
    for i in range(42):
        t = tau * i / 42
        a.tubo(
            esmalte,
            [(r * cos(t), r * sin(t), h) for r, h in [(68, 25), (71, 37), (77, 92), (77, 97)]],
            1.9,
            8,
        )
    a.torno(terra, [(108, 69), (113, 69), (116, 51)])
    for _ in range(74):
        t, r = rng.random() * tau, rng.uniform(12, 61)
        s, z = rng.uniform(1, 4), 116 - max(0, r - 51) * 0.17
        a.torno(
            rng.choice([pedra, barro, terra]),
            [(z - 2, s), (z + 0.6, s), (z + s * 0.6, s * 0.56)],
            7,
            r * cos(t),
            r * sin(t),
        )
    a.montar("Cachepô canelado · terracota e esmalte")
    haste = acabamento("Haste", "678338", 0.62)
    folhas = [
        acabamento("Folha " + str(i), cor, 0.5)
        for i, cor in enumerate(("28674C", "508543", "86A843", "33906C"))
    ]
    for i in range(14):
        t = i * 2.39996
        direcao = Vector((cos(t), sin(t), 0))
        lateral = Vector((-sin(t), cos(t), 0))
        z = Vector((0, 0, 1))
        tamanho = rng.uniform(99, 133)
        inicio = direcao * (20 + i * 4) + z * (335 - 11 * i)
        raiz = direcao * 9 + z * 109

        def ponto(u, v, inicio=inicio, i=i, direcao=direcao, lateral=lateral, tamanho=tamanho, z=z):
            largura = (max(0.001, sin(pi * (u**0.77))) ** 0.75) * tamanho * 0.31
            return (
                inicio
                + tamanho * (direcao * u * (0.43 + 0.045 * i) + z * (u * (0.99 - i * 0.038) - 0.75 * u * u))
                + largura * (v * lateral + z * (0.27 * v * v + 0.06 * v * sin(6 * u)))
            )

        a = Oficina()
        a.tubo(
            haste,
            [raiz.lerp(inicio, k / 9) - direcao * (14 * sin(pi * k / 9)) for k in range(10)],
            2.25,
            10,
        )
        a.tubo(haste, [ponto(k / 20, 0) for k in range(21)], 0.82, 6)
        for lado in (-1, 1):
            for j in range(1, 8):
                u = j * 0.102
                a.tubo(
                    haste, [ponto(u + 0.158 * v, lado * 0.89 * v) for v in (0, 0.3, 0.6, 0.8, 1)], 0.34, 5
                )
        sup = [ponto(u / 20, v / 4) for u in range(21) for v in range(-4, 5)]
        n = len(sup)
        faces = [(k, k + 9, k + 10, k + 1) for k in range(n - 9) if k % 9 < 8]
        inicio_folha = len(a.vertices)
        a.adicionar(folhas[i % 4], sup, faces, True)
        a.adicionar(
            folhas[(i + 1) % 4], [p - z * 0.32 for p in sup], [tuple(reversed(f)) for f in faces], True
        )
        for f in (range(9), range(8, n, 9), range(n - 1, n - 10, -1), range(n - 9, -1, -9)):
            borda = [sup[k] for k in f]
            a.adicionar(
                folhas[i % 4],
                borda + [p - z * 0.32 for p in borda],
                [(j, j + 1, j + 1 + len(f), j + len(f)) for j in range(len(f) - 1)],
            )
        a.soldar(inicio_folha)
        a.montar(f"Folha e pecíolo {i + 1:02}")


def construir(chave):
    if chave == "planta":
        planta()
        return
    madeira = acabamento("Nogueira", "803F24", 0.37)
    metal = acabamento("Latão escovado", "E1AA5B", 0.3, 0.64)
    feltro = acabamento("Grafite", "282124", 0.72)
    {"mesa-lateral": mesa, "poltrona": poltrona, "luminaria-piso": coluna}[chave](madeira, metal, feltro)
