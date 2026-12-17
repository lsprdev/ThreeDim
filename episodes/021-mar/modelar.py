"""Modelos do episódio 021. Execute no Blender em segundo plano. Metros e Z para cima."""
import bpy, json, hashlib, math
from pathlib import Path
from math import sin, cos, tau, pi
from mathutils import Vector
from collections import defaultdict

D=Path(__file__).resolve().parent
bpy.ops.wm.read_factory_settings(use_empty=True)
partes={}
dados=defaultdict(lambda:[[],[],[]])
def peca(nome,pai=None):
    global parte
    e=bpy.data.objects.new(nome,None)
    bpy.context.collection.objects.link(e)
    if pai:e.parent=partes[pai]
    partes[nome]=e
    parte=nome

cores={
    'Casco':('203443',.37),'Silhueta':('0D1821',.16),'Quilha':('AE4336',.24),
    'Prata':('C9D8DF',.52),'Metal':('728798',.58),'Ferro':('455968',.55),
    'Cinza':('8795A1',.30),'Piso':('644241',.13),'Vidro':('163747',.31),
    'Branco':('F2F4F0',.15),'Marfim':('DEE5E3',.18),'Aviso':('FFAC43',.23),
    'Boia':('F66B38',.23),'Vermelho':('CE3739',.17),'Dourado':('CE9150',.64),
    'Motor':('453F42',.65),'Grafite':('1F292D',.34),'Sombra':('1A252B',.04),
    'Luz':('FFCC81',0),'Painel':('1A4164',.29),'Mar':('1C4658',0),'Faixa':('D6FB04',0)
}
materiais={}
for cor,(hexcolor,metal) in cores.items():
    m=bpy.data.materials.new(cor)
    m.use_nodes=True
    s=m.node_tree.nodes.get('Principled BSDF')
    c=[(int(hexcolor[i:i+2],16)/255)**2.2 for i in [0,2,4]]+[1]
    m.diffuse_color=c
    s.inputs['Base Color'].default_value=c
    s.inputs['Roughness'].default_value=.36 if metal>.3 else .59
    s.inputs['Metallic'].default_value=metal
    materiais[cor]=m

def malha(c,v,f,suave=False):
    a,b,flags=dados[parte,c]
    k=len(a)
    a.extend(v)
    b.extend(tuple(i+k for i in face) for face in f)
    flags.extend([suave]*len(f))

def secoes(c,rings,sm=False):
    n=len(rings[0])
    h=(len(rings)-1)*n
    faces=[(i+j,i+(j+1)%n,i+(j+1)%n+n,i+j+n) for i in range(0,h,n) for j in range(n)]
    malha(c,[pos for r in rings for pos in r],faces,sm)
    malha(c,rings[0][::-1],[range(n)])
    malha(c,rings[-1],[range(n)])

def caixa(c,x,y,z,a,b,h,q=0):
    u,v=a/2,b/2
    q=min(q,u*.8,v*.8)
    pts=[(-u,-v),(u,-v),(u,v),(-u,v)] if not q else [(-u+q,-v),(u-q,-v),(u,-v+q),(u,v-q),(u-q,v),(-u+q,v),(-u,v-q),(-u,-v+q)]
    secoes(c,[[(x+i,y+j,z+k) for i,j in pts] for k in [-h/2,h/2]])

def torno(c,x,y,perfis,n=36):
    secoes(c,[[(x+r*cos(tau*i/n),y+r*sin(tau*i/n),z) for i in range(n)] for z,r in perfis],True)

def disco(c,x,y,z,r,h,n=24):
    torno(c,x,y,[(z-h/2,r),(z+h/2,r)],n)

def barra(c,a,b,r,n=7):
    a,b=Vector(a),Vector(b)
    d=(b-a).normalized()
    e=d.orthogonal().normalized()
    f=d.cross(e)
    secoes(c,[[p+r*(cos(tau*i/n)*e+sin(tau*i/n)*f) for i in range(n)] for p in (a,b)],True)

def arco(c,z,r,h,start,end,n=20):
    v=[(r*cos(k),r*sin(k),j) for k in (start+(end-start)*i/n for i in range(n+1)) for j in (z,z+h)]
    malha(c,v,[(i,i+2,i+3,i+1) for i in range(0,2*n,2)],True)

def gradil(x,y,z,a,b,n):
    for i in range(n+1):
        caixa('Prata',x+a*i/n,y+b*i/n,z+.52,.064,.064,1.04)
    for h in [.56,1.04]:caixa('Prata',x+a/2,y+b/2,z+h,abs(a)+.075,abs(b)+.075,.055)

# Convés reforçado, popa à esquerda, proa à direita.
peca('Navio')
peca('Estrutura','Navio')
def secao(z,dx,w):
    esq=-80-dx*.26
    lados=[(esq,-w+1.6),(esq+1.6,-w),(47,-w),(57,-w*.99),(65+dx*.33,-w*.875),(72+dx*.7,-w*.67),(77+dx*.92,-w*.392),(80+dx,-w*.14)]
    return [(x,y,z) for x,y in lados]+[(x,-y,z) for x,y in lados[::-1]]
secoes('Quilha',[secao(-4,-6,18),secao(.24,-3,19.85),secao(1.45,-1.7,20)])
secoes('Casco',[secao(1.45,-1.7,20),secao(6.44,0,20)])
secoes('Piso',[secao(6.44,0,20),secao(6.57,0,20)])
secoes('Ferro',[secao(6.15,0,20.09),secao(6.38,0,20.09)])
for k in [-1,1]:
    for x in range(-78,52,8):
        caixa('Silhueta',x,20.04*k,4.5,3,.4,.64,.15)
        caixa('Ferro',x,20.18*k,4.74,3,.18,.1)
        for j in (-1,1):caixa('Ferro',x+j*1.26,k*20.24,3.46,.23,.28,2.58)
    for x in range(-77,52,6):
        caixa('Prata',x,19.90*k,6.46,4.4,.26,.1)
        caixa('Aviso',x,18.55*k,6.601,4,.17,.044)
        for j in (0,1):
            disco('Ferro',x+j,k*17.38,6.96,.285,.80,10)
            disco('Grafite',x+j,k*17.38,7.37,.34,.12,10)
    gradil(-78,19.7*k,6.58,131,0,55)
    for x in range(-68,31,12):
        caixa('Casco',x,14.8*k,7.24,6.1,2.3,1.38,.2)
        caixa('Cinza',x,14.8*k,7.94,6.3,2.45,.17)
        for j in [-2,-1,0,1,2]:caixa('Metal',x+j,14.8*k,7.34,.1,2.36,1.03)
    for x in range(34,57,4):caixa('Vidro',x,k*19.97,5.31,1.65,.17,.73)
    for j in range(-1,2):caixa('Metal',-1,7.7*k+j*.42,6.62,102,.10,.125)
    for x in range(-78,35,4) if k==1 else ():caixa('Ferro',x,0,6.585,.072,37.9,.03)
    for y in [.8,3,11.2]:caixa('Metal' if y<4 else 'Aviso',-18,k*y,6.65,119,.14,.09)
# Praça de máquinas, passadiço e antenas
caixa('Ferro',45,0,7.9,26,37,2.6,1.3)
for j in range(5):
    z=10.67+j*3.05
    a,b=20.5-j*1.3,32-j*.95
    if j==4:a,b=18,36
    caixa('Marfim' if j<4 else 'Branco',46,0,z,a,b,3.03,.48)
    caixa('Prata',46,0,z+1.52,a+1.46,b+1.74,.33,.56)
    for k in (-1,1):
        for i in range(-3,4):
            caixa('Vidro',46+i*(a-2.5)/6,k*b/2,z+.2,1.69 if j==4 else .83,.09,1.26 if j==4 else .88)
        for i in range(-6,7):
            caixa('Vidro',46+k*a/2,i*(b-3)/12,z+.15,.084,1.96 if j==4 else 1.012,1.41 if j==4 else .83)
        if j in [1,3,4]:
            gradil(46-a*.5,k*(b+.97)*.5,z+1.61,a,0,9)
            gradil(46+k*(a+.86)*.5,-b*.5,z+1.61,0,b,15)
        if j==4:caixa('Boia',46,k*(b+.3)/2,z-.94,a,.31,.53)
for k in [-1,1]:
    caixa('Branco',31.2,11*k,13.8,4,5,12.4,.32)
    caixa('Casco',31.2,11*k,20.21,4.16,5.12,1.65,.39)
    for i in [-1,1]:
        disco('Grafite',31.2,11*k+i,21.55,.82,1.85)
        disco('Ferro',61,8*k+i*1.12,7.16,.92,.94)
    caixa('Boia',32,17.55*k,10.75,6,2.25,1.6,.92)
    caixa('Branco',32,17.55*k,11.76,4.2,1.64,.73,.53)
    disco('Prata',44.5,9*k,25.36,1.5,2.56)
    torno('Branco',44.5,9*k,[(26.63,1.5),(27.42,1.25),(27.94,.7),(28.1,.1)])
    for x in (42,49):
        barra('Marfim',(x,11*k,24),(x,11*k,29.62),.08)
        caixa('Aviso',x,11*k,29.78,.22,.22,.28)
caixa('Ferro',46,0,24.94,5.1,5.3,1.46)
for k in [-1,1]:barra('Prata',(46,k*1.5,25.32),(46,0,34.8),.155)
for h in (27,30.1,32.8):
    caixa('Prata',46,0,h,2.3,37-h,.21)
    disco('Luz',46,0,h+.57,.23,.62)
disco('Prata',46,0,30.8,.19,11.3)
disco('Vermelho',46,0,36.51,.22,.36)
for x in (16,23):
    for y in (-7,-3,1,5):
        caixa('Cinza',x,y,8,6.3,2.95,2.93,.11)
        for j in range(-5,6):caixa('Prata',x+j*.52,y,8.04,.08,3,2.65)
        caixa('Prata',x,y,9.46,6.3,3,.16)
for y in [-3,3]:disco('Ferro',70,y,7.22,1.8,1.3)
for y in [-2,2]:caixa('Aviso',75,y,7.1,1.4,1.4,.92)

# A posição de origem do berço é a base do foguete, sobre uma área livre na popa.
peca('Berco','Navio')
partes[parte].location=(-47,0,6.67)
caixa('Metal',0,0,.21,16,17,.42,1.4)
caixa('Grafite',0,0,.49,14,13.2,.18,.8)
disco('Ferro',0,0,.65,6.35,.23,60)
disco('Aviso',0,0,.79,5.64,.09,60)
disco('Sombra',0,0,.86,5.46,.1,60)
disco('Metal',0,0,1.3,3.46,.92,36)
disco('Motor',0,0,1.82,2.22,.14,36)
for i in range(16):
    a=tau*i/16
    x,y=5.18*cos(a),5.18*sin(a)
    caixa('Prata',x,y,1.02,.38,.38,.18)
    if not i%2:
        barra('Ferro',(x,y,.95),(.59*x,.59*y,2.13),.28)
        caixa('Aviso',.52*x,.52*y,2.16,.73,.76,.39)
for y in [-1,1]:
    caixa('Ferro',7,2*y,.86,14,1.8,1.27)
    for j in range(4):
        h=j*4.72+2.2
        for x in (3.38,5.8):barra('Prata',(x,1.49*y,h-1),(x,1.49*y,h+3.72),.155)
        barra('Metal',(3.38,1.49*y,h-1),(5.8,1.49*y,h+3.72),.131)
        barra('Metal',(5.8,1.49*y,h-1),(3.38,1.49*y,h+3.72),.131)
        cor_passarela='Marfim' if j==3 else 'Metal'
        caixa(cor_passarela,4.59,y*1.49,h+3.65,3,.48,.29)
    barra('Ferro',(11,2.0*y,1.5),(5.8,y*1.49,12),.46)
    barra('Prata',(5.8,y*1.49,12),(8,y*1.75,7.6),.35)
    caixa('Aviso',4.58,1.56*y,20.23,3.3,.49,.47)
    caixa('Ferro',4.58,y*1.54,19.3,2.66,.46,.28)
    for z in (4.4,10.36,16.8) if y==1 else ():caixa('Metal',3.38,0,z,.35,3.14,.46)
for j in range(34):
    caixa('Prata',5.97,0,1.64+j*.54,.16,1.04,.09)
for k in [-1,1]:caixa('Aviso',5.99,k*.52,10.43,.09,.12,18.1)
for x in [-15,13]:
    for y in (-12,12):
        disco('Ferro',x,y,.5,.53,.83)
        disco('Luz',x,y,1,.31,.35)

# Quatro estágios. A divisão realçada é a primeira. Posicionamento das faixas ilustrativo.
peca('Kinetica')
peca('Estagio1','Kinetica')
torno('Motor',0,0,[(0,.91),(.17,.91),(.85,.49),(1.07,.52)],56)
disco('Sombra',0,0,-.012,.83,.04,56)
for z,r in [(.025,.945),(.23,.89),(.4,.78),(.63,.64),(.84,.56)]:disco('Metal',0,0,z,r,.059,48)
torno('Branco',0,0,[(.82,1.17),(1.03,1.325),(11.74,1.325)],72)
for z,h,c in [(.98,.1,'Ferro'),(1.22,.17,'Prata'),(1.69,.072,'Cinza'),(1.83,.065,'Metal'),(2,.17,'Aviso'),(5.17,.025,'Cinza'),(8.38,.025,'Cinza'),(10.98,.11,'Metal'),(11.2,.075,'Cinza'),(11.65,.29,'Ferro'),(11.52,.052,'Dourado')]:
    disco(c,0,0,z,1.333,h,72)
for i in range(48):
    a=i*tau/48
    x,y=1.33*cos(a),1.33*sin(a)
    for h in (1.4,11.33):barra('Marfim',(x,y,h-.09),(x,y,h+.09),.026,5)
    if not i%12:barra('Prata',(x,y,1.25),(x,y,11.52),.066)
for j in range(4):
    a=j*pi*.5-.96
    arco('Casco',2.53,1.336,1.6,a-.05,a+.05,4)
    arco('Casco',4.22,1.336,2.15,a-.05,a+.05,4)
    for i in range(4):arco('Casco',7.1+i*.25,1.336,.14,a-.12,a+.12,5)
    arco('Vermelho',8.74,1.336,.8,a-.125,a+.125,6)
peca('Identificador','Estagio1')
for z in [2.28,10.72]:disco('Faixa',0,0,z,1.355,.205,72)
peca('Superior','Kinetica')
torno('Motor',0,0,[(10.62,.795),(11.02,.66),(11.55,.43),(11.92,.64)],48)
disco('Sombra',0,0,10.61,.71,.04,48)
torno('Marfim',0,0,[(11.76,1.315),(12.13,1.325),(17.67,1.325),(17.85,1.31),(19.92,1.065),(20.15,1.06),(22.95,1.06)],72)
for z,r,h,c in [(11.84,1.34,.16,'Prata'),(12.12,1.338,.031,'Ferro'),(14.7,1.33,.04,'Cinza'),(17.06,1.33,.06,'Cinza'),(17.52,1.34,.135,'Metal'),(19.95,1.08,.19,'Metal'),(20.1,1.075,.089,'Branco'),(22.39,1.085,.15,'Prata'),(22.64,1.091,.09,'Casco')]:
    disco(c,0,0,z,r,h,72)
for j in range(4):
    a=j*pi*.5-.94
    for i in range(3):arco('Casco',14.96+.48*i,1.334,.36,a-.119,a+.119,6)
    arco('Casco',20.75,1.067,.63,a-.36,a+.36,12)
    for h in [12.3,17.3,20.4,22.22]:
        for i in range(5):
            k=a+.16*i
            arco('Metal',h,1.335 if h<18 else 1.07,.062,k,k+.064,4)
peca('Ogiva','Kinetica')
torno('Branco',0,0,[(22.75,1.06),(23.03,1.11),(23.55,1.319),(23.71,1.325),(26.6,1.325),(27.16,1.28),(27.78,1.15),(28.36,.956),(28.84,.76),(29.32,.536),(29.8,.257),(29.95,.147),(30,.014)],72)
for j in range(4):
    a=j*pi*.5-.89
    arco('Vermelho',24.54,1.332,1.03,a-.57,a+.57)
    arco('Aviso',25.13,1.339,.245,a-.46,a-.28,4)
    for i in range(4):
        k=(i-1.5)*.45
        arco('Aviso',25.2+.333*sin(k*2),1.338,.067,a-.367+.273*cos(k*2),a-.309+.273*cos(k*2),3)
for z in [23.67,26.49]:disco('Prata',0,0,z,1.33,.034,72)

# Modelo ilustrativo de satélite com duas asas solares.
peca('Satelite')
caixa('Dourado',0,0,0,1.76,1.52,1.56,.088)
caixa('Ferro',0,0,.78,1.85,1.67,.11,.1)
caixa('Prata',0,0,-.8,1.86,1.62,.078)
for j in (-1,1):
    caixa('Metal',j*.72,0,0,.062,1.57,1.58)
    caixa('Prata',0,.76*j,-.47,1.7,.073,.08)
    caixa('Prata',0,.76*j,.44,1.7,.073,.08)
    caixa('Ferro',1.22*j,0,0,1,.105,.105)
    for i in range(3):
        x=j*(2.07+1.31*i)
        caixa('Prata',x,0,0,1.25,1.94,.12)
        caixa('Painel',x,0,0,1.18,1.854,.131)
        for y in range(-3,4):caixa('Cinza',x,.231*y,0,1.21,.017,.138)
        for t in [-1,0,1]:caixa('Metal',x+t*.295,0,0,.018,1.8,.14)
torno('Marfim',0,0,[(.8,.25),(1.46,.78),(1.52,.78)])
disco('Cinza',0,0,1.54,.686,.04)
disco('Ferro',0,0,1.77,.055,.49)
disco('Aviso',0,0,2.02,.155,.18)

# Globo para a órbita, com o litoral aplicado na montagem.
peca('Terra')
bpy.ops.mesh.primitive_uv_sphere_add(segments=112,ring_count=64,radius=1,location=(0,0,0))
esfera=bpy.context.active_object
esfera.name='Esfera'
esfera.parent=partes['Terra']
for face in esfera.data.polygons:face.use_smooth=True

# Superfície VFX do mar. O material do episódio usa o raio da câmera.
peca('Oceano')
malha('Mar',[(-1,-1,0),(1,-1,0),(1,1,0),(-1,1,0)],[(0,1,2,3)])
for (nome,cor),(v,f,flags) in dados.items():
    mesh=bpy.data.meshes.new(nome+'_'+cor)
    mesh.from_pydata(v,[],f)
    mesh.update()
    mesh.materials.append(materiais[cor])
    for a,b in zip(mesh.polygons,flags):a.use_smooth=b
    obj=bpy.data.objects.new(mesh.name,mesh)
    bpy.context.collection.objects.link(obj)
    obj.parent=partes[nome]
partes['Navio'].location=(0,0,0)
partes['Kinetica'].location=(-47,0,8.63)
partes['Satelite'].location=(0,0,45)
bpy.context.view_layer.update()
dest=D/'plataforma.glb'
bpy.ops.export_scene.gltf(filepath=str(dest),export_format='GLB',export_apply=True,export_yup=True,
        export_animations=False,export_extras=False,export_cameras=False,export_lights=False,
        export_materials='EXPORT',export_texcoords=False,export_normals=True)
registro=dict(modelo=dest.name,versao=1,origem='Modelagem original do ThreeDim em Blender',blender=bpy.app.version_string,
    fonte=Path(__file__).name,sha256=hashlib.sha256(dest.read_bytes()).hexdigest(),grupos=list(partes),
    dimensoesIlustrativasEmMetros=dict(navio=[160,40],foguete=30),materiais=list(materiais))
(D/'modelos.json').write_text(json.dumps(registro,ensure_ascii=False,indent=2)+'\n',encoding='utf8')
print('Tamanho em bytes',dest.stat().st_size,'· SHA-256',registro['sha256'])
