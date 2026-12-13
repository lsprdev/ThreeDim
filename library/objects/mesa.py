"""Marcenaria e ferragens da luminária no Blender. A textura da madeira fica dentro do GLB."""

from math import cos, pi, sin, tau

import bpy
import numpy as np
from acabamento import Lote, acabamento
from mathutils import Vector


def madeira(mesa):
    # Uma única folha de nogueira. O desenho das fibras continua ao longo das gavetas.
    rng = np.random.default_rng(742)
    y, x = np.mgrid[0:512, 0:768]
    campo = y + 2.5 * np.sin(x * 0.018 + y * 0.061) + 5 * np.sin(x * 0.009 - y * 0.027)
    for u, v in ((106, 119), (697, 342), (424, 480)):
        dy = y - v
        campo -= 0.78 * dy * np.exp(-(((x - u) / 72) ** 2) - (dy / 24) ** 2)
    tom = 0.92 + 0.05 * np.sin(campo * 0.19 + x * 0.012) - 0.11 * (0.5 + 0.5 * np.cos(campo * 0.72)) ** 8
    for passo, peso in [(28, 0.06), (9, 0.043), (3, 0.05), (1, 0.06)]:
        linhas = np.arange(-24, 560, passo)
        tom += np.interp(campo, linhas, rng.normal(0, peso, len(linhas)))
    pixels = np.ones((512, 768, 4), dtype=np.float32)
    pixels[:, :, :3] = np.clip(
        tom[:, :, None] * [0.58, 0.35, 0.215] + rng.normal(0, 0.012, (512, 768, 1)), 0, 1
    )
    tex = bpy.data.images.new("Nogueira · lâmina", 768, 512, alpha=False)
    tex.pixels.foreach_set(pixels.ravel())
    tex.update()
    tex.pack()
    material = acabamento("Nogueira acetinada", "845331", 0.48)
    tree = material.node_tree
    node = tree.nodes.new("ShaderNodeTexImage")
    node.image = tex
    node.location = (-540, 250)
    tree.links.new(node.outputs["Color"], tree.nodes["Principled BSDF"].inputs["Base Color"])
    for o in mesa.children:
        if o.name.split(".")[0] != "madeira":
            continue
        o.data.materials[0] = material
        uv = o.data.uv_layers.new()
        for face in o.data.polygons:
            for i in face.loop_indices:
                a, b, c = o.data.vertices[o.data.loops[i].vertex_index].co + o.location
                u = (b - 0.81) if abs(face.normal.x) > 0.5 else a
                v = (b - 0.81) if abs(face.normal.z) > 0.5 else c - 0.4
                uv.data[i].uv = (0.5 + u / 2.3, 0.5 + v / 1.02)


def luminaria(latao, preto):
    ferro = bpy.data.materials["ferro"]
    aco = bpy.data.materials["metal"]
    lote = Lote()
    # Eixo passante e buchas dos braços. As molas ligam os dois pinos transversais.
    a, b, c = Vector((-798, 1036, 824)), Vector((-976, 1064, 1198)), Vector((-669, 919, 1556))

    def eixo(p, r):
        x, y, z = p
        lote.pino(ferro, (x - 54, y, z), (x + 54, y, z), r, 24)
        for lado in (-1, 1):
            lote.pino(latao, (x + 51 * lado, y, z), (x + 58 * lado, y, z), r + 2, 24)
            lote.pino(aco, (x + 58 * lado, y, z), (x + 61 * lado, y, z), r * 0.7, 6)
            lote.pino(preto, (x + 61 * lado, y, z), (x + 61.6 * lado, y, z), r * 0.28, 6)

    eixo(b, 16)
    eixo(c, 13)
    p = a.lerp(b, 0.7)
    q = b.lerp(c, 0.24)
    eixo(p, 6)
    eixo(q, 6)
    v = (q - p).normalized()
    u = v.orthogonal().normalized()
    w = v.cross(u)
    for lado in (-1, 1):
        antes = p
        for i in range(146):
            k = i / 145
            t = 13 * tau * k
            pos = (
                p.lerp(q, k)
                + Vector((19 * lado, 0, 0))
                + min(1, k * 12, (1 - k) * 12) * 8 * (u * cos(t) + w * sin(t))
            )
            if i:
                lote.pino(aco, antes, pos, 1.45, 6)
            antes = pos
    lote.pino(latao, (-798, 1036, 830), (-798, 1036, 845), 62, 48)
    # Botão de baquelite e escala da base.
    for z, h, r, material in [
        (800, 19, 24, preto),
        (819, 3, 21, latao),
        (822, 14, 16, preto),
        (836, 1, 14, aco),
    ]:
        lote.pino(material, (-798, 927, z), (-798, 927, z + h), r, 32)
    lote.caixa(latao, (-798, 919, 837), (2, 10, 0.8))
    for i in range(12):
        t = i * pi / 11
        x, y = -798 + 30 * cos(t), 927 - 30 * sin(t)
        lote.pino(latao, (x, y, 798), (x, y, 813 - abs(sin(t)) * 9), 1.6, 8)
    lote.ligar("Luminária · tensionadores", bpy.data.objects["Mesa de investigação"])
    cabeca = Lote()
    cabeca.pino(latao, (0, 0, -164), (0, 0, -159), 189, 64)
    for i in range(20):
        u = cos(i * tau / 20)
        v = sin(i * tau / 20)
        cabeca.pino(ferro, (57 * u, 57 * v, 38), (62 * u, 62 * v, 45), 4, 12)
    cabeca.pino(ferro, (0, 0, 104), (0, 0, 120), 28, 32)
    for z in (110, 115):
        cabeca.pino(aco, (0, 0, z), (0, 0, z + 2), 29, 32)
    cabeca.ligar("Luminária · soquete e rebordo", bpy.data.objects["Cúpula"])


def detalhar():
    mesa = bpy.data.objects["Mesa de investigação"]
    madeira(mesa)
    latao = bpy.data.materials["latão"]
    preto = bpy.data.materials["junta"]
    fio = acabamento("Linha encerada", "B27E56", 0.87)
    lote = Lote()
    for lado in (-1, 1):
        for i in range(-49, 50):
            lote.caixa(fio, (11.3 * i, 697 + 290 * lado, 772), (7.4, 0.95, 0.43))
        for i in range(-25, 26):
            lote.caixa(fio, (561 * lado, 697 + 11.3 * i, 772), (0.95, 7.4, 0.43))
        for j in range(3):
            z = 118 + 207 * j
            x = lado * 841
            for delta in (-52, 52):
                u = x + delta
                lote.pino(preto, (u, 337, z + 26), (u, 335, z + 26), 6)
                lote.pino(latao, (u, 335, z + 26), (u, 333, z + 26), 4)
                lote.caixa(preto, (u, 333, z + 26), (5, 0.55, 1.1))
            lote.pino(latao, (x, 358, z - 21), (x, 354, z - 21), 14, 24)
            lote.pino(preto, (x, 355, z - 19), (x, 353, z - 19), 4.3)
            lote.caixa(preto, (x, 353.6, z - 24), (4, 0.7, 10))
    lote.ligar("Marcenaria · ferragens e costura", mesa)
    luminaria(latao, preto)
