"""Acabamentos fotográficos CC0. Modelagem e coordenadas em metros no Blender."""

from math import atan2, cos, floor, sin, tau
from pathlib import Path

import bpy

PASTA = Path(__file__).resolve().parents[1] / "materials"
# Nome no Blender, tipo e intensidade. A nogueira modula a cor, o couro altera só a normal.
ACABAMENTOS = {
    "Telha": ("couro", 1.1),
    "couro": ("couro", 1.15),
    "pinhão": ("couro", 0.55),
    "Couro grafite": ("couro", 1.18),
    "Nogueira": ("madeira", (0.73, 0.49, 0.38)),
    **{f"Lâmina {i}": ("leque", (k, k * 0.91, k * 0.78)) for i, k in enumerate((0.84, 1, 0.77, 0.94))},
}


def conectar(mat, tipo, fator):
    nome = "couro-normal.jpg" if tipo == "couro" else "nogueira.jpg"
    imagem = bpy.data.images.get(nome)
    if imagem is None:
        imagem = bpy.data.images.load(str(PASTA / nome))
        if tipo == "couro":
            imagem.colorspace_settings.name = "Non-Color"
        imagem.pack()
        imagem.filepath = "//" + nome
    nodes, links = mat.node_tree.nodes, mat.node_tree.links
    bsdf = nodes.get("Principled BSDF")
    textura = nodes.new("ShaderNodeTexImage")
    textura.image = imagem
    textura.location = (-800, 280)
    if tipo == "couro":
        mapa = nodes.new("ShaderNodeNormalMap")
        mapa.inputs["Strength"].default_value = fator
        links.new(textura.outputs["Color"], mapa.inputs["Color"])
        links.new(mapa.outputs["Normal"], bsdf.inputs["Normal"])
    else:
        # O exportador reconhece a multiplicação como baseColorFactor, sem repetir o JPEG.
        mapa = nodes.new("ShaderNodeMix")
        mapa.data_type = "RGBA"
        mapa.blend_type = "MULTIPLY"
        mapa.inputs[0].default_value = 1
        links.new(textura.outputs["Color"], mapa.inputs[6])
        mapa.inputs[7].default_value = (*fator, 1)
        links.new(mapa.outputs[2], bsdf.inputs["Base Color"])
    mapa.location = (-430, 180)


def projetar(malha, face, tipo, escala):
    # Cada uma das 24 lâminas do tampo vem de outra faixa da mesma folha de madeira.
    if tipo == "leque":
        passo = tau / 24
        setor = floor(atan2(face.center.y, face.center.x) / passo)
        a = (setor + 0.5) * passo
        for i in face.loop_indices:
            x, y, _ = malha.vertices[malha.loops[i].vertex_index].co
            yield (
                0.54 + setor * 0.317 + (y * cos(a) - x * sin(a)) / 0.29,
                (x * cos(a) + y * sin(a)) / 0.37,
            )
        return
    # Projeta sobre a face dominante. Nas pernas, conserva o veio ao longo da altura.
    eixo = max(range(3), key=lambda i: abs(face.normal[i]))
    u, v = [(1, 2), (0, 2), (0, 1)][eixo]
    if tipo == "madeira" and (
        eixo == 2
        and malha.name.startswith("Estrado")
        or eixo == 1
        and malha.name.startswith(("Braços", "Estrado"))
        and max(malha.vertices[j].co.x for j in face.vertices)
        - min(malha.vertices[j].co.x for j in face.vertices)
        > 0.3
    ):
        u, v = v, u
    for i in face.loop_indices:
        p = malha.vertices[malha.loops[i].vertex_index].co
        yield p[u] / escala + 0.5, p[v] / escala + 0.5


def aplicar(cena, chave):
    tipos = {}
    for mat in bpy.data.materials:
        acabamento = ACABAMENTOS.get(mat.name.split(" · ")[-1])
        if acabamento and mat.users:
            conectar(mat, *acabamento)
            tipos[mat] = acabamento[0]
    for obj in cena.objects:
        if obj.type != "MESH" or not any(m in tipos for m in obj.data.materials):
            continue
        malha = obj.data
        uv = malha.uv_layers.new(name="Corte", do_init=False)
        for face in malha.polygons:
            tipo = tipos.get(malha.materials[face.material_index])
            if not tipo:
                continue
            escala = 0.43 if tipo == "madeira" else 0.11 if chave == "camera" else 0.34
            for i, par in zip(face.loop_indices, projetar(malha, face, tipo, escala), strict=True):
                uv.data[i].uv = par
        malha.update()
    return sorted({"Brown Leather" if t == "couro" else "Walnut Veneer" for t in tipos.values()})
