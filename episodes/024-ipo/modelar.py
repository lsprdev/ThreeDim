"""Matrizes de impressão, prensa e maço de ações. A geometria nasce no Blender.

O caderno de trabalho usa 600 unidades gráficas na largura da folha. As peças são
agrupadas pelo que se move, com origens no eixo dos rolos e da lâmina.
"""
import bpy, json, hashlib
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
    'Ferro':('254552',.53), 'Aro':('7095A1',.59),'Esmalte':('0D2631',.34),
    'Latão':('E7AB60',.79),'Prata':('B4C5C9',.74),'Aço':('3F5C68',.68),
    'Sombra':('071319',.11),'Borracha':('132630',.02),'Sinal':('D6FB04',0),
    'Tinta':('19756D',.16),'Risco':('75968D',.02),'Papel':('F0E8CE',.01),
    'Aresta':('C4C6AC',.02),'Vincos':('A2AC98',.03),'Faixa':('DA6534',.12),
    'Gravura':('FFFFFF',0),'Verso':('FFFFFF',0),'Visor':('FFFFFF',0),
    'Cinta':('FFFFFF',0),'Tala':('226056',.02)
}
materiais={}
for cor,(hexcolor,metal) in cores.items():
    m=bpy.data.materials.new(cor)
    m.use_nodes=True
    s=m.node_tree.nodes.get('Principled BSDF')
    c=[(int(hexcolor[i:i+2],16)/255)**2.2 for i in [0,2,4]]+[1]
    m.diffuse_color=c
    s.inputs['Base Color'].default_value=c
    s.inputs['Roughness'].default_value=.215 if metal>.3 else .50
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




def placa(c,x,y,z,w,h,d,q=8,b=2):
    """Chapa com cantos circulares e filete de luz nas duas bordas."""
    def anel(o,k):
        return [(x+(w/2-q)*i+(q-o)*cos(a+pi*t/10),
                 y+(h/2-q)*j+(q-o)*sin(a+pi*t/10), z+k)
                for a,i,j in [(0,1,1),(pi/2,-1,1),(pi,-1,-1),(1.5*pi,1,-1)]
                for t in range(6)]
    b=min(b,d*.46,q*.75)
    secoes(c,[anel(b,-d/2),anel(0,-d/2+b),anel(0,d/2-b),anel(b,d/2)])

def folha(c,x,y,z,w,h,nx=1,ny=1,inverter=False):
    # A divisão permite curvar o papel no rolo sem esticar a estampa.
    pts=[(x+w*(i/nx-.5),y+h*(j/ny-.5),z) for j in range(ny+1) for i in range(nx+1)]
    faces=[(i,i+1,i+nx+2,i+nx+1) for j in range(ny)
           for i in range(j*(nx+1),j*(nx+1)+nx)]
    malha(c,pts,[q[::-1] if inverter else q for q in faces])

def eixo(c,y,z,perfil,n=36):
    secoes(c,[[(x,y+r*cos(tau*i/n),z+r*sin(tau*i/n)) for i in range(n)]
              for x,r in perfil],True)

def parafuso(x,y,z,r=7):
    disco('Sombra',x,y,z,r+2,2)
    torno('Prata',x,y,[(z+.6,r),(z+3,r),(z+5,r-2)],20)
    a=(1+(x+y)%32)*.1
    u,v=r*.68*cos(a),r*.68*sin(a)
    barra('Esmalte',(x-u,y-v,z+4.9),(x+u,y+v,z+4.9),1.3)

peca('Prensa')
# Corpo de ferro esmaltado. A passagem do papel fica no plano z=0.
placa('Sombra',0,10,-78,830,272,92,60,11)
placa('Ferro',0,18,-57,844,256,95,49,10)
placa('Aro',0,22,-14,829,250,12,38,3)
placa('Esmalte',0,24,-8,820,239,10,36,3)
for s in (-1,1):
    placa('Sombra',s*367,9,9,122,292,111,32,8)
    placa('Ferro',s*370,10,48,116,290,81,29,10)
    placa('Aro',s*371,6,87,96,266,16,20,4)
    placa('Esmalte',s*371,6,96,88,255,9,20,3)
    placa('Aço',s*395,-31,104,30,86,9,9,2)
    for j in range(6):
        placa('Sombra',s*395,-60+12*j,109,23,6,6,3,1)
    for y in (-101,114):
        parafuso(s*394,y,101,10)
    placa('Latão',s*356,-65,102,20,90,9,8,1)
    placa('Esmalte',s*356,-65,107,12,80,6,3,1)
    for y in range(-92,-29,12):
        caixa('Sinal' if y< -60 else 'Aro',s*356,y,111,7,5,2)
    # Roda de avanço lateral.
    def cilindro(c,ax,bx,r):
        eixo(c,2,-3,sorted([(s*ax,r),(s*bx,r)]))
    cilindro('Sombra',420,459,46)
    cilindro('Latão',434,452,55)
    cilindro('Prata',453,461,47)
    cilindro('Aço',461,465,32)
    for i in range(26):
        a=tau*i/26
        eixo('Ferro',2+55*cos(a),-3+55*sin(a),sorted([(s*433,3),(s*453,3)]),7)
placa('Aço',0,69,45,741,199,99,21,6)
placa('Prata',0,67,91,732,193,15,22,4)
placa('Ferro',0,65,99,722,180,15,18,5)
placa('Sombra',0,66,107,686,151,10,14,3)
placa('Latão',0,66,110,677,141,10,11,2)
placa('Borracha',0,66,115,665,130,8,8,2)
folha('Visor',0,66,119.2,652,116)
for s in (-1,1):
    for y in (-5,135):parafuso(s*345,y,107,6)
    for i in range(11): caixa('Aro',s*(120+14*i),-29,92,7,3,4)
placa('Sombra',0,-34,51,627,40,66,9)
placa('Ferro',0,-28,86,629,34,12,8)
placa('Latão',0,-41,90,616,4,10,1.8)
placa('Borracha',0,-28,93,146,18,5,7)
# Peça neutra para uma eventual inscrição de campanha na face frontal.
placa('Aço',0,-28,97,138,13,4,5)
for s in (-1,1):
    parafuso(s*297,-28,92)
    caixa('Sombra',s*322,-85,20,35,118,96,8)
    caixa('Prata',s*322,-86,69,27,101,15,7)
    parafuso(s*322,-53,77)
    parafuso(s*322,-118,77)
eixo('Borracha',-88,-35,[(-325,31),(325,31)])

peca('Rolo')
eixo('Aço',0,0,[(-346,15),(-299,29),(299,29),(346,15)])
for i in range(-2,3):
    x=i*119
    eixo('Borracha',0,0,[(x-55,27),(x-51,33),(x+51,33),(x+55,27)],50)
    for j in range(16):
        a=tau*j/16
        eixo('Aço',32*cos(a),32*sin(a),[(x-50,1.32),(x+50,1.32)],6)
for x in (-297,-178,-59,59,178,297):
    eixo('Latão',0,0,[(x-6,28),(x-4,33),(x+4,33),(x+6,28)])

peca('Lamina')
caixa('Sombra',0,8,0,624,20,14,2)
caixa('Prata',0,4,5,619,24,11,4)
caixa('Aço',0,12,11,619,5,4)
caixa('Latão',0,-7,9,615,3,4)
for x in (-298,298):parafuso(x,2,12,5)

peca('Acao')
folha('Gravura',0,0,.75,600,300,48,28)
folha('Verso',0,0,-.75,600,300,48,28,True)
for s in (-1,1):
    for i in range(48):
        x=i*12.5-300
        malha('Aresta',[(x,s*150,-.75),(x,s*150,.75),(x+12.5,s*150,.75),(x+12.5,s*150,-.75)],
              [(0,1,2,3) if s>0 else (3,2,1,0)])
    for j in range(28):
        y=300*j/28-150
        malha('Aresta',[(s*300,y,-.75),(s*300,y,.75),(s*300,y+300/28,.75),(s*300,y+300/28,-.75)],
              [(3,2,1,0) if s>0 else (0,1,2,3)])

peca('Pilha')
# A espessura comprime o conjunto de 100.000 ações num símbolo legível em tela pequena.
caixa('Papel',0,0,-70,598,298,138,3)
for i in range(37):
    z=-136+3.65*i
    x=1.47*sin(i*1.72)
    y=1.24*cos(i*5.58)
    caixa(['Vincos','Aresta','Papel','Aresta','Risco'][i%5],x,y,z,600,300,.7+i%3*.34,2)
caixa('Tala',-49,0,-70,176,302,143,1)
caixa('Tinta',-49,0,-70,162,304,144,1)
folha('Cinta',-49,0,2.5,176,302)
for x in [-129,31]:
    caixa('Latão',x,-152.3,-70,3,1.3,142)
    caixa('Latão',x,152.3,-70,3,1.3,142)

for (nome,cor),(v,f,flags) in dados.items():
    mesh=bpy.data.meshes.new(nome+'_'+cor)
    mesh.from_pydata([tuple(c/100 for c in p) for p in v],[],f)
    mesh.update()
    mesh.materials.append(materiais[cor])
    for a,b in zip(mesh.polygons,flags):a.use_smooth=b
    obj=bpy.data.objects.new(mesh.name,mesh)
    bpy.context.collection.objects.link(obj)
    obj.parent=partes[nome]


# No arquivo de trabalho a prensa fica montada. O maço está ao lado.
pos={'Rolo':(0,-.88,.36),'Lamina':(0,-1.28,.18),'Acao':(0,-2.72,0),'Pilha':(9,0,0)}
for nome,p in pos.items():partes[nome].location=p
bpy.context.scene.unit_settings.system='METRIC'
bpy.context.view_layer.update()
local=D.parents[1]/'local'/D.name
local.mkdir(exist_ok=True,parents=True)
bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=str(local/'prensa.blend'),compress=True)
# O player reposiciona cada peça com a origem no centro da malha.
bpy.ops.object.select_all(action='DESELECT')
for p in partes.values():
    p.location=(0,0,0)
    p.select_set(True)
    for x in p.children:x.select_set(True)
bpy.context.view_layer.update()
dest=D/'prensa.glb'
bpy.ops.export_scene.gltf(filepath=str(dest),export_format='GLB',use_selection=True,export_apply=True,
    export_yup=True,export_animations=False,export_extras=False,export_lights=False,
    export_cameras=False,export_materials='EXPORT',export_texcoords=False,export_normals=True)
registro=dict(modelo=dest.name,versao=1,origem='Modelagem original do ThreeDim para o episódio 024. Proporções ilustrativas.',
    blender=bpy.app.version_string,fonte=Path(__file__).name,sha256=hashlib.sha256(dest.read_bytes()).hexdigest(),
    grupos=list(partes),materiais=sorted({c for nome,c in dados}),folha=[600,300],instancias=31)
(D/'modelos.json').write_text(json.dumps(registro,ensure_ascii=False,indent=2)+'\n',encoding='utf8')
print('Tamanho em bytes',dest.stat().st_size,'· SHA-256',registro['sha256'])
