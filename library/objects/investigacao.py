"""Instrumentos do arquivo. Modelos originais em milímetros para o Blender."""

from contextlib import contextmanager
from math import cos, pi, radians, sin, sqrt, tau

import bpy
from acabamento import Lote, acabamento
from mathutils import Matrix, Vector


def paleta():
    return {
        "couro": acabamento("Couro grafite", "34363B", 0.74),
        "negro": acabamento("Baquelite preta", "181B23", 0.39),
        "sombra": acabamento("Interior fosco", "080B11", 0.88),
        "chumbo": acabamento("Alumínio anodizado", "454953", 0.32, 0.46),
        "cromo": acabamento("Aro polido", "DBE0E1", 0.19, 0.8),
        "prata": acabamento("Prata acetinada", "BAC1C5", 0.34, 0.63),
        "ouro": acabamento("Latão", "DFA351", 0.3, 0.58),
        "papel": acabamento("Papel creme", "F6E5BA", 0.78),
        "marfim": acabamento("Marfim", "F2EADA", 0.37),
        "argila": acabamento("Baquelite cinza", "A99985", 0.44),
        "rubro": acabamento("Vermelho óxido", "C93522", 0.34),
        "mel": acabamento("Amarelo mel", "E9A124", 0.37),
        "laranja": acabamento("Laranja", "E86D26", 0.35),
        "azul": acabamento("Azul petróleo", "164448", 0.4),
        "vidro": acabamento("Vidro tratado", "193547", 0.11, 0.36),
        "reflexo": acabamento("Reflexo verde", "449790", 0.17, 0.35),
        "branco": acabamento("Reflexo frio", "A0DAEA", 0.16, 0.17),
        "bobina": acabamento("Fita magnética", "462C29", 0.54),
    }


# Os painéis são desenhados no plano XY local. Z é a normal externa.
FRENTE = Matrix.Rotation(pi / 2, 3, "X")
COSTAS = Matrix.Rotation(pi, 3, "Z") @ FRENTE
DIREITA = Matrix.Rotation(pi / 2, 3, "Z") @ FRENTE
ESQUERDA = Matrix.Rotation(-pi / 2, 3, "Z") @ FRENTE
BASE = Matrix.Rotation(pi, 3, "X")


class Oficina(Lote):
    def __init__(self, cores):
        super().__init__()
        self.cores = cores
        self.origem = Vector((0, 0, 0))
        self.rotacao = Matrix.Identity(3)
        self.suaves = []

    @contextmanager
    def painel(self, origem, rotacao=None):
        antigo = self.origem, self.rotacao
        self.origem = self.origem + self.rotacao @ Vector(origem)
        if rotacao is not None:
            self.rotacao = self.rotacao @ rotacao
        try:
            yield
        finally:
            self.origem, self.rotacao = antigo

    def incluir(self, mat, vs, fs):
        pontos = [self.origem + self.rotacao @ Vector(v) for v in vs]
        super().incluir(self.cores[mat], pontos, fs)

    def malha(self, nome):
        m = super().malha(nome)
        for i in self.suaves:
            m.polygons[i].use_smooth = True
        return m

    def perfil(self, cor, aneis, fechar=True, suave=True):
        n, h = len(aneis[0]), len(aneis)
        faces = []
        for j in range(h - 1):
            for i in range(n):
                a, b = j * n + i, j * n + (i + 1) % n
                faces.append((a, b, b + n, a + n))
        if suave:
            self.suaves.extend(range(len(self.faces), len(self.faces) + len(faces)))
        if fechar:
            faces.extend([range(n - 1, -1, -1), range(n * (h - 1), n * h)])
        self.incluir(cor, [v for anel in aneis for v in anel], faces)

    def torno(self, cor, x, y, passos, n=48, fechar=True, suave=True):
        circulo = [(cos(i * tau / n), sin(i * tau / n)) for i in range(n)]
        self.perfil(
            cor, [[(x + r * u, y + r * v, z) for u, v in circulo] for z, r in passos], fechar, suave
        )

    def disco(self, cor, x, y, z, raio, altura, n=32, bisel=0):
        b = min(bisel, raio * 0.8, altura * 0.48)
        perfil = (
            [(z, raio), (z + altura, raio)]
            if not b
            else [
                (z, raio - b),
                (z + b * 0.3, raio - b * 0.3),
                (z + b, raio),
                (z + altura - b, raio),
                (z + altura - b * 0.3, raio - b * 0.3),
                (z + altura, raio - b),
            ]
        )
        self.torno(cor, x, y, perfil, n)

    def aro(self, cor, x, y, z, raio, abertura, altura, n=48):
        self.torno(
            cor,
            x,
            y,
            [(z, raio), (z + altura, raio), (z + altura, abertura), (z, abertura), (z, raio)],
            n,
            False,
            False,
        )

    def bloco(self, cor, p, dim, raio=1, bisel=0.3, n=4):
        x, y, z = p
        a, b, h = [q / 2 for q in dim]
        r = min(raio, a * 0.999, b * 0.999)
        e = min(bisel, r * 0.95, h * 0.92)
        arcos = []
        for k, (u, v) in enumerate(((1, 1), (-1, 1), (-1, -1), (1, -1))):
            for i in range(n + 1):
                t = pi / 2 * (k + i / n)
                arcos.append((x + (a - r) * u, y + (b - r) * v, cos(t), sin(t)))
        perfil = (
            [(-h, 0), (h, 0)]
            if not e
            else [(-h, e), (-h + 0.3 * e, 0.3 * e), (e - h, 0), (h - e, 0), (h - 0.3 * e, 0.3 * e), (h, e)]
        )
        aneis = [
            [(u + (r - recuo) * c, v + (r - recuo) * s, z + dz) for u, v, c, s in arcos]
            for dz, recuo in perfil
        ]
        self.perfil(cor, aneis)

    def parafuso(self, x, y, z, r=1.8, cor="prata", ang=0.6):
        self.disco(cor, x, y, z - 0.08, r, 0.38, 16, 0.16)
        self.caixa("sombra", (x, y, z + 0.3), (1.51 * r, 0.23 * r, 0.04), ang)

    def estrias(self, cor, x, y, z, r, h, n, largura, relevo):
        for i in range(n):
            a = i * tau / n
            self.caixa(cor, (x + r * cos(a), y + r * sin(a), z + h / 2), (relevo, largura, h), a)

    def inscricao(self, cor, texto, raio, z, altura, abertura, topo=True):
        for i, letra in enumerate(texto):
            if letra == " ":
                continue
            a = radians(abertura) * (i / (len(texto) - 1) - 0.5)
            sinal = 1 if topo else -1
            with self.painel(
                (raio * sin(a), sinal * raio * cos(a), z), Matrix.Rotation(-sinal * a, 3, "Z")
            ):
                if letra == ".":
                    self.disco(cor, 0, -altura * 0.38, -0.1, altura * 0.11, 0.11, 12)
                else:
                    self.texto(cor, letra, 0, 0, 0, altura, altura * 1.05)


def lente(f):
    # Da baioneta à rosca do filtro. As alturas partem da frente do corpo.
    for cor, z, r, h, b in [
        ("chumbo", 0, 36, 4, 1.2),
        ("cromo", 4, 35, 3.6, 0.7),
        ("negro", 7.6, 32, 5.2, 0.5),
        ("prata", 12.8, 32.5, 1.3, 0.25),
        ("chumbo", 14.1, 31.8, 6, 0.35),
        ("negro", 20.1, 32, 21, 0.6),
        ("cromo", 41.1, 32.3, 1.5, 0.35),
        ("negro", 42.6, 31.7, 5, 0.5),
    ]:
        f.disco(cor, 0, 0, z, r, h, 64, b)
    f.estrias("chumbo", 0, 0, 8.4, 32, 3.7, 64, 1.25, 0.85)
    f.estrias("couro", 0, 0, 21, 32, 18.5, 96, 1.18, 1.22)
    for i in range(48):
        a = i * tau / 48
        f.caixa(
            "mel" if i % 6 == 0 else "marfim",
            (31.8 * cos(a), 31.8 * sin(a), 17.4),
            (0.35, 0.52, 4 if i % 6 == 0 else 2),
            a,
        )
    f.disco("rubro", 0, 34.3, 3.7, 1.45, 0.8, 20, 0.22)
    f.aro("chumbo", 0, 0, 47.6, 31.6, 21.2, 3.8, 72)
    f.aro("negro", 0, 0, 51.4, 31.5, 23.1, 1, 72)
    f.aro("prata", 0, 0, 52.4, 31.3, 30.75, 0.42, 72)
    f.aro("cromo", 0, 0, 52.4, 23.7, 23.2, 0.32, 72)
    f.inscricao("marfim", "AURORA  1:1.8  F=50mm", 27, 52.49, 2.75, 141)
    f.inscricao("papel", "Nº 730481", 27, 52.49, 2.5, 61, False)
    for lado in (-1, 1):
        f.disco("rubro", lado * 27, 0, 52.4, 0.93, 0.34, 16)
    # A abertura é formada pelas arestas internas de oito lâminas sobrepostas.
    f.disco("sombra", 0, 0, 47.55, 21.4, 0.32, 72)
    for j in range(8):
        with f.painel((0, 0, 47.85), Matrix.Rotation(j * tau / 8, 3, "Z")):
            borda = [
                (9.5, -3.94),
                (9.5, 3.94),
                (8.6, 6.2),
                (5.3, 11.7),
                (-2.5, 17.4),
                (3.8, 18.1),
                (10.7, 14.6),
                (15.5, 9.2),
                (17, 2.4),
                (16, -4.8),
            ]
            f.perfil(
                "iris" if j % 2 else "lamina",
                [[(x, y, h + x * 0.012 - y * 0.009) for x, y in reversed(borda)] for h in (-0.08, 0.29)],
                suave=False,
            )
    f.torno(
        "vidro",
        0,
        0,
        [(47.7, 21.2), (48.2, 21.2), (48.8, 19.5), (49.2, 18.8), (48.5, 16.4), (47.7, 16.1), (47.7, 21.2)],
        96,
        False,
    )
    for r, h in ((20.3, 48.48), (18.5, 49.04), (16.7, 48.58)):
        f.aro("reflexo", 0, 0, h - 0.16, r, r - 0.22, 0.28, 96)
    # O verniz translúcido na superfície convexa recebe reflexos conforme o ângulo.
    n = 96
    raios = (21.26, 20, 18, 16, 14, 12, 10, 8, 6, 4, 2)
    pontos = [
        (r * cos(i * tau / n), r * sin(i * tau / n), 49.3 + 2.14 * (1 - (r / raios[0]) ** 2))
        for r in raios
        for i in range(n)
    ]
    faces = [
        (a, b, b + n, a + n)
        for j in range(len(raios) - 1)
        for i in range(n)
        for a, b in [(j * n + i, j * n + (i + 1) % n)]
    ]
    centro = len(pontos)
    pontos.append((0, 0, 51.44))
    faces.extend((centro - n + i, centro - n + (i + 1) % n, centro) for i in range(n))
    f.suaves.extend(range(len(f.faces), len(f.faces) + len(faces)))
    f.incluir("cristal", pontos, faces)


def camera(cores):
    cores["iris"] = acabamento("Diafragma fosco", "2C4C59", 0.34, 0.45)
    cores["lamina"] = acabamento("Diafragma azulado", "355D68", 0.36, 0.42)
    vidro = cores["cristal"] = acabamento("Cristal da objetiva", "235E72", 0.12, 0.29)
    vidro.node_tree.nodes["Principled BSDF"].inputs["Alpha"].default_value = 0.22
    vidro.surface_render_method = "BLENDED"
    vidro.use_backface_culling = True
    f = Oficina(cores)
    f.bloco("chumbo", (0, 0, 40), (142, 49, 78), 10, 2.2, 8)
    f.bloco("cromo", (0, 0, 3), (144, 50, 6), 10, 1.3, 8)
    f.bloco("couro", (0, 0, 36.5), (144, 50, 59), 10, 1.4, 8)
    f.bloco("prata", (0, 0, 75.5), (144, 50, 17), 10, 1.6, 8)
    f.bloco("cromo", (0, 0, 67), (143, 49.6, 1.5), 10, 0.35)

    # Carcaça do pentaprisma e sapata do flash.
    def ombro(altura, largura, fundo):
        return [
            (-largura, -fundo, altura),
            (largura, -fundo, altura),
            (largura, 19, altura),
            (-largura, 19, altura),
        ]

    f.perfil(
        "prata", [ombro(76, 27, 27), ombro(84, 27, 27), ombro(100, 16, 20), ombro(101, 14, 19)], suave=False
    )
    f.bloco("chumbo", (0, 5, 101.9), (24, 20, 2), 1.4)
    f.disco("ouro", 0, 4, 102.8, 2.1, 0.4)
    for lado in (-1, 1):
        f.caixa("cromo", (lado * 11, 5, 103.5), (2, 20, 3))
        f.caixa("prata", (lado * 9.8, 5, 104.9), (4.4, 20, 1))
    with f.painel((0, -27, 80.5), FRENTE):
        f.bloco("negro", (0, 0, 1.4), (47, 14, 3), 2, 0.65)
        f.texto("marfim", "AURORA", 0, 0, 3, 6.8, 39)
    with f.painel((0, -25, 0), FRENTE):
        f.texto("negro", "S  35", 46, 75.5, 0.09, 5.3, 22)
        f.bloco("negro", (-48, 75.5, 0.5), (18, 10, 1.2), 2.4)
        f.bloco("vidro", (-48, 75.5, 1.14), (15, 7, 0.5), 1.1)
        for i in range(6):
            f.caixa("reflexo", (-54 + 2.4 * i, 75.5, 1.43), (0.5, 5.4, 0.09))
        f.disco("prata", 47, 50, 0, 5.5, 3)
        f.disco("rubro", 47, 50, 3, 3, 1.2, 24, 0.4)
        f.disco("chumbo", -47, 48, 0, 6, 3.1)
        f.parafuso(-47, 48, 3.1, 3.8)
        f.pino("prata", (-47, 48, 2.8), (-55, 28, 2.8), 2.1, 12)
        f.disco("prata", -55, 28, 0.4, 3, 4.3, 20, 0.7)
        for x in (-59, 59):
            f.parafuso(x, 12, 0)
        # Empunhadura de borracha com losangos em relevo moldados na frente.
        f.bloco("negro", (59, 39, 1.1), (12, 43, 3.4), 4, 1.2)
        for j in range(21):
            for i in range(4 if j % 2 == 0 else 3):
                x, y = 55.7 + 2.2 * i + 1.1 * (j % 2), 21 + 1.8 * j
                f.incluir(
                    "couro",
                    [
                        (x - 1, y, 2.76),
                        (x, y - 1.6, 2.76),
                        (x + 1, y, 2.76),
                        (x, y + 1.6, 2.76),
                        (x, y, 3.34),
                    ],
                    [(0, 1, 4), (1, 2, 4), (2, 3, 4), (3, 0, 4)],
                )
    with f.painel((0, 25, 0), COSTAS):
        f.bloco("negro", (0, 36, 0.7), (117, 52, 1.7), 4)
        f.bloco("couro", (0, 36, 1.8), (111, 47, 1), 3)
        f.bloco("chumbo", (0, 35, 2.9), (38, 39, 1.8), 2)
        f.bloco("papel", (0, 35, 4), (33, 34, 0.6), 1)
        f.caixa("rubro", (0, 44, 4.35), (33, 10, 0.1))
        f.texto("marfim", "FILME", 0, 44, 4.5, 5, 26)
        f.texto("negro", "ISO 400", 0, 30, 4.4, 6, 28)
        f.bloco("negro", (0, 80, 2), (32, 18, 5), 3.5, 1.6)
        f.bloco("vidro", (0, 80, 4.8), (22, 12, 0.9), 2)
    for lado in (-1, 1):
        with f.painel((lado * 72, 0, 70), DIREITA if lado > 0 else ESQUERDA):
            f.disco("chumbo", 0, 0, 0, 4.3, 2)
            f.disco("cromo", 0, 0, 2, 3.1, 4)
            f.aro("cromo", 0, -5, 4.6, 6.6, 5.3, 1.4, 28)
    for x, y, r, z in [(-51, -7, 8, 90), (-34, 9, 10, 92), (47, 0, 13, 94)]:
        f.disco("chumbo", x, y, 84, r, z - 84, 40, 0.6)
        f.estrias("prata", x, y, 85, r, z - 85.5, 36, 0.75, 0.65)
        f.disco("prata", x, y, z, r - 0.5, 1, 40, 0.4)
    f.disco("cromo", -51, -7, 91, 5, 2.2, 32, 0.7)
    f.disco("sombra", -51, -7, 93.2, 1.35, 0.15)
    f.disco("negro", -34, 9, 93, 8.6, 0.3)
    f.texto("marfim", "125", -34, 9, 93.4, 3.9, 12)
    for i in range(16):
        a = tau * i / 16
        f.caixa(
            "rubro" if i == 4 else "marfim",
            (-34 + 7.1 * cos(a), 9 + 7.1 * sin(a), 93.38),
            (1.5, 0.42, 0.16),
            a,
        )
    # Escala de sensibilidade e índice do seletor.
    f.disco("negro", 47, 0, 94.94, 11.7, 0.18, 48)
    for i, label in enumerate(["25", "50", "100", "200", "400", "800"]):
        a = tau * i / 6
        with f.painel((47 - 8.6 * sin(a), 8.6 * cos(a), 95.18), Matrix.Rotation(a, 3, "Z")):
            f.texto("rubro" if label == "400" else "marfim", label, 0, 0, 0, 2.1, 5.7)
    f.bloco("chumbo", (47, 0, 95.9), (21, 6, 2), 2)
    f.parafuso(40, 0, 96.9, 1.7)
    with f.painel((0, 0, 0), BASE):
        f.disco("chumbo", 0, 0, -0.1, 6, 0.31)
        f.disco("sombra", 0, 0, 0.21, 3.8, 0.1)
        f.texto("negro", "S35  0418", 32, 0, 0.11, 3.7, 39)
        for x in (-60, 60):
            for y in (-15, 15):
                f.disco("negro", x, y, -0.2, 3.6, 1.1, 20, 0.28)
    f.ligar("Aurora S35 · Corpo e comandos", None)
    l = Oficina(cores)
    with l.painel((0, -25, 37), FRENTE):
        lente(l)
    l.ligar("Aurora · Objetiva 50 mm", None)


def bobina(f, lado, z, avulsa):
    x = 21.3 * lado
    # Uma coroa quadrada por fora e vazada por dentro liga a chapa ao carretel.
    if avulsa:
        n = 40
        periferia = []
        miolo = []
        for i in range(n):
            a = tau * i / n
            u, v = cos(a), sin(a)
            k = 11 / max(abs(u), abs(v))
            periferia.append((x + k * u, k * v))
            miolo.append((x + 7 * u, 7 * v))
        perfil = [(periferia, -4.9), (periferia, z), (miolo, z), (miolo, -4.9), (periferia, -4.9)]
        f.perfil("vidro", [[(u, v, h) for u, v in pontos] for pontos, h in perfil], False, False)
        f.aro("marfim", x, 0, -4.8, 7, 4.9, 9.6, 40)
        f.aro("prata", x, 0, -5.12, 8.4, 7.05, 0.22, 40)
    else:
        f.disco("sombra", x, 0, z, 7, 0.22)
        f.aro("marfim", x, 0, z, 7, 4.9, 0.47, 40)
        f.disco("chumbo", x, 0, z, 3.4, 0.55)
    f.aro("prata", x, 0, z, 8.4, 7.05, 0.22, 40)
    f.aro("negro", x, 0, z, 9.7, 8.5, 0.18, 40)
    for i in range(6):
        a = i * tau / 6 + 0.15 * lado
        f.caixa(
            "marfim",
            (x + 4.44 * cos(a), 4.44 * sin(a), 0 if avulsa else z + 0.3),
            (1.25, 1.65, 8.8 if avulsa else 0.48),
            a,
        )


def visor_fita(f, avulsa):
    z = 4.9
    for lado in (-1, 1):
        bobina(f, lado, z, avulsa)
        if not avulsa:
            f.aro("bobina", 21.3 * lado, 0, z, 10.45, 9.8, 0.15)
    medidor(f, 1)
    if avulsa:
        with f.painel((0, 0, 0), Matrix.Rotation(pi, 3, "Y")):
            medidor(f, -1)


def medidor(f, face):
    # Os rolos de fita aparecem pelas laterais da janela. A escala acompanha o avanço.
    f.bloco("vidro", (0, 0, 4.3), (20.6, 22, 1.2), 0.45, 0.08)
    f.bloco("sombra", (0, 0, 5), (19, 13.6, 0.28), 2.2, 0.1)
    for lado, raio in ((-face, 18.2), (face, 14.7)):
        pontos = [(lado * (21.3 - sqrt(raio**2 - v**2)), v, 5.2) for v in range(-6, 7)]
        pontos.extend([(lado * 9, 6, 5.2), (lado * 9, -6, 5.2)])
        f.incluir("bobina", pontos if lado < 0 else pontos[::-1], [range(len(pontos))])
    for i in range(-3, 4):
        f.caixa("marfim", (i * 2.35, 0, 5.29), (0.38, 4.6 if i == 0 else 2.3, 0.09))
    f.texto("marfim", "50", 0, 3.9, 5.32, 1.6, 4)


def fita(cores):
    f = Oficina(cores)
    # Aberturas passantes dos eixos. A fita pode ser vista também pela face B.
    for lado in (-1, 1):
        f.bloco("negro", (lado * 41.15, 0, 0), (17.7, 63.4, 10), 2.5, 0.55)
        f.bloco("negro", (0, lado * 21.35, 0), (70, 20.7, 9.98), 0.15, 0.09)
        f.caixa("chumbo", (lado * 50, 0, 0), (0.22, 58, 0.8))
        for i in range(23):
            f.caixa("couro", (lado * 48, -15.6 + 1.42 * i, 5.14), (2.1, 0.57, 0.34))
    f.caixa("vidro", (0, 0, 0), (20.6, 22, 8))
    visor_fita(f, True)
    for lado in (-1, 1):
        with f.painel((0, 0, 0), None if lado > 0 else Matrix.Rotation(pi, 3, "Y")):
            # Cartela serigrafada, margeada por dois filetes de tinta.
            f.bloco("papel", (0, 19.5, 5.11), (88, 17, 0.42), 2.2, 0.06)
            f.bloco("papel", (0, -13.8, 5.11), (88, 5.6, 0.42), 1.5, 0.06)
            for s in (-1, 1):
                f.caixa("papel", (s * 39.1, 0, 5.1), (9.8, 23, 0.4))
                for i, cor in enumerate(("rubro", "laranja", "mel")):
                    f.caixa(cor, (s * 39.1, 4.2 - 4.4 * i, 5.38), (9.8, 4.4, 0.16))
                for y in (-27.6, 27.6):
                    f.parafuso(46 * s, y, 5.04, 1.8, "prata", 0.6 + s * y / 80)
            f.bloco("azul", (-35.8, 19.5, 5.41), (12, 12, 0.18), 1.6, 0.06)
            f.texto("papel", "A" if lado > 0 else "B", -35.8, 19.5, 5.57, 7, 8)
            f.texto("negro", "REGISTRO", -2.5, 21.5, 5.45, 5.6, 44)
            f.caixa("rubro", (-2.5, 15.2, 5.4), (45, 0.52, 0.16))
            f.texto("rubro", "60", 33, 19.5, 5.45, 9, 16)
            f.texto("azul", "NORMAL     •     TIPO I     •     2 x 30 MIN", 0, -13.6, 5.48, 2.1, 74)
            base = [(-39, -31.7), (39, -31.7), (33, -18.4), (-33, -18.4)]
            f.perfil("couro", [[(x, y, z) for x, y in base] for z in (4.7, 6.1)], suave=False)
            for x in (-29, -15, 15, 29):
                f.disco("chumbo", x, -26.3, 6.04, 2.45, 0.22, 24)
                f.disco("sombra", x, -26.3, 6.23, 1.86, 0.11, 24)
            f.parafuso(0, -22.6, 6.02, 1.6)
            for i in range(5):
                f.caixa("chumbo", (0, -26 - i * 0.98, 6.16), (20, 0.4, 0.21))
            # Apoios traseiros no mesmo plano que a aba frontal.
            for x in (-37, 37):
                f.disco("negro", x, 29.6, 4.92, 1.65, 1.42, 20)
    with f.painel((0, -31.7, 0), FRENTE):
        for x, largura in [(-29, 6), (-15.4, 10), (0, 12), (15.4, 10), (29, 6)]:
            f.bloco("sombra", (x, 0, 0.06), (largura, 6.8, 0.2), 0.7, 0.08)
            f.caixa("bobina", (x, 0, 0.21), (largura - 0.6, 3.8, 0.16))
    f.ligar("Registro 60 · Fita e carretéis", None)


def transporte(f):
    # Comandos de piano. O plano de cada legenda é o topo da respectiva tecla.
    nomes = ("GRAVAR", "TOCAR", "VOLTAR", "AVANÇAR", "PARAR", "PAUSA")
    f.bloco("sombra", (0, -83, 38), (133, 36, 6), 3, 1)
    for i, nome in enumerate(nomes):
        x = (i - 2.5) * 21.2
        f.bloco("rubro" if i == 0 else "marfim", (x, -83, 43.3), (20.2, 31, 9.4), 1.45, 0.9)
        cor = "marfim" if not i else "negro"
        f.texto(cor, nome, x, -88.5, 48.13, 2.2, 16)
        for k in range(3):
            f.caixa("argila" if i else "laranja", (x, -92.2 - k * 1.3, 48.1), (15, 0.48, 0.26))
        if i == 0:
            f.disco(cor, x, -77, 48, 3.35, 0.18)
        elif i <= 3:
            s = -1 if i == 2 else 1
            for u in [0] if i == 1 else [-2.6, 2.6]:
                f.incluir(
                    cor,
                    [
                        (x + u - s * 2.4, -80.5, 48.15),
                        (x + u + s * 2.4, -77, 48.15),
                        (x + u - s * 2.4, -73.5, 48.15),
                    ],
                    [(0, 1, 2) if s > 0 else (2, 1, 0)],
                )
        elif i == 4:
            f.caixa(cor, (x, -77, 48.08), (6, 6, 0.16))
        else:
            for u in (-2.1, 2.1):
                f.caixa(cor, (x + u, -77, 48.08), (2.1, 7, 0.16))


def gravador(cores):
    f = Oficina(cores)
    for lado in (-1, 1):
        for y in (-90, 90):
            f.disco("couro", lado * 54, y, 0, 7.2, 4, 24, 0.9)
        # Placa lateral das conexões e controle de volume.
        with f.painel((lado * 73, 0, 19), DIREITA if lado > 0 else ESQUERDA):
            if lado > 0:
                f.bloco("chumbo", (35, 0, 0.6), (77, 19, 1.4), 3.2, 0.45)
                for x, nome in [(14, "MIC"), (35, "FONE"), (56, "6 V")]:
                    f.disco("cromo", x, 2, 1.3, 4, 1.2, 28, 0.35)
                    f.disco("sombra", x, 2, 2.5, 2.7, 0.2)
                    f.texto("papel", nome, x, -5.4, 1.44, 2.2, 13)
                f.disco("chumbo", -37, 2, 0, 11, 4, 40, 0.9)
                f.estrias("couro", -37, 2, 1, 11, 2.2, 44, 0.9, 0.65)
                f.disco("prata", -37, 2, 4, 8.7, 0.65)
                f.caixa("negro", (-37, 8, 4.75), (1.2, 4.1, 0.25))
            else:
                for i in range(14):
                    f.bloco("sombra", (23 + 4 * i, 1, 0.1), (1.65, 11, 0.3), 0.8, 0)
    f.bloco("negro", (0, 0, 14), (146, 214, 21), 9, 2.6, 7)
    f.bloco("prata", (0, 0, 25), (146, 214, 2.5), 9, 0.6, 7)
    f.bloco("argila", (0, 0, 32), (146, 214, 12.8), 9, 1.6, 7)
    f.bloco("marfim", (0, 21.5, 38.9), (144, 169, 7.4), 8, 1.6, 6)
    f.bloco("azul", (0, 57, 42.75), (131, 84, 1.9), 5.1, 0.7)
    # Grelha alinhada ao cone circular, com filetes em relevo.
    f.disco("sombra", -21, 57, 43.7, 36, 0.4, 72)
    for i in range(-12, 13):
        y = i * 2.8
        w = sqrt(36**2 - y**2)
        f.bloco("chumbo", (-21, 57 + y, 44.5), (2 * w, 1.5, 1.36), 0.74, 0.4, 3)
    f.aro("prata", -21, 57, 43.7, 37.8, 36.3, 0.7, 72)
    f.texto("papel", "PULSO", 40, 86, 43.83, 6.4, 35)
    f.texto("papel", "M  60", 40, 77, 43.83, 3.35, 26)
    f.bloco("negro", (40, 60, 44.1), (36, 17, 1.3), 1.5)
    for i, digito in enumerate("017"):
        x = 29 + i * 11
        f.bloco("couro", (x, 60, 44.85), (9.4, 13, 0.7), 1)
        f.texto("papel", digito, x, 60, 45.3, 8, 8)
    f.disco("negro", 28, 42, 43.7, 4, 0.9)
    f.disco("rubro", 28, 42, 44.6, 2.75, 1.4, 24, 0.63)
    f.texto("marfim", "GRAV.", 45, 42, 43.84, 3.3, 18)
    for i in range(12):
        f.caixa("sombra", (24 + i * 3, 29, 43.81), (1.7, 8, 0.26))
    transporte(f)
    with f.painel((0, -107, 15), FRENTE):
        f.bloco("chumbo", (0, 0, 0.5), (118, 14, 1.4), 2)
        f.texto("marfim", "GRAVADOR  PORTÁTIL", 0, 0, 1.35, 4.6, 90)
        for x in (-54, 54):
            f.parafuso(x, 0, 1.2)
    with f.painel((0, 0, 3.5), BASE):
        f.bloco("sombra", (0, -66, 0.1), (95, 55, 0.6), 3.2)
        f.bloco("couro", (0, -66, 0.45), (92, 52, 0.8), 2.1)
        for i in range(5):
            f.caixa("chumbo", (0, -80 + i * 2, 1), (26, 0.85, 0.45))
        f.texto("prata", "4 x 1,5 V", 0, -54, 1.02, 4.1, 47)
        f.bloco("prata", (0, 10, 0.15), (75, 34, 0.65), 2.2)
        f.texto("negro", "PULSO M60", 0, 17, 0.57, 5.6, 57)
        f.texto("negro", "SÉRIE   08154", 0, 4, 0.57, 3.9, 52)
        for lado in (-1, 1):
            for y in (-62, 62):
                f.parafuso(lado * 61, y, 0, 2.4)
            for i in range(8):
                f.bloco("sombra", (lado * 23, 52 + i * 3.5, 0.08), (37, 1.7, 0.26), 0.8, 0)
    f.ligar("Pulso M60 · Gabinete e transporte", None)
    v = Oficina(cores)
    v.bloco("negro", (0, -25, 43), (132, 69, 2.8), 5, 0.8)
    v.bloco("chumbo", (0, -25, 45), (125, 63, 3), 3.6, 0.8)
    v.bloco("vidro", (0, -25, 46.6), (103, 41, 1.3), 4, 0.45)
    v.bloco("papel", (0, -25, 47.4), (90, 35, 0.55), 2.6, 0.2)
    v.bloco("vidro", (0, -26, 47.8), (68, 22.5, 0.5), 7, 0.2)
    with v.painel((0, -26, 43.15)):
        visor_fita(v, False)
    v.texto("negro", "A", -39, -25, 47.8, 7, 7)
    v.texto("rubro", "60", 39.5, -25, 47.8, 5, 9)
    v.texto("negro", "REGISTRO  •  TIPO I", 0, -11.7, 47.8, 3.6, 48)
    v.caixa("rubro", (0, -39.7, 47.76), (80, 1.5, 0.19))
    v.texto("marfim", "CASSETE", 0, -52, 46.63, 3.9, 45)
    for x in (-44, 44):
        v.pino("prata", (x - 9, 5.2, 46), (x + 9, 5.2, 46), 2.2, 20)
        v.parafuso(x, -52, 46.5)
    v.ligar("Pulso M60 · Tampa e visor", None)


def lanterna(cores):
    f = Oficina(cores)
    # Corpo do compartimento de pilhas e duas sapatas antiderrapantes.
    f.bloco("mel", (0, 18, 46), (69, 127, 73), 13, 9, 8)
    with f.painel((0, 67, 46), COSTAS):
        f.bloco("negro", (0, 0, 0), (69.5, 73.5, 2.8), 9.4, 0.4, 7)
    for y in (-27, 63):
        f.bloco("negro", (0, y, 6.1), (60, 21, 12.2), 5, 2)
        f.bloco("laranja", (0, y, 12), (62, 24, 6), 5, 2)
    for lado in (-1, 1):
        with f.painel((lado * 34.5, 11, 46), DIREITA if lado > 0 else ESQUERDA):
            f.bloco("negro", (0, 0, 0.1), (81, 34, 1.7), 6, 0.7)
            f.bloco("azul", (0, 0, 1), (76, 29, 1.2), 4.5, 0.45)
            f.texto("papel", "FAROL", 0, 3, 1.78, 11, 50)
            f.caixa("mel", (0, -7, 1.73), (55, 1.8, 0.26))
            for x in (-34, 34):
                f.parafuso(x, 0, 1.6, 1.6)
            for i in range(6):
                for j in range(8):
                    f.bloco(
                        "laranja",
                        (-31.5 + 9 * j, (-1 if i < 3 else 1) * (21 + 2.6 * (i % 3)), 0.16),
                        (7, 1.6, 1.1),
                        0.78,
                        0.24,
                        2,
                    )
    with f.painel((0, 81.5, 46), COSTAS):
        f.bloco("chumbo", (0, 0, 0.4), (51, 55, 2.3), 5, 0.8)
        f.bloco("couro", (0, 0, 1.6), (46, 50, 0.9), 4, 0.24)
        f.texto("marfim", "4 PILHAS", 0, 10, 2.15, 4.2, 34)
        f.texto("marfim", "6 V", 0, -10, 2.15, 5.8, 28)
        f.bloco("prata", (0, 0, 2.8), (18, 8, 2), 1.5)
        for x in (-6, -3, 0, 3, 6):
            f.caixa("chumbo", (x, 0, 3.85), (0.7, 6, 0.14))
    # Alça rígida com vão livre, botão de correr e ranhuras do punho.
    for y in (-29, 58):
        f.bloco("mel", (0, y, 95), (25, 18, 36), 4.5, 1.7)
        for lado in (-1, 1):
            with f.painel((lado * 12.5, y, 92), DIREITA if lado > 0 else ESQUERDA):
                f.parafuso(0, 0, 0, 3)
    f.bloco("mel", (0, 14.5, 120), (26, 106, 19), 5, 4)
    f.bloco("negro", (0, 27, 120), (27, 48, 20), 4, 3)
    for i in range(10):
        f.bloco("chumbo", (0, 6 + 4.5 * i, 129.9), (21, 1.9, 1.5), 0.8, 0.38, 3)
    f.bloco("negro", (0, -17, 129.6), (20, 32, 2.9), 3)
    f.bloco("rubro", (0, -13, 132), (16, 18, 5), 2, 1)
    for i in range(4):
        f.caixa("laranja", (0, -17.5 + 3 * i, 134.6), (13, 1.1, 0.7))
    f.texto("marfim", "LIGA", 0, -27, 131.17, 3.6, 14)
    f.ligar("Farol · Punho e estojo", None)
    l = Oficina(cores)
    with l.painel((0, -36, 47), FRENTE):
        l.torno("mel", 0, 0, [(0, 32), (8, 35), (17, 36), (34, 44), (37, 44)], 72)
        l.disco("laranja", 0, 0, 10, 36.3, 5, 72, 0.7)
        l.disco("negro", 0, 0, 35, 45.5, 5, 72, 0.75)
        l.estrias("chumbo", 0, 0, 36, 45.55, 3.3, 80, 1.4, 0.75)
        l.aro("cromo", 0, 0, 40, 45, 39.8, 11, 72)
        l.aro("negro", 0, 0, 51, 44.9, 40.1, 1.6, 72)
        l.aro("prata", 0, 0, 52.6, 44, 41.3, 0.75, 72)
        # Refletor côncavo facetado, soquete central e bulbo de vidro.
        l.torno("prata", 0, 0, [(49.8, 40), (47, 35), (43.3, 24), (40.2, 9)], 48, False, False)
        l.aro("chumbo", 0, 0, 40, 10.3, 6, 1.35, 48)
        l.aro("ouro", 0, 0, 40, 7.4, 5.7, 2.2, 48)
        l.torno("marfim", 0, 0, [(40, 5.7), (44.6, 6.1), (47.5, 5.5), (49, 4.4), (50, 2)], 36)
        l.disco("papel", 0, 0, 50, 2, 0.42)
        for i in range(24):
            a = tau * i / 24
            pontos = []
            for r, z in ((10.3, 40.6), (24, 43.5), (35, 47.2), (39.6, 49.9)):
                for t in (a - 0.014, a + 0.014):
                    pontos.append((r * cos(t), r * sin(t), z))
            l.incluir("cromo", pontos, [(j, j + 2, j + 3, j + 1) for j in range(0, 6, 2)])
        l.inscricao("negro", "FAROL   6V", 42.6, 53.47, 1.9, 39)
    l.ligar("Farol · Refletor e lâmpada", None)


def construir(chave):
    """Monta um único modelo na cena vazia, com pivô ao centro da base."""
    if bpy.context.scene.objects:
        raise ValueError("Abra uma cena vazia para montar os instrumentos.")
    cores = paleta()
    {"camera": camera, "gravador": gravador, "fita": fita, "lanterna": lanterna}[chave](cores)
    for material in cores.values():
        if not material.users:
            bpy.data.materials.remove(material)
    pontos = [v.co for o in bpy.context.scene.objects for v in o.data.vertices]
    x, y, z = zip(*pontos)
    deslocamento = Vector((-(min(x) + max(x)) / 2, -(min(y) + max(y)) / 2, -min(z)))
    for obj in bpy.context.scene.objects:
        obj.data.transform(Matrix.Translation(deslocamento))
        obj.data.update()
    bpy.context.view_layer.update()
