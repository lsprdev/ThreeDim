"""Eletrônicos Órbita. Perfis em milímetros, malhas finais em metros no Blender."""

from math import cos, pi, radians, sin, tau

from acabamento import Lote, acabamento
from mathutils import Vector
from mathutils.geometry import tessellate_polygon


def retangulo(x, y, w, h, r=0, n=4):
    if r == 0:
        return [(x + i * w / 2, y + j * h / 2) for i, j in [(-1, -1), (1, -1), (1, 1), (-1, 1)]]
    a, b = w / 2 - r, h / 2 - r
    pontos = []
    for i, (u, v) in enumerate([(a, b), (-a, b), (-a, -b), (a, -b)]):
        for j in range(n + 1):
            t = (i + j / n) * pi / 2
            pontos.append((x + u + r * cos(t), y + v + r * sin(t)))
    return pontos


def circulo(x, y, r, n=24):
    return [(x + r * cos(tau * i / n), y + r * sin(tau * i / n)) for i in range(n)]


class Bloco(Lote):
    def prisma(self, mat, base, z0, z1, furos=(), bisel=None):
        """Costura anéis, incluindo o interior dos orifícios passantes."""
        aneis = [(base, z0), (base, z1)]
        if bisel:
            menor, e = bisel
            aneis = [(menor, z0), (base, z0 + e), (base, z1 - e), (menor, z1)]
        vertices = []
        faces = []
        planos = []
        for i, (pontos, z) in enumerate(aneis):
            inicio, n = len(vertices), len(pontos)
            vertices.extend((x, y, z) for x, y in pontos)
            if i:
                for j in range(n):
                    a = inicio + j
                    b = inicio + (j + 1) % n
                    faces.append((a - n, b - n, b, a))
            if i in [0, len(aneis) - 1]:
                planos.append(list(range(inicio, inicio + n)))
        if furos:
            contornos = [aneis[0][0]]
            for furo in furos:
                pontos = furo[::-1]
                contornos.append(pontos)
                for plano, z in zip(planos, (z0, z1)):
                    inicio, n = len(vertices), len(pontos)
                    vertices.extend((x, y, z) for x, y in pontos)
                    plano.extend(range(inicio, inicio + n))
                for j in range(n):
                    a, b = inicio + j, inicio + (j + 1) % n
                    faces.append((a - n, b - n, b, a))
            pontos = [v for contorno in contornos for v in contorno]
            for a, b, c in tessellate_polygon([[Vector(p) for p in t] for t in contornos]):
                u, v, w = map(Vector, (pontos[a], pontos[b], pontos[c]))
                if (v - u).cross(w - u) < 0:
                    a, c = c, a
                faces.append([planos[0][k] for k in (c, b, a)])
                faces.append([planos[1][k] for k in (a, b, c)])
        else:
            faces.extend((planos[0][::-1], planos[1]))
        self.incluir(mat, vertices, faces)

    def placa(self, mat, x, y, w, h, z0, z1, r=0, e=0, n=4, furos=()):
        bisel = None
        if e:
            bisel = (retangulo(x, y, w - 2 * e, h - 2 * e, r - e, n), e)
        self.prisma(mat, retangulo(x, y, w, h, r, n), z0, z1, furos, bisel)

    def disco(self, mat, x, y, r, z0, z1, n=24, furo=0):
        furos = [circulo(x, y, furo, n)] if furo else []
        self.prisma(mat, circulo(x, y, r, n), z0, z1, furos)

    def linha(self, mat, a, b, z, largura, altura=0.045):
        x, y = a
        u, v = b
        d = Vector((u - x, v - y))
        i, j = d.orthogonal().normalized() * (largura / 2)
        self.prisma(mat, [(x - i, y - j), (u - i, v - j), (u + i, v + j), (x + i, y + j)], z, z + altura)

    def texto(self, mat, texto, x, y, z, altura, largura):
        # A impressão já sai da fonte interna triangulada. Costurar apenas os
        # contornos mantém as letras fechadas e presas ao suporte, inclusive o Ç.
        tipo = Lote()
        tipo.texto(mat, texto, x, y, z, altura, largura)
        n = len(tipo.verts)
        pontos = [(u * 1000, v * 1000, z) for u, v, _ in tipo.verts]
        arestas = {}
        faces = []
        for f in tipo.faces:
            faces.extend([f, tuple(k + n for k in reversed(f))])
            for a, b in zip(f, f[1:] + f[:1]):
                if (b, a) in arestas:
                    del arestas[b, a]
                else:
                    arestas[a, b] = True
        faces.extend((b, a, a + n, b + n) for a, b in arestas)
        self.incluir(mat, pontos + [(u, v, z - 0.16) for u, v, _ in pontos], faces)

    def unir(self, outro, transformar):
        inicio = len(self.verts)
        self.verts.extend(tuple(u / 1000 for u in transformar(*(v * 1000 for v in p))) for p in outro.verts)
        for mat in outro.materiais:
            if mat not in self.materiais:
                self.materiais.append(mat)
        for f, i in zip(outro.faces, outro.indices):
            self.faces.append(tuple(inicio + k for k in f))
            self.indices.append(self.materiais.index(outro.materiais[i]))


def orbita(p, mat, x, y, z, r):
    p.disco(mat, x, y, r, z, z + 0.055, 32, r * 0.67)
    p.disco(mat, x, y, r * 0.28, z, z + 0.055, 16)
    p.linha(mat, (x - r * 1.3, y - r * 0.62), (x + r * 1.3, y + r * 0.62), z, r * 0.15, 0.07)


def usb_c(p, m, x, y, z):
    p.placa(m["prata"], x, y, 10, 3.8, z - 0.1, z + 0.06, 1.85)
    p.placa(m["preto"], x, y, 9, 3.1, z, z + 0.11, 1.5)
    p.placa(m["grafite"], x, y, 6.3, 0.76, z + 0.09, z + 0.19, 0.3)


def celular(m):
    casco, frente, painel = Bloco(), Bloco(), Bloco()
    # A câmera traseira fica embutida na tampa. O aro e a tampa dividem o mesmo plano de apoio.
    casco.placa(m["verde"], 0, 0, 73, 151, 0.35, 8.75, 11.5, 0.7, 9)
    casco.placa(
        m["porcelana"], 0, 0, 71.4, 149.4, 0, 0.55, 10.9, 0.18, 9, [retangulo(-21, 56, 17.7, 30, 7.4, 7)]
    )
    casco.placa(
        m["verde"], 0, 0, 71.9, 149.9, -0.11, 0.44, 10.95, 0.12, 9, [retangulo(0, 0, 70.1, 148.1, 10.1, 9)]
    )
    lentes = Bloco()
    lentes.placa(m["grafite"], 21, 56, 17.6, 29.9, -0.65, -0.09, 7.35, 0.13, 7)
    for y in [49.6, 62.4]:
        lentes.disco(m["prata"], 21, y, 6.2, -0.12, 0, 32, 5.65)
        lentes.disco(m["preto"], 21, y, 5.7, -0.12, -0.06)
        lentes.disco(m["vidro"], 21, y, 4.2, -0.07, -0.04)
        lentes.disco(m["azul"], 21.8, y + 1.9, 0.42, -0.05, -0.02)
    lentes.disco(m["ambar"], 7.9, 62, 2.4, -0.1, 0.025)
    orbita(lentes, m["verde"], 0, 0, -0.01, 6)
    casco.unir(lentes, lambda x, y, d: (-x, y, -d))
    for lado in [-1, 1]:
        botoes = Bloco()
        for y in [-53, 53]:
            botoes.placa(m["porcelana"], y, 4.6, 1.2, 7, 36.3, 36.52)
        for y in [12] if lado == 1 else [4, 19]:
            botoes.placa(m["grafite"], lado * y, 4.5, 14, 3.8, 36.2, 36.62, 1.8)
            botoes.placa(
                m["coral" if lado == 1 else "prata"], lado * y, 4.5, 13.4, 3.3, 36.58, 37.25, 1.55, 0.23
            )
        casco.unir(botoes, lambda y, z, d, lado=lado: (lado * d, lado * y, z))
    usb_c(frente, m, 0, 4.42, 75.5)
    for lado in [-1, 1]:
        for i in range(6):
            frente.disco(m["preto"], lado * (10.6 + 2.35 * i), 4.42, 0.69, 75.4, 75.57, 12)
        frente.disco(m["prata"], lado * 7.2, 4.42, 0.85, 75.41, 75.57, 12)
        frente.disco(m["preto"], lado * 7.2, 4.42, 0.5, 75.56, 75.61, 6)
    casco.unir(frente, lambda x, z, d: (x, -d, z))
    casco.placa(m["preto"], 0, 0, 72, 150, 8.3, 9.18, 11.2, 0.34, 9)
    casco.placa(m["grafite"], 0, 73.27, 12, 0.65, 9.14, 9.21, 0.31)
    # Papel de parede em recortes sólidos, contido no vidro curvo.
    painel.placa(m["noite"], 0, 0, 68.2, 144.8, 9.14, 9.25, 9.5, n=9)
    painel.disco(m["preto"], 0, 67.65, 2.07, 9.22, 9.31)
    painel.disco(m["vidro"], 0, 67.65, 1.38, 9.29, 9.33)
    painel.disco(m["azul"], -0.47, 68.2, 0.29, 9.32, 9.36, 12)
    claro = m["luz"]
    painel.texto(claro, "Órbita", -22, 67.5, 9.31, 2.4, 11)
    for i in range(4):
        painel.placa(claro, 16.8 + i * 1.22, 66.45 + i * 0.3, 0.76, 1 + 0.6 * i, 9.23, 9.3)
    painel.placa(claro, 25, 67.3, 5.6, 2.6, 9.22, 9.29, 0.56)
    painel.placa(claro, 28, 67.3, 0.55, 1.2, 9.22, 9.29)
    painel.placa(m["menta"], 24.72, 67.3, 4.34, 1.82, 9.28, 9.33, 0.3)
    painel.texto(claro, "19:42", 0, 48, 9.31, 13.4, 49)
    painel.texto(m["ceu"], "Sexta, 12 de junho", 0, 35, 9.31, 3.1, 45)
    for i in range(31):
        x, y = ((i * 23) % 65) - 32, 6 + (i * 11) % 23
        painel.disco(claro, x, y, 0.1 + 0.06 * (i % 3), 9.24, 9.275, 8)
    painel.disco(m["sol"], 7, 8.7, 14, 9.25, 9.32, 48)
    for i, (cor, alturas) in enumerate(
        [
            ("brasa", [9, 13, 7, 10, 4, 0, -2, -2, 0, 2, 6]),
            ("violeta", [5, 3, 0, -2, -5, -6, -4, 1, 4, 2, 0]),
            ("azul", [-5, -7, -11, -9, -8, -11, -10, -6, -4, -3, 2]),
            ("noite", [-8, -11, -13, -15, -16, -15, -14, -12, -10, -8, -7]),
        ]
    ):
        pontos = [(-34, -19 - i * 0.1), (34, -19 - i * 0.1)]
        pontos += [(j * 6.8 - 34, alturas[j]) for j in range(10, -1, -1)]
        painel.prisma(m[cor], pontos, 9.24, 9.33 + i * 0.03)
    # Tocador compacto com ilustração do disco, posição de reprodução e controles.
    painel.placa(m["janela"], 0, -38, 60, 35, 9.23, 9.33, 4)
    painel.placa(m["brasa"], -19.7, -30.4, 12.7, 12.7, 9.32, 9.38, 1.7)
    painel.disco(m["noite"], -19.7, -30.4, 5, 9.36, 9.43)
    painel.disco(m["sol"], -19.7, -30.4, 1.7, 9.42, 9.46)
    painel.texto(claro, "Noite de verão", 4.7, -27.9, 9.4, 3.55, 32)
    painel.texto(m["ceu"], "Rádio Maré", -1.2, -33.4, 9.4, 2.52, 20)
    painel.placa(m["azul"], 0, -40.1, 50, 0.68, 9.31, 9.38)
    painel.placa(m["ceu"], -15, -40.1, 20, 0.68, 9.36, 9.42)
    painel.disco(claro, -5, -40.1, 1.08, 9.38, 9.48)
    for lado in [-1, 1]:
        painel.placa(claro, lado * 1.3, -47.7, 1.5, 5.4, 9.32, 9.41, 0.37)
        painel.placa(claro, lado * 16, -47.7, 0.83, 4.5, 9.32, 9.41)
        pontos = [(lado * 12, -50), (lado * 15.9, -47.7), (lado * 12, -45.4)]
        painel.prisma(claro, pontos[::lado], 9.32, 9.41)
    painel.placa(claro, 0, -68.9, 22, 1.1, 9.24, 9.34, 0.52)
    return [("Carcaça e lentes", casco), ("Tela e reprodutor", painel)]


def teclado(m):
    p = Bloco()
    p.placa(m["preto"], 0, 36, 276, 114, 12.1, 12.51, 4)
    # Larguras relativas ao passo de cada fileira.
    linhas = [
        ["Esc", *["F" + str(i) for i in range(1, 13)], "Del", "Liga"],
        ["'", "1", "2", "3", "4", "5", "6", "7", "8", "9", "0", "-", "=", ("Voltar", 2)],
        [("Tab", 1.5), *"QWERTYUIOP", "´", "[", ("]", 1.5)],
        [("Caps", 1.75), *"ASDFGHJKLÇ", "~", ("Enter", 2.25)],
        [("Shift", 1.6), "<", *"ZXCVBNM", ",", ".", "/", ("Shift", 2.4)],
        ["Ctrl", "Fn", "Alt", ("", 6), "AltGr", "Ctrl", "<", "^", "v", ">"],
    ]
    for i, linha in enumerate(linhas):
        teclas = [(v, 1) if isinstance(v, str) else v for v in linha]
        passo = 272 / sum(w for _, w in teclas)
        x = -136
        y = 84.9 if i == 0 else 68.35 - 19.35 * (i - 1)
        for legenda, largura in teclas:
            w = passo * largura
            u = x + w / 2
            h = 12.5 if i == 0 else 16.9
            cor = "coral" if legenda == "Esc" else "verde" if legenda in ["Enter", "Liga"] else "grafite"
            p.placa(m[cor], u, y, w - 1.85, h, 12.4, 14.4, 2.3, 0.75, 2)
            if legenda:
                tamanho = 4.5 if i and len(legenda) == 1 else 2.45
                if legenda in [".", ",", "'", "´", "-", "~"]:
                    tamanho = 1.9
                p.texto(m["marfim"], legenda, u, y, 14.47, tamanho, min(w - 4, len(legenda) * 5.5))
            if legenda in ["J", "F"]:
                p.placa(m["preto"], u, y - 5.6, 5, 0.75, 14.35, 14.64, 0.31)
            if legenda in ["Caps", "Liga"]:
                p.disco(m["menta"], u - w / 2 + 3.6, y + h / 2 - 2.5, 0.65, 14.35, 14.5, 12)
            x += w
    return p


def tela_notebook(m):
    p = Bloco()
    p.placa(m["verde"], 0, 103, 320, 207, -5, 0.3, 9.8, 1.55, 7)
    p.placa(m["preto"], 0, 103, 317.6, 204.6, -0.95, 0.85, 8.6, 0.51, 7)
    p.disco(m["grafite"], 0, 201.4, 2.42, 0.8, 1)
    p.disco(m["vidro"], 0, 201.4, 1.44, 0.95, 1.08)
    p.disco(m["ceu"], -0.36, 202, 0.36, 1.03, 1.14, 12)
    p.disco(m["menta"], 5, 201.4, 0.68, 0.83, 0.98, 12)
    p.texto(m["prata"], "Ó R B I T A", 0, 7, 0.93, 3.75, 38)
    verso = Bloco()
    orbita(verso, m["prata"], 0, 103, 4.98, 14)
    p.unir(verso, lambda x, y, d: (-x, y, -d))
    # Mesa de gravação da mesma faixa que aparece no telefone.
    p.placa(m["noite"], 0, 104, 301, 184, 0.81, 0.94, 3)
    p.placa(m["janela"], 0, 184, 300, 23, 0.93, 1.01, 2.6)
    orbita(p, m["ceu"], -137, 184, 1, 5.2)
    p.texto(m["luz"], "Maré   /   Noite de verão", -76, 184, 1.12, 6.9, 92)
    p.texto(m["ceu"], "00:16.25", 91, 184, 1.12, 8, 46)
    p.texto(m["luz"], "96 BPM", 130, 184, 1.12, 4.3, 28)
    p.disco(m["brasa"], -6, 184, 4.6, 1, 1.12)
    p.placa(m["ceu"], 10, 184, 8.5, 8.5, 1, 1.11, 1)
    p.prisma(m["menta"], [(22, 179), (31, 184), (22, 189)], 1, 1.1)
    for i in range(17):
        x = -84 + i * 12.3
        p.placa(m["azul"], x, 163, 0.75, 7 if i % 2 == 0 else 3, 0.91, 1)
        if i % 2 == 0:
            p.texto(m["ceu"], str(i + 1), x + 5, 163, 1.08, 3.55, 7)
    for i, (nome, cor, trechos) in enumerate(
        [
            ("Voz", "ceu", [(0, 33), (37, 48)]),
            ("Baixo", "menta", [(2, 19), (23, 42), (68, 21)]),
            ("Teclas", "sol", [(0, 52), (59, 24)]),
            ("Bateria", "brasa", [(0, 26), (28, 28), (58, 31)]),
        ]
    ):
        y = 138 - i * 34
        p.placa(m["janela"], -15, y, 260, 31, 0.9, 1, 2)
        p.placa(m[cor], -141, y, 2.6, 25, 0.98, 1.05)
        p.texto(m["luz"], nome, -115, y + 6, 1.12, 6.15, 43)
        for j in range(3):
            p.disco(m[cor] if j == 0 else m["azul"], -128 + j * 11, y - 7, 3.1, 0.98, 1.08, 14)
        for inicio, tamanho in trechos:
            u = -84 + 2.2 * inicio
            p.placa(m[cor], u + 1.1 * tamanho, y, 2.2 * tamanho, 24, 0.99, 1.09, 1.2)
            for k in range(1, tamanho):
                amp = 0.8 + abs(sin(2.4 * k + i) * cos((1.3 + i) * k / 6)) * 17
                p.placa(m["noite"], u + k * 2.2, y, 1.15, amp, 1.08, 1.15)
    p.placa(m["luz"], -4, 89, 0.93, 132, 0.93, 1.24)
    p.prisma(m["luz"], [(-9, 157), (-4, 150), (1, 157)], 0.93, 1.26)
    for i in range(2):
        p.placa(m["janela"], 126 + i * 11, 91, 8, 140, 0.93, 1, 1.3)
        for j in range(21 - 3 * i):
            cor = "brasa" if j >= 19 else "sol" if j >= 15 else "menta"
            p.placa(m[cor], 126 + i * 11, 26 + j * 5.7, 7.5, 4, 0.98, 1.09)
    return p


def notebook(m):
    p = Bloco()
    p.placa(m["grafite"], 0, 0, 319, 213, 1.65, 7, 11, 1.8, 7)
    p.placa(m["prata"], 0, 0, 320, 214, 6.75, 12.4, 11, 1.22, 7)
    p.placa(m["verde"], 0, -62.5, 117, 70, 12.32, 12.52, 6)
    p.placa(m["titanio"], 0, -62.5, 115, 68, 12.45, 12.66, 5.3)
    for lado in [-1, 1]:
        for y in [-87, 87]:
            p.placa(m["borracha"], lado * 132, y, 32, 7.5, 0, 1.78, 3.55, 0.32)
            p.disco(m["prata"], lado * 150, y, 2.1, 1.45, 2, 16)
            p.disco(m["grafite"], lado * 150, y, 1.12, 1.39, 1.51, 6)
        for i in range(3):
            for j in range(34):
                p.disco(m["grafite"], lado * (144 + i * 2.5), -12 + j * 2.9, 0.74, 12.35, 12.49, 8)
        p.pino(m["verde"], (lado * 87, 101, 14.3), (lado * 136, 101, 14.3), 5.24, 24)
        for x in [89, 134]:
            p.pino(m["prata"], (lado * x, 101, 14.3), (lado * (x + 1.5), 101, 14.3), 5.32, 24)
        portas = Bloco()
        usb_c(portas, m, lado * 74, 9.12, 160)
        usb_c(portas, m, lado * 57, 9.12, 160)
        portas.disco(m["grafite"], lado * 40, 9.2, 2.4, 159.8, 160.12, 18)
        portas.disco(m["preto"], lado * 40, 9.2, 1.7, 160.08, 160.18, 18)
        p.unir(portas, lambda y, z, d, lado=lado: (lado * d, lado * y, z))
    p.placa(m["grafite"], 0, -106.6, 72, 1.2, 10, 11.4, 0.55)
    p.placa(m["menta"], 118, -106.8, 6, 0.6, 9.1, 10, 0.24)
    for y in [-65, -61]:
        p.placa(m["borracha"], 0, y, 92, 1.7, 1.55, 1.74, 0.75)
    # A tela se apoia nos barris das dobradiças, com abertura de 102 graus.
    t = radians(12)
    tela = Bloco()
    tela.unir(
        tela_notebook(m),
        lambda x, h, d: (x, 99.5 + h * sin(t) - d * cos(t), 14.3 + h * cos(t) + d * sin(t)),
    )
    return [("Base e portas", p), ("Teclado", teclado(m)), ("Tela e dobradiça", tela)]


def pendrive(m):
    corpo, plugue = Bloco(), Bloco()
    # Olhal vazado de liga metálica entre duas capas de elastômero.
    furo = [retangulo(-22.1, 0, 3.8, 9.8, 1.85)]
    corpo.placa(m["titanio"], -5.8, 0, 43, 17.6, 1.1, 7, 6.2, 0.68, 7, furo)
    corpo.placa(m["preto"], -1.2, 0, 37.5, 18.4, 0.57, 7.64, 4.7, 0.46, 6)
    corpo.placa(m["coral"], -3.86, 0, 31.5, 18.7, 0, 8.2, 4.5, 0.95, 7)
    corpo.placa(m["grafite"], -4, 0, 28.1, 14.8, 8.08, 8.39, 3.3, 0.11)
    orbita(corpo, m["marfim"], -11, 0.15, 8.37, 3.3)
    corpo.texto(m["marfim"], "128", 1.4, 1.1, 8.44, 5.95, 10.5)
    corpo.texto(m["ambar"], "GB", 1.4, -3.8, 8.44, 2.17, 5.55)
    corpo.placa(m["menta"], 7.6, 0, 0.85, 6.1, 8.32, 8.48, 0.38)
    for i in range(3):
        x = 12 + i * 1.32
        corpo.placa(m["borracha"], x, 0, 0.7, 12 - 0.6 * i, 7.56, 7.96, 0.33, 0.11)
    for lado in [-1, 1]:
        for i in range(16):
            corpo.placa(m["preto"], -14 + i * 1.4, lado * 9.37, 0.66, 0.32, 2.3, 5.8, 0.14, 0.06, 2)
    verso = Bloco()
    verso.placa(m["grafite"], 4, 0, 24, 9, -0.08, 0.085, 2)
    verso.texto(m["marfim"], "ÓRBITA", 4, 1.35, 0.13, 2.3, 15)
    verso.texto(m["porcelana"], "U-128    BR", 4, -1.76, 0.13, 1.3, 12)
    corpo.unir(verso, lambda x, y, d: (-x, y, -d))
    for lado in [-1, 1]:
        corpo.placa(m["coral"], -4, lado * 6.7, 22, 1.2, -0.15, 0.12, 0.54, 0.09)
    # Chapa dobrada e furos quadrados de retenção nas duas faces do USB-A.
    aberturas = [retangulo(24.8, y, 2.15, 2.6, 0.13, 2) for y in [-3, 3]]
    for z in (1.82, 6.06):
        plugue.placa(m["prata"], 23.12, 0, 12.4, 12, z, z + 0.32, 0.22, 0.085, 3, aberturas)
    for lado in [-1, 1]:
        plugue.placa(m["prata"], 23.12, lado * 5.84, 12.4, 0.32, 2.07, 6.11, 0.12, 0.05)
    plugue.placa(m["preto"], 17.5, 0, 0.75, 11.7, 2.08, 6.13, 0.1)
    plugue.placa(m["verde"], 23.1, 0, 11, 11.1, 2.14, 3.87, 0.27, 0.16)
    for y in [-3.55, -1.2, 1.2, 3.55]:
        plugue.placa(m["ouro"], 24, y, 8 if abs(y) > 2 else 7, 1.17, 3.84, 4.02, 0.18, 0.06)
    return [("Capa e olhal", corpo), ("Conector USB-A", plugue)]


def disquete(m):
    corpo, etiqueta, metal = Bloco(), Bloco(), Bloco()
    # Estojo de 3½ polegadas com canto chanfrado, passagem do cabeçote e trava de escrita.
    cantos = [(-44, -47), (44, -47), (45, -46), (45, 40), (38, 47), (-44, 47), (-45, 46), (-45, -46)]
    furos = [retangulo(x, -40.5, 4.7, 5.5, 0.54, 2) for x in [-39, 39]]
    janela = retangulo(0, 30.9, 11, 25, 1)
    for z0, z1, extra, cor in [
        (0.15, 1.48, [circulo(0, 0, 13.6, 48)], "verde"),
        (1.45, 1.74, [circulo(0, 0, 13.6, 48)], "grafite"),
        (1.71, 3.16, [], "verde"),
    ]:
        bisel = ([(x * 0.995, y * 0.995) for x, y in cantos], 0.1)
        corpo.prisma(m[cor], cantos, z0, z1, [*furos, janela, *extra], bisel)
    corpo.disco(m["borracha"], 0, 0, 43.5, 1.34, 1.66, 64, 12.6)
    corpo.placa(m["preto"], -39, -40.5, 5.6, 6, 1.4, 3.18, 0.44)
    for i in range(3):
        corpo.placa(m["grafite"], -39, -41.5 + i, 4, 0.46, 3.12, 3.25)
    # Cubo inferior em inox com encaixe central e rasgo excêntrico.
    encaixes = [retangulo(0, 0, 4.4, 4.4, 0.33), retangulo(1, -8.2, 6.2, 3.5, 0.47)]
    metal.disco(m["preto"], 0, 0, 13.64, 0.31, 1.8, 48)
    metal.prisma(m["prata"], circulo(0, 0, 12.68, 48), 0.03, 0.4, encaixes)
    metal.disco(m["titanio"], 0, 0, 11.53, 0.01, 0.12, 48, 11.05)
    # Obturador contínuo em U. A abertura deslocada deixa visível o trilho da capa.
    for z0, z1 in [(0, 0.23), (3.1, 3.35)]:
        metal.placa(
            m["prata"],
            3,
            31.2,
            48.6,
            31.74,
            z0,
            z1,
            1.65,
            0.06,
            5,
            [retangulo(17.15, 31.5, 11.7, 24.9, 0.75)],
        )
    metal.placa(m["prata"], 3, 47, 45.4, 0.4, 0.02, 3.33, 0.18, 0.09)
    metal.placa(m["titanio"], -4.9, 31.5, 23, 11, 3.32, 3.38, 1.1)
    metal.texto(m["prata"], "ÓRBITA", -4.9, 31.5, 3.43, 4, 18)
    for i in range(3):
        metal.placa(m["titanio"], -5, 20 + 1.2 * i, 22, 0.54, 3.32, 3.45)
    corpo.placa(m["grafite"], -28.35, 30.5, 15, 31.5, 3.1, 3.22, 0.7)
    corpo.placa(m["verde"], -28.35, 30.5, 13.7, 30.1, 3.18, 3.26, 0.48)
    for i in range(8):
        corpo.placa(m["grafite"], 16.9, 21 + i * 2.92, 10.3, 0.66, 3.09, 3.21)
    corpo.prisma(m["marfim"], [(-43, 40), (-37.3, 40), (-40.2, 44.5)], 3.14, 3.23)
    corpo.texto(m["marfim"], "HD", 35.5, 32.5, 3.22, 4.8, 10)
    for lado in [-1, 1]:
        # As nervuras acompanham a espessura da aba metálica junto ao piso.
        corpo.placa(m["verde"], lado * 32, -22, 2.8, 41, 0, 0.24, 1.2, 0.06)
        for i in range(6):
            corpo.placa(m["grafite"], lado * 39.8, -30 + i * 2.65, 5.8, 1, 3.12, 3.27, 0.4)
        corpo.disco(m["grafite"], lado * 39.5, 6, 1.85, 3.11, 3.22, 16)
        corpo.disco(m["preto"], lado * 39.5, 6, 1.1, 3.18, 3.26, 16)
    etiqueta.placa(m["grafite"], 0, -15.95, 71.5, 56.9, 3.12, 3.22, 1.9)
    etiqueta.placa(m["papel"], 0, -15.95, 69.75, 55.4, 3.18, 3.3, 1.4)
    etiqueta.placa(m["coral"], 0, 4.9, 69.66, 12.9, 3.27, 3.35, 1)
    orbita(etiqueta, m["marfim"], -27.8, 4.9, 3.34, 3.6)
    etiqueta.texto(m["marfim"], "ÓRBITA", -12.4, 4.9, 3.4, 4.8, 18.8)
    etiqueta.texto(m["marfim"], "1,44 MB", 22.8, 4.9, 3.4, 4.35, 18)
    etiqueta.texto(m["grafite"], "PROJETOS", -6, -11.7, 3.36, 7.65, 47)
    etiqueta.texto(m["verde"], "CÓPIA   03", -15.7, -24.5, 3.36, 4.2, 28)
    for y in [-17.5, -29.5]:
        etiqueta.placa(m["titanio"], 0, y, 61.7, 0.47, 3.29, 3.36)
    for i, cor in enumerate(["ambar", "coral", "verde"]):
        etiqueta.placa(m[cor], 0, -36 - i * 2.8, 69.68, 2.8, 3.28, 3.35)
    return [("Estojo e trava", corpo), ("Obturador e cubo", metal), ("Etiqueta", etiqueta)]


def construir(chave):
    """Monta uma peça da biblioteca em cena vazia e apoia sua base na origem."""
    # Criar só os materiais presentes na peça que está sendo exportada.
    paleta = {
        "prata": ("Alumínio", "C8D8DF", 0.29, 0.64),
        "titanio": ("Titânio", "879EA8", 0.38, 0.43),
        "verde": ("Petróleo", "205265", 0.29, 0.4),
        "grafite": ("Grafite", "26303D", 0.39),
        "preto": ("Obsidiana", "0A101A", 0.25),
        "borracha": ("Borracha", "15151E", 0.82),
        "porcelana": ("Porcelana", "D7E4E5", 0.32),
        "marfim": ("Serigrafia", "FEF3DC", 0.46),
        "vidro": ("Lente", "1A3571", 0.16, 0.5),
        "coral": ("Coral", "EF552D", 0.31),
        "ambar": ("Âmbar", "FFB136", 0.34),
        "ouro": ("Latão", "EEB549", 0.27, 0.6),
        "papel": ("Papel", "F7EACB", 0.76),
        "azul": ("Anil", "315493", 0.46, 0, 0.55),
        "noite": ("Noite", "101F44", 0.33, 0, 0.69),
        "janela": ("Cobalto", "223969", 0.45, 0, 0.76),
        "luz": ("Luar", "EFF8FF", 0.42, 0, 1.18),
        "ceu": ("Gelo", "78CEFD", 0.43, 0, 1.11),
        "menta": ("Menta", "42D8AC", 0.47, 0, 1.12),
        "brasa": ("Brasa", "FA6144", 0.48, 0, 1.07),
        "sol": ("Sol", "FFBE39", 0.48, 0, 1.13),
        "violeta": ("Poente", "A45288", 0.41, 0, 0.85),
    }

    class Materiais(dict):
        def __missing__(self, cor):
            self[cor] = acabamento(*paleta[cor])
            return self[cor]

    modelos = {"celular": celular, "notebook": notebook, "pendrive": pendrive, "disquete": disquete}
    partes = modelos[chave](Materiais())
    limites = zip(*(v for _, p in partes for v in p.verts))
    centro = [min(u) if i == 2 else (min(u) + max(u)) / 2 for i, u in enumerate(limites)]
    for nome, parte in partes:
        parte.verts = [tuple(v[i] - centro[i] for i in range(3)) for v in parte.verts]
        parte.ligar(chave.capitalize() + " · " + nome, None)
