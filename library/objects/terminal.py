"""Acabamento do terminal do escritório na cópia de trabalho do Blender."""

from math import cos, pi, sin, tau

import bpy

PREFIXO = "CRT · "


def material(nome, cor, aspereza=0.45, metal=0, luz=0):
    mat = bpy.data.materials.new(PREFIXO + nome)
    rgb = tuple((v / 255) ** 2.2 for v in bytes.fromhex(cor)) + (1,)
    mat.diffuse_color = rgb
    if not mat.use_nodes:
        mat.use_nodes = True
    shader = mat.node_tree.nodes.get("Principled BSDF")
    for chave, valor in [
        ("Base Color", rgb),
        ("Metallic", metal),
        ("Roughness", aspereza),
        ("Emission Color", rgb),
        ("Emission Strength", luz),
    ]:
        shader.inputs[chave].default_value = valor
    return mat


# Coordenadas em mm no plano da face escolhida, com a profundidade positiva para fora.
def frente(x, z, d):
    return x, -d, z


def traseira(x, z, d):
    return -x, d, z


def topo(x, y, d):
    return x, y, d


def contorno(x, z, largura, altura, raio, n=4):
    a, b = largura / 2 - raio, altura / 2 - raio
    if not raio:
        return [(x + a, z - b), (x + a, z + b), (x - a, z + b), (x - a, z - b)]
    pontos = []
    for i, (dx, dz) in enumerate([(a, b), (-a, b), (-a, -b), (a, -b)]):
        for j in range(n + 1):
            t = (i + j / n) * pi / 2
            pontos.append((x + dx + raio * cos(t), z + dz + raio * sin(t)))
    return pontos


class Painel:
    """Agrupa os sólidos por subconjunto mecânico, com um slot por acabamento."""

    def __init__(self, plano):
        self.plano = plano
        self.vertices = []
        self.faces = []
        self.cores = []
        self.materiais = {}

    def anel(self, pontos, d):
        inicio = len(self.vertices)
        for x, z in pontos:
            self.vertices.append(tuple(v / 1000 for v in self.plano(x, z, d)))
        return list(range(inicio, len(self.vertices)))

    def face(self, indices, cor):
        self.faces.append(indices)
        self.cores.append(self.materiais.setdefault(cor, len(self.materiais)))

    def perfil(self, secoes, fechado=True):
        anterior = []
        for i, (pontos, d, cor) in enumerate(secoes):
            atual = self.anel(pontos, d)
            if i == 0:
                if fechado:
                    self.face(atual[::-1], cor)
            else:
                for j in range(len(atual)):
                    self.face((anterior[j - 1], anterior[j], atual[j], atual[j - 1]), cor)
            anterior = atual
        if fechado:
            self.face(atual, cor)

    def placa(self, cor, x, z, largura, altura, fundo, face, raio=0, bisel=0):
        cont = contorno(x, z, largura, altura, raio)
        secoes = [(cont, fundo, cor), (cont, face - bisel, cor)]
        if bisel:
            interno = contorno(x, z, largura - 2 * bisel, altura - 2 * bisel, raio - bisel)
            secoes.append((interno, face, cor))
        self.perfil(secoes)

    def disco(self, cor, x, z, raio, fundo, face, n=24, bisel=0):
        def volta(r):
            return [(x + r * cos(i * tau / n), z + r * sin(i * tau / n)) for i in range(n)]

        secoes = [(volta(raio), fundo, cor), (volta(raio), face - bisel, cor)]
        if bisel:
            secoes.append((volta(raio - bisel), face, cor))
        self.perfil(secoes)

    def texto(self, cor, x, z, d, altura, frase, alinhar="CENTER", espaco=1):
        # A fonte interna do Blender vira triângulos no mesmo painel da inscrição.
        fonte = bpy.data.curves.new(PREFIXO + "Letras", "FONT")
        fonte.body = frase
        fonte.align_x = alinhar
        fonte.align_y = "CENTER"
        fonte.resolution_u = 3
        fonte.space_character = espaco
        fonte.size = altura / 0.72
        letras = bpy.data.objects.new(PREFIXO + "Composição", fonte)
        # A tinta penetra a superfície em 0,02 mm. No tubo, as inscrições
        # atravessam as linhas de varredura sem faces coplanares.
        espessura = 0.34 if d < 2 else 0.08
        fonte.extrude = espessura / 2
        malha = letras.to_mesh()
        inicio = len(self.vertices)
        for v in malha.vertices:
            ponto = self.plano(x + v.co.x, z + v.co.y, d + v.co.z + espessura / 2 - 0.02)
            self.vertices.append(tuple(u / 1000 for u in ponto))
        for f in malha.polygons:
            self.face([inicio + k for k in f.vertices], cor)
        letras.to_mesh_clear()
        bpy.data.objects.remove(letras)
        bpy.data.curves.remove(fonte)

    def montar(self, pai, nome):
        malha = bpy.data.meshes.new(PREFIXO + nome)
        malha.from_pydata(self.vertices, [], self.faces)
        for mat in self.materiais:
            malha.materials.append(mat)
        malha.polygons.foreach_set("material_index", self.cores)
        malha.update()
        obj = bpy.data.objects.new(PREFIXO + nome, malha)
        bpy.context.scene.collection.objects.link(obj)
        obj.parent = pai


def detalhar():
    crt = bpy.data.objects["Terminal"]
    imagem = bpy.data.objects["Imagem CRT"]
    botao = bpy.data.objects["botão"]
    creme = material("Marfim", "E6CD9F", 0.39)
    sombra = material("ABS envelhecido", "B49169", 0.43)
    tinta = material("Azul petróleo", "234654", 0.34)
    fosco = material("Grafite", "121A22", 0.63)
    metal = material("Alumínio escovado", "B4B4A3", 0.32, 0.68)
    rubro = material("Vermelhão", "C34127", 0.37)
    ouro = material("Mostarda", "F0AA43", 0.42)
    placa = material("Vidro", "091B28", 0.19, 0.24)
    fundo = material("Azul profundo", "0B2941", luz=0.69)
    trama = material("Varredura", "164361", luz=0.75)
    verde = material("Fósforo", "7EE7ED", luz=1.22)
    azul = material("Grade", "448A9E", luz=0.95)
    ambar = material("Âmbar", "FFC46A", luz=1.52)

    # Reaproveitar o gabinete, a base e toda a mecânica animada. Substituir
    # apenas as antigas lâminas, o desenho da tela e as ranhuras laterais.
    for obj in list(crt.children):
        nome = obj.name.split(".")[0]
        if nome == "couro" or (nome == "tinta" and abs(obj.location.x) > 0.33):
            bpy.data.objects.remove(obj, do_unlink=True)
        elif nome == "baquelite":
            obj.data.materials[0] = creme if obj.location.y < 0 else sombra
        elif nome == "tinta":
            obj.data.materials[0] = tinta
        elif nome == "tela":
            obj.data.materials[0] = placa
    for obj in list(imagem.children):
        if not obj.animation_data:
            bpy.data.objects.remove(obj, do_unlink=True)

    # Frente sobre o couro da mesa, traseira fora dele. A base de aço começa a +2 mm.
    pes = Painel(topo)
    for x in [-183, 183]:
        for y, piso in [(-122, -4), (143, -19)]:
            pes.disco(fosco, x, y, 24, piso, 3, bisel=1)
            if y > 0:
                pes.disco(metal, x, y, 24.3, -8, -6)
    pes.montar(crt, "Sapatas niveladoras")

    def parafuso(p, x, z, d):
        p.disco(fosco, x, z, 5.4, d - 1, d + 0.4, 16)
        p.disco(metal, x, z, 4, d, d + 1.7, 16, 0.8)
        p.placa(fosco, x, z, 5.5, 1, d + 1.6, d + 1.85)
        p.placa(fosco, x, z, 1, 5.5, d + 1.6, d + 1.9)

    # Saia do tubo arredondada, aro metálico, lábio de borracha e vidro fumê.
    p = Painel(frente)
    p.perfil(
        [
            (contorno(0, 352, w, h, r, 8), d, cor)
            for w, h, r, d, cor in [
                (615, 440, 33, 382, tinta),
                (615, 440, 33, 401, tinta),
                (608, 433, 31, 408, tinta),
                (600, 425, 28, 412, metal),
                (592, 417, 27, 413, metal),
                (577, 403, 26, 416, tinta),
                (558, 385, 24, 424, fosco),
                (545, 372, 22, 425, placa),
                (524, 352, 17, 426.2, placa),
            ]
        ],
        fechado=False,
    )
    p.placa(placa, 0, 352, 526, 354, 424, 426.2, 17)
    p.montar(crt, "Aro e máscara do tubo")

    # A curvatura inferior do gabinete começa a 95 mm. O painel entra no
    # plástico abaixo dessa cota e serve de apoio também para a lâmpada.
    p = Painel(frente)
    p.placa(sombra, 0, 99, 592, 75, 366, 391, 11, 2)
    p.placa(creme, 0, 99, 587, 70, 386, 392, 9, 1)
    for x in [-284, 284]:
        parafuso(p, x, 100, 392)
    p.placa(fosco, -209, 99, 121, 42, 391, 393, 5)
    for i in range(7):
        p.placa(sombra, -209, 81 + i * 6, 123, 3, 392, 395, 1.35, 0.5)
    p.placa(metal, -74, 100, 121, 42, 391, 395, 4, 1)
    p.placa(tinta, -74, 100, 118, 39, 394, 395.4, 3)
    for i, cor in enumerate([rubro, ouro, creme]):
        p.placa(cor, -122 + 5 * i, 100, 4.2, 24, 395, 396)
    p.texto(creme, -64, 101, 395.4, 17, "ÓRBITA", espaco=1.09)
    for x, legenda, t in [(27, "BRILHO", 1.92), (86, "CONTRASTE", 0.84)]:
        p.disco(tinta, x, 102, 20.2, 391, 394, 32)
        for i in range(13):
            a = pi * (1 - i / 12)
            p.disco(fosco, x + 23 * cos(a), 102 + 23 * sin(a), 1.1, 391.8, 392.5, 8)
        p.disco(fosco, x, 102, 16, 393, 406, 32, 1)
        for i in range(24):
            a = tau * i / 24
            p.disco(tinta, x + 15.6 * cos(a), 102 + 15.6 * sin(a), 1.1, 395, 404, 6)
        p.disco(metal, x, 102, 13, 405, 407, 32, 1)
        p.disco(fosco, x + 9 * cos(t), 102 + 9 * sin(t), 1.7, 406.8, 407.4, 10)
        p.texto(tinta, x, 73, 392, 5.5, legenda)
    p.disco(fosco, 164, 103, 14, 391, 396, bisel=1)
    p.disco(metal, 164, 103, 12.5, 395, 397, bisel=0.5)
    p.disco(rubro, 164, 103, 9.5, 396, 397.3)
    p.texto(tinta, 164, 81, 392, 6.5, "REDE")
    p.montar(crt, "Painel de controle")
    tecla = Painel(frente)
    tecla.texto(creme, 0, 0, 16.5, 10, "I   /   O")
    tecla.montar(botao, "Serigrafia do interruptor")

    for lado, nome in [(-1, "esquerda"), (1, "direita")]:
        p = Painel(lambda u, v, d, lado=lado: (lado * d, lado * u, v))
        x = -194 * lado
        p.placa(sombra, x, 432, 240, 173, 340, 343, 10, 1)
        p.placa(fosco, x, 432, 232, 161, 342, 344, 5)
        for i in range(19):
            p.placa(creme, x - 108 + 12 * i, 432, 7, 164, 343, 348, 3, 1.5)
        for z in [123, 310]:
            for u in [-126, 126]:
                parafuso(p, x + u, z, 341.5)
        p.placa(tinta, x, 168, 290, 11, 340, 342.5)
        p.placa(ouro, x, 156, 290, 3, 340, 342.5)
        p.placa(rubro, x - 116, 168, 27, 11, 342, 342.8)
        p.montar(crt, "Grelha " + nome)

    p = Painel(topo)
    for x in [-134, 134]:
        p.placa(sombra, x, -137, 233, 135, 594, 596, 7, 0.8)
        p.placa(fosco, x, -137, 225, 127, 595, 596.5, 4)
        for j in range(12):
            p.placa(creme, x, -197.5 + j * 11, 228, 7, 596, 600, 3, 1.3)
    p.montar(crt, "Respiros superiores")

    p = Painel(traseira)
    p.placa(fosco, 0, 418, 470, 118, 286, 290, 7)
    for i in range(11):
        p.placa(sombra, 0, 363 + 11 * i, 477, 7, 288, 294, 3, 1)
    for x in [-160, 0, 160]:
        p.placa(sombra, x, 418, 9, 120, 289, 295, 2, 1)
    for x in [-243, 243]:
        for z in [128, 478]:
            parafuso(p, x, z, 287.5)
    p.placa(tinta, 0, 204, 389, 163, 287, 292, 8, 2)
    p.placa(creme, -75, 204, 186, 119, 291, 292.7, 4)
    p.texto(tinta, -75, 241, 292.7, 15, "ÓRBITA   T-17")
    p.texto(tinta, -75, 213, 292.7, 8, "INDÚSTRIA BRASILEIRA")
    p.texto(tinta, -75, 193, 292.7, 7, "127 V    60 Hz    90 W")
    p.texto(tinta, -75, 167, 292.7, 9, "SÉRIE   07-03148")
    for x, nome in [(70, "VÍDEO"), (137, "DADOS")]:
        p.texto(creme, x, 171, 292, 7, nome)
        p.disco(metal, x, 212, 22, 291, 301, 32, 1)
        p.disco(fosco, x, 212, 19, 300, 301.4, 32)
        for i in range(5):
            a = i * pi / 4
            p.disco(ouro, x + 11 * cos(a), 212 + 11 * sin(a), 2.4, 301, 302, 10)
        p.placa(metal, x, 196, 5, 7, 301, 302)
    p.montar(crt, "Painel traseiro e conectores DIN")
    interface(imagem, fundo, trama, verde, azul, ambar)


def interface(imagem, fundo, trama, verde, azul, ambar):
    """A imagem segue a expansão animada. A barra original corre de −230 a +230 mm."""
    p = Painel(frente)
    p.placa(fundo, 0, 0, 525, 352, -1, 1, 18)
    for i in range(-54, 55):
        p.placa(trama, 0, i * 3, 515, 0.44, 0.9, 1.13)
    p.placa(trama, 0, 122, 478, 56, 1, 1.5, 3)
    p.placa(ambar, -212, 120, 35, 23, 1.4, 1.8, 1)
    p.placa(ambar, -222, 133, 15, 6, 1.4, 1.8, 1)
    p.texto(verde, -172, 123, 1.5, 27, "ARQUIVO / 07", "LEFT", 1.14)
    p.texto(ambar, 218, 122, 1.5, 13, "23h17", "RIGHT")
    p.placa(azul, 0, 94, 478, 2, 1, 1.7)
    # Impressão traçada em cristas de largura constante com interrupções nos sulcos.
    cx = -144
    for i in range(10):
        p.placa(trama, cx - 81 + i * 18, 0, 1, 154, 1, 1.5)
    for i in range(9):
        p.placa(trama, cx, -72 + i * 18, 163, 1, 1, 1.6)
    for s in [-1, 1]:
        for t in [-1, 1]:
            p.placa(azul, cx + s * 74, 75 * t, 17, 3, 1, 2)
            p.placa(azul, cx + s * 81, 68 * t, 3, 16, 1, 2.05)
    for i in range(10):
        anterior = None
        for j in range(39):
            if (i in [2, 5] and j in [23, 24]) or (i in [7, 8] and j == 6):
                anterior = None
                continue
            a = pi * (-0.56 + i * 0.024 + (1.96 - i * 0.038) * j / 38)
            x = cx + (5 + 5.15 * i) * cos(a) + 0.4 * i * sin(2 * a)
            z = (9 + 6 * i) * sin(a) - 0.9 * i * cos(a)
            u, v = 1.55 * cos(a), 1.55 * sin(a)
            faixa = [(x - u, z - v), (x + u, z + v)]
            atual = p.anel(faixa, 2) + p.anel(faixa, 0.9)
            if anterior:
                for k, m in [(0, 1), (1, 3), (3, 2), (2, 0)]:
                    p.face((anterior[k], anterior[m], atual[m], atual[k]), verde)
            anterior = atual
    p.texto(ambar, -31, 61, 1, 12, "DATILOSCOPIA", "LEFT", 1.2)
    p.texto(verde, -31, 22, 1, 24, "FICHA   01472", "LEFT")
    p.placa(azul, 98, -4, 258, 1.6, 1, 1.8)
    for z, chave, valor in [(-29, "LOCAL", "CENTRAL"), (-58, "SETOR", "PLAT. 3")]:
        p.texto(azul, -31, z, 1, 12, chave, "LEFT")
        p.texto(verde, 227, z, 1, 13, valor, "RIGHT")
    p.placa(trama, 0, -123, 468, 19, 1, 5.6, 2)
    p.texto(verde, -230, -93, 1, 10, "LEITURA DO LOTE", "LEFT", 1.13)
    for i in range(21):
        p.placa(azul, -230 + i * 23, -139, 1.6, 7 if i % 5 == 0 else 3, 1, 1.6)
    p.montar(imagem, "Arquivo 07")
