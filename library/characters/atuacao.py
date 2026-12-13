"""Atuação a 24 fps para a hierarquia de Miguel, com o corpo voltado para +Y."""

from itertools import pairwise
from math import asin, atan2, cos, pi, sin, sqrt, tau
from pathlib import Path
from runpy import run_path
from types import SimpleNamespace

import bpy
from mathutils import Euler, Matrix, Quaternion, Vector

X, Y, Z = (1, 0, 0), (0, 1, 0), (0, 0, 1)
LADOS = (-1, 1)
CADERNO = 0.772
PAPEL = CADERNO + 0.001
PEGADA = Vector((-0.05402, 0.14265, -0.101))
CANETA = Vector((0.02, -0.65, 1)).normalized()


def rot(x=0, y=0, z=0):
    return Euler((x, y, z)).to_quaternion()


def curva(f, *pontos):
    """Interpolação cúbica monotônica. Para sem ultrapassar os extremos da trajetória."""

    def taxa(p, q):
        return (q[1] - p[1]) / (q[0] - p[0])

    def tangente(a, b):
        return 2 * a * b / (a + b) if a * b > 0 else 0

    if f <= pontos[0][0]:
        return pontos[0][1]
    for i, (p, q) in enumerate(pairwise(pontos)):
        if f == q[0]:
            return q[1]
        if f < q[0]:
            dt = q[0] - p[0]
            u = (f - p[0]) / dt
            delta = taxa(p, q)
            t0 = tangente(taxa(pontos[i - 1], p), delta) if i else 0
            t1 = tangente(delta, taxa(q, pontos[i + 2])) if i + 2 < len(pontos) else 0
            return p[1] + dt * u * (u * (3 - 2 * u) * delta + (1 - u) * ((1 - u) * t0 - u * t1))
    return pontos[-1][1]


def transicao(f, a, b):
    return curva(f, (a, 0), (b, 1))


class Corpo:
    def __init__(self, ctx):
        self.raiz = ctx["root"]
        self.tronco = ctx["body"]
        self.cabeca = ctx["head"]
        self.cena = ctx["s"]
        self.no = ctx["node"]
        self.dedo = ctx["finger_at"]
        self.resolver = ctx["solve"]
        self.pose = ctx["pose"]
        self.solas = {lado: [v.co.copy() for v in self.no("sola", lado).data.vertices] for lado in LADOS}

    def centro(self, f, quadril, tronco, olhar, giro=0):
        self.f = f
        self.quadril = Vector(quadril)
        self.giro = Quaternion(Z, giro)
        self.peito = rot(*tronco)
        self.olhar = rot(*olhar)
        self.pose(self.raiz, f, self.quadril, self.giro)
        self.pose(self.tronco, f, (0, 0, 0), self.giro.inverted() @ self.peito)
        # O pivô da malha fica no meio do crânio. Compensa o arco do pescoço na flexão.
        local = self.peito.inverted() @ self.olhar
        pescoco = Vector((0, 0.011, 0.087))
        base = Vector((0, 0.02, 0.699)) + local @ pescoco - pescoco
        self.pose(self.cabeca, f, base, local)
        self.rosto = self.peito @ base

    def segmento(self, nome, lado, inicio, fim, comprimento):
        vetor = fim - inicio
        z = vetor.normalized()
        # A direção transversal fixa evita a meia-volta da manga quando ela passa pela vertical.
        transversal = Vector((1, -0.45 * lado, 0)) if nome == "Manga" else Vector(X)
        y = z.cross(transversal).normalized()
        x = y.cross(z)
        eixo = Matrix((x, y, z)).transposed().to_quaternion()
        self.pose(self.no(nome, lado), self.f, inicio, eixo, vetor.length / comprimento)

    def perna(self, lado, y=0, altura=0, inclinacao=0, base=0.13):
        q = Quaternion(Z, -lado * 0.075) @ Quaternion(X, inclinacao)
        piso = -min((q @ v).z for v in self.solas[lado])
        # Compensa o rolamento do calcanhar e a saída pela ponta do sapato.
        ponto = -0.075 if inclinacao > 0 else 0.189
        y += ponto * (1 - cos(inclinacao)) - 0.098 * sin(inclinacao)
        pe = Vector((base * lado, y, piso + altura))
        tornozelo = self.giro.inverted() @ (pe - self.quadril)
        coxa = Vector((0.094 * lado, 0, 0))
        joelho = self.resolver(coxa, tornozelo, 0.45, 0.451, Vector((lado * 0.105, 1, 0.03)))
        self.segmento("Coxa", lado, coxa, joelho, 0.45)
        self.segmento("Perna", lado, joelho, tornozelo, 0.451)
        self.pose(self.no("Sapato", lado), self.f, tornozelo, self.giro.inverted() @ q)

    def ombro(self, lado, elevar=0):
        return self.peito @ Vector((0.202 * lado, 0, 0.453 + elevar))

    def braco(self, lado, alvo, mao, curvar, abrir=0, elevar=0, polo=None):
        inversa = self.giro.inverted()
        ombro = inversa @ self.ombro(lado, elevar)
        punho = inversa @ alvo
        direcao = Vector(polo or (lado * 0.58, -0.61, -1))
        cotovelo = self.resolver(ombro, punho, 0.317, 0.299, direcao)
        self.segmento("Manga", lado, ombro, cotovelo, 0.317)
        self.segmento("Antebraço", lado, cotovelo, punho, 0.299)
        self.pose(self.no("Mão", lado), self.f, punho, inversa @ mao)
        for j in range(4):
            i = j if lado > 0 else 3 - j
            ang = curvar[j] if isinstance(curvar, tuple) else curvar * (0.82 + 0.11 * i)
            self.pose(self.dedo(lado, j), self.f, rotation=rot(-ang, 0, (1.5 - j) * abrir))

    def descanso(self, lado):
        return self.ombro(lado) + Vector((lado * 0.074, 0.052, -0.589))

    def gesto(self, lado, alvo, forca, inclinacao, giro, dedos, abrir=0, elevar=0, polo=None, balanco=0):
        partida = rot(-1.45 + balanco) @ Quaternion(Y, lado * 1.17)
        mao = partida.slerp(rot(inclinacao, giro), forca)
        punho = self.descanso(lado).lerp(Vector(alvo), forca)
        punho.y += 0.32 * forca * (1 - forca)
        self.braco(lado, punho, mao, 0.32 + (dedos - 0.32) * forca, abrir * forca, elevar, polo)


def passos(c, corrida):
    inicio, n = (386, 16) if corrida else (361, 24)
    for i in range(n + 1):
        a = tau * i / n
        if corrida:
            altura = curva(i % 8, (0, 0.936), (2, 0.874), (5, 0.962), (6.5, 0.99), (8, 0.936))
            inclinacao = -0.235 + 0.027 * sin(2 * a)
        else:
            altura = 0.953 - 0.021 * cos(2 * a)
            inclinacao = -0.066 + 0.012 * sin(2 * a)
        c.centro(
            inicio + i,
            ((0.019 if corrida else 0.029) * sin(a), 0, altura),
            (inclinacao, -0.038 * sin(a), -(0.17 if corrida else 0.105) * cos(a - 0.18)),
            (-0.083 if corrida else -0.037, 0.012 * sin(a), -0.035 * cos(a - 0.5)),
            0.09 * cos(a),
        )
        for lado in LADOS:
            t = (i + (n // 2 if lado < 0 else 0)) % n
            if corrida:
                # Cinco quadros de apoio, voo, recolhimento do calcanhar e avanço do joelho.
                y = curva(
                    t,
                    (-1, 0.327),
                    (0, 0.23),
                    (5, -0.255),
                    (8, -0.425),
                    (11, -0.218),
                    (14, 0.279),
                    (15, 0.31),
                    (16, 0.23),
                    (17, 0.133),
                )
                z = curva(t, (5, 0), (6, 0.086), (8, 0.267), (11, 0.194), (14, 0.098), (16, 0))
                roll = curva(
                    t,
                    (0, -0.02),
                    (1, -0.025),
                    (3, -0.105),
                    (5, -0.243),
                    (6, -0.59),
                    (8, -1.05),
                    (11, -0.72),
                    (14, -0.21),
                    (16, -0.02),
                )
                b = -0.4 - 0.92 * lado * cos(a + 0.41)
                punho = c.ombro(lado) + Vector(
                    (
                        -lado * 0.046 * sin(b),
                        0.309 * sin(b) + 0.291 * cos(b),
                        -0.309 * cos(b) + 0.291 * sin(b),
                    )
                )
                c.braco(
                    lado,
                    punho,
                    rot(b + 0.06) @ Quaternion(Y, lado * 1.26),
                    1.13,
                    polo=(lado * 0.25, -0.65, -1),
                )
            else:
                y = curva(
                    t,
                    (-1, 0.308),
                    (0, 0.264),
                    (14, -0.352),
                    (15, -0.36),
                    (17, -0.275),
                    (19, -0.085),
                    (21, 0.18),
                    (23, 0.295),
                    (24, 0.264),
                    (25, 0.22),
                )
                z = curva(t, (14, 0), (15, 0.022), (17, 0.067), (19, 0.059), (21, 0.031), (24, 0))
                roll = curva(
                    t,
                    (0, 0.104),
                    (2, 0),
                    (8, 0),
                    (10, -0.048),
                    (14, -0.286),
                    (15, -0.62),
                    (17, -0.38),
                    (20, 0.08),
                    (22, 0.21),
                    (24, 0.104),
                )
                osc = -lado * cos(a - 0.12)
                dy = 0.053 + 0.245 * osc
                punho = c.ombro(lado) + Vector((lado * (0.075 - 0.032 * osc), dy, -sqrt(0.583**2 - dy**2)))
                c.braco(
                    lado, punho, rot(-1.39 + 0.47 * osc) @ Quaternion(Y, lado * 1.16), 0.32 + 0.12 * osc
                )
            c.perna(lado, y, z, roll, 0.098)


def salto(c):
    for t in range(49):
        # Do impulso à aterrissagem, a trajetória da bacia é balística por meio segundo.
        voo = 15 <= t <= 27
        u = (t - 15) / 24
        arco = 4.905 * u * (0.5 - u) if voo else 0
        altura = (
            1.037 + arco
            if voo
            else curva(
                t,
                (0, 0.979),
                (8, 0.735),
                (13, 0.89),
                (15, 1.037),
                (27, 1.037),
                (29, 0.876),
                (33, 0.737),
                (42, 0.984),
                (48, 0.979),
            )
        )
        dobrar = curva(t, (0, 0), (8, 1), (15, 0), (22, 0.08), (27, 0), (33, 0.94), (42, 0), (48, 0.04))
        c.centro(
            403 + t,
            (0, -0.125 * dobrar, altura),
            (-0.028 - 0.49 * dobrar, 0, 0),
            (-0.04 - 0.2 * dobrar + 0.115 * arco, 0, 0),
        )
        b = curva(
            t,
            (0, 0),
            (6, -0.78),
            (9, -0.2),
            (12, 0.74),
            (15, 1.81),
            (20, 2.44),
            (25, 1.85),
            (28, 1.01),
            (31, 0.12),
            (35, -0.36),
            (41, 0.26),
            (48, 0),
        )
        abrir = b / 2.44
        for lado in LADOS:
            elev = arco * (1.31 + 0.1 * lado)
            roll = curva(t, (0, 0), (9, 0), (15, -0.306), (21, -0.76), (27, -0.306), (33, 0), (48, 0))
            c.perna(lado, -arco * (0.64 + lado * 0.14), elev, roll)
            punho = c.ombro(lado) + Vector(
                (lado * (0.078 + 0.11 * max(0, abrir)), 0.557 * sin(b + 0.125), -0.557 * cos(b + 0.125))
            )
            c.braco(
                lado,
                punho,
                rot(b - 1.35) @ Quaternion(Y, lado * 1.11),
                0.24 - abrir * 0.13,
                max(0, abrir) * 0.058,
                polo=(lado * 0.61, -0.88, -0.5),
            )


def susto(c):
    for t in range(73):
        recuo = curva(
            t, (0, 0), (6, 0), (12, 1), (18, 0.65), (25, 0.76), (35, 0.6), (48, 0.49), (67, 0), (72, 0)
        )
        passo = curva(t, (8, 0), (18, 1), (44, 1), (60, 0))
        olhar = curva(t, (0, 0), (6, 0.025), (10, -0.23), (26, -0.27), (32, 0.23), (45, 0.17), (66, 0))
        c.centro(
            452 + t,
            (-0.04 * recuo, -0.144 * passo, 0.98 - 0.092 * recuo),
            (-0.04 + 0.19 * recuo, -0.07 * recuo, 0.23 * recuo),
            (-0.045 + 0.147 * recuo, -0.085 * recuo, olhar),
        )
        for lado in LADOS:
            c.perna(lado, -0.288 * passo if lado > 0 else 0, 0.065 * sin(pi * passo) if lado > 0 else 0)
            forca = curva(
                t + lado, (5, 0), (13, 1), (19, 0.88), (28, 0.91), (40, 0.78), (50, 0.58), (67, 0)
            )
            c.gesto(
                lado,
                (lado * 0.284, 0.374, 0.526 + lado * 0.064),
                forca,
                1.15,
                -0.23 * lado,
                0.037,
                0.13,
                0.04 * recuo,
                polo=(lado * 0.67, -0.1, -1),
            )


def festa(c):
    for t in range(73):
        impulso = curva(
            t, (0, 0), (7, -1), (16, 1), (24, 0.1), (34, 0.92), (42, 0.06), (51, 0.78), (65, 0), (72, 0)
        )
        virar = sin((t - 8) * tau / 34) * sin(t * pi / 72)
        c.centro(
            525 + t,
            (
                0.043 * virar,
                -0.046 * max(0, -impulso),
                0.972 + min(0, impulso) * 0.12 + max(0, impulso) * 0.048,
            ),
            (-0.078 + 0.185 * impulso, 0.07 * virar, 0.137 * virar),
            (-0.055 + 0.226 * impulso, 0.085 * virar, 0.175 * virar),
        )
        for lado in LADOS:
            c.perna(lado, 0, 0, -0.296 * max(0, impulso))
            u = t + lado * 2
            gesto = curva(u, (1, 0), (10, 1), (50, 1), (59, 0.72), (72, 0))
            alto = curva(u, (7, 0), (17, 1), (26, 0.35), (34, 0.94), (42, 0.24), (51, 0.93), (64, 0))
            c.gesto(
                lado,
                (lado * (0.27 + 0.135 * alto), 0.296 - 0.173 * alto, 0.396 + 0.528 * alto),
                gesto,
                0.77 + 0.57 * alto,
                lado * 0.8,
                1.36,
                elevar=0.037 * alto,
                polo=(lado * 0.77, -0.33, -1),
            )


def choro(c):
    for t in range(97):
        a = t * tau / 96
        enxugar = curva(t, (5, 0), (22, 1), (36, 1), (58, 0))
        soluco = sum(sin(pi * (t - i) / 8) ** 2 for i in (6, 16, 50, 59, 72) if i < t < i + 8)
        peso = 0.5 - 0.5 * cos(a)
        c.centro(
            598 + t,
            (0.023 * cos(a), 0, 0.966 - 0.021 * peso),
            (-0.149 - 0.104 * peso - 0.022 * soluco, 0.04 * sin(a), 0.048 * sin(a)),
            (-0.37 - 0.165 * peso + 0.046 * soluco, 0.063 + 0.045 * sin(a), 0.068 * sin(a)),
        )
        for lado in LADOS:
            c.perna(lado)
            if lado > 0:
                x = curva(t, (0, 0.043), (23, 0.043), (36, 0.092), (96, 0.043))
                alto = c.rosto + c.olhar @ Vector((x, 0.136 - 0.007 * transicao(t, 26, 36), -0.094))
                punho = c.descanso(lado).lerp(alto, enxugar)
                punho.y += 0.42 * enxugar * (1 - enxugar)
                mao = (rot(-1.48) @ Quaternion(Y, 1.1)).slerp(c.olhar @ rot(1.49, 0.09, 0.1), enxugar)
                c.braco(
                    lado, punho, mao, 0.46 + 0.26 * enxugar, elevar=0.013 * soluco, polo=(0.72, -0.31, -1)
                )
            else:
                c.gesto(
                    lado,
                    (-0.122, 0.282, 0.255),
                    0.27 + 0.63 * peso,
                    0.4,
                    -0.46,
                    0.64,
                    elevar=0.019 * soluco,
                )


def repouso(c, acenar):
    n = 72 if acenar else 96
    for t in range(n + 1):
        a = t * tau / n
        respirar = sin(a) + 0.2 * sin(2 * a)
        u = curva(t, (0, 0), (6, 0.08), (16, 1), (50, 1), (66, 0)) if acenar else 0
        b = sin(tau * (t - 17) / 13) * u
        c.centro(
            (889 if acenar else 792) + t,
            (0.032 * sin(a) - 0.019 * u, 0, 0.978 + 0.004 * respirar),
            (-0.053 + 0.018 * respirar, 0.036 * sin(a), 0.059 * sin(a) + 0.107 * u),
            (-0.046 + 0.044 * sin(2 * a), 0.035 * sin(a) - 0.098 * u, 0.149 * sin(a) * (1 - u)),
        )
        for lado in LADOS:
            c.perna(lado)
            if acenar and lado < 0:
                c.gesto(
                    lado,
                    (-0.338 + 0.081 * b, 0.219, 0.689 - 0.022 * b * b),
                    u,
                    1.47,
                    0.56 * b,
                    0.056,
                    0.115,
                    0.017 * u,
                    polo=(-0.66, -0.29, -1),
                )
            else:
                c.braco(
                    lado,
                    c.descanso(lado) + Vector((lado * 0.005, 0.009 * sin(a + lado), 0.005 * respirar)),
                    rot(-1.44 + 0.06 * sin(a + lado)) @ Quaternion(Y, lado * 1.12),
                    0.31 + 0.058 * sin(a + lado),
                )


def cursiva(linha):
    # Traçados originais de “Rumo” e “Norte”. Os laços preservam a volta da ponta sobre o papel.
    rumo = [
        (0, 0),
        (3, 8),
        (5, 15),
        (2, 11),
        (6, 15),
        (12, 15),
        (13, 12),
        (9, 8),
        (3, 7),
        (7, 6),
        (11, 1),
        (14, 0),
        (19, 8),
        (16, 1),
        (19, 0),
        (23, 4),
        (25, 8),
        (23, 1),
        (25, 0),
        (30, 8),
        (28, 0),
        (34, 8),
        (36, 7),
        (34, 0),
        (40, 8),
        (42, 7),
        (40, 1),
        (43, 0),
        (48, 7),
        (52, 8),
        (49, 9),
        (46, 4),
        (47, 0),
        (51, 1),
        (53, 6),
        (51, 8),
        (54, 5),
        (59, 6),
    ]
    norte = [
        (0, 0),
        (2, 6),
        (5, 15),
        (6, 6),
        (9, 0),
        (12, 10),
        (16, 16),
        (14, 11),
        (12, 3),
        (13, 0),
        (17, 2),
        (22, 8),
        (19, 8),
        (17, 3),
        (18, 0),
        (22, 1),
        (24, 6),
        (22, 8),
        (24, 5),
        (27, 5),
        (30, 9),
        (28, 1),
        (31, 7),
        (34, 6),
        (37, 7),
        (40, 14),
        (37, 3),
        (39, 0),
        (44, 2),
        (48, 7),
        (46, 8),
        (43, 5),
        (44, 1),
        (49, 0),
        (55, 4),
    ]
    guia = [
        Vector((-43 + x * 1.55, -12 - 38 * linha + 0.86 * y, 1.16))
        for x, y in (rumo if not linha else norte)
    ]
    caminho = []
    for i, (p, q) in enumerate(pairwise(guia)):
        a, b = guia[max(0, i - 1)], guia[min(i + 2, len(guia) - 1)]
        for j in range(4):
            t = j / 4
            caminho.append(
                p + 0.5 * t * ((q - a) + t * ((2 * a - 5 * p + 4 * q - b) + t * (3 * (p - q) + b - a)))
            )
    caminho.append(guia[-1])
    return caminho


def papelaria(ctx):
    """Folha e instrumento sob um único nó, oculto nas outras atuações."""
    malha = run_path(str(Path(__file__).resolve().parents[1] / "objects" / "pistas.py"))["Malha"]
    cores = {
        nome: ctx["paint"]("Escrita · " + nome, cor, aspereza, metal=metal)
        for nome, cor, aspereza, metal in [
            ("papel", "F8EBD2", 0.84, 0),
            ("pauta", "8CB0AD", 0.73, 0),
            ("marca", "AE432B", 0.53, 0),
            ("tinta", "15374B", 0.68, 0),
            ("laca", "153555", 0.24, 0.24),
            ("latão", "EAB66A", 0.23, 0.78),
        ]
    }
    grupo = bpy.data.objects.new("Escrita", None)
    ctx["s"].collection.objects.link(grupo)
    grupo.parent = ctx["root"]
    grupo.location = (0, 0.548 + 0.118, CADERNO - 0.581)
    for f, k in ((1, 1e-6), (694, 1e-6), (695, 1), (791, 1), (792, 1e-6), (961, 1e-6)):
        grupo.scale = (k, k, k)
        grupo.keyframe_insert(data_path="scale", frame=f)

    def ligar(m, nome):
        destino = SimpleNamespace()
        m.aplicar(destino, nome, cores)
        destino.data.name = nome
        obj = bpy.data.objects.new(nome, destino.data)
        ctx["s"].collection.objects.link(obj)
        obj.parent = grupo
        return obj

    folha = malha()
    folha.placa("papel", 0, 0, 0, 242, 270, 1, raio=1)
    folha.placa("tinta", -55, 101, 1, 95, 30, 1.24)
    folha.texto("papel", "NOTAS", -55, 101, 1.24, 71, 14)
    folha.texto("tinta", "CADERNO DE CAMPO", 53, 107, 1, 92, 6)
    folha.texto("marca", "Nº  07", 73, 94, 1, 46, 8)
    folha.placa("tinta", 0, 77, 1, 208, 1.35, 1.14)
    folha.placa("marca", -72, -20, 1, 0.67, 187, 1.08)
    for j in range(10):
        folha.placa("pauta", 0, 61 - 19 * j, 1, 208, 0.45, 1.07)
    folha.texto("tinta", "Estação Central", -17, 51, 1, 94, 10)
    folha.texto("marca", "23h17", 78, 51, 1, 38, 10)
    folha.texto("tinta", "Trem   /   plataforma 3", -8, 32, 1, 111, 8)
    ligar(folha, "Folha pautada")
    instrumento = malha()
    instrumento.torno("latão", [(0, 0.36), (1.8, 1.08), (11, 4.6), (13, 4.92)], 24)
    instrumento.torno("laca", [(13, 4.92), (14, 5.15), (151, 5.15), (152, 4.92)], 32)
    for a, b in ((16, 17.5), (19, 20), (126, 129), (147, 152)):
        instrumento.torno("latão", [(a, 5.11), (a + 0.19, 5.36), (b - 0.19, 5.36), (b, 5.11)], 32)
    instrumento.torno("latão", [(151.8, 4.8), (155, 4.2), (155.7, 3.8)], 24)
    caneta = ligar(instrumento, "Caneta")
    trechos = []
    for linha in (0, 1):
        caminho = cursiva(linha)
        pontos = [caminho[round(j * (len(caminho) - 1) / 30)] for j in range(31)]
        tinta = malha()
        for j, (p, q) in enumerate(pairwise(caminho)):
            meio = (p + q) / 2
            d = q - p
            tinta.placa(
                "tinta",
                meio.x,
                meio.y,
                1.0,
                d.length + 0.48,
                1.12 + 0.20 * sin(j * 0.24),
                1.19 + j * 0.0003,
                atan2(d.y, d.x),
            )
        if linha:
            tinta.placa("tinta", 16, -42, 1, 12, 1.05, 1.18, 0.07)
        ligar(tinta, f"Anotação {linha + 1}")
        # Uma janela cor de papel recua seguindo a aproximação da ponta.
        capa = malha()
        capa.placa("papel", -54, 0, 1.03, 108, 17.6, 1.44)
        janela = ligar(capa, f"Revelar linha {linha + 1}")
        janela.location = (0.061, (-5.5 - 38 * linha) / 1000, 0)
        trechos.append((pontos, janela))
    return caneta, trechos


def escrever(c, ctx):
    caneta, trechos = papelaria(ctx)
    centro = Vector((0, 0.548, CADERNO))
    espera = Vector((-37, 6, 16))
    for i in range(97):
        a = tau * i / 96
        inicio = espera
        for linha, (pontos, capa) in enumerate(trechos):
            j = i - (7 + linha * 44)
            pos = pontos[max(0, min(30, j))]
            x = max(p.x for p in pontos[: max(0, j) + 1]) if j < 30 else 61
            capa.scale.x = 1 if i == 96 or j < 0 else max(1e-5, (61 - x) / 108)
            capa.keyframe_insert(data_path="scale", frame=695 + i)
            if j >= 0:
                inicio = pos.copy()
            if linha == 0 and 37 < i < 51:
                u = (i - 37) / 14
                inicio = pontos[-1].lerp(trechos[1][0][0], transicao(u, 0, 1))
                inicio.z += 23 * sin(pi * u)
        if i < 7:
            inicio = espera.lerp(trechos[0][0][0], transicao(i, 0, 7))
        if i > 81:
            u = (i - 81) / 15
            inicio = trechos[1][0][-1].lerp(espera, transicao(u, 0, 1))
            inicio.z += 18 * sin(pi * u)
        ponta = centro + inicio / 1000
        c.centro(
            695 + i,
            (0, -0.118, 0.581),
            (-0.323 - 0.017 * sin(a), 0.023 + 0.3 * ponta.x, -0.045 + 0.028 * sin(a)),
            (-0.712 + 0.04 * cos(a), 0.056, -1.92 * ponta.x),
        )
        for lado in LADOS:
            c.perna(lado, 0.264 if lado > 0 else 0.182, base=0.131)
        mao = (
            Quaternion(Z, 0.482 - 0.9 * ponta.x)
            @ Quaternion(X, 0.165 + 0.012 * sin(12 * a))
            @ Quaternion(Y, 0.12 + 0.021 * cos(8 * a))
        )
        punho = ponta - mao @ PEGADA
        # O cotovelo abre para que a manga passe por cima do tampo.
        c.braco(
            1, punho - c.quadril, mao, (0.805, 0.927, 1.028, 1.135), abrir=0.064, polo=(1.42, -0.24, -1)
        )
        c.pose(caneta, 695 + i, inicio / 1000, mao @ CANETA.to_track_quat("Z", "Y"))
        # A outra mão segura a margem. A polpa dos quatro dedos repousa sobre o papel.
        apoio = Vector((-0.125, 0.334, 0.844))
        inclinar = 0.18
        angulos = []
        for j in range(4):
            tamanho = max(o.location.y for o in c.dedo(-1, j).children)
            h = apoio.z - 0.082 * sin(inclinar) - 0.006 * cos(inclinar) - PAPEL - 0.009
            angulos.append(asin(h / sqrt(tamanho**2 + 0.013**2)) - atan2(0.013, tamanho) - inclinar)
        c.braco(-1, apoio - c.quadril, rot(-inclinar, 0, -0.33), tuple(angulos))


def virada(c, ctx):
    # Na passagem pela quina, transfira o peso para o pé já plantado, abra espaço
    # para a coxa em balanço e alinhe a bacia com a cadeira antes de baixar.
    for f in range(95, 143):
        c.cena.frame_set(f)
        peso = curva(f, (95, 0), (106, 0.045), (111, 0.027), (117, 0))
        recuo = curva(
            f, (95, 0), (102, 0.052), (108, 0.107), (117, 0.091), (126, 0.096), (132, 0.073), (142, 0)
        )
        erguer = curva(f, (95, 0), (101, 0.002), (106, 0.008), (116, 0.021), (125, 0.009), (132, 0))
        c.pose(c.raiz, f, c.raiz.location + Vector((peso, -recuo, erguer)))
        # As metas dos tornozelos estão no espaço da sala e não mudam com a bacia.
        for lado in LADOS:
            ctx["adjust"](f, lado)


def cadeira(c, ctx):
    # Ajustamos só o que fica acima da cintura. O botão, a polpa dos dedos e
    # o assento continuam com os mesmos alvos medidos na sequência de 360 quadros.
    for f in [*range(119, 164), *range(233, 361)]:
        c.cena.frame_set(f)
        corpo = c.tronco.rotation_quaternion.copy()
        cabeca = c.cabeca.rotation_quaternion.copy()
        if f < 164:
            impacto = curva(f, (119, 0), (132, 0.063), (143, 0), (152, 0.058), (158, -0.021), (163, 0))
            novo = corpo @ rot(-impacto, 0.18 * impacto)
            rosto = cabeca @ rot(0.46 * impacto, 0, -0.4 * impacto)
        else:
            a = tau * (f - 240) / 120
            u = transicao(f, 233, 240)
            novo = corpo.slerp(rot(-0.193 - 0.029 * sin(a), 0.014 * sin(2 * a), 0.024 * cos(a)), u)
            teclado = curva(
                f, (240, 0), (249, 1), (269, 1), (282, 0), (302, 0), (318, 0.63), (329, 0.63), (342, 0)
            )
            rosto = cabeca.slerp(
                rot(-0.033 - 0.31 * teclado, 0.018 * cos(a), 0.038 * sin(a) - 0.049 * sin(3 * a)), u
            )
        c.pose(c.tronco, f, rotation=novo)
        c.pose(c.cabeca, f, rotation=rosto)
        for lado in LADOS:
            manga = c.no("Manga", lado)
            ombro = novo @ Vector((0.202 * lado, 0, 0.453))
            pulso = c.no("Mão", lado).location.copy()
            cotovelo = c.resolver(ombro, pulso, 0.317, 0.299, Vector((lado * 0.41, -0.347, -1)))
            ctx["limb"](ombro, cotovelo, pulso, manga, c.no("Antebraço", lado), 0.317, 0.299, f)


def animar(ctx):
    c = Corpo(ctx)
    c.cena.frame_end = 961
    virada(c, ctx)
    cadeira(c, ctx)
    passos(c, False)
    passos(c, True)
    salto(c)
    susto(c)
    festa(c)
    choro(c)
    escrever(c, ctx)
    repouso(c, False)
    repouso(c, True)
    # A mesma interpolação linear do GLB evita que a curva Bézier passe do limite do piso.
    for obj in (c.raiz, *c.raiz.children_recursive):
        if not obj.animation_data or not obj.animation_data.action:
            continue
        for camada in obj.animation_data.action.layers:
            for faixa in camada.strips:
                for canais in faixa.channelbags:
                    for curva_obj in canais.fcurves:
                        for ponto in curva_obj.keyframe_points:
                            if ponto.co.x >= 361:
                                ponto.interpolation = "LINEAR"
    c.cena.frame_set(1)
