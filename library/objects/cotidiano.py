"""Objetos do cotidiano. Medidas em mm na oficina e em metros na cena do Blender."""

from contextlib import contextmanager
from math import cos, pi, sin, tau
from types import SimpleNamespace

import bpy
from acabamento import acabamento
from mathutils import Matrix, Vector
from pistas import Malha

CORES = {
    "latão": ("E1AB57", 0.26, 0.78),
    "dourado": ("FFD880", 0.21, 0.74),
    "bronze": ("966339", 0.37, 0.7),
    "aço": ("B6C5C8", 0.25, 0.83),
    "baquelite": ("292027", 0.34),
    "borracha": ("1C1B20", 0.83),
    "esmalte": ("147676", 0.22, 0.24),
    "sombra": ("103637", 0.36, 0.22),
    "marfim": ("FFEAC6", 0.62),
    "tinta": ("202831", 0.59),
    "carmim": ("CD3326", 0.28, 0.12),
    "couro": ("A15029", 0.405),
    "pinhão": ("542821", 0.47),
    "vinho": ("742928", 0.52),
    "linha": ("ECB575", 0.84),
    "lona": ("174454", 0.81),
    "corte": ("D7AF81", 0.8),
    "papel": ("FFF1D4", 0.83),
    "pauta": ("8CAFAF", 0.79),
    "laranja": ("E86D3F", 0.68),
    "açafrão": ("F4B33E", 0.72),
    "água": ("237E80", 0.67),
    "laca": ("152541", 0.17, 0.19),
    "safira": ("215186", 0.21, 0.28),
}


def contorno(w, h, r):
    for k, (x, y) in enumerate(((1, 1), (-1, 1), (-1, -1), (1, -1))):
        for i in range(7):
            t = (k + i / 6) * pi / 2
            yield (x * (w / 2 - r) + r * cos(t), y * (h / 2 - r) + r * sin(t))


class Oficina(Malha):
    @contextmanager
    def eixo(self, ponto, angulo=0, eixo="Z"):
        """Aplica a transformação só ao componente que está sendo modelado."""
        inicio = len(self.vertices)
        yield
        matriz = Matrix.Rotation(angulo, 3, eixo)
        centro = Vector(ponto)
        for i in range(inicio, len(self.vertices)):
            self.vertices[i] = tuple(centro + matriz @ Vector(self.vertices[i]))

    def caixa(self, mat, largura, altura, z, topo, raio, borda):
        aneis = []
        for h, recuo in [
            (z, borda),
            (z + borda * 0.29, borda * 0.29),
            (z + borda, 0),
            (topo - borda, 0),
            (topo - borda * 0.29, borda * 0.29),
            (topo, borda),
        ]:
            aneis.append(
                [(x, y, h) for x, y in contorno(largura - 2 * recuo, altura - 2 * recuo, raio - recuo)]
            )
        self.perfis(mat, aneis)

    def fio(self, mat, pontos, raio, n=10):
        caminho = [Vector(p) for p in pontos]
        aneis = []
        for i, p in enumerate(caminho):
            tangente = (caminho[min(i + 1, len(caminho) - 1)] - caminho[max(i - 1, 0)]).normalized()
            if i == 0:
                u = tangente.orthogonal().normalized()
            v = tangente.cross(u).normalized()
            u = v.cross(tangente)
            aneis.append(
                [tuple(p + raio * (cos(tau * j / n) * u + sin(tau * j / n) * v)) for j in range(n)]
            )
        self.perfis(mat, aneis)

    def aro(self, mat, centro, r, fio, n=48):
        x, y, z = centro
        self.fio(
            mat, [(x + r * cos(tau * i / n), y + r * sin(tau * i / n), z) for i in range(n + 1)], fio, 8
        )

    def disco(self, mat, x, y, z, r, topo, n=24):
        self.torno(mat, [(z, r), (topo, r)], n, x, y)

    def recorte(self, mat, pontos, z, topo):
        self.perfis(mat, [[(x, y, h) for x, y in pontos] for h in (z, topo)], False)


def despertador(m):
    with m.eixo((0, 0, 72), pi / 2, "X"):
        m.torno(
            "esmalte",
            [
                (-24, 49),
                (-23.5, 53),
                (-21, 56),
                (-17, 57.5),
                (14, 57.5),
                (18, 56.9),
                (20, 55.5),
                (21, 53),
                (21, 51),
                (18, 50),
            ],
            96,
        )
        m.torno(
            "latão",
            [(18, 54), (21.3, 54), (22.5, 53), (22.5, 51.4), (21, 50.5), (18, 50)],
            96,
            fechar=False,
        )
        m.torno("marfim", [(17.5, 50.5), (18.2, 50.5)], 96)
        m.aro("bronze", (0, 0, 18.2), 49, 0.46, 96)
        for i in range(60):
            with m.eixo((0, 0, 0), -tau * i / 60):
                if i % 5:
                    m.placa("tinta", 0, 46.3, 18.15, 0.61, 2.4, 18.43)
                else:
                    m.placa("carmim" if i % 15 == 0 else "tinta", 0, 45, 18.15, 1.75, 4.8, 18.5, raio=0.4)
        for i in range(1, 13):
            t = tau * i / 12
            # O 1 da fonte interna é uma haste simples. Damos a ele ombro e base,
            # com a mesma largura de traço nas quatro ocorrências do mostrador.
            for j, digito in enumerate(str(i)):
                x = 36 * sin(t) + (0 if i < 10 else 6.6 * (j - 0.5))
                y = 36 * cos(t)
                if digito == "1":
                    with m.eixo((x, y, 0)):
                        m.recorte(
                            "tinta",
                            [
                                (-1.85, -4.8),
                                (2.24, -4.8),
                                (2.24, -3.68),
                                (0.99, -3.68),
                                (0.99, 4.8),
                                (-0.28, 4.8),
                                (-2.27, 2.97),
                                (-1.53, 2.07),
                                (-0.46, 3.01),
                                (-0.46, -3.68),
                                (-1.85, -3.68),
                            ],
                            18.13,
                            18.43,
                        )
                else:
                    m.texto("tinta", digito, x, y, 18.28, 6.2 if i < 10 else 5.6, 9.6)
        m.texto("sombra", "AURORA", 0, 18.4, 18.26, 21, 3.9)
        m.texto("bronze", "BRASIL", 0, -20, 18.28, 13, 2.5)
        # A posição das horas inclui os oito minutos já decorridos.
        for t, h, r in [((10 + 8 / 60) / 12, 18.75, 27), (8 / 60, 20.1, 41)]:
            with m.eixo((0, 0, 0), -tau * t):
                m.recorte("tinta", [(-1.5, -5), (1.5, -5), (2.1, r - 7), (0, r), (-2.1, r - 7)], h, h + 1)
                m.placa("dourado", 0, (r - 3) / 2, h + 0.9, 0.94, r - 13, h + 1.15)
        with m.eixo((0, 0, 0), -tau * 34 / 60):
            m.placa("carmim", 0, 16.5, 21.5, 0.84, 55, 22.2)
            m.aro("carmim", (0, -13.1, 21.9), 2.6, 0.65, 20)
        m.torno("latão", [(18, 2), (22.6, 2), (22.65, 3.3), (23.4, 3.3), (24, 2.6)])
        m.disco("carmim", 0, 0, 23.9, 1.55, 24.4)
        # Tampa posterior, grelha e duas coroas para dar corda.
        m.torno("sombra", [(-25.2, 46), (-24.5, 48), (-23, 48)], 80)
        for i in range(18):
            a = tau * i / 18
            m.disco("borracha", 12 * cos(a), 12 * sin(a), -25.36, 1.6, -25, 12)
        for lado in (-1, 1):
            x = 27 * lado
            m.disco("bronze", x, 0, -30, 3, -24)
            m.torno("latão", [(-34, 6), (-33.6, 7), (-29, 7), (-28.5, 6)], 32, x, 0)
            for i in range(20):
                a = tau * i / 20
                m.disco("dourado", x + 7 * cos(a), 7 * sin(a), -33.4, 0.35, -29.3, 6)
    for lado in (-1, 1):
        x = 35 * lado
        m.torno("borracha", [(0, 5.6), (1, 6.3), (2.5, 6.3)], 32, x, 0)
        m.torno("latão", [(2.5, 6.3), (3.6, 6.3), (5.6, 4.2)], 32, x, 0)
        m.fio("latão", [(x, 0, 4), (22 * lado, 0, 24)], 3.9, 20)
        with m.eixo((lado * 37, 0, 129), lado * 0.54, "Y"):
            m.disco("bronze", 0, 0, -15, 2.85, 20)
            m.torno(
                "esmalte",
                [
                    (17, 3),
                    (16, 9),
                    (14, 15),
                    (10, 20),
                    (5, 23),
                    (0, 24.5),
                    (-0.6, 25),
                    (0, 26.4),
                    (3, 26.3),
                    (9, 24),
                    (14, 20.5),
                    (18, 14),
                    (20.4, 6),
                    (20.5, 4),
                ],
                64,
            )
            m.torno(
                "latão",
                [(-0.5, 24.6), (-1.2, 25.4), (-0.9, 26.5), (0, 27.1), (1.3, 27), (2.1, 26.2)],
                64,
                fechar=False,
            )
            m.torno("latão", [(19, 5.4), (21, 5.4), (22, 4), (24, 3.8), (25, 2.5)], 32)
    m.fio("latão", [(49 * cos(pi * i / 44), 0, 149 + 19 * sin(pi * i / 44)) for i in range(45)], 2.05, 14)
    m.disco("aço", 0, 0, 126, 1.64, 144)
    with m.eixo((0, 0, 144), pi / 2, "Y"):
        m.torno("latão", [(-9, 4), (-8.3, 5), (8.3, 5), (9, 4)], 32)


def mala(m):
    # A junta no meio separa as duas conchas. O vivo percorre todo o perímetro.
    with m.eixo((0, 0, 173), pi / 2, "X"):
        m.caixa("pinhão", 515, 315, -12, 12, 31, 3)
        for lado in (-1, 1):
            with m.eixo((0, 0, 0), 0 if lado == 1 else pi, "Y"):
                m.caixa("couro", 520, 320, 3, 90, 34, 13)
                for prof in (7, 77):
                    vivo = [(x, y, prof) for x, y in contorno(520, 320, 34)]
                    m.fio("pinhão", [*vivo, vivo[0]], 2.5)
                # Cantoneiras de couro envolvem a curva da mala. O filete acompanha os rebites.
                for sx in (-1, 1):
                    for sy in (-1, 1):
                        aneis = []
                        for h, larg in [(54, 0), (75, 0), (83, 1.8), (89, 6.4), (92, 13.7)]:
                            raios = (33 - larg, 37 - larg)
                            fatia = [
                                (sx * (226 + r * cos(t)), sy * (126 + r * sin(t)), h)
                                for r, sentido in zip(raios, (range(12, -1, -1), range(13)), strict=True)
                                for j in sentido
                                for t in [j * pi / 24]
                            ]
                            aneis.append(fatia if sx == sy else fatia[::-1])
                        m.perfis("pinhão", aneis)
                        m.fio(
                            "bronze",
                            [
                                (sx * (226 + 37 * cos(k * pi / 24)), sy * (126 + 37 * sin(k * pi / 24)), 59)
                                for k in range(13)
                            ],
                            1.45,
                        )
                for sx in (-1, 1):
                    for sy in (-1, 1):
                        with m.eixo((sx * 219, sy * 120, 0)):
                            m.caixa("pinhão", 59, 59, 84, 94, 21, 3.9)
                            for dx, dy in [(-14, 14), (14, 14), (-14, -14), (14, -14)]:
                                m.torno("latão", [(93, 3.8), (95, 3.8), (96, 2.1)], 16, dx, dy)
                for sy in (-1, 1):
                    for i in range(-19, 20):
                        m.placa("linha", i * 9, sy * 136, 89.8, 5.5, 1.1, 90.6)
                for sx in (-1, 1):
                    with m.eixo((sx * 150, 0, 0)):
                        for x in (-15, 15):
                            for i in range(-14, 15):
                                m.placa("linha", x, 10 * i, 95.7, 1.1, 6, 96.6)
                        if lado == 1:
                            # Fivela, pino e furos da correia.
                            fivela = [(x, y + 46, 99.4) for x, y in contorno(46, 42, 7)]
                            m.fio("latão", [*fivela, fivela[0]], 3.75, 12)
                            m.fio("dourado", [(0, 24, 102), (0, 48, 96)], 2.5)
                            for y in (17, -3, -23, -43):
                                m.torno("bronze", [(95.8, 3.8), (96.65, 3.6), (96.78, 2.85)], 20, 0, y)
                                m.disco("baquelite", 0, y, 96.68, 2.45, 96.81, 16)
                            for y in (-69, 92):
                                m.placa("couro", 0, y, 95, 43, 14, 101, raio=4)
        # Cintas inteiriças de couro, enroladas sobre a tampa e o fundo.
        for x in (-150, 150):
            with m.eixo((x, 0, 0), pi / 2, "Y"):
                m.caixa("pinhão", 192, 332, -20, 20, 20, 2.5)
                m.caixa("couro", 181, 321, -20.4, 20.4, 15, 0.35)
        # Placa do fabricante e etiqueta de bagagem presa na alça.
        m.placa("pinhão", -21, 59, 89.5, 109, 52, 94, raio=10)
        m.placa("latão", -21, 59, 93.5, 99, 41, 95.4, raio=7)
        m.texto("tinta", "VIAÇÃO", -21, 65, 95.4, 68, 15)
        m.texto("tinta", "BRASILEIRA", -21, 50, 95.4, 60, 7)
        for x in (-64, 22):
            m.disco("bronze", x, 59, 95.2, 2.4, 96)
        m.fio(
            "pinhão",
            [
                (66, 192, 0),
                (75, 176, 45),
                (83, 161, 82),
                (87, 149, 91),
                (93, 106, 99),
                (87, 143, 94),
                (68, 168, 65),
                (56, 191, 0),
            ],
            2.2,
        )
        with m.eixo((79, 49, 89.6), -0.24):
            m.placa("vinho", 0, 0, 0, 72, 132, 6, raio=11)
            m.placa("marfim", 0, -10, 5.9, 61, 97, 6.65, raio=4)
            m.aro("dourado", (0, 56, 6.5), 5.5, 1.65, 24)
            m.texto("tinta", "BAGAGEM", 0, 24, 6.7, 47, 7)
            m.placa("carmim", 0, 12, 6.5, 52, 2.5, 7)
            m.texto("carmim", "0742", 0, -6, 6.67, 49, 21)
            m.placa("tinta", 0, -26, 6.5, 51, 0.9, 6.9)
            m.texto("tinta", "RIO  /  SP", 0, -41, 6.7, 40, 8)

    for lado in (-1, 1):
        for y in (-53, 53):
            m.torno("bronze", [(0, 10), (2, 12), (9, 14), (15, 14)], 24, 205 * lado, y)
        with m.eixo((lado * 93, 0, 332)):
            m.caixa("bronze", 54, 67, 0, 5, 7, 1)
            m.caixa("latão", 46, 56, 4.9, 10, 6, 1)
            m.placa("pinhão", 0, 0, 9.5, 21, 40, 13, raio=6)
            m.disco("dourado", 0, -8, 12, 7, 15)
            m.placa("baquelite", 0, -8, 14.8, 2, 10, 15.4)
        x = 57 * lado
        m.placa("pinhão", x, 0, 332, 29, 44, 338, raio=6)
        m.fio("latão", [(x, 0, 337), (x, 0, 363), (x * 0.8, 0, 381)], 6.7, 16)
    m.fio("pinhão", [(51 * cos(pi * i / 28), 0, 373 + 12 * sin(pi * i / 28)) for i in range(29)], 12, 20)


def caderno(m):
    # As duas capas assentam sobre a mesa. A contracapa sustenta o bloco pautado.
    for lado in (-1, 1):
        with m.eixo((lado * 72, 0, 0)):
            m.caixa("lona", 140, 202, 0, 2.3, 6, 0.7)
            if lado < 0:
                m.placa("água", 0, 0, 2.2, 132, 194, 2.72, raio=4)
                m.placa("lona", 0, 0, 2.7, 130, 192, 2.96, raio=3)
            else:
                for i in range(13):
                    m.placa(
                        "papel" if i % 3 else "corte",
                        sin(i * 4) * 0.6,
                        cos(i * 2) * 0.45,
                        2.3 + i * 0.8,
                        136 + i % 2,
                        196 + i % 3,
                        3.1 + i * 0.8,
                        raio=3,
                    )
                m.placa("papel", 0, 0, 12.7, 136, 197, 13.2, raio=3)
                for i, cor in enumerate(("laranja", "açafrão", "água")):
                    m.placa(cor, 70, 57 - i * 39, 10 - i * 2, 14, 32, 10.7 - i * 2, raio=2)

    # Hélice contínua de arame passando pelas duas séries de furos.
    passo = 10
    raio = 8.2
    m.fio(
        "latão",
        [
            (raio * cos(tau * j / 24), -90 + passo * j / 24, 9 + raio * sin(tau * j / 24))
            for j in range(24 * 18 + 1)
        ],
        0.8,
        8,
    )
    for i in range(18):
        for x, deslocamento, z in [(-5.7, 6.32, 2.96), (7, 0.85, 13.2)]:
            y = -90 + passo * i + deslocamento
            m.disco("tinta", x, y, z - 0.2, 1.64, z + 0.08, 12)
            m.aro("bronze", (x, y, z + 0.08), 1.75, 0.28, 12)

    with m.eixo((-74, 0, 2.96)):
        # Capa interna serigrafada com sol, serra e reflexo na água.
        m.texto("marfim", "CADERNO", 0, 75, 0, 82, 11)
        m.texto("açafrão", "DE VIAGEM", 0, 59, 0, 92, 10)
        m.disco("açafrão", 0, 14, 0, 25, 0.16, 56)
        for lado in (-1, 1):
            for j in range(4):
                m.placa("laranja", lado * (35 + j * 1.4), 25 - j * 6, 0, 12 + j * 2, 1.2, 0.16)
        m.recorte(
            "água", [(-50, -20), (50, -20), (50, 0), (27, 21), (0, 0), (-19, 11), (-50, -11)], 0, 0.27
        )
        m.recorte(
            "lona", [(-50, -18), (50, -18), (50, -13), (26, 1), (8, -8), (-24, 19), (-50, -4)], 0, 0.38
        )
        for i in range(6):
            m.placa("água", 0, -17 - i * 4, 0, 96 - i * 4, 1.5, 0.48)
            m.placa("açafrão", sin(i) * 3, -17 - i * 4, 0.41, 21 - i * 2, 1.8, 0.6)
        m.texto("marfim", "S É R I E   /   0 2", 0, -50, 0, 44, 4)
        m.placa("água", 0, -73, 0, 70, 0.72, 0.23)
        m.placa("açafrão", 0, -73, 0.15, 5, 5, 0.42, pi / 4)
    with m.eixo((74, 0, 13.2)):
        m.placa("laranja", -47, 0, 0, 0.52, 178, 0.1)
        for j in range(18):
            m.placa("pauta", 2, 61 - 8.5 * j, 0, 112, 0.43, 0.09)
        m.texto("lona", "Roteiro", -15, 78, 0, 50, 14)
        m.texto("laranja", "07  /  04", 38, 78, 0, 33, 7)
        m.placa("água", 2, 66, 0, 112, 1.2, 0.16)
        for j, (texto, w) in enumerate(
            [
                ("07h42   Trem para o Rio", 88),
                ("12h30   Almoço no cais", 86),
                ("16h00   Barco até a ilha", 88),
            ]
        ):
            y = 48 - 17 * j
            m.placa("água", -39, y, 0, 6.8, 6.8, 0.17, raio=1)
            m.placa("papel", -39, y, 0.1, 5.3, 5.3, 0.27, raio=0.6)
            if j < 2:
                m.placa("laranja", -40.3, y - 0.8, 0, 4.5, 1.05, 0.4, -0.8)
                m.placa("laranja", -36.3, y + 0.8, 0, 9.8, 1.1, 0.41, 0.88)
            inicio = len(m.vertices)
            m.texto("tinta", texto, -30 + w / 2, y, 0.07, w, 6.45, 0.012 * (-1) ** j)
            for i in range(inicio, len(m.vertices)):
                x, b, h = m.vertices[i]
                m.vertices[i] = (x + (b - y) * 0.19, b + 0.14 * sin(x / 10), h)
        # Bilhete serrilhado guardado na última página.
        with m.eixo((3, -45, 0), -0.12):
            m.placa("corte", 0, 0, 0, 104, 50, 0.7, raio=2)
            m.placa("marfim", 0, 0, 0.7, 102, 48, 0.87, raio=1.7)
            m.placa("laranja", -11, 12, 0.8, 72, 14, 1.07)
            m.texto("papel", "EXPRESSO", -11, 12, 1.07, 52, 7)
            m.texto("lona", "SÃO PAULO   /   RIO", -11, -6, 0.88, 65, 7.4)
            m.texto("tinta", "IDA    •    2ª CLASSE", -11, -16, 0.87, 46, 4.2)
            for i in range(10):
                m.disco("corte", 30, -22.5 + 5 * i, 0.82, 0.88, 1.03, 10)
            m.texto("laranja", "0742", 40, 0, 0.89, 31, 10, -pi / 2)
            for x in (-1, 1):
                for i in range(11):
                    m.disco("corte", x * 51, -20 + 4 * i, 0.86, 1.04, 1.08, 10)


def caneta(m):
    # A tampa encaixada atrás e o anel entre o corpo e a seção assentam no mesmo plano.
    apoio = 7.55
    with m.eixo((0, 0, apoio), pi / 2, "Y"):
        m.torno(
            "laca",
            [
                (-55, 4.7),
                (-54.7, 5.1),
                (-53.1, 5.1),
                (-51, 4.75),
                (-45, 4.4),
                (-40, 4.55),
                (-32, 5.6),
                (-31, 6),
                (-27, 6.45),
                (36, 6.45),
            ],
            64,
        )
        m.torno("dourado", [(-54.9, 5), (-54.7, 5.31), (-53.4, 5.31), (-53.2, 5.09)])
        m.torno(
            "latão",
            [
                (-32.4, 5.6),
                (-32, 6.4),
                (-31, 7.3),
                (-30.4, apoio),
                (-29, apoio),
                (-28.4, 7.25),
                (-28, 6.38),
            ],
            64,
        )
        for x in (-26.5, -24.9, 15, 16.7):
            m.torno("dourado", [(x, 6.41), (x + 0.1, 6.69), (x + 0.65, 6.69), (x + 0.8, 6.4)])
        m.torno(
            "laca",
            [(20, 6.4), (20.7, 7.25), (22, 7.4), (66, 7.39), (70, 7.19), (72, 6.8), (74, 6.05), (75, 5.2)],
            64,
        )
        for x in (21.3, 25.4):
            m.torno("dourado", [(x, 7.38), (x + 0.21, apoio), (x + 0.95, apoio), (x + 1.16, 7.39)], 64)
        m.torno("safira", [(22.65, 7.41), (25.3, 7.41)], 64)
        m.torno("latão", [(67, 7.22), (67.35, 7.46), (69.7, 7.46), (70.3, 7.18)], 64)
        m.torno("dourado", [(74.3, 5.5), (74.8, 5.8), (76.2, 5.65), (76.8, 5)], 48)
        m.torno("safira", [(76.5, 4.9), (77.5, 4.8), (78.2, 4.3), (78.7, 3.4), (79, 1.6)], 48)
    with m.eixo((0, 0, apoio), 0.61, "X"):
        # Pena de ouro abaulada sobre o alimentador de ebonite.
        m.fio("baquelite", [(-71.4, 0, 0.45), (-64, 0, -0.1), (-54, 0, -0.1)], 1.95, 16)
        for j in range(10):
            with m.eixo((-68 + j * 1.24, 0, -0.04), pi / 2, "Y"):
                m.disco("baquelite", 0, 0, 0, 2.27 + j * 0.07, 0.55, 16)
        aneis = []
        for x, w, h, f in [
            (-79, 0.37, 2.9, 0.07),
            (-78.5, 0.64, 3, 0.1),
            (-76, 1.1, 3.15, 0.19),
            (-72, 2.35, 3.28, 0.59),
            (-68, 4.3, 3.5, 1.7),
            (-66.5, 5.1, 3.57, 2.1),
            (-65.3, 5.15, 3.59, 2.28),
            (-61, 4.38, 3.72, 2.4),
            (-55, 4.22, 3.76, 2.79),
            (-54, 4.15, 3.75, 2.7),
        ]:
            # Cada seção inclui a barriga e o dorso da lâmina.
            aneis.append(
                [
                    (x, w * i / 8, h - f * (i / 8) ** 2 + d)
                    for d in (-0.38, 0)
                    for i in (range(-8, 9) if d < 0 else range(8, -9, -1))
                ]
            )
        m.perfis("dourado", aneis)
        m.fio("tinta", [(-79, 0, 2.91), (-76, 0, 3.15), (-72, 0, 3.29), (-66, 0, 3.62)], 0.096, 8)
        m.disco("tinta", -66, 0, 3.38, 0.68, 3.69, 18)
        m.aro("bronze", (-66, 0, 3.61), 0.74, 0.10, 20)
        for lado in (-1, 1):
            m.fio(
                "bronze",
                [
                    (-73, 1.14 * lado, 3.03),
                    (-70, 2.59 * lado, 2.72),
                    (-66, 4.13 * lado, 2.17),
                    (-60, 3.51 * lado, 2.18),
                    (-56, 3.3 * lado, 2.1),
                ],
                0.16,
            )
        m.placa("bronze", -61, 0, 3.42, 2.15, 2.15, 3.85, pi / 4)
        m.placa("dourado", -61, 0, 3.75, 1.29, 1.29, 3.96, pi / 4)

        # Gravura assentada na curvatura do corpo.
        inicio = len(m.vertices)
        m.texto("dourado", "ÍRIS   •   BRASIL", -5, 0, 0.025, 31, 3.6)
        for i in range(inicio, len(m.vertices)):
            x, u, d = m.vertices[i]
            m.vertices[i] = (x, (6.45 + d) * sin(u / 6.45), (6.45 + d) * cos(u / 6.45))
        # Presilha em chapa curva com terminal polido.
        m.perfis(
            "latão",
            [
                [(x, w * cos(tau * j / 16), h + e * sin(tau * j / 16)) for j in range(16)]
                for x, w, h, e in [
                    (30, 0.4, 8.3, 0.35),
                    (30.5, 1.35, 8.5, 0.77),
                    (31.6, 1.7, 8.6, 1.2),
                    (33.6, 1.65, 8.9, 0.73),
                    (45, 1.53, 9.9, 0.58),
                    (63, 2.26, 10.4, 0.85),
                    (67, 2.55, 10.2, 1.19),
                    (69, 2.39, 9.25, 2.28),
                    (70, 1.9, 8.4, 1.48),
                ]
            ],
        )
        m.fio("dourado", [(35, 0, 9.65), (45, 0, 10.45), (63, 0, 11.18), (66, 0, 11.24)], 0.19, 8)


def construir(chave):
    gerador, nome = {
        "despertador": (despertador, "Despertador Aurora"),
        "mala": (mala, "Mala de viagem 0742"),
        "caderno": (caderno, "Caderno de viagem"),
        "caneta": (caneta, "Caneta-tinteiro Íris"),
    }[chave]
    m = Oficina()
    gerador(m)
    x, y, z = zip(*m.vertices)
    cx, cy = (min(x) + max(x)) / 2, (min(y) + max(y)) / 2
    if abs(min(z)) > 0.001:
        raise ValueError(f"Apoio incorreto em {chave}: {min(z)} mm")
    m.vertices = [(u - cx, v - cy, max(h, 0)) for u, v, h in m.vertices]
    paleta = {}
    for cor, _ in m.acabamentos:
        if cor not in paleta:
            mat = acabamento(cor, *CORES[cor])
            mat.name = nome + " · " + cor
            paleta[cor] = mat
    componente = SimpleNamespace()
    m.aplicar(componente, nome, paleta)
    componente.data.name = nome
    obj = bpy.data.objects.new(nome, componente.data)
    bpy.context.scene.collection.objects.link(obj)
    return obj
