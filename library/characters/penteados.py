"""Cortes, cachos e acessórios em milímetros no referencial local da cabeça."""

from math import cos, exp, pi, sin, tau
from random import Random

import bpy
from mathutils import Vector as V

# Escuro das raízes, tom intermediário e reflexos. O atributo Tom é exportado no GLB.
TONS = {
    "miguel": ("21191E", "382728", "614744"),
    "lara": ("21151F", "38232A", "683F3A"),
    "ayumi": ("10111D", "1E1E2F", "3B405A"),
    "davi": ("21181E", "322229", "543837"),
    "ines": ("6B261C", "AF4523", "F48D46"),
    "raul": ("514846", "948985", "E2DDD4"),
}


def transicao(a, b, t):
    t = min(1, max(0, (t - a) / (b - a)))
    return t * t * (3 - 2 * t)


def mistura(a, b, t):
    return tuple(x + (y - x) * t for x, y in zip(a, b))


def curva(pontos, n):
    """Interpolação cúbica pelas guias de uma mecha ou haste."""
    ps = [V(p) for p in pontos]
    for j in range(n + 1):
        u = (len(ps) - 1) * j / n
        i = min(int(u), len(ps) - 2)
        a, b, c, d = ps[max(0, i - 1)], ps[i], ps[i + 1], ps[min(i + 2, len(ps) - 1)]
        t = u - i
        yield b + 0.5 * t * (c - a + t * (2 * a - 5 * b + 4 * c - d + t * (3 * (b - c) + d - a)))


class Conjunto:
    """Reúne superfícies estáticas, mantendo o objeto editável no Blender."""

    def __init__(self, ctx):
        self.ctx = ctx
        self.vs = []
        self.fs = []
        self.cores = []

    def ponto(self, pos, cor):
        self.vs.append(pos)
        self.cores.append(cor)
        return len(self.vs) - 1

    def costurar(self, a, b, k):
        for i in range(k):
            j = (i + 1) % k
            self.fs.append((a + i, a + j, b + j, b + i))

    def polo(self, anel, k, centro, cor, inicio=False):
        ind = self.ponto(centro, cor)
        for i in range(k):
            face = (anel + i, anel + (i + 1) % k, ind)
            self.fs.append(face[::-1] if inicio else face)

    def oval(self, p, raios, cor, k=12, n=8, voltas=0, fase=0):
        x, y, z = p
        w, d, h = raios
        for i in range(1, n):
            t = i * pi / n
            anel = len(self.vs)
            for j in range(k):
                a = j * tau / k
                r = sin(t) * (1 + voltas * sin(a * 3 + t * 4 + fase))
                self.ponto((x + w * r * cos(a), y + d * r * sin(a), z - h * cos(t)), cor)
            if i == 1:
                self.polo(anel, k, (x, y, z - h), cor, True)
            else:
                self.costurar(anel - k, anel, k)
        self.polo(anel, k, (x, y, z + h), cor)

    def fio(self, pontos, cor, raio, k=7, normal=None, espessura=1, fechar=False):
        """Seções elípticas orientadas pela tangente, sem torcer nas curvas."""
        ps = [V(p) for p in pontos]
        n = len(ps)
        eixo = None
        inicio = len(self.vs)
        for i, p in enumerate(ps):
            a, b = (i - 1, (i + 1) % n) if fechar else (max(0, i - 1), min(n - 1, i + 1))
            t = (ps[b] - ps[a]).normalized()
            if normal:
                u = V(normal(i)).cross(t).normalized()
                if eixo is not None and u.dot(eixo) < 0:
                    u.negate()
            elif eixo is None:
                u = t.orthogonal().normalized()
            else:
                u = (eixo - eixo.dot(t) * t).normalized()
            if u.length < 0.001:
                u = t.orthogonal().normalized()
            v = t.cross(u) * espessura
            eixo = u
            r = raio(i / (n - 1)) if callable(raio) else raio
            for j in range(k):
                ang = j * tau / k
                self.ponto(p + r * (u * cos(ang) + v * sin(ang)), cor)
            if i:
                self.costurar(inicio + (i - 1) * k, inicio + i * k, k)
        fim = inicio + k * (n - 1)
        if fechar:
            self.costurar(fim, inicio, k)
        else:
            self.fs.append(tuple(range(inicio + k - 1, inicio - 1, -1)))
            self.fs.append(tuple(range(fim, fim + k)))

    def montar(self, nome, pai, rugosidade=0.52, metal=0):
        mat = self.ctx["paint"](nome, "FFFFFF", rugosidade, vertex=True, metal=metal)
        return self.ctx["mesh"](nome, self.vs, self.fs, mat, self.cores, parent=pai)


class Corte:
    def __init__(self, ctx, nome):
        self.nome = nome
        self.ctx = ctx
        self.rng = Random(248 + list(TONS).index(nome))
        self.base = Conjunto(ctx)
        self.fios = Conjunto(ctx)
        self.tons = [ctx["rgb"](h) for h in TONS[nome]]

    def cor(self, v):
        a, b, c = self.tons
        return mistura(a, b, v * 2) if v < 0.5 else mistura(b, c, (v - 0.5) * 2)

    def raiz(self, a):
        """Uma borda contínua passa pela testa, costeletas, orelhas e nuca."""
        u = abs(a)
        h = {"miguel": 66, "lara": 63, "ayumi": 67, "davi": 63, "ines": 65, "raul": 84}[self.nome]
        recessao = 18 if self.nome == "raul" else 6
        ponta = {"miguel": -22, "lara": -8, "ayumi": -11, "davi": -15, "ines": -8, "raul": -26}[self.nome]
        z = h - 11 * transicao(0.24, 0.9, u) + recessao * exp(-(((u - 0.65) / 0.28) ** 2))
        z += (2.4 * sin(6 * a - 1.5) + 1.2 * sin(2 * a)) * (1 - transicao(0.6, 1.3, u))
        z += (30 - z) * transicao(0.76, 1.08, u)
        z += (ponta - z) * transicao(1.09, 1.267, u)
        z += (15 - z) * transicao(1.36, 1.56, u)
        z -= 69 * transicao(1.61, 2.36, u) + 13 * transicao(2.32, pi, u)
        return z

    def cranio(self, a, t):
        z = 135 - (135 - self.raiz(a)) * (1 - t) ** 1.45
        w, frente, tras = self.ctx["profile"](z)
        x = w * sin(a)
        y = (tras + frente + (frente - tras) * cos(a)) / 2
        if cos(a) > 0:
            y = self.ctx["face"](x, z)
        centro = (frente + tras) / 2
        normal = V((x / 82, (y - centro) / 117, (z - 19) / 122)).normalized()
        alto = transicao(32, 110, z)
        nuca = transicao(1.7, 2.9, abs(a))
        lateral, topo = {
            "miguel": (4, 9),
            "lara": (14, 30),
            "ayumi": (5, 12),
            "davi": (2, 18),
            "ines": (14, 22),
            "raul": (6, 13),
        }[self.nome]
        volume = lateral + (topo - lateral) * alto
        volume += 1.4 * sin(9 * a + 3 * t) * alto * (1 - t)
        if self.nome == "ines":
            volume += 18 * nuca * (1 - alto)
        elif self.nome == "lara":
            volume += 9 * sin(a) * alto * (1 - t)
        elif self.nome == "davi":
            volume += 4 * transicao(23, 55, z) * (1 - alto)
        # A borda começa ligeiramente dentro do rosto. O volume cresce a partir da pele.
        volume = -1.15 + (volume + 1.15) * transicao(0, 0.123, t)
        return V((x, y, z)) + normal * volume, normal

    def touca(self):
        k = 192
        p = self.base
        for i, t in enumerate([0, 0.018, 0.038] + [j / 34 for j in range(2, 34)]):
            anel = len(p.vs)
            for j in range(k):
                a = pi - tau * j / k
                v, _ = self.cranio(a, t)
                tom = 0.17 + 0.08 * sin(23 * a + 5 * t) ** 2
                cor = self.cor(tom)
                if self.nome == "davi":
                    # A costeleta e a nuca se confundem aos poucos com a pele raspada.
                    ruido = sin(57 * a + 84 * t) * sin(97 * a - 72 * t)
                    baixo = 1 - transicao(-8, 41, v.z)
                    cobertura = 0.62 * baixo * (0.74 + 0.22 * ruido)
                    cor = mistura(cor, self.ctx["base"], cobertura)
                p.ponto(v, cor)
            if i:
                p.costurar(anel - k, anel, k)
        p.polo(anel, k, self.cranio(0, 1)[0], self.cor(0.24))
        # Fechar pela parte interna, longe do contorno visível.
        p.polo(0, k, (0, 0, 39), self.cor(0), True)

    def penteado(self):
        rng = self.rng
        preso = self.nome == "ayumi"
        onda = self.nome == "ines"
        grisalho = self.nome == "raul"
        risca = 0.29 if onda else -0.38
        total = 68 if preso else 53
        for i in range(total):
            a = (i + 0.25) * tau / total - pi
            lado = 1 if a > 0 else -1
            pente = (-0.33 if onda else 0.39) + 0.19 * sin(2 * (a - risca))
            if grisalho:
                pente = 0.19 + 0.28 * sin(a - risca)
            if preso:
                pente = 0.24 * sin(a)
            # Prender o ângulo junto às costeletas evita cruzar o recorte das orelhas.
            desvio = pente * (1 - transicao(0.64, 1.23, abs(a)))
            desvio += 0.16 * sin(a) * transicao(1.59, 1.95, abs(a))
            curvas = []
            normais = []
            fim = rng.uniform(0.9, 0.998)
            largura = rng.uniform(5.6, 8.1) if not preso else rng.uniform(4, 6.6)
            for j in range(22):
                t = j / 21
                u = a + desvio * sin(2.35 * t)
                if onda:
                    u += (
                        0.055
                        * sin(3.1 * pi * t + 4 * a)
                        * sin(pi * t)
                        * (1 - transicao(0.78, 1.22, abs(a)))
                    )
                q, normal = self.cranio(u, 0.025 + (fim - 0.025) * t)
                curvas.append(q - normal * (0.7 + 1.0 * t))
                normais.append(normal)
            valor = rng.uniform(0.27, 0.58) + (0.08 if grisalho else 0)
            self.fios.fio(
                curvas,
                self.cor(valor),
                lambda t, largura=largura: largura * (0.04 + sin(pi * t) ** 0.43),
                9,
                normais.__getitem__,
                0.56,
            )
            # Fios de detalhe seguem o relevo das mechas sem sair da superfície.
            for m in (-1, 1):
                guia = []
                for j, (q, normal) in enumerate(zip(curvas, normais)):
                    t = j / 21
                    relevo = largura * sin(pi * t) ** 0.43
                    tangente = curvas[min(21, j + 1)] - curvas[max(0, j - 1)]
                    s = normal.cross(tangente).normalized()
                    guia.append(q + relevo * (0.49 * normal + m * 0.38 * s))
                brilho = min(1, valor + rng.uniform(0.09, 0.29))
                self.fios.fio(guia, self.cor(brilho), lambda t: 0.08 + 0.62 * sin(pi * t) ** 0.43, 5)
        # A textura das têmporas acompanha a costeleta, sem placas sobrepostas.
        for lado in [-1, 1]:
            for j in range(19):
                a = lado * (1.14 + 0.021 * j)
                cor = self.cor(rng.uniform(0.32, 0.88))
                if self.nome == "miguel" and j % 4 == 1:
                    cor = self.ctx["rgb"]("75615B")
                guia = []
                for i in range(14):
                    t = i / 13
                    p, normal = self.cranio(a + lado * 0.095 * t, 0.023 + 0.37 * t)
                    guia.append(p - normal * (0.24 + t**5))
                self.fios.fio(guia, cor, lambda t: 0.06 + 0.91 * sin(pi * t) ** 0.48, 5)

    def crespo(self):
        rng = self.rng
        curto = self.nome == "davi"
        # Os centros seguem paralelos de altitude constante sobre a cabeça. Assim,
        # o recorte acima da orelha não estica os cachos da têmpora.
        limites = (18, 135) if curto else (-44, 135)
        passo = 8.4 if curto else 15.5
        linha = 0
        while True:
            z = limites[0] + linha * passo
            if z >= limites[1]:
                break
            w, frente, tras = self.ctx["profile"](z)
            qtd = int((w + (frente - tras) / 2) * pi / (passo * 1.29))
            for i in range(qtd):
                a = (i + 0.5 * (linha % 2) + rng.uniform(-0.24, 0.24)) * tau / qtd - pi
                h = min(134.8, z + rng.uniform(-0.28, 0.28) * passo)
                raiz = self.raiz(a)
                if h < raiz + 3:
                    continue
                t = 1 - ((135 - h) / (135 - raiz)) ** (1 / 1.45)
                p, n = self.cranio(a, t)
                r = rng.uniform(8.3, 11.9) if curto else rng.uniform(16.5, 21.5)
                r *= 0.56 + 0.44 * transicao(1, 17, h - raiz)
                if curto:
                    r *= 0.37 + 0.63 * transicao(17, 53, h)
                p += rng.uniform(-0.36, 0.08 if curto else 0.43) * r * n
                fase = rng.uniform(0, tau)
                valor = rng.uniform(0.17, 0.49)
                if curto:
                    self.fios.oval(p, (r, r, r * 1.12), self.cor(valor), 8, 6, 0.29, fase)
                else:
                    self.fios.oval(p, (r, r, r * 1.18), self.cor(valor), 10, 7, 0.18, fase)
                if curto and rng.random() < 0.71:
                    continue
                u = n.orthogonal().normalized()
                v = n.cross(u)
                x = u * cos(fase) + v * sin(fase)
                y = n.cross(x)
                guia = []
                for j in range(19):
                    s = j / 18
                    if curto:
                        a1 = 1.29 * tau * s
                        raio = 0.12 + 0.73 * s
                        relevo = 0.07 + 0.89 * sin(pi * s) ** 0.58
                        percurso = raio * (x * cos(a1) + y * sin(a1)) + relevo * n
                    else:
                        # Cada cacho cruza o volume numa inclinação própria.
                        a1 = (s - 0.5) * (4.4 + 1.27 * cos(fase))
                        arco = 0.79 * sin(a1) * x + (0.18 + 0.77 * cos(a1)) * n
                        percurso = arco + y * (0.32 * sin(2 * a1 + fase) + 0.18 * (s - 0.5))
                    guia.append(p + r * percurso)
                espessura = 0.125 if curto else 0.24
                self.fios.fio(
                    guia,
                    self.cor(valor + 0.12),
                    lambda t, r=r, espessura=espessura: r * (0.039 + espessura * sin(pi * t)),
                    6,
                )
            linha += 1
        # Cobrir o vértice da coroa, onde o perfil converge num ponto.
        for i in range(7):
            a = i * tau / 7
            z = 149 if curto else 162
            r = 11 if curto else 20
            self.fios.oval(
                (13 * cos(a), 13 * sin(a), z), (r, r, r), self.cor(rng.uniform(0.25, 0.52)), 9, 6, 0.18, a
            )
        if not curto:
            # Mechas helicoidais soltas na testa.
            for i, a in enumerate([0.43, 0.71, 0.88]):
                p, _ = self.cranio(a, 0.22)
                pontos = []
                for j in range(40):
                    t = j / 39
                    angulo = 2.85 * tau * t + i
                    pontos.append(p + V((9 * cos(angulo) + 10 * t, 9 * sin(angulo) + 6 * t, -54 * t)))
                self.fios.fio(pontos, self.cor(0.62), lambda t: 1 + 5.2 * (1 - t**3), 8)

    def coque(self):
        p = self.fios
        p.oval((0, -106, 119), (52, 43, 49), self.cor(0.28), 28, 18, 0.045)
        for j in range(22):
            fase = j * tau / 22
            guia = []
            for i in range(25):
                t = i / 24
                a = fase + 1.75 * t
                r = sin(pi * t)
                guia.append((51 * r * cos(a), -106 + 42 * cos(pi * t), 119 + 48 * r * sin(a)))
            p.fio(
                guia, self.cor(self.rng.uniform(0.34, 0.67)), lambda t: 0.65 + 7.8 * sin(pi * t) ** 0.63, 8
            )
        laco = Conjunto(self.ctx)
        for y in [-82, -86]:
            laco.fio(
                [(46 * cos(i * tau / 40), y, 112 + 46 * sin(i * tau / 40)) for i in range(40)],
                self.ctx["rgb"]("B5402C"),
                3.8,
                9,
                fechar=True,
            )
        laco.montar("Laço de seda", self.ctx["head"], 0.39)
        for lado in (-1, 1):
            p.fio(
                curva(
                    [
                        (lado * x, y, z)
                        for x, y, z in [
                            (75, 56, 60),
                            (86, 44, 38),
                            (83, 51, 10),
                            (80, 47, -14),
                            (85, 34, -34),
                        ]
                    ],
                    30,
                ),
                self.cor(0.53),
                lambda t: 0.12 + 4.4 * (1 - t**1.45),
                7,
            )

    def ondas(self):
        for lado in [-1, 1]:
            for i in range(20):
                u = i / 19
                a = (1.5 + 1.63 * u) * lado
                pontos, normais = [], []
                for j in range(29):
                    t = j / 28
                    h = max(0, 0.76 - t * 1.19)
                    p, n = self.cranio(a + lado * 0.092 * sin(7 * t + 2 * u), max(0.18, h))
                    ponta = transicao(0.26, 1, t)
                    atraso = sin(3.2 * u + 0.2 * i) * 0.4
                    r = 116 + 11 * sin(7 * u + 11 * t + atraso) + 5 * sin(17 * t + 4 * u)
                    r -= (15 + 19 * u) * transicao(0.72, 1, t)
                    b = a + lado * 0.10 * cos(u * 5 + 11 * t) * (1 - u)
                    q = V((sin(b) * r, cos(b) * (r + 10), -104 - 8 * sin(u * 9) + 13 * u))
                    pontos.append(p.lerp(q, ponta) + n * (7 * sin(pi * t)))
                    normais.append(n)
                valor = self.rng.uniform(0.35, 0.68)
                self.fios.fio(
                    pontos,
                    self.cor(valor),
                    lambda t: 2 + 19 * sin(pi * t) ** 0.53,
                    9,
                    normais.__getitem__,
                    0.68,
                )
                for m in (-1, 1):
                    guia = []
                    for j, (p, n) in enumerate(zip(pontos, normais)):
                        guia.append(
                            p + (n * 11.8 + V((cos(a), -sin(a), 0)) * m * 7.8) * sin(j * pi / 28) ** 0.53
                        )
                    self.fios.fio(guia, self.cor(valor + 0.18), lambda t: 0.23 + 2.2 * sin(t * pi), 6)
        # Ondas junto ao rosto com pontas recurvadas.
        for lado in (-1, 1):
            for i in range(4):
                guia = [
                    (lado * (x + i * 2.4), y - 5 * i, z)
                    for x, y, z in [
                        (21, 60, 111),
                        (51, 89, 108),
                        (73, 84, 88),
                        (87, 58, 50),
                        (97, 34, 12),
                        (89, 42, -25),
                        (97, 53, -49),
                        (102, 39, -73),
                        (89, 25, -99),
                    ]
                ]
                if lado < 0:
                    # Um lado preso atrás da orelha deixa o brinco visível.
                    guia = [
                        (x, y - 56 * transicao(60, 0, z), z + 12 * transicao(0, -95, z)) for x, y, z in guia
                    ]
                self.fios.fio(
                    curva(guia, 33), self.cor(0.48 + i * 0.093), lambda t: 0.15 + 7.8 * (1 - t**3), 9
                )


def grupo(ctx, nome):
    raiz = bpy.data.objects.new(nome, None)
    ctx["s"].collection.objects.link(raiz)
    raiz.parent = ctx["head"]
    raiz.empty_display_size = 0.01
    return raiz


def brincos(ctx, identidade):
    raiz = grupo(ctx, "Brincos")
    metal = Conjunto(ctx)
    gema = Conjunto(ctx)
    ouro = ctx["rgb"]("F4B450")
    claro = ctx["rgb"]("FFE7AC")
    for lado in [-1, 1]:
        x = lado * 90
        metal.fio([(x, -9, -41), (x, 9, -41)], ouro, 1.12)
        metal.oval((x, -8.5, -41), (2.7, 1.7, 2.7), ouro)
        metal.oval((x, 6.2, -41), (4, 2.6, 4), ouro, 16)
        if identidade == "lara":
            # Argola quase de perfil, levemente aberta para fora.
            arco = [
                (x + lado * (6 + 9 * sin(a)), 7 - 13 * sin(a), -57 + 16 * cos(a))
                for a in (tau * i / 40 for i in range(40))
            ]
            metal.fio(arco, ouro, 2.15, 9, fechar=True)
            metal.fio([(x, 8, -41), (x + lado * 6, 7, -41)], ouro, 1.6)
            gema.oval((x, 10, -41), (2.8, 1.1, 2.8), ctx["rgb"]("1C998B"))
        elif identidade == "ayumi":
            gema.oval((x, 10.5, -41), (4.4, 4.3, 4.4), ctx["rgb"]("FFEBD0"), 18, 11)
        else:
            metal.fio([(x, 8, -41), (x + lado * 2, 7, -53)], claro, 1.05)
            metal.oval((x + lado * 2, 7, -51), (3.6, 3.6, 2.6), ouro)
            gema.oval((x + lado * 2, 7, -57), (5, 4.5, 7), ctx["rgb"]("22958B"), 12)
    metal.montar("Pinos e argolas", raiz, 0.25, 0.76)
    gema.montar("Pedras dos brincos", raiz, 0.23)


def oculos(ctx, identidade):
    raiz = grupo(ctx, "Óculos")
    armacao = Conjunto(ctx)
    vidro = Conjunto(ctx)
    redondo = identidade == "ayumi"
    cor = ctx["rgb"]("A35E32" if redondo else "35262B")
    metal = ctx["rgb"]("F6C481" if redondo else "BFB9B1")
    n = 48

    def potencia(v):
        return v if redondo else (1 if v > 0 else -1) * abs(v) ** 0.62

    def borda(a):
        x = 40 + (29 if redondo else 31) * potencia(cos(a))
        z = 1 + (26 if redondo else 20) * potencia(sin(a))
        y = 121 - 0.0019 * x**2
        return x, y, z

    for lado in [-1, 1]:
        aro = [(lado * x, y, z) for x, y, z in (borda(i * tau / n) for i in range(n))]
        armacao.fio(aro, cor, 1.65 if redondo else 2.64, 9, fechar=True)
        # Vidro de borda fechada. A normal da face dianteira aponta para +Y.
        inicio = len(vidro.vs)
        for d in (-0.56, 0.56):
            for x, y, z in aro[::-lado]:
                vidro.ponto((x, y + d, z), ctx["rgb"]("AECFE2"))
        vidro.costurar(inicio, inicio + n, n)
        vidro.polo(inicio, n, (lado * 40, 118.45, 1), ctx["rgb"]("D6EFFC"), True)
        vidro.polo(inicio + n, n, (lado * 40, 119.66, 1), ctx["rgb"]("D6EFFC"))
        ponta = 69 if redondo else 71
        haste = [
            (lado * x, y, z)
            for x, y, z in [
                (ponta - 1, 111.8, 5),
                (80, 109, 6),
                (84, 102, 6),
                (90, 62, 9),
                (93, 23, 14),
                (93, 1, 16),
                (91, -15, 8),
                (89, -24, -9),
            ]
        ]
        armacao.fio(curva(haste, 26), cor, 1.85 if redondo else 2.43)
        armacao.fio(curva(haste[4:], 14), cor, lambda t: 1.72 + 1.65 * t)
        armacao.oval((lado * 79, 109.1, 6), (2.9, 3.3, 2.9), metal)
        apoio = ctx["face"](lado * 10, -2) + 3.15
        armacao.fio([(lado * 10, 120.6, 1), (lado * 10, apoio + 0.3, -2)], metal, 1.1)
        armacao.oval((lado * 10, apoio, -2), (2.4, 3.8, 6), metal)
    armacao.fio(
        curva([(-11, 120.6, 7), (0, 121.5, 11), (11, 120.6, 7)], 14), cor, 1.64 if redondo else 2.71
    )
    armacao.montar("Aros e hastes", raiz, 0.29, 0.56 if redondo else 0.21)
    lentes = vidro.montar("Lentes", raiz, 0.16)
    mat = lentes.data.materials[0]
    mat.node_tree.nodes.get("Principled BSDF").inputs["Alpha"].default_value = 0.034
    mat.surface_render_method = "BLENDED"
    mat.use_backface_culling = True


def pentear(ctx, identidade):
    """Aplica o corte à cabeça já articulada. Óculos e brincos podem ser removidos."""
    cabelo = Corte(ctx, identidade)
    cabelo.touca()
    if identidade in ("davi", "lara"):
        cabelo.crespo()
    else:
        cabelo.penteado()
        if identidade == "ayumi":
            cabelo.coque()
        if identidade == "ines":
            cabelo.ondas()
    cabelo.base.montar("Cabelo e costeletas", ctx["head"], 0.64)
    cabelo.fios.montar("Mechas", ctx["head"], 0.5 if identidade == "ayumi" else 0.61)
    if identidade in ("ayumi", "raul"):
        oculos(ctx, identidade)
    if identidade in ("lara", "ayumi", "ines"):
        brincos(ctx, identidade)
