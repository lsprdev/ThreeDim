"""Teclado Órbita 71. Peças pequenas em milímetros, com origem no centro de cada tampa."""

from math import cos, pi, sin

import bpy
from acabamento import Lote, acabamento


def tampa(mat, espaco):
    # Seções de uma tampa de injeção com saia larga, cantos arredondados e topo plano.
    largura = 80.5 if espaco else 15
    alto = 12 if espaco else 11.5
    pontos = []
    faces = []
    n = 16
    for j, (z, recuo, raio) in enumerate(
        [
            (-10.5, 0.9, 2.4),
            (-9.5, 0, 2.8),
            (-7.8, 0, 2.8),
            (alto - 2.4, 2.1, 3),
            (alto - 0.75, 2.85, 2.7),
            (alto - 0.16, 3.65, 2.1),
            (alto, 4.4, 1.65),
        ]
    ):
        for i, (sx, sy) in enumerate(((1, 1), (-1, 1), (-1, -1), (1, -1))):
            for k in range(4):
                a = i * pi / 2 + k * pi / 6
                pontos.append(
                    (
                        (largura - recuo - raio) * sx + raio * cos(a),
                        (14.5 - recuo - raio) * sy + raio * sin(a),
                        z,
                    )
                )
        if j:
            for i in range(n):
                l = n * (j - 1) + i
                r = n * (j - 1) + (i + 1) % n
                faces.append((l, r, r + n, l + n))
    faces.extend([range(n - 1, -1, -1), range(len(pontos) - n, len(pontos))])
    lote = Lote()
    lote.incluir(mat, pontos, faces)
    m = lote.malha("Órbita · Tampa")
    for poly in list(m.polygons)[:-2]:
        poly.use_smooth = True
    return m


def seta(lote, tinta, ang, y=0):
    k = 0.68 if y else 1
    pontos = [(-6, -0.92), (0.9, -0.92), (0.9, -3.95), (6, 0), (0.9, 3.95), (0.9, 0.92), (-6, 0.92)]
    lote.incluir(
        tinta,
        [
            (k * (u * cos(ang) - v * sin(ang)), y + k * (v * cos(ang) + u * sin(ang)), 11.55)
            for u, v in pontos
        ],
        [range(len(pontos))],
    )


# Cinco fileiras ortogonais. As seis posições animadas da terceira fileira são do rig de Miguel.
FILEIRAS = [
    [
        "CTRL",
        "FN",
        "ALT",
        "INÍC",
        "FIM",
        None,
        None,
        "ESPAÇO",
        None,
        None,
        "ALT GR",
        "CTRL",
        "ESQ",
        "BAIXO",
        "DIR",
    ],
    ["SHIFT", *"ZXCVBNM", ",<", ".>", ";:", "/?", "PAUSA", "CIMA", "SHIFT"],
    ["FIXA", *"ASDFGHJKLÇ", "~^", "'\"", "\\|", "ENTER"],
    ["TAB", *"QWERTYUIOP", "´\x60", "[{", "]}", "DEL"],
    ["ESC", "1!", "2@", "3#", "4$", "5%", "6¨", "7&", "8*", "9(", "0)", "-_", "=+", "VOLTAR", "INS"],
]


def legenda(codigo, tinta, contraste):
    lote = Lote()
    setas = {"ESQ": pi, "DIR": 0, "CIMA": pi / 2, "BAIXO": -pi / 2, "VOLTAR": pi}
    if codigo in setas:
        seta(lote, tinta, setas[codigo])
    elif codigo == "ESPAÇO":
        lote.caixa(tinta, (0, 0, 12), (19, 0.85, 0.12))
        for x in (-9.1, 9.1):
            lote.caixa(tinta, (x, 1.5, 12), (0.8, 3, 0.12))
    elif len(codigo) == 1:
        lote.texto(tinta, codigo, 0, 0, 11.55, 10.6 if codigo == "Ç" else 9.6, 12)
        if codigo in ("F", "J"):
            lote.caixa(contraste, (0, -7.7, 11.63), (6, 1, 0.32))
    elif len(codigo) == 2 and codigo != "FN":
        for i, c in enumerate(codigo):
            pequeno = c in ".,;'\"~^\x60´¨-_:"
            lote.texto(
                tinta if not i else contraste,
                c,
                -4.3 if not i else 4.4,
                -3.1 if not i else 4.3,
                11.55,
                4.1 if pequeno else (6 if i else 8),
                7.2,
            )
    else:
        duo = codigo in ("FIXA", "ENTER", "TAB", "SHIFT")
        lote.texto(tinta, codigo, 0, -4 if duo else 0, 11.55, 4.6, 18.8)
        if codigo == "FIXA":
            lote.pino(contraste, (0, 4, 11.42), (0, 4, 11.65), 1.65)
        elif duo:
            seta(lote, tinta, {"ENTER": pi, "TAB": 0, "SHIFT": pi / 2}[codigo], 3.8)
    return lote


def detalhar():
    scene = bpy.context.scene
    scene.frame_set(1)
    mesa = scene.objects["Mesa de investigação"]
    base = scene.objects["baquelite.002"]
    teclas = [o for o in mesa.children if o.name.split(".")[0] in ("tecla", "aço")]
    preto = acabamento("Petróleo", "182936")
    claro = acabamento("Marfim", "E7D6AF")
    rubro = acabamento("Sinal", "AC3524", 0.36)
    azul = acabamento("Ardósia", "364E5B")
    ouro = acabamento("Laranja", "FFAD56", 0.44)
    branco = acabamento("Osso", "FFF4D9", 0.59)
    led = acabamento("Piloto", "FF7732", 0.3, 0, 1.2)
    metal = bpy.data.materials["latão"]
    borracha = bpy.data.materials["junta"]
    jogos = {}
    usadas = set()
    for key in teclas:
        col = round(key.location.x / 0.033) + 7
        row = round((key.location.y - 0.390) / 0.032)
        codigo = FILEIRAS[row][col]
        if not codigo or (row, col) in usadas:
            raise ValueError("Tecla sobreposta ou fora da matriz.")
        usadas.add((row, col))
        for child in key.children:
            if child.data.materials[0].name != "papel":
                raise ValueError("Confira o detalhe anterior da tecla.")
            bpy.data.objects.remove(child, do_unlink=True)
        acento = codigo in ("ESC", "ENTER")
        mat = (
            rubro
            if acento
            else (
                claro
                if row == 4 or codigo == "ESPAÇO"
                else azul
                if col in (0, 14) or row == 0 or codigo in ("CIMA", "PAUSA")
                else preto
            )
        )
        tipo = (mat, codigo == "ESPAÇO")
        if tipo not in jogos:
            jogos[tipo] = tampa(*tipo)
        key.modifiers.clear()
        key.data = jogos[tipo]
        key.name = f"Tecla_{row}_{col:02}"
        key["inscrição"] = codigo
        legenda(codigo, preto if mat == claro else branco, rubro if mat == claro else ouro).ligar(
            f"Tipo_{row}_{col:02}_{codigo}", key
        )
    if len(usadas) != 71:
        raise ValueError("O teclado precisa de 71 tampas.")
    # O couro termina antes da primeira fileira. As sapatas dianteiras descem até a madeira.
    lote = Lote()
    for lado in (-1, 1):
        x = lado * 219
        lote.pino(borracha, (x, -69, -32), (x, -69, -15), 9, 20, 11)
        lote.pino(borracha, (x, 63, -17), (x, 63, -15), 10, 20)
        for y in (-70, 70):
            u = lado * 254
            lote.pino(metal, (u, y, 15), (u, y, 16.5), 3.6, 20)
            lote.caixa(borracha, (u, y, 16.55), (5, 0.8, 0.15), 0.57 * lado)
        lote.caixa(borracha, (lado * 265.65, 0, -4), (1.2, 154, 1.5))
    lote.caixa(borracha, (0, -86.75, -4), (514, 1.3, 1.5))
    lote.caixa(borracha, (0, 86.75, -4), (514, 1.3, 1.5))
    lote.caixa(metal, (-190, -87, 4), (110, 1, 12))
    lote.caixa(preto, (-190, -87.6, 4), (108, 0.4, 10.6))
    lote.texto(branco, "Ó R B I T A    /   7 1", -190, -87.9, 4, 7.6, 86, frente=True)
    for i in range(3):
        x = 224 - i * 12
        lote.pino(preto, (x, -86, 3), (x, -87.6, 3), 3.5)
        lote.pino(led if i == 0 else metal, (x, -87.6, 3), (x, -88.2, 3), 2.2)
    # A tomada de cinco pinos fica no painel traseiro. O teclado avulso não leva um fio solto.
    lote.pino(metal, (-165, 86, 2), (-165, 88, 2), 7, 24)
    lote.pino(borracha, (-165, 88, 2), (-165, 88.4, 2), 5.8, 24)
    for j in range(5):
        a = pi * j / 4
        u, z = -165 + 3.8 * cos(a), 2 + 3.8 * sin(a)
        lote.pino(metal, (u, 88.35, z), (u, 88.65, z), 0.75, 10)
    lote.ligar("Órbita · Painel e suportes", base)
