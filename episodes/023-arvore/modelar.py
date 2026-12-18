"""Geometria original da Christmascene, do cartão, das sondas e do fio ampliado."""
import sys
import bpy, json, hashlib, math
from pathlib import Path
from math import sin, cos, tau, pi
from mathutils import Vector
from collections import defaultdict

D=Path(__file__).resolve().parent
sys.dont_write_bytecode=True
sys.path.insert(0,str(D))
from molecula import dados as estrutura
g=estrutura()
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
    'CarbonoPolido':('15806C',.42), 'Porcelana':('FAFBF9',.26),
    'Liga':('C8DBD1',.69), 'Platina':('9CB1BD',.71), 'Ouro':('D69F52',.77),
    'Titânio':('647889',.66), 'Grafite':('1E2938',.39), 'Escuro':('101824',.13),
    'Cerâmica':('D7E1E6',.25), 'LED':('C1F344',.2),
    'Pinho':('0F463E',.15), 'Fita':('C82D3B',.39), 'Sombra':('771D2D',.18),
    'Lâmina':('F8C771',.53), 'Papel':('FFF2D7',.03),'Pelo':('93523A',.04)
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



def esfera(c,r,n=32,m=19,z=0):
    perfis=[]
    for j in range(m+1):
        a=(j/m-.5)*(pi-.001)
        perfis.append((z+r*sin(a),r*cos(a)))
    torno(c,0,0,perfis,n)

peca('Carbono')
esfera('CarbonoPolido',.275,40,24)
peca('Hidrogenio')
esfera('Porcelana',.163,26,16)
peca('Ouro')
esfera('Ouro',.997,22,12)
peca('Elo')
torno('Liga',0,0,[(-.5,.094),(-.24,.094),(-.21,.083),(.21,.083),(.24,.094),(.5,.094)],14)

# Ponta estilizada. O átomo terminal fica na origem para posicionar o vão.
peca('Ponta')
esfera('Ouro',.089,28,18)
torno('Platina',0,0,[(.064,.049),(.39,.101),(.77,.164),(1.5,.406),(2.11,.56)],42)
torno('Titânio',0,0,[(1.93,.55),(1.97,.67),(2.37,.67),(2.42,.61)])
for i in range(3):
    disco('Grafite',0,0,2.03+i*.12,.679,.038,48)
torno('Grafite',0,0,[(2.37,.63),(2.55,.86),(3.3,.86),(3.36,.81)],56)
disco('Ouro',0,0,2.47,.779,.078,56)
disco('Cerâmica',0,0,2.66,.892,.092,56)
disco('LED',0,0,2.763,.873,.026,56)
torno('Platina',0,0,[(3.29,.91),(3.46,1.18),(4.92,1.18),(5,1.09)],64)
disco('Grafite',0,0,5,1.05,1.0,64)
disco('Titânio',0,0,6.98,1.13,3.36,64)
for i in range(36):
    a=tau*(i/36)
    barra('Titânio',(1.182*sin(a),1.182*cos(a),3.58),(1.182*sin(a),1.182*cos(a),4.71),.052,7)

# Oito facetas por folha e filetes em relevo. Eixo da dobra na lombada esquerda.
def filete(w,h,z,r,cor='Lâmina'):
    for s in [-1,1]:
        caixa(cor,0,s*h,z,2*w,r,.013)
        caixa(cor,s*w,0,z,r,2*h,.013)

def estrela(x,y,z,d,cor='Lâmina',n=4):
    def verts(k):
        return [(x+d*r*cos(pi*j/n+pi/2),y+d*r*sin(pi*j/n+pi/2),k) for j in range(2*n)
                for r in [(.31 if j%2 else 1.)]]
    secoes(cor,[verts(z),verts(z+.01)])

peca('Pagina')
caixa('Pinho',0,0,-.060,6.70,8.5,.106,.1)
caixa('Papel',0,0,.002,6.58,8.39,.025,.082)
filete(3.03,3.94,.021,.026)
filete(2.97,3.88,.020,.011)
for s in [-1,1]:
    for j in [-1,1]:
        estrela(j*2.7,s*3.6,.023,.14)
        estrela(j*2.42,s*3.6,.023,.066)
        estrela(j*2.7,s*3.31,.023,.066)
# A superfície inferior aceita uma inserção aprovada no compositor.
caixa('Lâmina',0,-3.43,.022,1.52,.064,.012,.025)
caixa('Pinho',-3.275,0,.013,.11,8.32,.1)

peca('Capa')
caixa('Pinho',0,0,.017,6.70,8.5,.093,.093)
caixa('Fita',0,0,-.039,6.62,8.4,.026,.09)
filete(3.094,4.005,.074,.03)
filete(2.986,3.9,.075,.01)
for i in range(29):
    x,y=2.65*sin(i*7.4+.1),3.4*cos(i*4.22+3.8)
    if abs(x)<.7 or abs(y)<.8:continue
    tamanho=.05+.09*(.5+.5*sin(i*7))
    estrela(x,y,.077,tamanho)
    disco('Lâmina',x-.124,y-.154,.08,.02,.012,10)
for i in range(24):
    w=i*tau/24
    x,y=2.09*cos(w),2.09*sin(w)
    estrela(x,y,.077,.075 if i%2 else .127)
for i in range(2):
    caixa('Fita',0,0,.108+i*.026,6.704 if i else .686,.682 if i else 8.504,.041,.019)
    for j in [-1,1]:
        caixa('Lâmina',0 if i else j*.264,j*.264 if i else 0,.134+i*.026,6.712 if i else .028,.028 if i else 8.51,.007)

# Fita acetinada em duas voltas com debrum dourado.
for j in [-1,1]:
    def fita(t):
        return Vector((j*(.11+1.73*sin(t*pi)**.88), .08+.43*sin(t*tau)+.54*sin(pi*t),.23+.56*sin(pi*t)**.68+.35*sin(t*tau)))
    def aba(t):
        return Vector((j*(.02+t*.98+.14*sin(pi*t*2)),.10-2.12*t,.22+.18*sin(t*pi)**2))
    for curva in [fita,aba]:
        perfis=[]
        for i in range(41):
            t=i/40
            v=curva(t)
            tang=(curva(min(t+.001,1))-curva(max(t-.001,0))).normalized()
            u=Vector((-tang.y,tang.x,.3*sin(3*t))).normalized()
            z=tang.cross(u).normalized()
            r=.27+.13*sin(pi*t)
            perfis.append([v+u*(k*r)+z*l for k,l in [(-1,-.024),(1,-.024),(1,.024),(-1,.024)]])
        secoes('Fita',perfis)
        for k in [2,3]:
            for a,b in zip(perfis,perfis[1:]):
                barra('Lâmina',a[k],b[k],.017,6)
torno('Sombra',0,0,[(.174,.362),(.414,.436),(.66,.326)],24)
torno('Fita',0,0,[(.205,.376),(.438,.456),(.612,.412),(.682,.267)],36)
estrela(0,0,.69,.296)

# Segmento de um fio ampliado. O relevo das escamas é ilustrado no shader.
peca('Fio')
torno('Pelo',0,0,[(i*.25,1+.01*sin(i*.32)) for i in range(-50,51)],72)
for (nome,cor),(v,f,flags) in dados.items():
    mesh=bpy.data.meshes.new(nome+'_'+cor)
    mesh.from_pydata(v,[],f)
    mesh.update()
    mesh.materials.append(materiais[cor])
    for a,b in zip(mesh.polygons,flags):a.use_smooth=b
    obj=bpy.data.objects.new(mesh.name,mesh)
    bpy.context.collection.objects.link(obj)
    obj.parent=partes[nome]


# A fonte editável contém o conjunto montado e os protótipos ao lado.
for i,p in enumerate(partes.values()):
    p.location=((i%4-1.5)*9,17+16*(i//4),0)
conjunto=bpy.data.collections.new('Christmascene')
bpy.context.scene.collection.children.link(conjunto)
def instancia(nome,p,q=None):
    p=Vector(p)
    for original in partes[nome].children:
        obj=original.copy()
        obj.parent=None
        conjunto.objects.link(obj)
        obj.location=p
        if q is not None:
            d=Vector(q)-p
            obj.location+=d*.5
            obj.rotation_mode='QUATERNION'
            obj.rotation_quaternion=d.to_track_quat('Z','Y')
            obj.scale.z=d.length
centros=[(x,y,0) for x,y in g['c']]
for p in centros:instancia('Carbono',p)
for i,j in g['cc']:instancia('Elo',centros[i],centros[j])
for i,x,y in g['ch']:
    instancia('Hidrogenio',(x,y,0))
    instancia('Elo',centros[i],(x,y,0))
bpy.context.view_layer.update()
local=D.parents[1]/'local'/D.name
local.mkdir(exist_ok=True,parents=True)
bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=str(local/'arvore.blend'),compress=True)
# Exportar um exemplar de cada malha. A instância em Three.js conserva os 56 centros.
bpy.ops.object.select_all(action='DESELECT')
for p in partes.values():
    p.location=(0,0,0)
    p.select_set(True)
    for x in p.children:x.select_set(True)
bpy.context.view_layer.update()
dest=D/'arvore.glb'
bpy.ops.export_scene.gltf(filepath=str(dest),export_format='GLB',use_selection=True,export_apply=True,
    export_yup=True,export_animations=False,export_extras=False,export_lights=False,
    export_cameras=False,export_materials='EXPORT',export_texcoords=False,export_normals=True)
registro=dict(modelo=dest.name,versao=1,origem='Ilustração original ThreeDim. Proporções didáticas. Ver fontes.md.',
    blender=bpy.app.version_string,fonte=Path(__file__).name,sha256=hashlib.sha256(dest.read_bytes()).hexdigest(),
    grupos=list(partes),materiais=sorted({c for nome,c in dados}),parametros=g)
(D/'modelos.json').write_text(json.dumps(registro,ensure_ascii=False,separators=(',',':'))+'\n',encoding='utf8')
print('Tamanho em bytes',dest.stat().st_size,'· SHA-256',registro['sha256'])
