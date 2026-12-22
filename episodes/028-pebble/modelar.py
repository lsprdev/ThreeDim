"""Caixa, botões e pulseira do estudo óptico do Pebble Time 2.

O desenho usa mm e olha para o plano XY. A face do LCD fica em Z = 0.
Na cena do Blender, Z aponta para cima. No GLB, Y aponta para cima.
"""
import hashlib
import json
from collections import defaultdict
from math import cos, sin, pi
from pathlib import Path

import bpy
from mathutils import Vector
from mathutils.geometry import tessellate_polygon

pasta = Path(__file__).resolve().parent
local = pasta.parents[1]/'local'/pasta.name
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.context.preferences.filepaths.save_version = 0
cena = bpy.context.scene
cena.unit_settings.system = 'METRIC'
cena.unit_settings.length_unit = 'MILLIMETERS'
materiais = {}
dados = defaultdict(lambda: ([], [], []))
grupos = {}
cores = {
    'Aco': ('B7C4CF', .91, .31), 'Bisel': ('DDE4E9', .96, .16),
    'Aluminio': ('82929C', .85, .35), 'Preto': ('0C121D', .15, .32),
    'Juncoes': ('1A2933', .26, .53), 'Sombra': ('05070A', .03, .67),
    'Vidro': ('101924', .35, .13), 'Cristal': ('192F41', .63, .08),
    'Azul': ('008ED3', .025, .68), 'Silicone': ('08A6E8', .025, .65),
    'Neutro': ('08A6E8', .025, .65), 'LCD': ('E7ECD8', 0, .42),
    'Contato': ('F1B562', .84, .22), 'Mascara': ('141418', 0, .9),
}
for nome, (s, metal, rugosidade) in cores.items():
    mat = bpy.data.materials.new(nome)
    mat.use_nodes = True
    shader = mat.node_tree.nodes.get('Principled BSDF')
    rgb = [int(s[i:i+2], 16)/255 for i in (0, 2, 4)]
    c = [((v+.055)/1.055)**2.4 if v>.04045 else v/12.92 for v in rgb]+[1.]
    mat.diffuse_color = c
    shader.inputs['Base Color'].default_value = c
    shader.inputs['Roughness'].default_value = rugosidade
    shader.inputs['Metallic'].default_value = metal
    materiais[nome] = mat


def conjunto(nome):
    global grupo
    ob = bpy.data.objects.new(nome, None)
    ob.empty_display_size = .003
    cena.collection.objects.link(ob)
    grupos[nome] = ob
    grupo = nome


def malha(c, vs, fs, lisa=False):
    pontos, faces, suaves = dados[grupo, c]
    n = len(pontos)
    pontos.extend(vs)
    for f in fs:
        faces.append(tuple(i+n for i in f))
        suaves.append(lisa)


def contorno(w, h, r, n=14):
    r = min(w*.4999, h*.4999, r)
    return [(i*(w/2-r)+r*cos(a), j*(h/2-r)+r*sin(a))
            for k,(i,j) in enumerate([(1,1),(-1,1),(-1,-1),(1,-1)])
            for t in range(n+1) for a in [(k+t/n)*pi/2]]


def costura(c, a, b, lisa=True, inverter=False):
    m = len(a)
    assert m == len(b)
    fs = [(i,(i+1)%m,m+(i+1)%m,m+i) for i in range(m)]
    malha(c, a+b, [f[::-1] if inverter else f for f in fs], lisa)


def tampa(c, vs, inverter=False):
    malha(c, vs, [tuple(reversed(range(len(vs)))) if inverter else tuple(range(len(vs)))])


def camadas(c, perfis, centro=(0,0,0), n=14, girar=None, fechar=True):
    # Cada seção inclui a cor do trecho que chega até ela.
    x, y, z = centro
    def localiza(a,b,h):
        u, v, t = girar(a,b,h) if girar else (a,b,h)
        return (u+x, v+y, t+z)
    anterior = None
    for h,w,d,r,*cor in perfis:
        atual = [localiza(a,b,h) for a,b in contorno(w,d,r,n)]
        tom = cor[0] if cor else c
        if anterior is not None:
            costura(tom, anterior, atual)
        elif fechar:
            tampa(c, atual, True)
        anterior = atual
    if fechar:
        tampa(c, atual)


def placa(c, xyz, w,h,esp,r,b=.06,n=8,giro=None):
    b = min(b,esp*.36,r*.85)
    e = esp/2
    camadas(c,[(-e,w-2*b,h-2*b,r-b),(-e+b,w,h,r),
               (e-b,w,h,r),(e,w-2*b,h-2*b,r-b)],xyz,n,giro)


def anel(c, xy, z, larg, alt, raio, borda, n=16):
    x,y=xy
    def face(q):
        return [(a+x,b+y,z) for a,b in contorno(larg-2*q,alt-2*q,raio-q,n)]
    costura(c,face(0),face(borda),False)


conjunto('Caixa')
# O corpo central fica entre o encaixe das duas tiras. Os extremos das asas dão os 43 mm.
camadas('Aco',[
    (-9.56,30.5,33.0,5.92),(-9.4,31.8,34.1,6.22,'Aluminio'),
    (-8.94,33.0,35.6,6.7),(-7.48,35.54,38.4,7.6),(-7.22,35.81,38.66,7.72),
    (-6.86,35.94,38.85,7.65),(-6.42,35.94,38.85,7.65),
    (-6.31,35.69,38.56,7.61,'Aluminio'),(-6.1,35.68,38.56,7.61,'Juncoes'),
    (-6.02,36,38.88,7.69,'Bisel'),(-2.2,36,38.88,7.69),
    (-1.50,35.88,38.78,7.5),(-1.0,35.57,38.47,7.25),
    (-.60,35.02,37.95,6.99),(-.37,34.51,37.46,6.7,'Bisel'),
    (-.20,33.95,36.92,6.43,'Bisel'),(-.14,33.45,36.4,6.2),
    (-.14,32.55,35.55,5.81),(-.24,32.25,35.20,5.61,'Sombra')
], n=24, fechar=False)
placa('Aluminio',(0,0,-9.39),30.7,33.25,.41,6.2,.11,16)
for i in (-1,1):
    for j in (-1,1):
        placa('Aco',(13.22*i,18.34*j,-5.61),4.22,6.32,5.34,1.53,.78,15)
        placa('Aluminio',(11.09*i,19.91*j,-5.95),.66,2.3,2.25,1.10,.16,12)
    placa('Sombra',(0,i*19.28,-5.82),22.6,.47,3.16,.16,.05,4)
# Frente. A tela fica ligeiramente acima do inserto opaco.
conjunto('Lente')
camadas('Vidro',[(-.43,32.1,35.05,5.6),(-.22,32.17,35.09,5.62,'Preto'),
    (-.135,32.08,34.99,5.55,'Cristal'),(-.082,31.85,34.80,5.4,'Bisel'),
    (-.035,31.57,34.59,5.31),(-.026,31.22,34.24,5.13)], n=24)
anel('Preto',(0,0),-.021,25.9,29.42,2.68,.34,20)
conjunto('Visor')
tampa('LCD',[(x,y,0) for x,y in contorno(25.12,28.6368,2.36,23)])
# Botões trapezoidais e sulcos diagonais nas duas faces compridas.
for lado,k in [(-1,0),(1,0),(1,1),(1,2)]:
    conjunto('Voltar' if lado<0 else ['Cima','Centro','Baixo'][k])
    y = [10.2,0,-10.2][k]
    def lateral(u,v,d):
        return lado*d,v,-lado*u
    placa('Sombra',(17.96*lado,y,-3.77),4.16,8.15,.59,1.22,.18,12,lateral)
    placa('Aluminio',(18.34*lado,y,-3.77),3.39,7.76,1.1,1.05,.22,12,lateral)
    placa('Aco',(18.58*lado,y,-3.77),3.24,7.48,.82,1,.21,12,lateral)
    for j in range(-7,8):
        def ranhura(u,v,d):
            return lateral(u,v+.23*u,d)
        placa('Bisel',(19*lado,y+.39*j,-3.77),2.34,.167,.108,.064,.025,3,ranhura)
conjunto('Inferior')
placa('Preto',(0,0,-9.74),25.4,29.7,1.05,5.83,.32,12)
for mat,z,diam,prof in [('Juncoes',-10.29,17.3,.37),('Aco',-10.52,15.64,.33),('Cristal',-10.73,14.91,.33)]:
    placa(mat,(0,0,z),diam,diam,prof,diam/2,.09,23)
for j in (-1,1):
    for i in (-1,1):
        placa('Preto',(i*13.15,j*14.14,-9.68),1.7,1.7,.2,.83,.05)
        placa('Bisel',(i*13.15,j*14.14,-9.77),1.15,1.15,.17,.57,.025)
    placa('Contato',(j*2.11,-11.32,-10.37),2.6,2.6,.37,1.29,.07,13)


# Tiras em silicone, com furos que atravessam o volume e chanfro nas bordas.
def tira(t, x, z):
    curvatura = max(0., abs(t)-21.)
    a = min(curvatura/47., 1.48)
    tramo = max(0., curvatura-47.*a)
    s = 1 if t>0 else -1
    return (x,s*(min(abs(t),21.)+(47+z)*sin(a)+tramo*cos(a)),
            -5.61-47+(47+z)*cos(a)-tramo*sin(a))


def modulo(y, dy, furo=False):
    # O mesmo número de amostras em ambos os contornos mantém o furo aberto.
    n=10
    def borda(w, z):
        # Retângulo externo plano. Cada canto acompanha o quarto correspondente do furo.
        lados = []
        for k,(a,b) in enumerate([(1,1),(-1,1),(-1,-1),(1,-1)]):
            for i in range(n+1):
                u=i/n
                x0, y0 = (a,0) if k%2==0 else (0,b)
                x1, y1 = (0,b) if k%2==0 else (a,0)
                x = (x0+(a-x0)*min(1,2*u))*(1-max(0,2*u-1))+x1*max(0,2*u-1)
                h = (y0+(b-y0)*min(1,2*u))*(1-max(0,2*u-1))+y1*max(0,2*u-1)
                lados.append(tira(y+h*dy/2,x*w/2,z))
        return lados
    # Remover amostras duplicadas nas emendas.
    ext = lambda z:[v for k,v in enumerate(borda(21.34,z)) if k%(n+1)!=n]
    topo = ext(1.25)
    base = ext(-1.25)
    if furo:
        def fenda(w,h,z):
            return [tira(y+b,a,z) for a,b in contorno(w,h,h*.499,9)]
        a,b = fenda(4.04,2.68,1.25),fenda(3.98,2.62,-1.25)
        costura('Silicone',topo,a,False)
        costura('Azul',base,b,False,True)
        u,v=fenda(3.71,2.34,1.07),fenda(3.71,2.34,-1.08)
        costura('Azul',a,u)
        costura('Azul',u,v)
        costura('Azul',v,b)
    else:
        # Grade de três colunas para que a tira acompanhe a curvatura.
        for l in [-1,1]:
            a,b=y-dy/2,y+dy/2
            malha('Silicone' if l>0 else 'Azul',
                  [tira(t,x,l*1.25) for t in (a,b) for x in (-10.67,10.67)],
                  [(0,1,3,2)] if l>0 else [(2,3,1,0)])
    for lado in (-1,1):
        curva=[(10.67,-1.25),(10.89,-1.16),(11,-.88),(11,.88),(10.89,1.16),(10.67,1.25)]
        for (x1,z1),(x2,z2) in zip(curva,curva[1:]):
            malha('Silicone',[tira(y+desl*dy/2,lado*x,z) for x,z in ((x1,z1),(x2,z2)) for desl in (-1,1)],
                  [(0,1,3,2)] if lado>0 else [(2,3,1,0)],True)


for s in (1,-1):
    conjunto('TiraSuperior' if s>0 else 'TiraInferior')
    for k in range(10):
        modulo(s*(19.8+k*1.6),1.6)
    for k in range(11):
        modulo(s*(37.7+k*5.4),5.4,s<0)
    a=s*94.4
    malha('Azul',[tira(a,x,z) for z in (-1.25,1.25) for x in (-10.67,10.67)],
          [(0,2,3,1)] if s>0 else [(0,1,3,2)])
# Superfície sem campanha, UV 16 × 5 mm, sobre a pulseira superior.
conjunto('Patrocinio')
for k in range(4):
    malha('Neutro',[tira(y,x,1.29) for y in (23+1.25*k,24.25+1.25*k) for x in (-8,8)],[(0,1,3,2)])

# Gobo de luz fora do campo da câmera. A silhueta é projetada com penumbra sobre o conjunto.
conjunto('SombraDaMao')
mao=[(68,48),(55,44),(44,37),(37,29),(33,26),(21,24),(12,22),
     (8,20),(6.5,17),(6.9,13.7),(10,11.5),(19,11.8),(31,12.5),
     (32,11.1),(22,10),(7,8.9),(3,7.5),(.9,5.2),(.3,2.6),
     (1.1,.4),(3.6,-1.3),(8,-2.1),(25,-1.1),(31,-1),(31,-2.2),
     (18,-3),(8,-4.8),(5,-6.2),(4,-9.1),(4.6,-11.8),(7,-13.4),
     (13,-13.7),(25,-11.9),(33,-11.4),(33,-12.5),(18,-16),
     (15,-18.1),(14.6,-20.6),(15.4,-23.1),(18.7,-24.2),(25,-23.5),
     (41,-20.5),(55,-16),(69,-16)]
for _ in range(3):
    mao = [((1-u)*a+u*c,(1-u)*b+u*d) for (a,b),(c,d) in zip(mao,mao[1:]+mao[:1]) for u in (.25,.75)]
vs = [Vector((x,y,35.)) for x,y in mao]
malha('Mascara',vs,tessellate_polygon([vs]))

for (nome,cor),(v,faces,flags) in dados.items():
    m=bpy.data.meshes.new(nome+'_'+cor)
    m.from_pydata([(x*.001,-z*.001,y*.001) for x,y,z in v],[],faces)
    m.update()
    assert not m.validate(verbose=True),m.name
    m.materials.append(materiais[cor])
    for p,s in zip(m.polygons,flags):
        p.use_smooth=s
    if nome in ('Patrocinio','Visor'):
        uv=m.uv_layers.new(name='Aplicacao')
        for lp in m.loops:
            x,y,z=m.vertices[lp.vertex_index].co
            uv.data[lp.index].uv=(.5+x/.016,(z-.023)/.005) if nome=='Patrocinio' else (.5+x/.02512,.5+z/.0286368)
    obj=bpy.data.objects.new(m.name,m)
    cena.collection.objects.link(obj)
    obj.parent=grupos[nome]
    if nome=='SombraDaMao':
        obj.hide_render=True
        obj.display_type='WIRE'

local.mkdir(parents=True, exist_ok=True)
bpy.context.view_layer.update()
bpy.ops.wm.save_as_mainfile(filepath=str(local/'pebble.blend'),compress=True)
dest=pasta/'pebble.glb'
bpy.ops.export_scene.gltf(filepath=str(dest),export_format='GLB',export_apply=True,
    export_yup=True,export_animations=False,export_extras=False,export_lights=False,
    export_cameras=False,export_materials='EXPORT',export_texcoords=True,export_normals=True)
registro=dict(modelo=dest.name,versao=1,blender=bpy.app.version_string,
    fonte=Path(__file__).name,sha256=hashlib.sha256(dest.read_bytes()).hexdigest(),
    origem='ThreeDim. Reconstrução original do exterior do Pebble Time 2 e gobo de mão, desenhados em Blender. Escala das fotos e limites em fontes.md.',
    licenca='Produção interna. Sem importação de malhas, texturas, mostradores ou marcas gráficas do fabricante.',
    grupos=list(grupos),materiais=sorted({cor for nome,cor in dados}),
    unidade='m',caixaMm=[36,43,10.9],pulseiraMm=22,visorPx=[200,228],
    visorMm=[25.12,28.6368],versaoMostrador='amanhecer-1')
(pasta/'modelos.json').write_text(json.dumps(registro,ensure_ascii=False,indent=2)+'\n',encoding='utf8')
print('GLB',dest.stat().st_size,'bytes',registro['sha256'])
