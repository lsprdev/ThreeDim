"""Ilustração articulada do Taijing-6. Proporções visuais, sem escala de engenharia."""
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
    'Prata':('C9D8DF',.52),'Metal':('728798',.58),'Ferro':('455968',.55),
    'Branco':('F2F4F0',.15),'Marfim':('DEE5E3',.18),'Aviso':('FFAC43',.23),
    'Dourado':('CE9150',.64),
    'Grafite':('1F292D',.34),'Sombra':('1A252B',.04),
    'Luz':('FFCC81',0),'Faixa':('D6FB04',0)
}
cores.update(Raio=('CDF125',.1),Tela=('283043',.28),Inox=('9EA8AB',.5),Isolante=('C69853',.44),Junta=('DFE6F1',.56),Tecido=('738C37',.05))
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


# Barramento com as mantas em camadas, grades térmicas, engates e radiadores.
peca('Modulo')
caixa('Sombra',0,0,-.588,1.26,1.04,.92,.09)
caixa('Grafite',0,0,-.594,1.302,1.048,.761,.115)
for z in (-1.04,-.176):
    caixa('Prata',0,0,z,1.34,1.093,.049,.10)
    caixa('Ferro',0,0,z-.04,1.29,1.06,.03,.095)
for k in (-1,1):
    for x in (-.513,-.246,.012,.265,.50):
        caixa('Metal',x,.524*k,-.597,.221,.018,.761,.013)
        caixa('Grafite',x,.538*k,-.60,.208,.014,.74,.009)
        for z in (-.94,-.25):
            barra('Prata',(x-.067,.53*k,z),(x-.067,.562*k,z),.01,8)
    for x in (-.586,.586):
        caixa('Prata',x,.479*k,-.61,.062,.088,.84,.022)
    for x in (-.364,.096):
        caixa('Inox',x,.558*k,-.554,.383,.066,.555,.02)
        caixa('Sombra',x,.594*k,-.551,.345,.02,.513,.008)
        for i in range(9):
            caixa('Metal' if x>0 else 'Marfim',x,.611*k,-.77+.056*i,.32,.018,.022,.004)
    caixa('Isolante',.431,.552*k,-.525,.202,.044,.558,.024)
    for i in range(3):
        a=.431+(.064*(i-1))
        caixa('Dourado',a,.585*k,-.533,.058,.024,.505,.006)
    for x in (-.41,-.26,.175,.316):
        caixa('Ferro',x,.576*k,-.927,.12,.064,.07,.01)
    for z in (-.92,-.64,-.36):
        caixa('Inox',k*.661,0,z,.036,.793,.238,.012)
        caixa('Ferro',k*.685,0,z,.016,.774,.197,.006)
        for j in range(11):
            caixa('Metal',k*.698,.068*(j-5),z,.012,.016,.18)
    for i in range(4):
        caixa('Luz' if not i else 'Prata',-.119+.056*i,.554*k,-.924,.023,.023,.039)
    for x in (-.52,.52):
        barra('Metal',(x,k*.405,-.139),(x*.42,k*.125,.005),.028)
        disco('Prata',x,k*.406,-.136,.061,.031)
torno('Ferro',0,0,[(-1.21,.34),(-1.12,.35),(-1.075,.465)])
for i in range(16):
    x,y=cos(tau*i/16),sin(tau*i/16)
    barra('Inox',(x*.318,y*.318,-1.22),(x*.427,y*.427,-1.085),.016)
torno('Prata',0,0,[(-1.24,.39),(-1.2,.39)])
torno('Inox',0,0,[(-.165,.452),(-.132,.459),(-.087,.338),(-.024,.32),(0,.28)])
disco('Ferro',0,0,.013,.30,.061,64)
disco('Prata',0,0,.051,.273,.018,64)
disco('Sombra',0,0,.064,.247,.007,64)
for i in range(36):
    x,y=cos(i*tau/36),sin(i*tau/36)
    disco('Prata',.22*x,.22*y,.076,.012,.016,8)
disco('Ferro',0,0,.101,.157,.067,40)
disco('Isolante',0,0,.157,.121,.052,40)
# Alimentador e linhas de sustentação esquemáticas.
torno('Metal',0,0,[(.17,.095),(.26,.082),(1.35,.039),(1.38,.083)])
for k in range(6):
    phi=k*tau/6
    barra('Prata' if k%2 else 'Ferro',(.094*cos(phi),.094*sin(phi),.2),(.057*cos(phi),.057*sin(phi),1.36),.009)
for h in (.29,.623,.947,1.244):
    disco('Ferro',0,0,h,.086,.017)
torno('Inox',0,0,[(1.32,.155),(1.37,.154),(1.405,.083),(1.483,.085),(1.525,.077)])
disco('Junta',0,0,1.368,.163,.018)
disco('Sombra',0,0,1.419,.096,.081)
disco('Faixa',0,0,1.492,.085,.018)
disco('Prata',0,0,1.531,.066,.035)

# Painel articulado com células escuras e trilhos metálicos, origem no eixo de dobra.
peca('Asa')
caixa('Sombra',.457,0,0,.878,.794,.029,.015)
for k in (-1,1):
    caixa('Prata',.457,k*.396,0,.884,.016,.045)
    for i in range(6):
        for j in range(7):
            x=.457+(i-2.5)*.14
            y=(j-3)*.1095
            caixa('Tela',x,y,.016*k,.135,.105,.01,.004)
            caixa('Metal',x,y,.022*k,.132,.0015,.001)
    for x in (.028,.457,.886):
        caixa('Prata',x,0,.018*k,.013,.788,.013)
for i in (0,.914):
    for j in (-.285,.285):
        barra('Metal',(i,j-.062,0),(i,j+.062,0),.028,12)
        barra('Junta',(i,j-.023,0),(i,j+.023,0),.032,12)


# Cada braço ocupa um setor de 10 graus. O eixo local X parte do pino.
L=1.495
R=.27
n=36
for nome in ('Raiz','Ponta'):
    peca(nome)
    interno=nome=='Raiz'
    caixa('Ferro',L/2,0,0,L-.016,.017,.018)
    caixa('Raio',L/2,0,.011,L-.017,.014,.005)
    caixa('Tecido',L/2,0,-.011,L-.017,.014,.005)
    for lado in (-1,1):
        barra('Inox',(.015,lado*.007,-.014),(L-.029,lado*.007,-.008),.003,5)
    for x in (.082,L-.069):
        caixa('Isolante',x,0,0,.035,.023,.027,.002)
    if interno:
        barra('Ferro',(0,-.020,0),(0,.020,0),.025,16)
        barra('Junta',(L,-.026,0),(L,.026,0),.029,16)
        barra('Dourado',(L,-.029,0),(L,.029,0),.015,12)
        barra('Sombra',(L,-.030,0),(L,.030,0),.007,10)
    else:
        caixa('Inox',.018,0,0,.056,.015,.023,.004)
        barra('Dourado',(L,-.019,0),(L,.019,0),.019,14)
        disco('Faixa',L,0,0,.013,.045,12)
        caixa('Faixa',L-.047,0,.008,.046,.024,.014,.005)
peca('Cabo')
barra('Inox',(0,0,0),(1,0,0),.0055,6)

# A dobra central coincide exatamente com um anel de vértices.
peca('Pano')
m=n*6
q=24
v=[]
for j in range(2*q+1):
    r=R+L*j/q
    v.extend([(r*cos(i*tau/m),r*sin(i*tau/m),0) for i in range(m)])
f=[]
for j in range(2*q):
    for i in range(m):
        a=j*m+i
        b=j*m+(i+1)%m
        f.append((a,a+m,b+m,b))
malha('Tecido',v,f,True)

# Metade removível da carenagem, com perfil da Kinetica-1 do episódio 021.
peca('Concha')
perfil=[(22.75,1.06),(23.03,1.11),(23.55,1.319),(23.71,1.325),(26.6,1.325),(27.16,1.28),(27.78,1.15),(28.36,.956),(28.84,.76),(29.32,.536),(29.8,.257),(29.95,.147),(30,.014)]
def faixa(c,z,r,zz,rr,a=-pi/2,b=pi/2,n=36):
    v=[(rad*cos(a+(b-a)*i/n),rad*sin(a+(b-a)*i/n),h-22.75)
       for h,rad in [(z,r),(zz,rr)] for i in range(n+1)]
    malha(c,v,[(i,i+1,i+n+2,i+n+1) for i in range(n)],True)
for (z,r),(zz,rr) in zip(perfil,perfil[1:]):
    faixa('Branco',z,r,zz,rr)
    faixa('Ferro',zz,.976*rr,z,.976*r)
    for k in (-1,1):
        barra('Prata',(0,k*r,z-22.75),(0,k*rr,zz-22.75),.022)
for z in (23.71,26.49):
    faixa('Inox',z,1.328,z+.029,1.328)
for z in (23.85,24.01):
    faixa('Dourado',z,1.327,z+.048,1.327)
for h in (24.25,24.46,24.67):
    faixa('Ferro',h,1.331,h+.093,1.331,-1.466,-1.23,8)
for i in range(12):
    a=-pi/2+pi*(i+.5)/12
    disco('Metal',1.32*cos(a),1.32*sin(a),.919,.017,.052,8)

for (nome,cor),(v,f,flags) in dados.items():
    mesh=bpy.data.meshes.new(nome+'_'+cor)
    mesh.from_pydata(v,[],f)
    mesh.update()
    mesh.materials.append(materiais[cor])
    for a,b in zip(mesh.polygons,flags):a.use_smooth=b
    obj=bpy.data.objects.new(mesh.name,mesh)
    bpy.context.collection.objects.link(obj)
    obj.parent=partes[nome]

# Guardar os protótipos separados na fonte. O motor posiciona as cópias no plano.
for nome,xyz in dict(Concha=(4.5,0,0),Asa=(-2,-4,0),Ponta=(.5,-4,0),Raiz=(.5,-4.5,0),Cabo=(.5,-5,0)).items():
    partes[nome].location=xyz
bpy.context.view_layer.update()
local=D.parents[1]/'local'/D.name
local.mkdir(exist_ok=True,parents=True)
bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=str(local/'antena.blend'),compress=True)
dest=D/'antena.glb'
bpy.ops.export_scene.gltf(filepath=str(dest),export_format='GLB',export_apply=True,export_yup=True,
    export_animations=False,export_extras=False,export_cameras=False,export_lights=False,
    export_materials='EXPORT',export_texcoords=False,export_normals=True)
anterior=D.parent/'021-mar'
plataforma=json.loads((anterior/'modelos.json').read_text())
registro=dict(modelo=dest.name,versao=1,origem='Modelo didático original do ThreeDim. Sem escala. Ver fontes.md.',
    blender=bpy.app.version_string,fonte=Path(__file__).name,sha256=hashlib.sha256(dest.read_bytes()).hexdigest(),
    grupos=list(partes),materiais=sorted({c for nome,c in dados}),
    parametros=dict(raio=R,braco=L,hastes=n),reuso=dict(arquivo='../021-mar/plataforma.glb',
    grupo='Kinetica',sha256=plataforma['sha256'],versao=plataforma['versao']))
(D/'modelos.json').write_text(json.dumps(registro,ensure_ascii=False,indent=2)+'\n',encoding='utf8')
print('Tamanho em bytes',dest.stat().st_size,'· SHA-256',registro['sha256'])
