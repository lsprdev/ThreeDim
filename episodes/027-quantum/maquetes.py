"""Detalhes do filme horizontal. As cotas são locais a cada maquete.
No criostato a posição das placas replica a da maquete da abertura.
"""
import sys
from pathlib import Path
sys.dont_write_bytecode = True
sys.path.insert(0,str(Path(__file__).resolve().parent))
from oficina import (
    D, Vector, X, Y, Z, aro, bez, bpy, caixa, cos, data, disco, esfera,
    exportar, grupo, hashlib, json, lamina, malha, mat, parafuso, pi, raio,
    sin, tau, torno, tubo
)
mat('Cloro','a8e872',.24,.27)
mat('Antracito','323c42',.24,.26)
mat('Agua','73caff',.28,.26)
mat('Agata','ec8258',.32,.31)
mat('VidroAzul','346480',.63,.23)
mat('Ponta','d7cbc3',.85,.19)
mat('Selo','ca4823',.28,.35)
mat('Amarelo','ffe037',.45,.2)
mat('Ardosia','262d38',.18,.42)

# Corte radial aberto, sem geometria dinâmica. Cada escudo traz uma saia,
# as duas faces vistas no corte, o fundo e os aros de união com o flange.
def secao(c,r1,r2,z1,z2,a=-.45,b=pi+.45,m=80):
    v=[]
    for j in range(m+1):
        u=a+j*(b-a)/m
        v.extend((r*cos(u),r*sin(u),z) for r,z in [(r2,z1),(r2,z2),(r1,z2),(r1,z1)])
    faces=[(j*4+k,j*4+4+k,j*4+4+(k+1)%4,j*4+(k+1)%4) for j in range(m) for k in range(4)]
    faces.extend([(0,1,2,3),(4*m+3,4*m+2,4*m+1,4*m)])
    malha(c,v,faces,[True,False,True,False]*m+[False,False])

for i,(r,hi,lo) in enumerate([(342,677,-193),(302,492,-155),(268,350,-122)]):
    grupo('Escudo'+str(i))
    matl=['Niobio','Cobre','Ouro'][i]
    secao(matl,r-6,r,lo,hi)
    secao(matl,.01,r,lo-8,lo)
    for z in [lo,hi-9,hi-24]:
        secao('Ferro' if i==0 else 'Latão',r-3,r+9,z,z+9)
    for j in range(21):
        a=-.41+(pi+.82)*j/20
        parafuso((r+3)*cos(a),(r+3)*sin(a),hi-1,4)
    for u in [-.45,pi+.45]:
        caixa('Aluminio',(r-3)*cos(u),(r-3)*sin(u),(hi+lo)/2,7,1,hi-lo,.4,.19,rot=u)

# Dois caminhos físicos, filtro no de controle, amplificador no retorno.
grupo('Linhas')
linhas={}
for s,key in [(-1,'controle'),(1,'leitura')]:
    p=Vector((s*735,-265,552))
    r=Vector((s*56,-250,689))
    pts=bez(p,p+Z*375,r+Z*273,r,32)
    niveis=[(678,250),(502,218),(361,209),(224,189),(88,183)]
    for j,(z,y) in enumerate(niveis):
        x=s*56
        mate='Aco' if s==1 else 'Cobre'
        a=Vector((x,-y,z))
        pts.append(a)
        caixa('Ouro',x,-y,z,46,34,16,3,1)
        for d in [-13,13]:
            parafuso(x+d,-y-4,z+8.2,3)
        for d in [-1,1]:
            disco('Niobio',x,-y,z+d*14,7,16,8,1)
            disco('Ferro',x,-y,z+d*19,5,5,16)
        if j==len(niveis)-1: break
        zz,yy=niveis[j+1]
        pts.extend(bez(a,a-Z*68,Vector((x,-yy,zz+65)),Vector((x,-yy,zz)),16)[1:-1])
        if (j==2 and s==-1) or (j==1 and s==1):
            zc=(z+zz)/2
            yc=-(y+yy)/2
            for dz in [-25,25]:
                disco('Latão',x,yc,zc+dz,9,13,6)
            if s==-1:
                disco('Aco',x,yc,zc,13,44,36,2)
                for dz in [-17,-12,12,17]:
                    aro('Ouro',(x,yc,zc+dz),13.8,1.7,2)
            else:
                caixa('Cobre',x,yc,zc,34,27,46,3,1.3)
                caixa('Ferro',x,yc-14,zc,27,1.7,35,2,.6)
                malha('Marfim',[(x-9,yc-15,zc-9),(x+9,yc-15,zc-9),(x,yc-15,zc+9)],[(0,1,2)])
    pts.extend(bez(pts[-1],(s*56,-183,-15),(s*25,-116,-34),(s*14,-61,-34),24)[1:])
    tubo('Aco' if s==1 else 'Cobre',pts,3.6,10)
    linhas[key]=[[round(v,3) for v in pt] for pt in pts]

# Câmara e tubulações em meia seção. O líquido é representado no esquema.
grupo('Mistura')
secao('Cobre',118,126,-126,125,0,pi)
for z in [-118,117]:
    secao('Ouro',118,138,z-9,z+9,0,pi)
    disco('Cobre',0,0,z+(11 if z>0 else -11),136,9,92,1)
for j in range(6):
    secao('Niobio',116,129,72-j*30,75-j*30,0,pi)
for s in [-1,1]:
    disco('Ouro',s*58,0,132,22,29,8,2)
    disco('Niobio',s*58,0,166,12,94,36,2)
    tubo('Aco',bez((s*58,0,210),(s*58,0,268),(s*126,0,253),(181*s,0,253)),12.2,22)
    caja=(s*122,0,0)
    caixa('Latão',*caja,9,6,242,2,1)
    for j in range(13):
        caixa('Aluminio',s*146,7,-114+j*19,42,26,6,1,.5)
for j in range(26):
    q=raio(j,26,128,135)
    parafuso(*q,4)
disco('Ouro',0,0,-152,107,38,88,2)
disco('Cobre',0,0,-177,169,14,88,2)

# Alavanca e suporte da bancada. O pivô coincide com o centro do eixo.
grupo('Chave')
for i in [-1,1]:
    for j in [-1,1]:
        disco('Borracha',i*102,j*58,4,9,7,20,1.5)
caixa('Grafite',0,0,23,246,153,35,12,4,8)
caixa('Niobio',0,0,40,247,154,5,12,1.7,8)
caixa('Ferro',0,0,44,242,149,5,10,1.7,8)
caixa('Patina',0,0,45,234,141,5,8,1.5,8)
for i in [-1,1]:
    for j in [-1,1]:
        parafuso(106*i,59*j,47.53,5)
    disco('Borracha',i*71,0,47.9,24,3,48,1)
    aro('Aco',(i*71,0,50),23,1.6,3)
    disco('Latão',i*52,78,24,10,30,8,.4,Y)
    tubo('Vermelho' if i==1 else 'Carbono',bez((i*52,94,24),(i*52,238,6),(i*213,80,4),(i*377,189,9)),4)
for d in [0,6,12]:
    disco(['Aco','Ferro','Espelho'][d//6],0,0,49+d,32-d*.64,7,8 if d==6 else 48,1.1)
for j in range(12):
    p=raio(j,12,36,48)
    caixa('Marfim',*p,6 if j%3==0 else 3,1.35,.5,.28,rot=tau*j/12)
grupo('Haste')
esfera('Espelho',(0,0,0),18,40)
torno('Niobio',(0,0,0),[(11,7),(17,8),(51,10),(56,9)],42)
torno('Marfim',(0,0,0),[(38,11),(44,14),(72,15),(76,13),(78,5)],50)
for d in [44,50,56]:
    aro('Latão',(0,0,d),14.55,1.4,1.9,n=48)
disco('Ferro',0,0,77,9,2.4,32,1.1)
grupo('LampadaBit')
disco('Lente',0,0,0,21.5,4,72,1)


# Ponta de microscópio e superfície de estudo. A coloração é didática.
grupo('SuporteNano')
caixa('Ferro',0,0,-39,622,538,55,10,4)
caixa('Latão',0,0,-18,556,509,31,5,2.4)
caixa('VidroAzul',0,0,-4,453,417,8,2,1)
for s in [-1,1]:
    for d in [-1,1]:
        caixa('Aco',s*245,d*152,4,80,62,13,5,2)
        parafuso(s*259,d*152,11,12)
for i in range(-14,15):
    for j in range(-13,14):
        esfera('Patina' if (i+j)%2 else 'Grafite',(i*15,j*15,-2.5),7.45,10)
grupo('Ponteira')
torno('Ponta',(0,0,0),[(0,.86),(4,1.9),(16,4.8),(27,9.3),(84,16),(108,16)],46)
torno('Latão',(0,0,0),[(83,16),(91,29),(97,30),(175,30),(182,37)],56)
torno('Ferro',(0,0,0),[(155,35),(171,47),(288,47)],48)
for j in range(7):
    aro('Espelho',(0,0,112+7*j),31.5,2,3.5)
for j in range(5):
    aro('Ouro',(0,0,164+10*j),49,4.5,5.5)
grupo('Carbonos')
pontos=[raio(i,13,113,0,pi/13*.5) for i in range(13)]
cloros=[]
for j,p in enumerate(pontos):
    prox=pontos[(j+1)%13]
    esfera('Antracito',p,17,32)
    tubo('Aco',[p,prox],5,14)
    if j in (0,6):
        q=p*1.52+Z*(11 if j==0 else -11)
        tubo('Aco',[p,q],5.6,14)
        esfera('Cloro',q,20,40)
        cloros.append(q)
# A orientação marcada roda ao lado do anel. Não representa a posição de um elétron.
grupo('Lobulos')
for i,c in [(-1,'Agua'),(1,'Agata')]:
    torno(c,(0,0,0),[(1,.5),(8,6.2),(18,12),(30,16),(38,15.5),(46,12),(51,6),(52,1)],38,ax=Z*i)
grupo('Dado')
disco('Ferro',0,0,-3,15,5,28,1.2)
disco('Cloro',0,0,.2,11.75,5.4,32,1)
grupo('Teste')
caixa('Ouro',0,0,-3,15,15,5,3,1)
caixa('Indicador',0,0,0,11,11,3,2,1)
grupo('Memoria')
caixa('Ouro',0,0,-26,366,366,36,9,4)
caixa('Ferro',0,0,-11,321,321,16,6,3)
caixa('Circuito',0,0,-9,294,294,7,3,1)
for i in range(4):
    u=tau*i/4
    for j in range(28):
        p=Vector((148,(j-13.5)*10,-5))
        q=Vector((175,(j-13.5)*11,-4))
        def pos(t): return Vector((t.x*cos(u)-t.y*sin(u),t.x*sin(u)+t.y*cos(u),t.z))
        a=pos(p)
        b=pos(q)
        tubo('Espelho',bez(a,a+Z*20,b+Z*15,b,8),.91,6)
        caixa('Aluminio',*a,13,5,2,.5,.2,rot=u)
        caixa('Latão',*b,12,7,10,.7,.25,rot=u)
    p=raio(i,4,233,-5,pi/4)
    parafuso(*p,9)

# Uma pequena máquina do laboratório. A bandeja de arquivos recebe cartões
# separados. Lacre, mensagem e assinatura têm pivôs próprios.
grupo('Servidor')
caixa('Carbono',0,0,81,149,116,162,7,3)
for s in [-1,1]:
    caixa('Aco',s*72,-58,81,7,5,157,2,1)
    for j in range(8):parafuso(s*72,-61,12+j*20,1.8,-Y)
for j in range(6):
    z=17+j*25
    caixa('Grafite',0,-59,z,133,7,23,1.5,.8)
    for i in range(17):
        caixa('Borracha',-57+i*4,-63,z,1.7,2,13,.4,.28)
    for k in [0,1]:
        caixa('Ferro',22+21*k,-64,z,19,4,13,.8,.44)
        caixa('Aco',22+21*k,-66,z,15,1.5,7,.35)
    for i in range(3):
        disco('Led' if (i+j)%5 else 'Indicador',58,-64,z+5*i-5,1.46,2,10,ax=Y)
caixa('Aco',0,0,163,147,114,3,3,1)
for i in range(12):
    caixa('Ferro',-49+i*9,10,164,4,64,2,1,.25)
grupo('Carta')
caixa('Papel',0,0,1.2,124,86,2.4,3,.6)
for a in [-1,1]:
    tubo('Fibra',[(58*a,-39,2.45),(0,9,2.45)],.57,8)
malha('Marfim',[(-61,42,3),(-61,38,3),(-5,-7,3.6),(5,-7,3.6),(61,38,3),(61,42,3)],[(0,1,2,3,4,5)])
tubo('Fibra',[(-61,38,3.3),(-5,-7,4),(5,-7,4),(61,38,3.3)],.83)
grupo('Lacre')
torno('Selo',(0,0,0),[(0,13),(.55,14.2),(1.8,14),(2.3,13),(2.3,11.6),(1.54,11.25)],62)
aro('Ouro',(0,0,1.8),10.75,.56,.2)
caixa('Marfim',0,-1.8,2.2,9,6.6,1,1,.4)
tubo('Marfim',[(3.1*cos(a),1+4.3*sin(a),2.2) for a in [j*pi/18 for j in range(19)]],.86,8)
grupo('Atualizacao')
caixa('Grafite',0,0,2,123,85,4,4,1)
caixa('Aluminio',0,0,4.15,117,79,.6,2,.2)
lamina('Etiqueta',0,0,4.6,113,75)
for s in [-1,1]:
    for d in [-1,1]:
        parafuso(s*59,d*40,4.3,1.72)
grupo('Assinatura')
caixa('Patina',0,0,1,64,27,2,3,.6)
lamina('Numero',0,0,2.02,61,24)
grupo('ChavePublica')
aro('Latão',(0,0,0),19,7,5,n=68)
caixa('Latão',43,0,0,55,8,5,.8,.55)
for i in [0,1,3]:
    caixa('Latão',49+i*5.8,-6,0,4.2,10+2*i,5,.7,.43)
grupo('ChavePrivada')
aro('Niobio',(0,0,0),20,7,6,n=8)
caixa('Niobio',43,0,0,54,9,6,1,.63)
for i in [0,2,3]:
    caixa('Niobio',49+i*5.7,-7,0,4,16-i,6,.8,.5)
grupo('Arquivo')
caixa('Ferro',0,0,8,183,147,16,6,3)
for s in [-1,1]:
    caixa('Grafite',s*88,0,52,7,145,84,3,1)
    caixa('Aco',0,s*70,52,180,7,84,3,1)
for i in range(7):
    caixa('Envelope' if i%2 else 'Papel',0,0,19+i*5,159,120,4.8,4,1,rot=sin(i)*.03)
caixa('Marfim',0,-74,54,98,3,35,1,.4)
for j in range(4):caixa('Ferro',-27+j*15,-76,54,10,1,6,.3)
grupo('Relogio')
caixa('Carbono',0,0,7,31,142,6,8,1)
caixa('Niobio',0,0,12,46,52,14,11,2.5,8)
caixa('Vidro',0,0,19,43,48,3,10,1,8)
aro('Volt',(0,0,20.9),14,2,.5)
grupo('Pagina')
caixa('Envelope',0,0,1,360,230,2,2,.8)
for j in range(5):
    caixa('Papel',0,0,2+j*.36,349,217,.35,1,.1,rot=sin(j)*.02)
lamina('Prova',0,0,4.1,346,215)
for d in [-1,1]:
    caixa('Ferro',d*160,108,5,13,26,3,1,.3)

dest,partes=exportar('maquetes')
reg=dict(modelo=dest.name,versao=1,blender=bpy.app.version_string,fonte=Path(__file__).name,
    sha256=hashlib.sha256(dest.read_bytes()).hexdigest(),grupos=list(partes),
    materiais=sorted({c for n,c in data}),origem='ThreeDim. Maquetes próprias dos capítulos 4 a 9, com o ferramental de oficina.py.',
    licenca='Produção interna. Nenhuma geometria externa.',
    escala='Milímetros de apresentação em cada conjunto. O anel e a ponta estão ampliados.',
    linhas=linhas,carbonos=[[round(v,4) for v in pt] for pt in pontos],
    cloros=[[round(v,4) for v in pt] for pt in cloros])
(D/'maquetes.json').write_text(json.dumps(reg,ensure_ascii=False,indent=2)+'\n',encoding='utf8')
print('Coleção do filme',len(partes),'pivôs',dest.stat().st_size,'bytes')
