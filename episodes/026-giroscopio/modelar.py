"""Originais da demonstração do giroscópio. A frente é o plano XY do desenho.

Celular em mm. Disco e interior ampliado em escalas independentes. A malha
vai para o Blender com Z para cima. Na exportação, o GLB recupera Y para cima.
"""
import hashlib
import json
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
cores = {
    'Noite': ('090E19', .12), 'Borracha': ('121C26', .01),
    'Aco': ('425462', .73), 'Titanio': ('9FB1BF', .88), 'Cromo': ('DFEDF6', .93),
    'Grafite': ('283946', .27), 'Neutro': ('263641', .13), 'Pista': ('1D3545', .2),
    'Volt': ('D6FB04', .04), 'Porcelana': ('E2E8E7', .16), 'Ouro': ('ECB168', .67),
    'Vidro': ('071121', .45), 'Tela': ('FFFFFF', 0), 'Lente': ('30466C', .59),
    'Placa': ('12595F', .38), 'Trilha': ('49ACA2', .46), 'Mica': ('33556C', .37),
    'Cobre': ('E9713C', .61), 'Ficha': ('FD7134', .29), 'Laranja': ('FFC17D', .17),
    'Silicio': ('FA8D4B', .45), 'Base': ('0F2130', .22), 'Guia': ('748E99', .85),
    'Dente': ('E9F3F1', .73), 'EletrodoA': ('C9F124', .29), 'EletrodoB': ('5CD3F8', .37)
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


def tubo(c, pontos, raio, n=8):
    aneis = []
    p = [Vector(v) for v in pontos]
    for i, centro in enumerate(p):
        tang = (p[min(i+1, len(p)-1)]-p[max(0, i-1)]).normalized()
        u = tang.orthogonal().normalized() if i == 0 else (u-u.dot(tang)*tang).normalized()
        v = tang.cross(u)
        aneis.append([centro+raio*(cos(tau*j/n)*u+sin(tau*j/n)*v) for j in range(n)])
    secoes(c, aneis, True)



def anel(c, x, y, z, r, w, n=96):
    vs = [(x+d*cos(tau*j/n), y+d*sin(tau*j/n), z) for j in range(n) for d in (r, r-w)]
    malha(c, vs, [(2*j, (2*j+2)%(2*n), (2*j+3)%(2*n), 2*j+1) for j in range(n)])


def parafuso(x, y, z, r=1.35):
    disco('Noite', x, y, z, r, .26)
    torno('Titanio', x, y, [(z+.13,r*.87), (z+.29,r*.77)])
    disco('Grafite', x, y, z+.30, r*.51, .03, 6)


def chip(x,y,z,w,h,d, tom='Noite', n=5):
    caixa(tom,x,y,z+d/2,w,h,d,min(w,h)*.09)
    disco('Titanio',x-w*.31,y+h*.26,z+d+.012,.27,.028,12)
    for a in (-1,1):
        for j in range(n):
            caixa('Ouro',x+a*(w/2+.3),y+(j-(n-1)/2)*h/n,z+.22,.61,h/(1.9*n),.44,.067,passos=1)


# Corpo de 76 × 154 mm. A abertura para o módulo de imagem fica à esquerda.
peca('Telefone')
caixa('Titanio',0,0,-1.6,76,154,6.8,11,1.3,passos=14)
caixa('Noite',0,0,1.98,74.6,152.6,.70,10.2,.20,passos=14)
caixa('Grafite',0,0,2.34,72.6,150.5,.42,9.8,.14,passos=14)
for lado in (-1,1):
    for y in (-55,55):
        caixa('Grafite',lado*37.98,y,-1.52,.1,1.7,4.62,.03)
    for y in ((-2,15.2) if lado<0 else (9.6,)):
        caixa('Aco',lado*38.45,y,-1.27,.99,14.72,3.7,.48)
        caixa('Titanio',lado*38.96,y,-1.27,.21,13.2,2.92,.08)
    for i in range(6):
        caixa('Noite',lado*(13+2.35*i),-76.95,-1.6,1.25,.19,1.25,.52,eixo=1)
    for y in (-67.4,2.3,62):
        parafuso(lado*32.4,y,2.65,1.2)
caixa('Noite',0,-77.05,-1.55,3.3,11.8,.2,1.6,eixo=1)
caixa('Titanio',0,-77.18,-1.62,.6,8,.15,.23,eixo=1)
caixa('Noite',0,-25,2.79,59,76,.65,4)
caixa('Aco',0,-25,3.29,56,73,.64,3)
caixa('Mica',0,-25,3.68,53,70,.23,2.9)
for lado in (-1,1):
    for k in range(3):
        x=lado*(29+k*.58)
        tubo('Ouro',[(x,-50,3.71),(x,7+k,3.71),(x-lado*7,14+k,3.71)],.145)
for y in (-68,70):
    caixa('Borracha',0,y,3,55,8,.6,3)
    for j in range(-9,10):
        disco('Aco',2.72*j,y,3.38,.53,.18,10)

peca('Patrocinio')
caixa('Neutro',0,-25,3.9,45,18,.32,1.54)

peca('Circuito')
caixa('Placa',0,39,2.87,62,49,.64,3.1)
for i in range(12):
    y=16.5+i*3.95
    for s in (-1,1):
        x=s*(11+i%5)
        tubo('Trilha',[(s*30,y,3.24),(x,y,3.24),(x-s*2,y+1.72,3.24),(0,y+1.72,3.24)],.123,6)
        disco('Ouro',s*29.6,y,3.29,.48,.16,12)
        disco('Noite',s*29.6,y,3.38,.26,.04,10)
for j in range(4):
    for i in range(6):
        x=-23+i*7.9
        y=19+j*12.55
        if (x>6 and y<46) or (x<-5 and y>31):
            continue
        chip(x,y,3.44,4.6,5.7,1,'Aco' if (j+i)%3 == 0 else 'Noite',3)
for x,y,r in ((-18,50,9.1),(-17.7,31.6,7.4),(-3,42,4.4)):
    torno('Titanio',x,y,[(3.21,r+.72),(4.92,r+.72),(5.12,r)],48)
    disco('Vidro',x,y,5.15,r,.17,56)
    disco('Lente',x,y,5.27,r*.69,.1,40)
    disco('Noite',x,y,5.34,r*.47,.1,36)
    anel('Mica',x,y,5.413,r*.39,.31,28)
    disco('Cromo',x-r*.23,y+r*.23,5.422,r*.115,.07,16)
for y in (18.4,23.4,45):
    for i in range(9):
        x=7+i*2.3
        caixa('Ouro',x,y,3.54,1.43,3.39,.54,.21)
        caixa('Grafite',x,y,3.94,1.36,2.3,.72,.21)
chip(17,34,3.52,12.7,12.7,1.56,'Borracha',8)
caixa('Grafite',17,34,5.19,11.4,11.4,.29,1.2)
anel('Volt',17,34,5.38,3.55,.49,40)
disco('Volt',17,34,5.39,.98,.06,26)

peca('Vidro')
caixa('Cromo',0,0,5.85,75.5,153.5,.93,10.9,.32,passos=14)
caixa('Vidro',0,0,6.76,74.9,152.9,1.26,10.76,.53,passos=14)
caixa('Noite',0,0,7.47,73.6,151.8,.29,10.3,.09,passos=14)
caixa('Tela',0,0,7.68,69.3,147.2,.175,8.85,.059,passos=16)
caixa('Noite',0,67.64,7.817,22.2,6.13,.115,3.04,.045,passos=9)
disco('Aco',7.72,67.64,7.89,2.14,.041)
disco('Vidro',7.72,67.64,7.93,1.73,.048)
disco('Lente',7.72,67.64,7.97,1.15,.048)
disco('Cromo',7.35,67.96,8.01,.38,.035,13)

def traco_angular(c,z,r0,r1,a,ang):
    pontos=[(r*cos(t),r*sin(t),z) for r,t in ((r0,a-ang),(r1,a-ang),(r1,a+ang),(r0,a+ang))]
    malha(c,pontos,[(0,1,2,3)])


# Plataforma sem atrito. A graduação e o ponteiro fazem parte da mesa.
peca('Mesa')
torno('Aco',0,0,[(-11,70),(-10.2,74),(-4,76)],160)
torno('Titanio',0,0,[(-4,76),(-3,76.5),(-1,76.5),(-.4,75.75)],160)
disco('Borracha',0,0,-.36,75.26,.47,160)
disco('Pista',0,0,-.083,73.63,.17,160)
for i in range(120):
    traco_angular('Porcelana' if i%5==0 else 'Guia',.14,68.4 if i%5==0 else 70.9,73.1,tau*i/120,.0069 if i%5==0 else .0045)
for i in range(1,6):
    anel('Guia',0,0,.029,i*13.2,.48 if i==5 else .19,144)
for i in range(12):
    traco_angular('Aco',.024,1.3,65.9,tau*i/12,.0035)
for i in range(6):
    traco_angular('Volt',.105,12+8*i,17+8*i,0,.57/(15+8*i))
malha('Volt',[(57,3.3,.12),(57,-3.3,.12),(64,0,.12)],[(0,1,2)])
traco_angular('Volt',.22,67.6,75.6,0,.066)
for i in range(3):
    traco_angular('Laranja',.22,67.6,75.6,pi+(i-1)*.034,.01)
for i in range(-10,11):
    for j in range(-10,11):
        x,y=6*i+3,6*j+3
        if x*x+y*y<64.4**2:
            disco('Noite',x,y,.053,.51,.038,8)
            disco('Mica',x,y-.16,.097,.18,.03,8)

peca('Ficha')
torno('Borracha',0,0,[(.23,8.9),(.7,9.7),(2.57,9.7)],72)
torno('Cobre',0,0,[(2.57,9.62),(3.09,9.93),(6.17,9.93),(6.92,9.13)],72)
disco('Ficha',0,0,6.975,8.97,.15,72)
anel('Porcelana',0,0,7.1,8.43,.92,72)
anel('Cobre',0,0,7.12,6.47,.33,72)
disco('Laranja',0,0,7.12,2.18,.1,36)
for i in range(4):
    a=pi/4+i*pi/2
    traco_angular('Borracha',7.21,3.2,5.8,a,.153)

# O encapsulamento e a matriz de silício são ampliações ilustrativas.
peca('Base')
caixa('Noite',0,0,-11.52,198,177,10.3,9.6,2,passos=8)
caixa('Aco',0,0,-6.1,191,170,1.05,8,.37,passos=7)
caixa('Base',0,0,-4.69,178,153,2.21,6.41,.77,passos=8)
caixa('Grafite',0,0,-3.42,154,128,.57,5.4,.21)
caixa('Noite',0,0,-3.01,149,123,.36,4.33,.12)
for s in (-1,1):
    for i in range(16):
        z=i*9.84-73.8
        caixa('Ouro',z,s*88.4,-11.4,5.5,10.5,3,.9)
        caixa('Ouro',s*99,z,-11.4,10.5,5.5,3,.9)
    for i in range(14):
        x=i*10-65
        caixa('Ouro',x,80*s,-5.12,5.87,5.69,1,.76)
        caixa('Ouro',x,69*s,-3.4,5.87,5.93,.72,.54)
        tubo('Ouro',[(x,80*s,-4.63),(x+.6,78*s,-1),(x+1,71*s,-.92),(x,69*s,-3)],.42)
        y=i*8.9-57.85
        caixa('Ouro',92*s,y,-5.11,4.82,4.9,.94,.69)
        caixa('Ouro',82*s,y,-3.24,5.49,5.38,.86,.43)
        tubo('Ouro',[(92*s,y,-4.68),(89*s,y+.1,-1.1),(86*s,y+.8,-.72),(82*s,y,-2.75)],.43)
        tubo('Mica',[(79*s,y,-3.45),(76*s,y,-3.45),(73*s,y*.8,-2.8)],.22)
    for j in range(9):
        y=(39+j*2.1)*s
        for sx in (-1,1):
            tubo('Base',[(39*sx,y,-2.78),((51+.87*j)*sx,y,-2.78),
                 ((56+.87*j)*sx,y-5*s,-2.78),(72*sx,y-5*s,-2.78)],.27,5)
    for x in (-26,26):
        caixa('Guia',x,54.1*s,.03,13.2,6.2,5.6,1.22)
        caixa('Ouro',x,54.1*s,2.92,10.2,3.9,.31,.76)
        parafuso(x,54.1*s,3.28,1.68)
    for x in (-83,83):
        parafuso(x,69*s,-2.83,3.42)
    for y in (-20,0,20):
        tubo('Volt',[(77*s,y,-2.6),(74*s,y,-2.6),(70*s,y,-2.6)],.32)
    # Cada eletrodo está preso à base. O par central é o do close.
    for y in (-30,-10,10,30):
        mat='EletrodoA' if y==10 else 'EletrodoB' if y==-10 else 'Guia'
        caixa('Base',70*s,y,-.21,7.4,6,5.62,.65)
        caixa(mat,60*s,y,2.89,24,4,4.81,.71,.385)
        caixa('Titanio',70*s,y,5.46,3.28,2.4,.42,.51)
        disco('Grafite',70*s,y,5.77,.65,.27,8)
        caixa('Noite',53*s,y,5.39,6.23,.48,.21,.17)

peca('Tampa')
caixa('Borracha',0,0,11.1,193.8,173,6.3,8.2,1.25,passos=7)
caixa('Grafite',0,0,14.36,185.7,164.7,.9,6.2,.39,passos=7)
caixa('Noite',0,0,14.89,178.5,157.5,.36,4.62,.085)
anel('Volt',0,0,15.09,46,5,96)
disco('Volt',0,0,15.21,13.88,.42,72)
disco('Guia',-72,65,15.11,5.13,.29,48)

peca('Moldura')
for s in (-1,1):
    caixa('Titanio',s*41,0,2.75,5.9,72,5.1,.66)
    caixa('Dente',0,s*33,2.75,76.1,6,5.1,.64)
    caixa('Guia',0,s*33,5.47,21.5,2.64,.42,.68)
    for y in (-20,0,20):
        caixa('Dente',s*53.94,y,2.89,20,4,4.81,.68,.385)
        caixa('Silicio',s*53.94,y,5.34,16.2,1.35,.21,.38)
    for j in range(5):
        for x in (-1,1):
            disco('Grafite',x*(15.4+j*4.45),33*s,5.4,1.11,.26,12)

# As flexuras têm uma origem solidária à âncora. O player deforma o vão livre.
def sanfona(nome, ext, largura, vertical):
    peca(nome)
    linha=[(0,0),(ext*.12,0)]
    for k in range(4):
        a=ext*(.12+.19*k)
        b=ext*(.31+.19*k)
        u=largura*(-1)**k
        linha.extend([(a,u),(b,u)])
    linha.append((ext*.88,0))
    linha.append((ext,0))
    tubo('Ouro',[(y,x,2.48) if vertical else (x,y,2.48) for x,y in linha],.718,9)


sanfona('FlexuraY',15,4.33,True)
sanfona('FlexuraX',17.05,5.74,False)

# Furos passantes chanfrados. Uma coroa quadrada por célula conserva a abertura.
peca('Massa')
def celula(x,y):
    n=20
    a=[tau*j/n + pi/4 for j in range(n)]
    vs=[]
    for z,r in ((.1,None),(.1,1.87),(.68,1.49),(4.93,1.49),(5.6,1.86),(5.6,None)):
        for t in a:
            d=r or 3/max(abs(cos(t)),abs(sin(t)))
            vs.append((x+d*cos(t),y+d*sin(t),z))
    for k in range(5):
        faces=[(k*n+i,k*n+(i+1)%n,(k+1)*n+(i+1)%n,(k+1)*n+i) for i in range(n)]
        malha('Base' if k==2 else 'Cobre' if k in (1,3) else 'Silicio',vs,[f[::-1] for f in faces])


for i in range(-3,4):
    for j in range(-3,3):
        celula(6*i,6*j+3)
for lado in (-1,1):
    caixa('Silicio',0,lado*18.75,2.85,42,1.52,5.5,.58)
    caixa('Ouro',0,lado*18.75,5.62,32,.5,.16,.21)
    for y in (-10,10):
        caixa('Titanio',20.6*lado,y,2.68,.89,2.45,4.85,.14)


for lado in (-1,1):
    x=21*lado
    malha('Cobre',[(x,-19.5,.1),(x,19.5,.1),(x,19.5,5.6),(x,-19.5,5.6)],
          [(0,1,2,3) if lado==1 else (3,2,1,0)])

for (nome, cor), (v, f, flags) in dados.items():
    me = bpy.data.meshes.new(nome+'_'+cor)
    me.from_pydata([(x*.001,-z*.001,y*.001) for x,y,z in v], [], f)
    me.update()
    if nome == 'Patrocinio':
        uv = me.uv_layers.new(name='Placa')
        for loop in me.loops:
            x, _, z = me.vertices[loop.vertex_index].co
            uv.data[loop.index].uv = (.5+x/.045, .5+(z+.025)/.018)
    me.materials.append(materiais[cor])
    for pol, smooth in zip(me.polygons, flags):
        pol.use_smooth = smooth
    obj = bpy.data.objects.new(me.name, me)
    bpy.context.collection.objects.link(obj)
    obj.parent = partes[nome]
    assert not me.validate(verbose=True), me.name

# Os conjuntos de demonstração ficam lado a lado no arquivo de trabalho.
def situar(nome, x, y=0, z=0):
    partes[nome].location=(.001*x,-.001*z,.001*y)


for nome in ('Telefone','Circuito','Patrocinio'):
    situar(nome,-270)
situar('Vidro',-178)
situar('Tampa',0,213)
situar('FlexuraX',21,10)
situar('FlexuraY',26,36)
for nome in ('Mesa','Ficha'):
    situar(nome,211)
local.mkdir(parents=True, exist_ok=True)
bpy.context.scene.unit_settings.system = 'METRIC'
bpy.context.scene.unit_settings.length_unit = 'MILLIMETERS'
bpy.context.view_layer.update()
bpy.context.preferences.filepaths.save_version = 0
bpy.ops.wm.save_as_mainfile(filepath=str(local/'giroscopio.blend'), compress=True)
for p in partes.values():
    p.location = (0,0,0)
bpy.context.view_layer.update()
dest = D/'giroscopio.glb'
bpy.ops.export_scene.gltf(filepath=str(dest), export_format='GLB', export_apply=True,
    export_yup=True, export_animations=False, export_extras=False, export_lights=False,
    export_cameras=False, export_materials='EXPORT', export_texcoords=True, export_normals=True)
registro = dict(modelo=dest.name, versao=1, blender=bpy.app.version_string,
    fonte=Path(__file__).name, sha256=hashlib.sha256(dest.read_bytes()).hexdigest(),
    origem='ThreeDim. Celular genérico, mesa giratória, ficha e modelo conceitual de um giroscópio vibratório.',
    licenca='Produção interna. Malhas originais do episódio, sem original externo.',
    grupos=list(partes), materiais=sorted({c for nome,c in dados}),
    escala='Celular em mm. Mesa e chip ampliado em escalas didáticas independentes.',
    sensor=dict(centroDentes=10,espessura=4,cursoX=8.4,limiteY=3.6))
(D/'modelos.json').write_text(json.dumps(registro, ensure_ascii=False, indent=2)+'\n', encoding='utf8')
print('GLB', dest.stat().st_size, 'bytes', registro['sha256'])
