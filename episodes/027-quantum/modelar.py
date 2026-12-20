"""Maquetes originais da prévia. Milímetros locais, Z para cima, câmera no lado -Y.
Cada grupo tem sua própria escala de apresentação e um pivô para animação.
O cenário de cada diorama é montado pelo Three.js usando estes grupos.
"""
from pathlib import Path
import sys
sys.dont_write_bytecode=True
sys.path.insert(0,str(Path(__file__).resolve().parent))
from oficina import (
    D, Vector, X, Y, Z, aro, bez, bpy, caixa, cos, data, disco, esfera, exportar, fio,
    grupo, hashlib, json, lamina, malha, parafuso, pi, raio, raiz, sin, sqrt, tau, torno,
    tubo
)

# 01. O grande criostato. Os discos seguram os cabos por estágios.
# Sobre a base do estágio inferior estão a caixa e o suporte do processador.
grupo('Diluicao')
pisos=[(88,204),(224,209),(361,228),(502,237),(678,266)]
for k,(z,r) in enumerate(pisos):
    disco('Ouro',0,0,z,r,10 if k!=4 else 21,112,1.55)
    aro('Latão',(0,0,z-6),r-5,3,3,n=96)
    aro('Aco',(0,0,z+5),r-4,1.4,1.3,n=96)
    for i in range(36):
        p=raio(i,36,r-14,z+6.2,pi/36)
        disco('Niobio',*p,3.5,3,6)
        if i%2==0: disco('Ferro',*(p+Z*1.7),1.5,1.1,6)
    if k==0:continue
    z2,ra=pisos[k-1]
    for i in range(4):
        p=raio(i,4,ra-16,z,pi/4)
        fio('Espelho',p.x,p.y,z,z-z2,9 if k>1 else 6)
        for h in [z2+14,z-14]: disco('Ouro',p.x,p.y,h,13,11,8)
    for i in range(3):
        p=raio(i,3,67,z,.1)
        rr=(27 if i==1 else 20)
        disco('Espelho' if i!=2 else 'Latão',p.x,p.y,(z+z2)/2,rr,z-z2-9,42)
        for h in [z2+18,(z2+z)/2,z-18]: disco('Ouro',p.x,p.y,h,rr+2.7,9,34)
    for i in range(36):
        # Perdas de calor interceptadas pelos discos, com laços de folga.
        a=pi*2*i/36+.07
        v=Vector((cos(a),sin(a),0))
        out=Z.cross(v)
        r0=ra-34-(i%3)*6
        r1=r-34-(i%3)*6
        for alt,rad in [(z-9,r1),(z2+9,r0)]:
            disco('Ouro',*(v*rad+Z*alt),4.8,12,6)
        if k in (1,2) and i%2:
            # Uma volta vertical do cabo, defasada da volta vizinha.
            f0=z2+(z-z2)*(.44+.10*(i%3))
            rr=13+2*(i%3)
            pts=[v*r0+Z*(z2+12)]
            for j in range(22):
                x=j/21
                pts.append(v*(r0+(r1-r0)*x+4*x)+Z*(f0-rr*sin(x*tau))+out*rr*(1-cos(x*tau)))
            pts.append(v*r1+Z*(z-10))
            tubo('Fio',pts,1.5,6)
        else:
            tubo(['Ouro','Fio','Ouro','Aco'][i%4],bez(v*r0+Z*(z2+11),v*r0+Z*(z2+65),v*r1+Z*(z-54),v*r1+Z*(z-11),6),2.0 if k<3 else 2.4,7)
for i in range(9):
    v=raio(i,9,135,688)
    disco('Ferro',*v,29,46,22)
    disco('Aco',*(v+Z*23),31,6,24)
    for j in range(4):
        b=v+raio(j,4,14,20)
        t=v*.88+raio(j,4,25,160)
        tubo(['Carbono','Aco','Cobre','Ferro'][j],bez(b,b+Z*82,t-Z*105,t,10),4.3)
for i in range(3):
    disco('Aco',-292+292*i,138,402,9,837)
    disco('Espelho',-292+292*i,138,648,13,22)
# Gaiola inferior com os amplificadores e os feixes em U contornando o suporte.
for ix in (-1,1):
    for iy in (-1,1):
        x,y=ix*107,iy*51
        caixa('Cobre',x,y,-4,34,28,171,3,1)
        for j in range(9):
            z=61-16*j
            caixa('Aluminio',x,y-iy*-.2,z,37,32,11,2,.8)
            for l in (-1,1):
                disco('Ouro',x+l*9,y+20*iy,z,4.2,12,8,ax=Y)
            for j2 in (-1,1):
                m=Vector((x+ix*19*j2,y+iy*23,z))
                a=Vector((x+ix*(40+3*j+j2*4),y+iy*(21+j*1.95),82))
                tubo('Fio',bez(m,m+Vector((ix*(28+j*4),iy*25,0)),a-Z*(18+j*8),a,12),1.22,6)
        for j in range(5):
            v=Vector((x+ix*18,y+(j-2)*6,-76))
            pt=Vector((ix*42,y*.44+(j-2)*6,77))
            tubo('Fio',bez(v,v+X*ix*96-Z*11,pt+X*ix*6-Z*19,pt,16),1,6)
disco('Ouro',0,0,66,67,32,56,3)
disco('Cobre',0,0,52,53,12,48,1.5)
caixa('Cobre',0,-12,9,68,64,88,4,2)
caixa('Niobio',0,-46,25,68,9,39,3,1)
caixa('Cobre',0,-42,-38,44,12,54,3,2)
for j in range(11):
    x=(j-5)*5.2
    for z in [17,-74]:
        disco('Ouro',x,-52,z,2.42,9,8,ax=Y)
        lado=1 if x>0 else -1
        last=Vector((lado*(52+abs(x)*1.6),-112,6 if z==17 else -100))
        a=Vector((x,-56,z))
        camino=bez(a,a+Vector((x*.8,-74,0)),last-Z*21,last,8)
        camino+=bez(last,last+Z*60,Vector((last.x,-107,17)),Vector((last.x,-102,83)),9)[1:]
        tubo('Fio',camino,1.34,6)
# Carcasa visible frontal simplificada.
grupo('Capsula')
caixa('Latão',0,0,0,46,8,40,2,1)
caixa('Ferro',0,-4,0,36,3,28,2,.5)
caixa('Ouro',0,-6.2,0,29,1.4,24,1,.45)
caixa('Circuito',0,-7,0,19.5,1.5,17,.3)
caixa('Silicio',0,-7.88,0,14.4,.46,13,.2)
for j in range(13):
    for s in [-1,1]:
        caixa('Ouro',(j-6)*1.8,-7.98,s*9.2,.58,.13,2.85)
    for i in range(5): caixa('Aco',j-6,-8.16,(i-2)*2.5,.69,.2,1.54)
for x in [-19,19]:
    for z in [-16,16]:parafuso(x,-4.4,z,2.3,-Y)

grupo('Sala')
caixa('Piso',0,0,-219,3500,3500,25,35,4)
caixa('Parede',0,805,443,3400,100,1690)
for s in [-1,1]:
    caixa('Parede',s*1040,0,443,60,1980,1690)
    for j in range(4):
        y=j*358-455
        caixa('Ferro',s*872,y,235,200,337,860,12,5)
        for i in range(12):
            alt=i*64-135
            caixa('Grafite',s*764,y,alt,18,305,58,5)
            for k in range(8):
                caixa('Borracha',s*754,y+108-27*k,alt,3,9,29)
        caixa('Fria',s*742,y-148,227,9,3,694)
for i in range(-10,11):
    caixa('Grafite',i*123,739,496,8,10,1533)
    if i%3==1: caixa('Fria',i*123,727,392,10,3,1130)
    for z in [-160,200,690,878]:caixa('Aco',i*123+50,732,z,78,6,2)
for i in range(-4,5): caixa('Lampada',210*i,28,949,32,1305,19)
grupo('Plano')
lamina('Matriz',0,0,0,2,2)



# 02. Bancada. O telefone é o GLB do episódio anterior. O livro, os lápis
# e a borda da manta dão a escala na tomada que chega à notificação.
grupo('Mesa')
caixa('Madeira',0,0,-26,1880,1040,40,18,5)
caixa('Carbono',0,0,-3.8,784,452,4.6,9,1)
caixa('Regua',0,0,-.9,780,449,1.68,7,.42)
for y in (-1,1):
    for j in range(-76,77):
        x=j*5.
        caixa('Fibra',x,217*y,-.012,.22,6 if j%5==0 else 2.6,.052)
    for x in (-1,1):parafuso(380*x,212*y,.24,2.4)
for x in (-1,1):
    for j in range(-40,41):
        caixa('Fibra',383*x,j*5,-.012,6 if j%5==0 else 2.6,.22,.052)
# A superfície lisa do módulo da esquerda é trocável sem mexer no telefone.
caixa('Borracha',-294,143,19,142,105,38,12,5)
caixa('Grafite',-294,143,39,141,103,13,11,4)
caixa('Patrocinio',-294,142,45.6,105,54,1.4,3,.45)
for i in range(13):
    caixa('Ferro',-349+9*i,91,18,5,5,19,1)
for s in [-1,1]:
    disco('Aluminio',-294+s*57,105,45,6,4,32,1)
    disco('Led',-294+s*57,105,47.1,2,.3,18)
for i in range(2):
    a=Vector((-270+i*27,196,17))
    b=Vector((-357+i*48,421,4))
    tubo('Borracha',bez(a,a+Y*67,b-X*57,b,29),3.4,12)
    disco('Aco',a.x,a.y,17,7,17,12,ax=Y)
grupo('Luminaria')
for x in (400,-400):
    tubo('Ferro',[(x,282,0),(x,282,886)],8,18)
    tubo('Niobio',[(x,282,883),(x,14,883)],6,18)
caixa('Ferro',0,5,899,946,72,28,8,5)
caixa('Lampada',0,0,883,884,48,7,3,1)
grupo('Mesa')
# Fundo com instrumentos de bancada e volumes desfocados.
caixa('Parede',0,660,317,2520,48,1480)
for j in range(-7,8):
    caixa('Patina',j*160,632,320,2,5,1360)
    if j%4==2:caixa('Fria',j*160,627,450,19,3,772,1)
    caixa('Ferro',j*160,630,254,137,8,14,2)
for i,x in enumerate([-468,342]):
    for y,z,w,h in [(329,64,322,132),(359,218,317,166)]:
        caixa('Ferro',x,y,z,w,187,h,9,5)
        caixa('Sabia',x,y-93,z,w-3,9,h-12,3,1)
        caixa('Carbono',x-w*.21,y-100,z,w*.48,9,h*.73,2,1)
        for j in range(4):
            disco('Aco',x+48+25*j,y-110,z+h*.2,10,18,28,1,ax=-Y)
            disco('Led' if j!=2 else 'Indicador',x+48+25*j,y-100,z-3,3.2,3,16,ax=-Y)
            disco('Borracha',x+50+25*j,y-101,z-h*.23,8,9,20,ax=-Y)
            disco('Cobre',x+50+25*j,y-106,z-h*.23,3.5,3,16,ax=-Y)
        for j in range(19):
            caixa('Patina',x-131+7*j,y-105,z-21+j%3,2.3,2,8+(j%7)*4)
for k in range(2):
    a=Vector((392+25*k,228,49))
    b=Vector((259+12*k,120,6))
    tubo('Vermelho' if k else 'Borracha',bez(a,a-Y*131,b+Vector((156,-317,6)),b,45),3.8,10)
    disco('Ferro',*b,5,31,16,ax=Y)
# Um par de blocos com faixas de papel.
grupo('Papeis')
caixa('Envelope',0,0,2,174,230,3.6,2.8,.7)
for j,r in enumerate([.014,-.04,.02,0]):
    caixa('Papel',0,0,4+j*.36,166,219,.355,1,.05,rot=r)
for i in range(28):
    caixa('Fibra',0,-97+7*i,5.27,152,.16,.09)
for i in range(22):
    caixa('Fibra',-73+i*7,0,5.27,.15,196,.09)
for n in range(4):
    pts=[(-68+i,28-n*21+(2.7+n)*sin(i*.25)*sin(.084*i+n)*cos(n*.25),5.37) for i in range(128)]
    tubo('Patina',pts,.28,5)
caixa('Mostarda',76,70,5.62,39,13,.27,.35)
caixa('Patina',75,51,5.6,38,14,.27,.35)
caixa('Carbono',0,96,7,55,17,5,3,.6)
for k in [-1,1]:
    tubo('Aco',[(15*k,92,9),(17*k,81,14),(17*k,77,13),(15*k,74,9.6),(-15*k,74,9.6)],.68,8)
grupo('Lapis')
disco('Mostarda',0,0,3.52,3.65,146,6,ax=Y)
torno('Fibra',(0,-73,3.52),[(-12,.68),(0,3.65)],10,Y)
torno('Carbono',(0,-85,3.52),[(-2,.05),(0,.68)],9,Y)
disco('Vermelho',0,81,3.52,3.54,8,24,.42,Y)
disco('Aluminio',0,74,3.52,3.75,11,24,.28,Y)
for k in [-1,0,1]:aro('Ferro',(0,74+2.35*k,3.52),3.8,.27,.44,Y,18)

# Estação de trabalho. As ilustrações da nuvem e o gráfico são desenhados
# na superfície do display, que pode ser usada em uma tomada oblíqua.
grupo('Notebook')
caixa('Ferro',0,0,4.6,346,224,8.2,10,3,8)
caixa('Aluminio',0,0,9,346,223,5.3,10,1.8,8)
caixa('Grafite',0,16,11.5,308,112,1,4,.3)
caixa('Aco',0,-73,11.64,128,60,.47,4)
caixa('Aluminio',0,-73,11.95,127,59,.26,4)
for j in range(6):
    k=0
    while k<16:
        w=1
        if j==0 and k==4:w=7
        if j==1 and k in [0,14]:w=2
        x=(k-8+w*.5)*19
        y=62-18*j
        caixa('Carbono',x,y,13,w*19-1.6,16.9,3.3,2,.88,2)
        caixa('Tecla',x,y,14.77,w*19-2.3,16.3,.66,1.74,.22,2)
        if w==1:
            caixa('Fibra',x-3.7,y+3.5,15.126,2.1+j%3,.51,.08)
            if (j+k)%3:caixa('Fibra',x-4.4,y+2.42,15.125,1.3,.48,.08)
        k+=w
for s in [-1,1]:
    for j in range(27):
        caixa('Aco',s*162,68-j*3.8,11.7,8,1,.3)
    disco('Ferro',140*s,96,12,6,35,28,1,ax=X)
caixa('Aco',0,99,115,346,207,7.8,10,3,10,rx=pi/2)
caixa('Ferro',0,94.83,115,345,206,2.6,9,1,10,rx=pi/2)
disco('Vidro',0,93.1,213.2,2.51,1.4,24,.1,-Y)
disco('Led',-7,93,213.2,.9,1,20,ax=-Y)
grupo('Display')
malha('Monitor',[(-165,93.41,21.2),(165,93.41,21.2),(165,93.41,206.825),(-165,93.41,206.825)],[(0,1,2,3)])
grupo('Pecas')
for k in [0,1]:
    caixa('Carbono',0,0,4+k*12,82,124,10,11,3)
caixa('Ferro',0,0,23,79,117,10,9,2)
for k in range(2):
    x=-12+k*24
    caixa('Borracha',x,36,28,21,36,5,5,2)
aro('Ouro',(0,-16,28),18,1.5,1.6)
disco('Aco',0,-16,28,13,7,40,1.4)
tubo('Borracha',bez((0,61,15),(0,136,19),(-81,93,9),(-165,87,7),24),2.1,9)



# 03. O leitor de quatro posições tem duas fileiras independentes.
# Os algarismos pertencem ao aparelho. As fichas soltas indicam a ordem.
grupo('Leitor')
caixa('Borracha',0,0,7,440,272,14,17,4,8)
caixa('Ferro',0,0,17,443,275,22,18,4.6,8)
caixa('Aluminio',0,0,27,441,273,4.8,16,1.3,8)
caixa('Patina',0,0,30,440,272,4.6,15,1.3,8)
caixa('Carbono',0,0,33,425,256,5,12,1.8,8)
caixa('Fundo',0,0,35.28,417,248,1.23,9,.4,8)
for k in [-1,1]:
    for s in [-1,1]:
        parafuso(209*k,s*124,34,3.74)
        for j in range(6):
            caixa('Borracha',k*195,95*s-s*7.3*j,36,11,3.6,1,1.72,.4)
    for j in range(17):
        caixa('Ferro',k*199,-95+j*4.89,36,5+(j%4==0)*4,1.26,.77)
    for j in range(2):
        x=k*(98+24*j)
        disco('Latão',x,139,18,8,15,8,ax=Y)
        disco('Carbono',x,149,18,6,13,24,ax=Y)
        tubo('Borracha' if j else 'Vermelho',bez((x,154,18),(x,263,18),(x*2,294+j*43,0),(x*3,210+j*44,18),27),3.15,11)
for i in range(4):
    x=(i-1.5)*90
    y=63
    disco('Borracha',x,y,36.2,30,2,64,.7)
    disco('Aco',x,y,38,28,5,64,1.2)
    disco('Ferro',x,y,40,26.6,5,64,1.5)
    aro('Niobio',(x,y,42.39),23.6,.7,1.5,n=64)
    for j in range(27):
        v=raio(j,27,25,42.54)
        disco('Borracha',x+v.x,y+v.y,v.z,.55,.22,6)
    disco('Carbono',x,y,41.8,21.5,4,64,1.26)
    for t in [-43,-91]:
        caixa('Ferro',x,t,37,58,41.5,3.7,6,1.05,6)
        caixa('Borracha',x,t,39,55,38,2,4.4,.7,6)
    for k in [-1,1]:
        caixa('Aco',x+30*k,-43,40,4,26,6,1,.46)
        parafuso(x+30*k,-43,43,.92)
grupo('Botao')
torno('Lente',(0,0,0),[(-2.,19),(0,19.7),(1.12,19.2),(1.94,18.1),(2.91,15.6),(3.65,11.1),(4,6.1),(4.1,1.41)],76)
grupo('Ficha')
caixa('Fibra',0,0,2.79,52.4,35.1,5.5,3,1.18,8)
caixa('Etiqueta',0,0,5.47,51.1,33.95,.78,2.8,.29,8)
grupo('Digito')
caixa('Numero',0,0,1,51,34,1.89,2.51,.6,6)

# Folha ilustrada. A lupa e a marca de lápis acompanham a conferência.
grupo('Pesquisa')
for j,rot in enumerate([-.046,.024,.0]):
    caixa('Papel',0,0,.61+.88*j,334,243,.79,1,.16,rot=rot)
caixa('Prova',0,0,2.89,334,243,.37,.8,.08)
for y in (-1,1):
    caixa('Fibra',-159,109*y,3.2,39,10,.14,.28,rot=.53*y)
grupo('Lupa')
aro('Borracha',(0,0,0),44,5.7,11,n=96)
aro('Aluminio',(0,0,4.5),44.7,6.4,2.7,n=96)
aro('Ferro',(0,0,5.9),43,2.4,1,n=96)
disco('Niobio',0,-51,0,6.3,16,20,.6,Y)
disco('Ferro',0,-99,0,8.3,83,30,2.2,Y)
for j in range(9):disco('Borracha',0,-69-6*j,0,8.85,3,22,.56,Y)
disco('Mostarda',0,-135,0,8.6,3,32,.36,Y)



# 04. Câmara de vácuo esquemática. A tampa frontal é um conjunto próprio.
# A abertura revela o plano focal, ampliado para visualização.
grupo('BancadaOptica')
caixa('BaseOptica',0,0,-30,1122,814,59,12,5)
caixa('Ferro',0,0,-72,1122,814,30,6,4)
for i in range(-17,18):
    for j in range(-12,13):
        x,y=30*i,30*j
        if x*x+y*y<115**2:continue
        disco('Ferro',x,y,.01,4.9,1.04,14)
        disco('Carbono',x,y,.56,3.71,.17,12)
for k in range(4):
    p=raio(k,4,234,0,pi/4)
    disco('Ferro',p.x,p.y,12,28,24,32,2)
    disco('Espelho',p.x,p.y,207,13,398,36,1)
    for alt in [65,259,300,363]:
        disco('Aco',p.x,p.y,alt,18,16,32,1)
        parafuso(p.x,p.y-18,alt,4.1,-Y)
for z in [39,282]:
    aro('Ferro',(0,0,z),223,107,15,n=96)
    for j in range(32):
        p=raio(j,32,209,z+8)
        disco('Borracha',*p,5,1.1,12)
        if j%4==0:parafuso(p.x,p.y,p.z+1.3,4)
for i in range(5):
    p=raio(i,5,162,308,pi*.1)
    d=raio(i,5,1,0,pi*.1)
    caixa('Carbono',p.x,p.y,p.z,67,65,42,4,2,rot=i*tau/5+pi*.1)
    caixa('Patina',p.x,p.y,354,79,70,52,6,2,rot=i*tau/5+pi*.1)
    for c,k,r,m in [('Aco',39,22,11),('Borracha',46,20,8),('Isolante',55,16,10),('Vidro',61,13,7)]:
        disco(c,*(p+d*k+Z*45),r,m,32,1,ax=d)
    for j in range(2):
        a=p+d*50+Z*(49-8*j)
        b=raio(i,5,348,29+j*6,pi*.23)
        if b.y<42:b.x=301 if a.x>0 else -301
        if a.y<0:b.y=74
        tubo('Borracha' if j==0 else 'Isolante',bez(a,a+d*150+Z*15,b+Z*141,b,27),3.1,8)
        disco('Latão',*b,6,35,12)
        disco('Carbono',b.x,b.y,12,12,22,16,1)
    for k in [-1,1]:
        d2=Z.cross(d)*k
        parafuso(*(p+d*23+d2*25+Z*72),4.1)
# Corpo de aço, janela e bobinas.
grupo('Vacuo')
for s in [-1,1]:
    for i in range(3):
        disco('Niobio',0,0,181+s*(70+i*12),131-i*5,15,74,2)
    disco('Carbono',0,0,181+s*89,132,11,72,1.2)
    disco('Espelho',0,0,181+s*63,127,9,74,1.1)
    for j in range(10):
        aro('Cobre',(0,0,181+s*(48+2.98*j)),136+1.7*cos(j*.73),4.1,2.74,n=94)
    for j in range(8):
        p=raio(j,8,138,181+s*62,pi/8)
        caixa('Ferro',p.x,p.y,p.z,7,5,34,1,.76,rot=j*pi/4+pi/8)
    for k in range(6):
        disco('Aco' if k%2 else 'Ferro',0,0,181+s*(117+k*15),73-3*k,17,56,1)
    disco('Vidro',0,0,181+s*56,71,10,56,1)
# Parte posterior do corte longitudinal.
def casca(a,b):
    for j in range(36):
        vs=[]
        for ang in (a+(b-a)*j/36,a+(b-a)*(j+1)/36):
            for z,r in [(120,112),(120,126),(240,126),(240,112)]:
                vs.append((r*cos(ang),r*sin(ang),z))
        malha('Aco',vs,[(k,(k+1)%4,(k+1)%4+4,k+4) for k in range(4)],False)
casca(0,pi)
for j in range(8):
    grupo('Tampa' if j in (5,6,7) else 'Vacuo')
    d=raio(j,8,1,0)
    h=Z*181
    lado=Z.cross(d)
    for c,r,k,a in [('Niobio',43,127,15),('Ferro',44,137,8),('Aluminio',38,145,13),('Espelho',26,158,16),('Vidro',23,168,11)]:
        disco(c,*(h+k*d),r,a,44,1.2,d)
    if j!=6:
        disco('Niobio',*(h+d*205),24,100,40,1.1,d)
        for k in [250,262]:
            disco('Aco',*(h+k*d),38,13,42,1,d)
        disco('Ferro',*(h+d*272),27,15,38,1,d)
        disco('Vidro',*(h+d*281),17,4,36,1,d)
    else:
        aro('Aco',h+173*d,29,10.3,10,d,59)
        aro('Ferro',h+178*d,24,3.7,3,d,59)
        aro('Cobre',h+175*d,19,1.8,3,d,59)
    for k in range(8):
        c=Z*cos(tau*k/8)+lado*sin(tau*k/8)
        parafuso(*(h+d*152+c*32),3.75,d)
        if j!=6:parafuso(*(h+d*269+c*31),3.7,d)
grupo('Tampa')
casca(pi,tau)
grupo('Feixe')
perfil=[(i*2.1,sqrt(1.37**2+(.377*i)**2)) for i in range(-48,49)]
torno('Laser',(0,0,0),perfil,27,Z,False)
grupo('Atomo')
esfera('Nucleo',(0,0,0),4.88,46)



# 05. A lâmina em um suporte do laboratório e duas escalas do circuito.
grupo('Suporte')
disco('Grafite',0,0,-19,208,27,120,3)
aro('Espelho',(0,0,-5),204,3.7,3.5,n=120)
for k in [-1,1]:
    for s in [-1,1]:
        caixa('Niobio',k*172,48*s,-5,75,28,8,3,1)
        parafuso(k*189,48*s,.63,4)
        caixa('Carbono',k*148,48*s,-1,18,27,8,2,1.2)
for j in range(48):
    p=raio(j,48,176,-4)
    caixa('Aco',p.x,p.y,p.z,8 if j%4 else 15,2,3,.5,.4,rot=j*pi/24)
grupo('Disco')
disco('Silicio',0,0,-1.49,150,2.97,180,.62)
disco('Wafer',0,0,.062,149.54,.172,180)
caixa('Carbono',0,-149.5,.18,3.4,3.1,.54,1,.1,k=5,rot=pi/4)
grupo('Pastilha')
caixa('Silicio',0,0,-12,792,615,24,6,2)
caixa('Circuito',0,0,-.09,776,592,.31,.8,.1)
for k in [-1,1]:
    for m in [-1,1]:
        x=265*k
        caixa('Aco',x,m*204,1,143,73,1.9,3,.5)
        for j in range(8):
            caixa('Niobio',x+k*(j-3.5)*16,m*240,1,8,48,2,1,.4)
        for j in range(3):
            r=8+j*7
            pts=[(194*k,(156+j*6)*m,1),(x,(156+j*6)*m,1),((304+j*7)*k,(138+j)*m,1),((304+j*7)*k,(88-j*9)*m,1)]
            tubo('Ouro',pts,1.9)
    p=160*k
    caixa('Aluminio',96*k,0,1.5,136,186,3.3,8,1,8)
    caixa('Aluminio',29*k,0,1.2,23,28,2.7,2,.47)
    caixa('Niobio',14*k,0,1.36,22,8,1.92,.87,.37)
    caixa('Cobre',3*k,0,1.46,8,2.12,1.13,.4,.2)
    for j in range(4):
        xs=222+j*7
        y0=119+j*7
        pts=[(362*k,-y0,1),(xs*k,-y0,1),((xs-11)*k,-111,1),((xs-11)*k,111,1),(xs*k,y0,1),(362*k,y0,1)]
        tubo('Niobio',pts,1.55,6)
    for m in range(23):
        x=(m-11)*14
        if -42<x<42:continue
        caixa('Aluminio',x,k*146,1,6.2,44,2,1,.44)
        caixa('Niobio',x+7,k*115,1,6.15,65,2,1,.44)
    pts=[(-167,k*172,1),(-48,k*172,1),(-36,k*159,1),(-36,k*136,1),(-29,k*128,1),(29,k*128,1),(36,k*136,1),(36,k*159,1),(48,k*172,1),(167,k*172,1)]
    tubo('Ouro',pts,1.32)
    for m in range(6):
        alt=k*(186+11*m)
        caixa('Aluminio',0,alt,1,310,3.6,2,.5,.4)
        x=154*(-1)**m
        if m!=5:caixa('Aluminio',x,alt+5.5*k,1,3.6,13.5,2,.8,.35)
caixa('Mostarda',0,0,2.25,1.71,1.48,1,.1,.12)
grupo('MetalBaixo')
caixa('Niobio',-35,0,0,94,34,6,.55,.44)
grupo('MetalCima')
caixa('Niobio',35,0,0,94,34,6,.55,.44)
grupo('Barreira')
caixa('Volt',0,0,0,24,34,.77,.13,.069)
grupo('Substrato')
caixa('Circuito',0,0,-12,239,88,16,3,1.4)
for s in (-1,1):
    caixa('Aco',96*s,0,-1.5,37,74,5,1,.3)
    for i in range(13):
        caixa('Latão',91*s,(i-6)*5,1.4,14,1.3,1, .22,.11)


dest, partes=exportar('laboratorio')
cel=D.parent/'026-giroscopio'/'giroscopio.glb'
def sha(path):return hashlib.sha256(path.read_bytes()).hexdigest()
reg=dict(modelo=dest.name,versao=1,blender=bpy.app.version_string,fonte=Path(__file__).name,
    sha256=sha(dest),grupos=list(partes),materiais=sorted({c for n,c in data}),
    origem='ThreeDim. Maquetes originais de bancada, leitor, laboratório e circuitos, com escalas expositivas independentes.',
    licenca='Produção interna. Sem malhas de terceiros nem fotografias incorporadas.',
    escala='Um milímetro de cena por unidade do roteiro de câmera. Exportação em metros.',
    reuso=[dict(modelo=cel.relative_to(raiz).as_posix(),versao=json.loads((cel.parent/'modelos.json').read_text())['versao'],
        sha256=sha(cel),grupos=['Telefone','Vidro'],origem='ThreeDim, episódio 026. Novo material dinâmico no vidro. A geometria permanece intacta.')])
(D/'modelos.json').write_text(json.dumps(reg,ensure_ascii=False,indent=2)+'\n',encoding='utf8')
print('GLB',dest.stat().st_size,'bytes',len(partes),'grupos',reg['sha256'])
