"""Matriz, carro e corte didático. Medidas de trabalho em mm, GLB em metros.

O pixel e a alavanca conservam as superfícies do CAD MIT de GRIFFOTRON.
As peças de leitura, a bobina exposta e o carro são desenhos para esta cena.
"""
import hashlib
import json
import struct
from collections import defaultdict
from math import sin, cos, pi, tau
from pathlib import Path

import bpy
from mathutils import Vector

D = Path(__file__).resolve().parent
local = D.parents[1] / 'local' / D.name
bpy.ops.wm.read_factory_settings(use_empty=True)
partes = {}
dados = defaultdict(lambda: [[], [], []])
fontes = {
    'Pixel-NonSwappable': '219341f32529c09f309d8aef1db0e88a5df766528c9d9477a1f4a951cf0cafbe',
    'FlipperHead': 'c829d5bb5425af791899c49ad33235450ac2d38f404ba84b786781fa64ccb5a7',
    'Solenoid': '83b4b6b78f47f429f595f23a26e39ee2d5a5b442666af3dc92a729ff84b4aed1'
}
cores = {
    'Carvao': ('172029', .18), 'Grafite': ('344350', .10),
    'Noite': ('0C1219', .11), 'Fibra': ('182E37', .30),
    'Verde': ('17655E', .33), 'Ouro': ('F5BF6F', .82),
    'Aco': ('556670', .70), 'Aluminio': ('9FB1BA', .84),
    'Cromo': ('D8E3E9', .85), 'Mola': ('A5C0CC', .9),
    'Polar': ('E8EDE9', .19), 'Cobre': ('F78845', .68),
    'Verniz': ('9E391B', .53), 'Volt': ('D6FB04', .01),
    'Impulso': ('CEF70C', .07), 'Pastilha': ('313B44', .09),
    'Sinal': ('ED6C32', .08), 'Ponta': ('F3AE5D', .54),
    'Cunha': ('526775', .04), 'Neutro': ('21313F', .13)
}
materiais = {}
for nome, (hexadecimal, metal) in cores.items():
    m = bpy.data.materials.new(nome)
    m.use_nodes = True
    shader = m.node_tree.nodes.get('Principled BSDF')
    rgb = [int(hexadecimal[i:i+2], 16)/255 for i in (0, 2, 4)]
    c = [((x+.055)/1.055)**2.4 if x > .04045 else x/12.92 for x in rgb]+[1]
    m.diffuse_color = c
    shader.inputs['Base Color'].default_value = c
    shader.inputs['Roughness'].default_value = .235 if metal >= .5 else .43
    shader.inputs['Metallic'].default_value = metal
    materiais[nome] = m


def peca(nome):
    global parte
    obj = bpy.data.objects.new(nome, None)
    obj.empty_display_size = .004
    bpy.context.collection.objects.link(obj)
    partes[nome] = obj
    parte = nome


def malha(c, vertices, faces, suave=False):
    v, f, s = dados[parte, c]
    k = len(v)
    v.extend(vertices)
    f.extend(tuple(i+k for i in face) for face in faces)
    s.extend([suave]*len(faces))


def importar(nome, transformar, tinta):
    b = (local/'originais'/(nome+'.stl')).read_bytes()
    assert hashlib.sha256(b).hexdigest() == fontes[nome]
    n, = struct.unpack_from('<I', b, 80)
    assert len(b) == n*50+84
    for i in range(n):
        coords = struct.unpack_from('<9f', b, 84+50*i+12)
        v = [transformar(*coords[j:j+3]) for j in range(0, 9, 3)]
        c = tinta(v)
        if c:
            malha(c, v, [(0, 1, 2)])


def secoes(c, aneis, sm=False):
    n = len(aneis[0])
    faces = [(i+j, i+(j+1)%n, i+(j+1)%n+n, i+j+n)
             for i in range(0, (len(aneis)-1)*n, n) for j in range(n)]
    malha(c, [v for a in aneis for v in a], faces, sm)
    malha(c, aneis[0][::-1], [range(n)])
    malha(c, aneis[-1], [range(n)])


def caixa(c, x, y, z, w, h, d, q=.24, b=None, eixo=2, passos=3):
    # Permutações cíclicas mantêm a mão das normais em todas as direções.
    q = min(q, w*.48, h*.48)
    b = min(d*.43, q*.78, q*.44 if b is None else b)

    def pos(i, j, k):
        a, b, e = ((k, i, j), (j, k, i), (i, j, k))[eixo]
        return x+a, y+b, z+e

    def anel(off, k):
        return [pos((w/2-q)*i+(q-off)*cos(a+pi*t/(2*passos)),
                    (h/2-q)*j+(q-off)*sin(a+pi*t/(2*passos)), k)
                for a, i, j in ((0, 1, 1), (pi/2, -1, 1), (pi, -1, -1), (1.5*pi, 1, -1))
                for t in range(passos+1)]
    secoes(c, [anel(b, -d/2), anel(0, -d/2+b), anel(0, d/2-b), anel(b, d/2)])


def torno(c, x, y, perfil, n=28):
    secoes(c, [[(x+r*cos(tau*i/n), y+r*sin(tau*i/n), z) for i in range(n)] for z, r in perfil], True)


def disco(c, x, y, z, r, h, n=24):
    torno(c, x, y, [(z-h/2, r), (z+h/2, r)], n)


def eixo(c, y, z, perfil, n=32):
    secoes(c, [[(x, y+r*cos(tau*i/n), z+r*sin(tau*i/n)) for i in range(n)] for x, r in perfil], True)


def tubo(c, pontos, raio, n=8):
    aneis = []
    p = [Vector(v) for v in pontos]
    for i, centro in enumerate(p):
        tang = (p[min(i+1, len(p)-1)]-p[max(0, i-1)]).normalized()
        u = tang.orthogonal().normalized() if i == 0 else (u-u.dot(tang)*tang).normalized()
        v = tang.cross(u)
        aneis.append([centro+raio*(cos(tau*j/n)*u+sin(tau*j/n)*v) for j in range(n)])
    secoes(c, aneis, True)


def parafuso(x, y, z, r=1.2):
    disco('Noite', x, y, z, r*1.13, .31)
    torno('Aluminio', x, y, [(z+.11, r), (z+.47, r), (z+.58, .83*r)], 20)
    disco('Carvao', x, y, z+.586, .51*r, .036, 6)


def faces(lod):
    for lado, cor in [(1, 'Pastilha'), (0, 'Volt')]:
        # Capas em relevo, com raio de canto para leitura no celular.
        x, y = ((7.52, -1.44), (1.44, -7.52))[lado]
        medidas = (12.48, 11.56) if not lado else (11.56, 12.48)
        caixa(cor, x, y, 0, *medidas, .52, .74, .17, lado, 1 if lod else 5)


# Giro em torno do arame. O ressalto de limpeza fica abaixo do plano de escrita.
peca('Pixel')
importar('Pixel-NonSwappable', lambda x, y, z: (y-7.5, x-7.5, 6.5-z),
         lambda v: 'Cunha' if min(q[1] for q in v)>1 and max(q[0] for q in v)<-.5 else 'Carvao')
faces(False)
peca('Distante')
# A malha de leitura distante mantém o mesmo centro e as duas capas.
secoes('Carvao', [[(x, y, z) for x, y in [(-2.5,-7.5),(7.5,-7.5),(7.5,2.5),(6,6),
       (2.5,7.5),(-7.5,7.5),(-7.5,-2.5),(-6,-6)]] for z in (-6.5,6.5)])
faces(True)
peca('Eixo')
disco('Aluminio', 0, 0, 0, .61, 17, 16)
for s in (-1, 1):
    disco('Aco', 0, 0, 7*s, 1.44, .8, 12)
    disco('Ouro', 0, 0, 6.66*s, 1.19, .28, 16)
peca('Braco')
# O braço comprido aponta para -X, com o gancho em -Y. A junta está na origem.
importar('FlipperHead', lambda x, y, z: (-y, x, z-1.55),
         lambda v: 'Ponta' if min(q[0] for q in v)<-23.02 else 'Polar')
caixa('Aco', -12.8, -1.47, 1.686, 15.5, .72, .12, .3)
for i in range(3):
    caixa('Sinal', -20.1+i*1.42, -1.47, 1.78, .63, .77, .14, .19)
peca('Pivo')
torno('Aco', 0, 0, [(-6.34,1.7),(-2.12,1.7),(-1.84,.68),(1.7,.68),(1.71,2.38),(2.32,2.38),(2.5,2.19)])
parafuso(0, 0, 2.58, 1.62)
peca('Pino')
eixo('Cromo', 0, 0, [(0,1.36),(.43,1.97),(2.3,1.97),(2.31,1.45),(10,1.45),
                    (10.15,2.33),(27.7,2.33),(28.22,1.82),(36.8,1.82),(37.2,1.60)])
eixo('Ouro', 0, 0, [(2.4,1.82),(3.71,1.82)])
eixo('Aco', 0, 0, [(34.4,2.42),(36.1,2.42)])
peca('Bobina')
# Apenas as tampas do invólucro de referência, abertas para expor o cobre.
importar('Solenoid', lambda x, y, z: (y, -x, z-6),
         lambda v: 'Aco' if all(abs(q[0]-v[0][0])<.001 for q in v) and abs(abs(v[0][0])-10.25)<.001 else None)
for s in [-1, 1]:
    caixa('Aco', s*9.9, 0, 0, 12.03, 12.03, .87, 1.07, .16, 0)
    eixo('Ouro', 0, 0, sorted([(s*10.36,3.09),(s*10.86,3.09)]))
    eixo('Noite', 0, 0, sorted([(s*10.88,2.44),(s*10.9,2.44)]))
    eixo('Grafite', 0, 0, sorted([(s*8.7,5.89),(s*9.7,5.89)]))
caixa('Aco', 0, 0, -5.87, 20.44, 11.1, .66, .57)
eixo('Verniz', 0, 0, [(-9.3,4.99),(9.3,4.99)])
tubo('Cobre', [(-8.59+17.18*i/512,5.01*cos(tau*i/16),5.01*sin(tau*i/16)) for i in range(513)], .273, 7)
for s in [-1, 1]:
    tubo('Sinal' if s>0 else 'Noite',[(7.4,s*4,-3.7),(8.3,s*6,-2.8),(11,s*6.7,-2.5),
         (14,s*6.75,-3),(17,s*5,-4.7),(24,s*3,-3.9)],.54)
peca('Mola')
# Mola de retorno didática acoplada à haste. Comprimento livre de 8 mm.
tubo('Mola', [(8*i/208, 2.53*cos(tau*i/26), 2.53*sin(tau*i/26)) for i in range(209)], .218, 9)

peca('Suporte')
caixa('Fibra', 18, 17.6, -7.48, 58, 43.8, 1.42, 2.6)
caixa('Carvao', 23, 14.8, -6.50, 36.9, 19.74, .8, 1)
for x in (7.9, 36.9):
    for y in (6.45, 23.0):
        parafuso(x, y, -6.06, 1.05)
for s in (-1, 1):
    caixa('Aco',-6, 10+12*s, -5.88, 5, 4.1, 2.3, 1)
    parafuso(-6, 10+12*s, -4.72)
caixa('Verde', 12, 33, -6.08, 39, 8, .92, 1.23)
for i in range(8):
    caixa('Ouro', -4+1.47*i, 33, -5.32, .82, 4.3, .46, .22)
for i in range(4):
    centro_x = 10+4.48*i
    caixa('Noite', centro_x, 33, -5.03, 3.3, 4.18, 1, .23)
    for s in (-1,1):
        caixa('Aluminio', centro_x, 33+2.39*s, -5.16, 2.83,.74,.65)
caixa('Noite', 44, 5, -1.1, 4, 9.5, 10.8, 1.2)
caixa('Impulso', 46.2, 5, -.11, 5.1, 1.6, .9, .53, .23, 0)

peca('Carro')
# Placa posterior vazada para ler as nove fileiras. Origem sobre a ponta ativa.
for x in (15, 71):
    caixa('Aco', x, 52, 0, 3.5, 5, 154, .82)
    caixa('Aluminio', x, 54.64, 0, 1.61, .61, 150, .25)
for i in range(10):
    z = (i-4.5)*16.7
    caixa('Fibra', 42.5, 50.6, z, 63.5, 4, 2.72, 1.0)
    for x in (15,71):
        barra = [(x,54.5,z),(x,55.21,z)]
        tubo('Cromo', barra, 1.57, 12)
        tubo('Noite', [(x,55.23,z),(x,55.49,z)], .76, 6)
caixa('Carvao', 9, 28.7, 0, 7, 42, 159, 2.61)
for y in (14,44):
    caixa('Aluminio', 4.98, y, 0, 2.91, 5.2, 161, .76)
for z in (-80,80):
    caixa('Aco', 41, 32, z, 77, 46.2, 7, 3.7)
    caixa('Noite', 41, 32, z, 71.2, 42.7, 7.3, 3.7)
    for x in (10,71):
        parafuso(x,48,z+3.74,2.22)
caixa('Aco', 35, 61.9, -88, 17, 81, 33, 2.6, .72, 1)
caixa('Aluminio', 35, 66.7, -88, 11, 77, 28, 2.6, .62, 1)
for x in (5,65):
    tubo('Noite',[(x,67,-89),(x,75,-89)],10,30)
    tubo('Cromo',[(x,75,-89),(x,77,-89)],6,20)
    tubo('Carvao',[(x,77,-89),(x,78,-89)],3.3,6)
# Motor de passo e suas tampas.
caixa('Carvao', 35, 86, -88, 41, 41, 33, 4, 1.3, 1)
for i in range(13):
    caixa('Grafite', 35, 73+i*2.08, -88, 41.53, 41.53, .67, 4, .16, 1)
for y in (71.6,101.5):
    caixa('Aluminio', 35, y, -88, 42, 42, 5.05, 4.13, 1, 1)
for x in (19.5,50.5):
    for z in (-103.5,-72.5):
        tubo('Aco',[(x,104,z),(x,105.2,z)], 2.45, 20)
        tubo('Noite',[(x,105.21,z),(x,105.5,z)], 1.37, 6)
for y,r in ((105,11.1),(106,8.6),(107,3.75)):
    tubo('Grafite' if r>4 else 'Cromo', [(35,y-1.2,-88),(35,y,-88)], r, 40)
for i in range(4):
    tubo(['Cobre','Volt','Aco','Verde'][i],[(24+i*3.4,93,-69),(24+i*3.4,93,-57),
        (33+i*2.8,84,-50),(48+i*2,74,-52),(55+i*1.1,58,-42)],1.21)
peca('Polia')
for y,r in ((-2,9),(0,7.4),(2,5.1),(4,2.4)):
    tubo('Aco' if r>6 else 'Cromo', [(0,y-2,0),(0,y+.01,0)], r, 36)
for i in range(6):
    x, z = cos(i*tau/6)*5.7, sin(i*tau/6)*5.7
    tubo('Noite', [(x,0,z),(x,.24,z)], 1.09)
caixa('Sinal', 0, 2.11, 3.7, .75, 2.28, .32, .27, .1, 1)

peca('Chassi')
# Moldura da matriz, guias e passagens laterais nos extremos do curso.
for s in (-1,1):
    caixa('Carvao', s*435, 1, 0, 21, 29.6, 172, 2.68)
    caixa('Aco', s*439, -14, 0, 161, 6.63, 1.34, .79, .3, 1)
    for z in (-68,68):
        tubo('Cromo', [(s*432,-14,z),(s*432,-15.8,z)], 3.24, 16)
        tubo('Noite', [(s*432,-15.8,z),(s*432,-16.03,z)], 1.68, 6)
    caixa('Fibra', 0, -.2, s*80, 884, 24, 10, 2.2)
    caixa('Aco', 0, -11.95, s*81, 872, 1.13, 1.84, .34)
    caixa('Noite', 0, -10, s*76.75, 850, 2.8, 2.14, .35)
    for i in range(11):
        x = (i-5)*82
        tubo('Aluminio', [(x,-12,s*80.98),(x,-13.3,s*80.98)], 1.88, 15)
        tubo('Noite', [(x,-13.3,s*80.98),(x,-13.67,s*80.98)], .96, 6)
for i in range(10):
    z = (i-4.5)*16.7
    caixa('Noite', 0, -1.5, z, 850, 9, 1.48,.31)
    caixa('Grafite', 0, -6.1, z, 850,.39,.66,.135)
for i in range(51):
    caixa('Noite', (i-25)*17, 3, 0, .95, 5, 151,.25)
peca('Trilho')
caixa('Aco', 0, 20, -99, 1034, 39.1, 24.7, 2)
for y in (0,40):
    caixa('Carvao', 0, y, -99, 9.8, 1034, 1.5, .39,.23,1)
    for s in (-1,1):
        caixa('Cromo', 0, y, -99+7.9*s, 2.7, 1030, 1.4,.3,.25,1)
caixa('Noite', 0, 65, -97.9, 978, 6, 2.67,.61)
for i in range(196):
    caixa('Grafite', (i-97.5)*5, 65, -96.14, 1.38, 6.1, 1.42, .26,.12,2,1)
for x in (-496,496):
    caixa('Carvao',x,37,-98,22,71,32,3.5)
    caixa('Aco',x,67,-98,24,15,33,2.13)
peca('Patrocinio')
caixa('Neutro',0,-1.2,-97.8,14.9,109,2.18,1.53,.68,1)

for (nome, cor), (v, f, flags) in dados.items():
    me = bpy.data.meshes.new(nome+'_'+cor)
    me.from_pydata([tuple(c*.001 for c in p) for p in v], [], f)
    me.update()
    if nome == 'Patrocinio':
        uv = me.uv_layers.new(name='Placa')
        for loop in me.loops:
            x, _, z = me.vertices[loop.vertex_index].co
            uv.data[loop.index].uv = (.5+x/.109, .5+(z+.0978)/.0149)
    me.materials.append(materiais[cor])
    for pol, smooth in zip(me.polygons, flags):
        pol.use_smooth = smooth
    obj = bpy.data.objects.new(me.name, me)
    bpy.context.collection.objects.link(obj)
    obj.parent = partes[nome]
# O arquivo de trabalho conserva as origens móveis e uma amostra aberta para inspeção.
pos = {'Distante':(-17,0,0), 'Braco':(21.5,13.45,0),'Pivo':(21.5,13.45,0),
       'Pino':(24.48,28.25,0),'Bobina':(43.9,28.25,0),'Mola':(54.9,28.25,0),
       'Suporte':(21.5,13.45,0),'Carro':(-3,0,0),'Polia':(32,110,-88)}
for nome, point in pos.items():
    partes[nome].location = [x*.001 for x in point]
bpy.context.scene.unit_settings.system = 'METRIC'
bpy.context.scene.unit_settings.length_unit = 'MILLIMETERS'
bpy.context.view_layer.update()
bpy.context.preferences.filepaths.save_version = 0
bpy.ops.wm.save_as_mainfile(filepath=str(local/'fliptrack.blend'), compress=True)
for p in partes.values():
    p.location = (0,0,0)
bpy.context.view_layer.update()
dest = D/'fliptrack.glb'
bpy.ops.export_scene.gltf(filepath=str(dest), export_format='GLB', export_apply=True,
    export_yup=True, export_animations=False, export_extras=False, export_lights=False,
    export_cameras=False, export_materials='EXPORT', export_texcoords=True, export_normals=True)
registro = dict(modelo=dest.name, versao=1, blender=bpy.app.version_string,
    fonte=Path(__file__).name, sha256=hashlib.sha256(dest.read_bytes()).hexdigest(),
    origem='ThreeDim e GRIFFOTRON. Adaptação dos STL do FlipTrack, tampas, interior didático e chassi para o episódio 025.',
    revisao='eb88aec153be404bcad81d2a0473a204225bd37f',
    licenca='LICENCA-FlipTrack.txt', originais=fontes, grupos=list(partes),
    materiais=sorted({c for nome,c in dados}), instancias=450, passoMm=[17,16.7])
(D/'modelos.json').write_text(json.dumps(registro, ensure_ascii=False, indent=2)+'\n', encoding='utf8')
print('GLB', dest.stat().st_size, 'bytes', registro['sha256'])
