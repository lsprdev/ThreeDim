"""Pequenas peças de oficina em milímetros, montadas no Blender."""

from math import cos, sin, tau

import bpy
from mathutils import Vector


def acabamento(nome, cor, aspereza=0.45, metal=0, brilho=0):
    m = bpy.data.materials.new("Órbita · " + nome)
    m.diffuse_color = tuple((n / 255) ** 2.2 for n in bytes.fromhex(cor)) + (1,)
    if not m.use_nodes:
        m.use_nodes = True
    shader = m.node_tree.nodes.get("Principled BSDF")
    for prop, value in [
        ("Base Color", m.diffuse_color),
        ("Roughness", aspereza),
        ("Metallic", metal),
        ("Emission Color", m.diffuse_color),
        ("Emission Strength", brilho),
    ]:
        shader.inputs[prop].default_value = value
    return m


class Lote:
    """Uma malha por conjunto rígido. Agrupa inscrições sem rasterizar fontes."""

    def __init__(self):
        self.verts = []
        self.faces = []
        self.materiais = []
        self.indices = []

    def incluir(self, mat, vs, fs):
        if mat not in self.materiais:
            self.materiais.append(mat)
        start = len(self.verts)
        self.verts.extend(tuple(a / 1000 for a in p) for p in vs)
        for face in fs:
            self.faces.append(tuple(start + i for i in face))
            self.indices.append(self.materiais.index(mat))

    def caixa(self, mat, p, dim, ang=0):
        x, y, z = p
        w, d, h = [q / 2 for q in dim]
        vs = [
            (x + u * cos(ang) - v * sin(ang), y + v * cos(ang) + u * sin(ang), z + t)
            for t in (-h, h)
            for u, v in ((-w, -d), (w, -d), (w, d), (-w, d))
        ]
        self.incluir(
            mat, vs, [(3, 2, 1, 0), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)]
        )

    def pino(self, mat, a, b, r, n=16, r2=None):
        a, b = Vector(a), Vector(b)
        axis = (b - a).normalized()
        u = axis.orthogonal().normalized()
        v = axis.cross(u)
        vs = [
            p + radius * (u * cos(tau * i / n) + v * sin(tau * i / n))
            for p, radius in ((a, r), (b, r if r2 is None else r2))
            for i in range(n)
        ]
        fs = [(i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n)]
        self.incluir(mat, vs, [*fs, range(n - 1, -1, -1), range(n, 2 * n)])

    def texto(self, mat, text, x, y, z, altura, largura, frente=False):
        # A fonte interna do Blender cobre a cedilha e os acentos do teclado brasileiro.
        curva = bpy.data.curves.new("Tipo Órbita", "FONT")
        curva.body = text
        curva.resolution_u = 5
        curva.dimensions = "2D"
        curva.fill_mode = "FRONT"
        obj = bpy.data.objects.new("Matriz Órbita", curva)
        m = obj.to_mesh()
        xx, yy, _ = zip(*(v.co for v in m.vertices))
        mx, my = (min(xx) + max(xx)) / 2, (min(yy) + max(yy)) / 2
        k = min(altura / (max(yy) - min(yy)), largura / (max(xx) - min(xx)))
        vs = [
            (x + (u - mx) * k, y, z + (v - my) * k) if frente else (x + (u - mx) * k, y + (v - my) * k, z)
            for u, v in zip(xx, yy)
        ]
        self.incluir(mat, vs, (p.vertices for p in m.polygons))
        obj.to_mesh_clear()
        bpy.data.objects.remove(obj)
        bpy.data.curves.remove(curva)

    def malha(self, nome):
        m = bpy.data.meshes.new(nome)
        m.from_pydata(self.verts, [], self.faces)
        for mat in self.materiais:
            m.materials.append(mat)
        for poly, index in zip(m.polygons, self.indices):
            poly.material_index = index
        m.update()
        return m

    def ligar(self, nome, pai):
        obj = bpy.data.objects.new(nome, self.malha(nome))
        bpy.context.scene.collection.objects.link(obj)
        obj.parent = pai
        return obj
