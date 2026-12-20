"""Ferramentas de malha para as duas coleções do episódio. Milímetros locais, Z para cima, câmera no lado -Y.
Cada grupo tem sua própria escala de apresentação e um pivô para animação.
O cenário de cada diorama é montado pelo Three.js usando estes grupos.
"""
from collections import defaultdict
from math import sin, cos, pi, tau, sqrt
from pathlib import Path
import json, hashlib, random
import bpy
from mathutils import Matrix, Vector

D = Path(__file__).resolve().parent
raiz = D.parents[1]
local = raiz / 'local' / D.name
local.mkdir(exist_ok=True, parents=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
rnd = random.Random(27)
# Cor de base, metalicidade e rugosidade. Os nomes das superfícies alimentam
# também as texturas atualizáveis e os detalhes de acabamento do render.
mats = {}
def mat(nome, cor, m=0, r=.48):
    a=bpy.data.materials.new(nome)
    a.diffuse_color=tuple(((int(cor[i:i+2],16)/255+.055)/1.055)**2.4 for i in [0,2,4])+(1,)
    a.roughness=r
    a.metallic=m
    a.use_nodes=True
    shader=a.node_tree.nodes.get('Principled BSDF')
    shader.inputs['Base Color'].default_value=a.diffuse_color
    shader.inputs['Metallic'].default_value=m
    shader.inputs['Roughness'].default_value=r
    mats[nome]=a
for c in [
    ('Ferro','252c30',.68,.28),('Grafite','374448',.45,.39),('Carbono','13191b',.25,.41),
    ('Niobio','bcc5c8',.9,.24),('Aco','869498',.86,.32),('Espelho','c9d1cc',.95,.17),
    ('Marfim','e2ded1',.1,.36),('Fibra','b9b39d',.12,.55),('Tecla','414c4e',.11,.42),
    ('Mostarda','d3932f',.32,.34),('Borracha','101215',.02,.67),('Vidro','102433',.64,.094),
    ('Cobre','ce8157',.77,.3),('Aluminio','c8c7c1',.67,.38),('Ouro','f6b855',.89,.24),
    ('Latão','cea258',.8,.34),('Fio','ecebe0',.78,.3),('Isolante','345963',.16,.28),
    ('Patina','356469',.62,.36),('Sabia','647773',.38,.33),('Vermelho','be583f',.25,.33),
    ('Volt','d6fb04',.03,.37),('Lampada','fcf4cb'),('Fria','bbeaff'),('Led','d6fb04'),('Indicador','ff733f'),
    ('Piso','303b3d',.38,.44),('Parede','172327',.18,.62),('Madeira','886245',.05,.42),
    ('Mesa','303838',.17,.48),('Regua','355155',.25,.49),('Papel','efeada',0,.86),
    ('Tela','1d2728'),('Visor','192628'),('Patrocinio','28302e',.24,.48),
    ('Lousa','243538',.18,.47),('Fundo','283734',.22,.55),('Ceramica','e6e8e1',.08,.37),
    ('Lente','27302f',.36,.18),('Numero','212928'),('Etiqueta','efe5c9'),
    ('Silicio','465566',.67,.19),('Wafer','70767b',.82,.19),('Circuito','193042',.68,.24),
    ('Sinal','d6fb04'),('Laser','a7def2'),('Nucleo','d6fb04'),('Sombra','091317'),
    ('Guia','dadfdc',.53,.31),('Envelope','d5c5a6'),('Prova','e9e5d3'),('Marcador','ffbcc2'),
    ('Passagem','d6fb04'),('Matriz','0b0d0f'),('BaseOptica','555d62',.73,.43),
    ('Barra','eeeee7',.03,.25),('Onda','658d9b',.18,.25),('Monitor','141a1d')
]: mat(*c)

data=defaultdict(lambda:[[],[],[]])
X,Y,Z=Vector((1,0,0)),Vector((0,1,0)),Vector((0,0,1))
def grupo(n):
    global grupo_atual
    grupo_atual=n

def malha(c,vs,fs,liso=False):
    assert c in mats
    vertices,faces,suave=data[(grupo_atual,c)]
    n=len(vertices)
    vertices.extend(vs)
    faces.extend(tuple(n+j for j in face) for face in fs)
    if type(liso) is bool: suave.extend([liso]*len(fs))
    else: suave.extend(liso)

def unir(c,anels,tampa=True,liso=True):
    n=len(anels[0])
    vs=[v for an in anels for v in an]
    fs=[(j*n+i,j*n+(i+1)%n,(j+1)*n+(i+1)%n,(j+1)*n+i) for j in range(len(anels)-1) for i in range(n)]
    sm=[liso]*len(fs)
    if tampa:
        fs.extend([tuple(reversed(range(n))),tuple(range(len(vs)-n,len(vs)))])
        sm.extend([False,False])
    malha(c,vs,fs,sm)

def caixa(c,x,y,z,w,d,h,r=0,b=0,k=4,rot=0,rx=0):
    # Perfil de cantos circulares com filete superior e inferior.
    centro=Vector((x,y,z))
    R=Matrix.Rotation(rot,3,'Z') @ Matrix.Rotation(rx,3,'X')
    b=min(b,h*.47,w*.18,d*.18)
    r=max(min(r,w*.499,d*.499),b*1.012)
    def faixa(a,alt):
        if not r:
            vs=[(-w/2,-d/2),(w/2,-d/2),(w/2,d/2),(-w/2,d/2)]
        else:
            vs=[]
            for j,(sx,sy) in enumerate(((1,1),(-1,1),(-1,-1),(1,-1))):
                for i in range(k+1):
                    t=(j+i/k)*pi/2
                    vs.append((sx*(w/2-r)+(r-a)*cos(t),sy*(d/2-r)+(r-a)*sin(t)))
        return [centro+R@Vector((vx,vy,alt)) for vx,vy in vs]
    if b: p=[(b,-h/2),(.24*b,-h/2+b*.24),(0,-h/2+b),(0,h/2-b),(.24*b,h/2-b*.24),(b,h/2)]
    else: p=[(0,-h/2),(0,h/2)]
    unir(c,[faixa(a,l) for a,l in p],liso=bool(r and k>=3))

def eixo(v):
    v=Vector(v).normalized()
    a=Z if abs(v.z)<.83 else X
    e=(a-v.dot(a)*v).normalized()
    return e,v.cross(e),v

def torno(c,p,pr,n=40,ax=Z,cap=True,lis=True):
    a,b,v=eixo(ax)
    cs=[a*cos(tau*i/n)+b*sin(tau*i/n) for i in range(n)]
    unir(c,[[Vector(p)+v*t+u*r for u in cs] for t,r in pr],cap,lis and n>8)

def disco(c,x,y,z,r,h,n=36,b=0,ax=Z):
    b=min(b,h*.45,r*.45)
    pr=[(-h/2,r),(h/2,r)]
    if b: pr=[(-h/2,r-b),(-h/2+.28*b,r-.28*b),(-h/2+b,r),(h/2-b,r),(h/2-.28*b,r-.28*b),(h/2,r-b)]
    torno(c,(x,y,z),pr,n,ax)

def aro(c,p,r,w,h,ax=Z,n=48):
    a=h/2
    torno(c,p,[(-a,r-w),(-a,r),(a,r),(a,r-w),(-a,r-w)],n,ax,False,False)

def tubo(c,pontos,r,n=8):
    # Base transportada ao longo da curva. A seção é normal à tangente.
    ps=[Vector(p) for p in pontos]
    a=eixo(ps[1]-ps[0])[0]
    aneis=[]
    for i,p in enumerate(ps):
        v=(ps[min(len(ps)-1,i+1)]-ps[max(0,i-1)]).normalized()
        a=(a-v*a.dot(v)).normalized()
        b=v.cross(a)
        aneis.append([p+r*(a*cos(tau*j/n)+b*sin(tau*j/n)) for j in range(n)])
    unir(c,aneis)

def bez(p0,p1,p2,p3,m=16):
    a,b,c,d=map(Vector,(p0,p1,p2,p3))
    return [a*(1-t)**3+3*b*t*(1-t)**2+3*c*t*t*(1-t)+d*t**3 for t in [i/m for i in range(m+1)]]

def esfera(c,p,r,n=36):
    passos=n//2
    torno(c,p,[(r*sin(a),r*cos(a)) for a in [-pi*.499+i*pi*.998/passos for i in range(passos+1)]],n)

def parafuso(x,y,z,r=2,ax=Z):
    v=Vector(ax)
    disco('Aco',x,y,z,r,r*.55,12,ax=ax)
    disco('Carbono',*(Vector((x,y,z))+v*(r*.29)),r*.49,r*.05,6,ax=ax)

def fio(c,x,y,z,h,r=3):
    disco(c,x,y,z-h/2,r,h,12)
    for alt in [z,z-h]:
        disco('Latão',x,y,alt,r*1.6,6,8)

def raio(i,n,r,z,delta=0):
    a=delta+i*tau/n
    return Vector((r*cos(a),r*sin(a),z))

def lamina(c,x,y,z,w,h):
    malha(c,[(x-w/2,y-h/2,z),(x+w/2,y-h/2,z),(x+w/2,y+h/2,z),(x-w/2,y+h/2,z)],[(0,1,2,3)])


# Organização da fonte por conjunto.
# As posições de exibição são restauradas
# para zero antes da exportação, para os pivôs coincidirem com os do filme.
def exportar(base):
    partes = {}
    for (nome,cor),(vs,fs,sm) in data.items():
        if nome not in partes:
            pai=bpy.data.objects.new(nome,None)
            bpy.context.collection.objects.link(pai)
            pai.empty_display_size=.024
            partes[nome]=pai
        me=bpy.data.meshes.new(nome+'_'+cor)
        me.from_pydata([(x*.001,y*.001,z*.001) for x,y,z in vs],[],fs)
        me.update()
        me.materials.append(mats[cor])
        for p,s in zip(me.polygons,sm): p.use_smooth=s
        if cor in ('Visor','Patrocinio','Numero','Etiqueta','Prova','Wafer','Lousa','Fundo','Regua','Monitor','Matriz','Laser','Circuito','Barra','Onda','Mesa','Sombra'):
            uv=me.uv_layers.new(name='Frente')
            a,b,c=zip(*vs)
            h=2 if nome in ('Display','Painel','VisorDados','Medidor','Livro') else 1
            d=(a,b,c)[h]
            x0,x1,y0,y1=min(a),max(a),min(d),max(d)
            for loop in me.loops:
                i=loop.vertex_index
                uv.data[loop.index].uv=((a[i]-x0)/max(.000001,x1-x0),(d[i]-y0)/max(.000001,y1-y0))
        ob=bpy.data.objects.new(me.name,me)
        bpy.context.collection.objects.link(ob)
        ob.parent=partes[nome]
        assert not me.validate(verbose=True),me.name

    for i,(nome,p) in enumerate(partes.items()):
        p.location=(3.8*(i%6),3.8*(i//6),0)
    bpy.context.scene.unit_settings.system='METRIC'
    bpy.context.scene.unit_settings.length_unit='MILLIMETERS'
    bpy.context.view_layer.update()
    bpy.context.preferences.filepaths.save_version=0
    bpy.ops.wm.save_as_mainfile(filepath=str(local/(base+'.blend')),compress=True)
    for p in partes.values():p.location=(0,0,0)
    bpy.context.view_layer.update()
    dest=D/(base+'.glb')
    bpy.ops.export_scene.gltf(filepath=str(dest),export_format='GLB',export_apply=True,export_yup=True,
        export_animations=False,export_extras=False,export_lights=False,export_cameras=False,
        export_materials='EXPORT',export_texcoords=True,export_normals=True)
    return dest, partes
