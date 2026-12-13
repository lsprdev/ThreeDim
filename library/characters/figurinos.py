"""Figurinos do elenco. Medidas em milímetros no referencial de cada junta do investigador."""

from bisect import bisect
from math import cos, pi, sin, sqrt, tau

import bpy
from mathutils import Vector

# Casaco, debrum, camisa, detalhe, calça, sapato, sola, linha de costura.
CORES = {
    "lara": ("D38528", "713A27", "F5E8C6", "8D392A", "204249", "713629", "251C20", "FFE09D"),
    "ayumi": ("82A6C3", "244568", "DBE7EF", "9A374D", "263449", "243856", "192331", "B9D9EF"),
    "davi": ("17665B", "173D40", "EBD7AE", "E3A547", "293E57", "D7C5A0", "D5C49C", "CDA05D"),
    "ines": ("337458", "184438", "EFE3C6", "B55138", "845741", "794531", "422A28", "D5B37A"),
    "raul": ("744B3A", "452D29", "DCCFB2", "822D30", "424651", "492A27", "271C1E", "C49E70"),
    "miguel": ("2A3855", "24324D", "EFE3C6", "9B4734", "272D3A", "422B22", "22191B", "F4D4A0"),
}


def entre(a, b, t):
    return a + (b - a) * t


def amostrar(perfil, z):
    i = max(1, min(len(perfil) - 1, bisect([linha[0] for linha in perfil], z)))
    a, b = perfil[i - 1], perfil[i]
    t = max(0, min(1, (z - a[0]) / (b[0] - a[0])))
    return tuple(entre(p, q, t) for p, q in zip(a[1:], b[1:]))


def potencia(t, p):
    return abs(t) ** p * (-1 if t < 0 else 1)


def remover(obj):
    for filho in list(obj.children):
        remover(filho)
    dados = obj.data
    bpy.data.objects.remove(obj, do_unlink=True)
    if dados and not dados.users:
        bpy.data.meshes.remove(dados)


def tecidos(ctx, identidade):
    cores = {"pele": ctx["skin"], "metal": ctx["gold"]}
    for nome, valor in zip(
        ("casaco", "friso", "camisa", "acento", "calça", "sapato", "sola", "linha"), CORES[identidade]
    ):
        brilho = {"sapato": 0.36, "sola": 0.54, "acento": 0.5}.get(nome, 0.82)
        cores[nome] = ctx["paint"](f"{identidade.capitalize()} · {nome}", valor, brilho)
    return cores


class Molde:
    """Um conjunto de superfícies e costuras por articulação, com materiais separados."""

    def __init__(self, ctx, cores):
        self.ctx, self.cores = ctx, cores
        self.vs, self.fs, self.faces = [], [], {}

    def face(self, cor, indices, lisa=True):
        self.faces.setdefault(cor, []).append((len(self.fs), lisa))
        self.fs.append(tuple(indices))

    def ligar(self, nome, pai):
        mat = next(iter(self.faces))
        obj = self.ctx["mesh"](nome, self.vs, self.fs, self.cores[mat], parent=pai)
        for i, (cor, lista) in enumerate(self.faces.items()):
            if i:
                obj.data.materials.append(self.cores[cor])
            for indice, lisa in lista:
                obj.data.polygons[indice].material_index = i
                obj.data.polygons[indice].use_smooth = lisa
        obj.data.update()
        return obj

    def perfil(self, cor, aneis, tampar=True, lisa=True):
        inicio = len(self.vs)
        n = len(aneis[0])
        for j, anel in enumerate(aneis):
            self.vs.extend(anel)
            if j:
                m = inicio + (j - 1) * n
                for i in range(n):
                    a, b = m + i, m + (i + 1) % n
                    self.face(cor, (a, b, b + n, a + n), lisa)
        if tampar:
            self.face(cor, range(inicio + n - 1, inicio - 1, -1), False)
            self.face(cor, range(len(self.vs) - n, len(self.vs)), False)

    def torneado(self, cor, perfil, p=1, n=32, dobra=None):
        aneis = []
        for z, rx, ry, *centro in perfil:
            anel = []
            for i in range(n):
                a = tau * i / n
                k = dobra(a, z) if dobra else 1
                anel.append(
                    (
                        rx * potencia(cos(a), p) * k,
                        ry * potencia(sin(a), p) * k + (centro[0] if centro else 0),
                        z,
                    )
                )
            aneis.append(anel)
        self.perfil(cor, aneis)

    def fio(self, cor, pontos, raio=1.45, n=6):
        pontos = [Vector(p) for p in pontos]
        aneis = []
        u = None
        for j, ponto in enumerate(pontos):
            eixo = (pontos[min(j + 1, len(pontos) - 1)] - pontos[max(0, j - 1)]).normalized()
            u = eixo.orthogonal().normalized() if u is None else (u - u.dot(eixo) * eixo).normalized()
            v = eixo.cross(u)
            aneis.append([ponto + raio * (u * cos(tau * i / n) + v * sin(tau * i / n)) for i in range(n)])
        self.perfil(cor, aneis)

    def botao(self, x, y, z, r=8, cor="metal", esp=5):
        aneis = []
        for d, fator in ((-2, 0.78), (0, 1), (0.74 * esp, 1), (esp, 0.77)):
            aneis.append(
                [
                    (x + r * fator * cos(i * tau / 18), y + d, z - r * fator * sin(i * tau / 18))
                    for i in range(18)
                ]
            )
        self.perfil(cor, aneis)

    def faceta(self, cor, pontos, convexidade=2):
        meio = sum((Vector(p) for p in pontos), Vector()) / len(pontos)
        meio.y += convexidade
        inicio = len(self.vs)
        self.vs.extend([meio, *pontos])
        n = len(pontos)
        self.vs.extend((x, y - 4, z) for x, y, z in pontos)
        for j, ponto in enumerate(pontos):
            k = (j + 1) % len(pontos)
            a, b = j + 1, k + 1
            if (Vector(ponto) - meio).cross(Vector(pontos[k]) - meio).y < 0:
                a, b = b, a
            self.face(cor, (inicio, inicio + a, inicio + b), False)
            self.face(cor, (inicio + b, inicio + a, inicio + a + n, inicio + b + n), False)


# Os ombros mantêm o centro da manga a 202 mm do eixo do corpo e 453 mm acima do quadril.
# O volume frontal acompanha a costura da cintura e a dobra do tronco ao sentar.
def corte(nome):
    feminino = nome in ("lara", "ayumi", "ines")
    cintura, peito = {
        "lara": (142, 137),
        "ayumi": (139, 131),
        "ines": (145, 136),
        "davi": (161, 138),
        "raul": (160, 128),
    }[nome]
    return [
        (-49, 179, 124),
        (-43, 182, 127),
        (4, 177, 124),
        (62, 166, 119),
        (123, cintura + 11, 114),
        (187, cintura, 107 if feminino else 118),
        (235, cintura + 3, 109 if feminino else 121),
        (300, cintura + 14, 120),
        (353, 176 if feminino else 184, peito),
        (391, 181 if feminino else 190, peito - 3),
        (440, 196, 120),
        (472, 206, 112),
        (493, 202, 99),
        (508, 175, 88),
        (532, 102, 71),
        (541, 83, 64),
        (548, 66, 60),
    ]


class Torso(Molde):
    def __init__(self, ctx, cores, nome):
        super().__init__(ctx, cores)
        self.nome, self.corte = nome, corte(nome) if nome != "miguel" else ctx["cut"]
        self.p = 0.79 if nome == "miguel" else 0.85
        self.rigidos = []

    def botao(self, x, y, z, r=8, cor="metal", esp=5):
        inicio = len(self.vs)
        if y > self.frente(x, z)[1] + 1:
            self.fio(cor, [self.frente(x, z, -1), (x, y, z)], r * 0.32, 8)
        super().botao(x, y, z, r, cor, esp)
        self.rigidos.append((inicio, len(self.vs), x, z))

    def ligar(self, nome, pai):
        # Termina acima da dobra das coxas. As aplicações acompanham a mesma barra.
        if self.nome != "miguel":
            deslocamento = {"lara": 155, "ayumi": 158, "ines": 165, "davi": 167, "raul": 163}[self.nome]

            def barra(z):
                return deslocamento * max(0, (291 - z) / 340) ** 1.19

            moldado = [(x, y, z + barra(z)) for x, y, z in self.vs]
            # Botões e caixa do relógio são rígidos. Só o tecido cede no ajuste.
            for inicio, fim, cx, cz in self.rigidos:
                y0 = self.frente(cx, cz)[1]
                for i in range(inicio, fim):
                    x, y, z = self.vs[i]
                    moldado[i] = (x, y + self.frente(x, cz)[1] - y0, z + barra(cz))
            self.vs = moldado
        return super().ligar(nome, pai)

    def frente(self, x, z, d=0):
        rx, ry = amostrar(self.corte, z)
        y = ry * max(0.002, 1 - abs(x / rx) ** (2 / self.p)) ** (self.p / 2)
        return (x, y + d, z)

    def faixa(self, cor, a, b, limites, d, relevo=1.5, passos=24, n=9):
        # Limites esquerdo e direito em cada altura, já acompanhando o contorno do peito.
        inicio = len(self.vs)
        for j in range(passos + 1):
            t = j / passos
            lo, hi = sorted(limites(t))
            z = entre(a, b, t)
            for i in range(n + 1):
                x = entre(lo, hi, i / n)
                self.vs.append(self.frente(x, z, d + relevo * sin(pi * i / n)))
                if j and i:
                    k = inicio + (j - 1) * (n + 1) + i - 1
                    self.face(cor, (k, k + n + 1, k + n + 2, k + 1))
        # A dobra entra na superfície do casaco. A costura não abre na vista lateral.
        w = n + 1
        contorno = (
            [j * w for j in range(passos)]
            + [passos * w + i for i in range(n)]
            + [j * w + n for j in range(passos, 0, -1)]
            + list(range(n, 0, -1))
        )
        base = len(self.vs)
        for i in contorno:
            x, _, z = self.vs[inicio + i]
            self.vs.append(self.frente(x, z, -1))
        for j, i in enumerate(contorno):
            k = (j + 1) % len(contorno)
            self.face(cor, (inicio + contorno[k], inicio + i, base + j, base + k), False)

    def filete(self, cor, fn, d, r=1.4, n=24):
        self.fio(cor, [self.frente(*fn(i / n), d) for i in range(n + 1)], r)

    def cinta(self, cor, a, b, d=4):
        perfis = []
        for z, margem in ((a, d - 2), (a + 2, d), (b - 2, d), (b, d - 2)):
            rx, ry = amostrar(self.corte, z)
            perfis.append((z, rx + margem, ry + margem))
        self.torneado(cor, perfis, self.p, 48)

    def corpo(self):
        nome = self.nome
        # Pescoço contínuo até a clavícula, sem o suporte antigo do lenço.
        raio = 52 if nome in ("lara", "ines", "ayumi") else 60
        self.torneado(
            "pele",
            [
                (514, 70, 66),
                (545, raio + 6, raio + 4),
                (579, raio, raio),
                (651, raio + 2, raio),
                (671, raio, raio - 3),
            ],
            n=40,
        )
        self.torneado("casaco", self.corte, self.p, 56)
        if nome == "ayumi":
            self.torneado("calça", [(z, rx + 3, ry + 3) for z, rx, ry in self.corte[:5]], self.p, 56)
        if nome in ("davi", "ines", "raul"):
            self.cinta("friso", -49, -20 if nome == "davi" else -35)
        if nome == "lara":
            self.torneado(
                "camisa",
                [(506, 89, 83), (530, 79, 75), (543, 75, 69), (556, 77, 75), (565, 71, 69), (573, 62, 61)],
                n=48,
            )
            self.faixa("camisa", 335, 539, lambda t: (-4 - 70 * t, 4 + 70 * t), 4)
            for lado in (-1, 1):

                def borda(t, lado=lado):
                    a = 68 * t - 2
                    b = a + 2 + min(68, 117 * t) - (29 if t > 0.77 else 0)
                    return a * lado, b * lado

                self.faixa("acento", 322, 510, borda, 8, 3, 40)
                self.filete("linha", lambda t, lado=lado: (lado * (68 * t + 1), 331 + t * 177), 10.5, 1.3)
                for z in (52, 118, 237, 301):
                    self.botao(*self.frente(lado * 52, z, 2), 10.7, "friso")
                    self.botao(*self.frente(lado * 52, z, 7), 6.8, "metal", 1.8)
            self.cinta("friso", 150, 198, 7)
            for x in (-34, 34):
                self.filete("metal", lambda t, x=x: (x, 154 + 40 * t), 10, 3.4, 5)
            for z in (154, 194):
                self.filete("metal", lambda t, z=z: (-34 + 68 * t, z), 10, 3.4, 10)
            self.filete("metal", lambda t: (-34 + 39 * t, 174), 11, 2.7, 4)
            for x in (73, 93, 113):
                self.botao(*self.frente(x, 174, 8.3), 3.5, "metal", 0.8)
            self.filete("acento", lambda t: (-27 + 18 * t, -27 + 346 * t), 2, 1.5)
        elif nome == "ayumi":
            self.torneado("friso", [(517, 92, 85), (545, 81, 72), (563, 63, 62)], n=48)
            self.faixa("camisa", 363, 534, lambda t: (-3 - 67 * t, 3 + 67 * t), 3)
            # Frente transpassada. O vivo acompanha a borda livre até a faixa.
            for lado, inicio, dist in ((1, 358, 5), (-1, 172, 10)):

                def margem(t, lado=lado):
                    return lado * entre(-102 if lado < 0 else -8, 66, t)

                self.faixa(
                    "friso",
                    inicio,
                    532,
                    lambda t, lado=lado, margem=margem: (margem(t), margem(t) + 21 * lado),
                    dist,
                    2,
                    32,
                )
                self.filete(
                    "linha",
                    lambda t, inicio=inicio, lado=lado, margem=margem: (
                        margem(t) + lado * 6,
                        entre(inicio, 532, t),
                    ),
                    dist + 2.2,
                    1.45,
                )
            self.cinta("acento", 112, 180, 9)
            self.cinta("friso", 140, 151, 10)
            for i in range(3):
                self.faixa(
                    "acento",
                    24 + i * 14,
                    173,
                    lambda t, i=i: (62 + i * 13 + 14 * t, 76 + i * 13 + 11 * t),
                    12 + i * 0.8,
                    3,
                )
            for i in range(4):
                self.filete("friso", lambda t, i=i: (90 + i * 7 + 30 * t, 185 + t * (85 - 10 * i)), 1, 1.15)
        elif nome == "davi":
            self.torneado("camisa", [(491, 97, 91), (529, 81, 76), (551, 69, 67)], n=48)
            self.torneado("friso", [(505, 104, 90), (523, 96, 85), (543, 84, 79), (555, 73, 72)], n=48)
            self.torneado("acento", [(537, 89.5, 82), (543, 85, 80)], n=48)
            self.faixa("camisa", 348, 544, lambda t: (-2 - 73 * t, 2 + 73 * t), 6)
            for lado in (-1, 1):
                for z in (342, 358):
                    self.faixa(
                        "acento" if z == 342 else "camisa",
                        z,
                        z + 10,
                        lambda t, lado=lado: (lado * 12, lado * 152),
                        3,
                        0,
                        3,
                        19,
                    )
                self.faixa("friso", -43, 360, lambda t, lado=lado: (0, 12 * lado), 6)
                self.faixa(
                    "friso", 355, 538, lambda t, lado=lado: (lado * 75 * t, lado * (75 * t + 14)), 10
                )
                self.filete("metal", lambda t, lado=lado: (lado * 75 * t, 355 + 183 * t), 12, 1.9)
                self.filete("friso", lambda t, lado=lado: (lado * (58 + 64 * t), 47 + 81 * t), 3, 7)
                self.filete("camisa", lambda t, lado=lado: (lado * (58 + 64 * t), 47 + 81 * t), 9, 1.65)
            self.cinta("acento", -42, -35, 6)
            for i in range(42):
                z = -34 + i * 9.3
                self.filete("metal", lambda t, z=z: (-3.8 + 7.6 * t, z + 1.7 * t), 8.6, 1.75, 2)
            self.filete("metal", lambda t: (-3 + t * 8, 323 + t * 33), 12, 5, 6)
        elif nome == "ines":
            self.torneado("camisa", [(510, 88, 79), (542, 81, 73), (558, 65, 62)], n=48)
            self.faixa("camisa", 247, 545, lambda t: (-1 - 78 * t, 1 + 78 * t), 4)
            for lado in (-1, 1):
                self.faixa(
                    "friso", 240, 529, lambda t, lado=lado: (77 * t * lado, (77 * t + 24) * lado), 8, 2
                )
                self.filete("linha", lambda t, lado=lado: (lado * (77 * t + 9), 240 + t * 289), 11)
                self.faixa(
                    "camisa",
                    447,
                    545,
                    lambda t, lado=lado: (lado * (30 - 26 * t), lado * (31 + 40 * t)),
                    12,
                    4,
                )
                self.faixa("friso", 17, 117, lambda t, lado=lado: (lado * 53, lado * 132), 4, 3)
                self.filete("linha", lambda t, lado=lado: (lado * (56 + 74 * t), 110), 7.5)
            self.faixa("friso", -44, 244, lambda t: (-17, 17), 6, 2)
            for i in range(5):
                z = -17 + i * 59
                self.botao(*self.frente(0, z, 9), 9, "linha", 4)
                self.botao(*self.frente(0, z, 13), 4, "friso", 1.5)
        else:
            self.torneado("camisa", [(507, 85, 80), (535, 79, 74), (561, 68, 65)], n=48)
            self.faixa("camisa", 259, 547, lambda t: (-2 - 79 * t, 2 + 79 * t), 4)
            self.faixa("acento", 269, 519, lambda t: (-22 + t * 10, 22 - t * 10), 7, 2)
            self.faixa("acento", 469, 528, lambda t: (-12 - 13 * t, 12 + 13 * t), 11, 4)
            for lado in (-1, 1):
                self.faixa(
                    "friso", 244, 528, lambda t, lado=lado: (lado * 76 * t, lado * (76 * t + 15)), 10
                )
                self.faixa(
                    "camisa",
                    453,
                    550,
                    lambda t, lado=lado: (lado * (31 - 22 * t), lado * (32 + 47 * t)),
                    15,
                )
                for z in (102, 324):
                    self.filete(
                        "friso", lambda t, lado=lado, z=z: (lado * (52 + 82 * t), z + 14 * t), 3, 7, 12
                    )
                    self.filete(
                        "linha", lambda t, lado=lado, z=z: (lado * (52 + 82 * t), z + 3 + 14 * t), 10, 1, 12
                    )
            self.filete("friso", lambda t: (-12, -31 + t * 283), 2, 2.1)
            for z in (15, 69, 123, 177, 231):
                self.botao(*self.frente(0, z, 2), 8, "metal", 4.5)


def mangas(ctx, cores, nome, lado):
    tubo = Molde(ctx, cores)
    larga = nome in ("davi", "raul")
    r = 77 if larga else 71

    def rugas(a, z):
        return 1 + 0.019 * sin(0.084 * z + 2.4 * sin(2 * a) + lado) + 0.012 * sin(7 * a + z * 0.038)

    def manga(m, cor, perfil):
        m.torneado(cor, [(z, v, v * 0.98) for z, v in perfil], dobra=rugas)

    def punho(m, cor, z, h, v, margem=1):
        m.torneado(
            cor,
            [
                (z, v - margem, v - margem),
                (z + 2, v, v * 0.99),
                (z + h - 2, v, v * 0.99),
                (z + h, v - margem, v - margem),
            ],
        )

    base = "camisa" if nome in ("davi", "raul") else "casaco"
    manga(
        tubo,
        base,
        [
            (-56, 12),
            (-51, 36),
            (-35, 56),
            (-11, r - 3),
            (16, r),
            (58, r - 3),
            (123, r - 8),
            (174, r - 10),
            (190, r - 8),
            (199, r - 11),
            (223, 58),
            (285, 53),
            (315, 52),
            (337, 47),
            (353, 36),
            (364, 19),
            (368, 6),
        ],
    )
    if nome == "davi":
        punho(tubo, "friso", 75, 28, 76.5)
        punho(tubo, "acento", 82, 7, 77.4)
        punho(tubo, "friso", 112, 9, 73)
    elif nome == "ines":
        for z, cor in [(78, "linha"), (88, "friso"), (98, "linha")]:
            punho(tubo, cor, z, 6, 70)
    tubo.ligar("Manga alta", ctx["node"]("Manga", lado))
    ante = Molde(ctx, cores)
    # O mesmo punho termina na mão da animação, mesmo com as mangas arregaçadas.
    curta = nome in ("raul", "ines")
    final = 112 if curta else 260
    r = 56 if curta else 42
    manga(
        ante,
        base,
        [
            (-50, 12),
            (-44, 28),
            (-28, 44),
            (-12, 50),
            (0, 52),
            (23, 54),
            (46, 56),
            (64, 58),
            (85, 56),
            (final - 14, r - 1),
            (final, r + 1),
        ],
    )
    ante.torneado(
        "pele",
        [
            (final - 11, r - 7, r - 9),
            (final + 3, r - 6, r - 8),
            (entre(final, 286, 0.55), 35, 34),
            (286, 32, 30),
            (298, 30, 26),
            (309, 23, 20),
            (315, 10, 9),
        ],
    )
    if curta:
        # A bainha termina antes da borda da mesa no repouso da caneta.
        punho(ante, base, 85, 33, 61, 3)
        punho(ante, "linha", 110, 5, 61.4)
        punho(ante, "friso" if nome == "ines" else "camisa", 78, 17, 63.5, 3)
        punho(ante, base, 95, 9, 63)
    elif nome == "lara":
        punho(ante, "casaco", 215, 55, 47.5)
        punho(ante, "friso", 221, 26, 49)
        punho(ante, "camisa", 270, 17, 40.5)
        ante.botao(-lado * 12, 47, 234, 8, "metal", 3)
    elif nome == "davi":
        punho(ante, "friso", 227, 55, 47.2)
        punho(ante, "acento", 236, 7, 48)
        punho(ante, "camisa", 256, 7, 48)
    else:
        punho(ante, "friso", 232, 46, 45.5)
        punho(ante, "linha", 264, 5, 46.1)
        for z in (241, 256):
            ante.botao(0, 45, z, 4.8, "metal", 2.4)
    ante.ligar("Manga baixa e punho", ctx["node"]("Antebraço", lado))


def pernas(ctx, cores, nome, lado):
    # A coxa não muda de comprimento nem de espessura no apoio da cadeira.
    coxa = Molde(ctx, cores)
    largo = nome in ("ayumi", "raul")
    r = 66 if largo else 61

    def dobra(a, z):
        peso = 0.25 + 0.75 * sin(z * 0.017) ** 2
        return 1 + peso * (
            0.024 * sin(z * 0.083 + 2.2 * sin(a * 2) + lado) + 0.014 * sin(7 * a + z * 0.032)
        )

    # Os dois extremos seguem esferas concêntricas. A dobra não abre ao flexionar o joelho.
    perfil = [
        (-76, 34),
        (-31, 84),
        (42, 91),
        (115, 88),
        (169, 87),
        (230, 81),
        (306, r + 9),
        (354, r + 4),
        (396, r + 2),
        (428, 64),
    ]
    hemicupula = [(450 + h, sqrt(64**2 - h**2)) for h in (0, 14, 27, 38, 48, 55, 60, 63, 63.9)]
    coxa.torneado(
        "calça",
        [(z, v, v) for z, v in perfil + hemicupula],
        dobra=lambda a, z: dobra(a, z) if z < 428 else 1,
    )
    coxa.ligar("Calça · coxa", ctx["node"]("Coxa", lado))
    perna = Molde(ctx, cores)
    tornozelo = {"lara": 47, "ines": 56, "davi": 58, "raul": 60, "ayumi": 67}[nome]
    r = tornozelo
    perfil = [
        (9, 63),
        (32, 64),
        (102, 64),
        (157, 62),
        (250, r + 1),
        (319, r - 2),
        (333, r + 1),
        (350, r - 1),
        (378, r + 1),
        (410, r),
    ]
    hemicupula = [(-h, sqrt(62.5**2 - h**2)) for h in (62.4, 61, 58, 54, 47, 37, 26, 13, 0)]
    perna.torneado(
        "calça",
        [(z, v, v) for z, v in hemicupula + perfil],
        dobra=lambda a, z: dobra(a, z) if z > 32 else 1,
    )
    if nome == "lara":
        # O cano acompanha a canela. Se rodasse com o pé, atravessaria a calça na passada.
        perna.torneado(
            "sapato", [(312, 54, 56), (317, 57, 57), (350, 55, 56), (409, 53, 54), (437, 44, 45)]
        )
        perna.torneado("friso", [(320, 56, 57), (324, 58, 58), (347, 58, 58), (350, 56, 57)])
        perna.torneado("metal", [(334, 58.5, 58.5), (338, 58.5, 58.5)])
    if nome in ("ines", "davi", "raul"):
        cor = "friso" if nome == "davi" else "calça"
        perna.torneado(cor, [(370, r, r), (373, r + 4, r + 4), (407, r + 4, r + 4), (412, r, r)])
        if nome == "davi":
            perna.torneado("linha", [(397, r + 4.4, r + 4.4), (400, r + 4.4, r + 4.4)])
    perna.ligar("Calça · bainha", ctx["node"]("Perna", lado))


def sapato(ctx, cores, nome, lado):
    pai = ctx["node"]("Sapato", lado)
    for o in list(pai.children):
        if o.name.startswith("sola"):
            # Mantém a malha da sola original e seu apoio a 98 mm da articulação.
            o.data.materials[0] = cores["sola"]
        else:
            remover(o)
    f = Molde(ctx, cores)
    bota = nome == "lara"
    tenis = nome == "davi"
    p = 0.69 if tenis else 0.8
    perfil = [
        (-65, 63, 144, 57),
        (-49, 62, 142, 57),
        (-38, 61, 138, 55),
        (-28, 60, 126, 47),
        (-18, 59, 110, 38),
        (9, 57, 91, 19),
        (31, 54, 69, 5),
        (58, 49, 55, 0),
        (85, 48, 50, 0),
    ]
    if bota:
        perfil[-2:] = [(47, 48, 54, 2), (62, 39, 41, 0)]
    f.torneado("sapato", perfil, p, 44)

    def frente(x, z, saliencia=1.2):
        rx, ry, cy = amostrar(perfil, z)
        return x, cy + ry * (1 - abs(x / rx) ** (2 / p)) ** (p / 2) + saliencia, z

    def costura(z, cor, esp):
        f.fio(cor, [frente(x, z - 9 * (x / 48) ** 2) for x in range(-48, 49, 4)], esp)

    f.torneado(
        "friso" if tenis else "sola",
        [(-75, 64.15, 146, 57), (-72, 64.5, 146.3, 57), (-69, 64.1, 146, 57)],
        0.71,
        24,
    )
    if bota:
        for j in range(2):
            costura(-22 - j * 3.6, "friso", 1.65)
    elif nome in ("ayumi", "ines"):
        for j in range(8):
            f.fio(
                "friso" if nome == "ayumi" else "sapato",
                [frente(x, -11 + j * 2, 3) for x in range(-48, 49, 4)],
                2.3,
            )
        costura(-19, "linha", 1.6)
        if nome == "ayumi":
            for x in (-22, 22):
                f.botao(*frente(x, -4, 5), 5.5, "metal", 4)
            f.fio("metal", [frente(x, -4, 8) for x in range(-22, 23, 2)], 2.8)
        else:
            for lado_laco in (-1, 1):
                f.fio(
                    "linha",
                    [
                        frente(lado_laco * (16 + 15 * cos(tau * i / 16)), -6 + 6 * sin(tau * i / 16), 7.5)
                        for i in range(17)
                    ],
                    2,
                )
            f.botao(*frente(0, -6, 4), 5.5, "linha", 5)
    else:
        cor = "friso" if tenis else "sola"
        if tenis:
            f.torneado("friso", [(-64, 63.4, 145, 57), (-53, 63, 143, 57), (-51, 62, 142, 57)], p, 40)
            f.torneado("acento", [(35, 54, 68, 5), (44, 53, 65, 3)], p, 40)
        for i in range(4):
            z = -12 + i * 9.5
            for s in (-1, 1):
                f.botao(*frente(s * 29, z, 1), 4.4, "metal", 2.4)
                if i < 3:
                    f.fio(
                        cor,
                        [frente(s * (29 - 58 * t / 8), z + t * 9.5 / 8, 4.5 + s) for t in range(9)],
                        2.4 if tenis else 1.8,
                    )
        costura(-22, cor, 1.75)
        if nome == "raul":
            for x in range(-42, 43, 7):
                f.botao(*frente(x, -26 - 8 * (x / 46) ** 2), 1.65, "sola", 0.6)
    f.ligar(
        {
            "lara": "Bota de cano curto",
            "ayumi": "Mocassim de fivela",
            "ines": "Mocassim com laço",
            "davi": "Tênis bicolor",
            "raul": "Oxford perfurado",
        }[nome],
        pai,
    )


def adereco(ctx, cores, nome):
    f = Torso(ctx, cores, nome)
    x, z = (102, 409)
    if nome == "miguel":
        x, z = 86, 394
        f.botao(*f.frente(x, z, 6), 18, "metal", 5)
        f.botao(*f.frente(x, z, 11), 15, "friso", 3)
        for j in range(8):
            a = j * tau / 8
            f.faceta(
                "metal",
                [
                    (x + r * cos(u), f.frente(x, z, 14.2)[1], z + r * sin(u))
                    for u, r in ((a - 0.57, 3), (a, 13), (a + 0.57, 3))
                ],
            )
        f.botao(*f.frente(x, z, 14), 5, "acento", 3)
    elif nome == "lara":
        x, z = 120, 379
        for j in range(12):
            a = j * tau / 12
            f.faceta(
                "metal",
                [
                    f.frente(x + r * cos(u), z + r * sin(u), 3.5)
                    for u, r in ((a - 0.27, 9), (a, 27 if j % 2 else 22), (a + 0.27, 9))
                ],
            )
        f.botao(*f.frente(x, z, 2), 13, "metal", 5)
        f.botao(*f.frente(x, z, 7), 10, "acento", 6)
    elif nome == "ayumi":
        x, z = 111, 391
        for cor, poligono in [
            ("friso", [(-25, 19), (-2, 2), (-12, -8)]),
            ("camisa", [(-25, 19), (9, 4), (-2, 2)]),
            ("metal", [(-12, -8), (11, 9), (15, -7)]),
            ("camisa", [(11, 9), (27, 22), (15, -7)]),
            ("acento", [(-12, -8), (15, -7), (0, -22)]),
        ]:
            f.faceta(cor, [f.frente(x + a, z + b, 3) for a, b in poligono], 4)
        f.botao(*f.frente(x, z, 1), 5, "metal", 5)
    elif nome == "davi":
        x, z = 99, 414
        for lado in (-1, 1):
            for i in range(3):
                a, b = z - 12 + 8 * i, 28 + 5 * i
                f.faceta(
                    "acento",
                    [
                        f.frente(x + lado * u, v, 3)
                        for u, v in [(8, a), (b, a + 6), (b + 3, a + 13), (8, a + 7)]
                    ],
                )
        f.botao(*f.frente(x, z, 1), 15, "friso", 5)
        f.botao(*f.frente(x, z, 6), 12, "camisa", 3)
        f.botao(*f.frente(x, z, 9), 7, "acento", 2)
    elif nome == "ines":
        f.filete("metal", lambda t: (89 + 25 * t, 358 + 64 * t), 3, 2)
        for j in range(5):
            lado = 1 if j % 2 else -1
            x, z = 92 + 3.8 * j, 366 + 10 * j
            f.faceta(
                "acento" if lado > 0 else "linha",
                [f.frente(x + lado * u, z + v, 3.5) for u, v in [(0, 0), (3, 14), (19, 17), (15, 4)]],
                4,
            )
    else:
        # Corrente presa na casa central do colete, relógio encaixado no bolso.
        f.filete("metal", lambda t: (101 * t, 177 - 49 * t - 52 * sin(pi * t)), 11, 2.5)
        for i in range(12):
            t = i / 12
            f.botao(*f.frente(101 * t, 177 - 49 * t - 52 * sin(pi * t), 11), 3.5, "metal", 2)
        f.botao(*f.frente(101, 133, 5), 21, "metal", 6)
        f.botao(*f.frente(101, 133, 11), 16, "camisa", 3)
        y = f.frente(101, 133, 14.5)[1]
        f.fio("friso", [(97, y, 141), (101, y, 133), (111, y, 133)], 1.2)
    return f.ligar("adereco_" + nome, ctx["body"])


def cos_calca(ctx, cores):
    # Partimos dos vértices da bacia do rig. Abaixo de -55 mm permanece a geometria
    # de contato original, inclusive o ponto mais baixo sobre o assento.
    bacia = ctx["obs"]["terno"]
    bacia.data.materials[0] = cores["calça"]
    perfil = [
        (-55, 142, 101),
        (-32, 159, 114),
        (11, 172, 121),
        (56, 178, 122),
        (90, 171, 118),
        (117, 159, 110),
        (131, 118, 84),
    ]
    for v in bacia.data.vertices:
        x, y, z = v.co
        h = (z + bacia.location.z) * 1000
        r = ((x / 0.17) ** 2 + (y / 0.121) ** 2) ** 0.5
        if h > -55 and r > 0.01:
            rx, ry = amostrar(perfil, h)
            v.co.x = potencia(x / (0.17 * r), 0.9) * rx / 1000
            v.co.y = potencia(y / (0.121 * r), 0.9) * ry / 1000
    bacia.data.update()
    f = Molde(ctx, cores)
    f.torneado("calça", [(70, 177, 122), (73, 179, 124), (98, 171, 119), (105, 165, 114)], 0.9, 32)
    f.fio("sola", [(0, 115, -23), (11, 121, 0), (13, 122, 23), (13, 122, 69)], 1.1)
    f.botao(0, 122, 86, 5.8, "metal", 2.7)
    for lado in (-1, 1):
        f.fio("calça", [(lado * 59, 118, 66), (lado * 59, 119, 70), (lado * 59, 114, 100)], 5)
    f.ligar("Calça · cós", ctx["root"])


def lenco(ctx):
    # O drapeado nasce no pescoço e prende as duas pontas sobre a lapela.
    corpo = ctx["body"]
    for obj in list(corpo.children):
        if obj.name.startswith("lenço"):
            remover(obj)
    f = Molde(
        ctx,
        {
            "lã": bpy.data.materials["lenço"],
            "trama": ctx["paint"]("Trama · romã", "912E19", 0.8),
            "viés": ctx["paint"]("Viés · açafrão", "F9AD59", 0.71),
        },
    )

    def gola(a, h, i):
        r = 97 - 9 * i + 18 * cos(h) + 4 * sin(a * 3 + i)
        return (
            r * cos(a),
            9 + (r + 10) * sin(a),
            491 + 30 * i + 27 * sin(h) + 11 * cos(a + i) + 6 * sin(2 * a + i),
        )

    for i in range(3):
        f.perfil(
            "lã" if i != 1 else "trama",
            [[gola(j * tau / 72, k * tau / 16, i) for j in range(72)] for k in range(17)],
            tampar=False,
        )
        f.fio("viés" if i == 1 else "trama", [gola(j * tau / 100, -0.49, i) for j in range(101)], 1.1)

    # O nó envolve a origem das pontas, inclusive visto por cima.
    f.perfil(
        "trama",
        [
            [
                (
                    -51 + 43 * potencia(cos(i * tau / 40), 0.8) * k + (0.13 * (z - 497)),
                    111 + 34 * potencia(sin(i * tau / 40), 0.8) * k,
                    z + 6 * cos(i * tau / 40),
                )
                for i in range(40)
            ]
            for z, k in [
                (451, 0.4),
                (460, 0.78),
                (476, 1),
                (498, 0.94),
                (515, 0.98),
                (531, 0.68),
                (537, 0.4),
            ]
        ],
    )
    f.fio(
        "lã",
        [
            (-51 + 43 * cos(a * tau / 48), 111 + 34 * sin(a * tau / 48), 490 + 14 * cos(a * tau / 48))
            for a in range(49)
        ],
        3,
    )

    def caimento(u, t, d, j):
        z = 523 - (236 + 49 * j) * t - 6 * u
        x = -55 - t * (59 if not j else 20) + u * (19 + 12 * t)
        y = ctx["chest"](x, z) + 16 + 4.1 * cos(7 * u + 3 * t) + 8 * t + 10 * j
        return x, y + d, z

    for j in range(2):
        f.perfil(
            "lã" if j else "trama",
            [
                [
                    caimento(
                        potencia(cos(i * tau / 40), 0.6),
                        1 - k / 23,
                        5 * potencia(sin(i * tau / 40), 0.4),
                        j,
                    )
                    for i in range(40)
                ]
                for k in range(24)
            ],
        )
        for t in [0.91, 0.94]:
            f.fio("viés", [caimento(-1 + k / 10, t, 5, j) for k in range(21)], 1.35)
        for i in range(17):
            u = -0.93 + i * 0.116
            f.fio("lã" if j else "trama", [caimento(u, 1 + k / 45, 0, j) for k in range(4)], 1.4)
    f.ligar("lenço · lã tecida", corpo)


def vestir(ctx, identidade):
    """Veste o rig já animado e devolve o nó que pode ser ocultado no Studio."""
    cores = tecidos(ctx, identidade)
    if identidade != "miguel":
        corpo, cabeca = ctx["body"], ctx["head"]
        chapeu = ctx["obs"].get("Encaixe do chapéu")
        if chapeu:
            remover(chapeu)
        for obj in list(corpo.children):
            if obj != cabeca:
                remover(obj)
        cos_calca(ctx, cores)
        blusa = Torso(ctx, cores, identidade)
        blusa.corpo()
        blusa.ligar(
            {
                "lara": "Casaco acinturado",
                "ayumi": "Blusa transpassada",
                "davi": "Jaqueta esportiva",
                "ines": "Cardigã de lã",
                "raul": "Colete de alfaiataria",
            }[identidade],
            corpo,
        )
        for lado in (-1, 1):
            for junta in ("Manga", "Antebraço", "Coxa", "Perna"):
                for antigo in list(ctx["node"](junta, lado).children):
                    if antigo.type == "MESH":
                        remover(antigo)
            mangas(ctx, cores, identidade, lado)
            pernas(ctx, cores, identidade, lado)
            sapato(ctx, cores, identidade, lado)
    else:
        lenco(ctx)
    acessorio = adereco(ctx, cores, identidade)
    bpy.context.view_layer.update()
    return acessorio
