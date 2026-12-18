"""Modelo plano de sítios de carbono para a animação. Ver as limitações em fontes.md."""
from math import cos, sin, pi, sqrt
import numpy as np


def grafo():
    """Coordenadas topológicas. O comprimento C–C da copa vale uma unidade."""
    carbono, aneis, arestas = [], [], set()

    def atomo(x, y):
        xy = [round(x, 6)+0., round(y+3.586, 6)]
        if xy not in carbono:
            carbono.append(xy)
        return carbono.index(xy)

    def anel(pontos):
        ids = [atomo(*p) for p in pontos]
        aneis.append(ids)
        for a,b in zip(ids, ids[1:] + ids[:1]):
            arestas.add(tuple(sorted([a,b])))

    r = sqrt(3)/2
    for i in range(4):
        for j in range(i+1):
            x,y = (2*j-i)*r, -1.5*i
            anel([(x+cos(pi/2+k*pi/3),y+sin(pi/2+k*pi/3)) for k in range(6)])
    base = -5.5-sqrt(1-(r-.5)**2)
    anel([(0,-5),(-r,-5.5),(-.5,base),(.5,base),(r,-5.5)])
    anel([(-.5,base),(-1,base-r),(-.5,base-2*r),(.5,base-2*r),(1,base-r),(.5,base)])
    cc = sorted(arestas)
    assert (len(carbono),len(cc),len(aneis))==(39,50,12)
    pos = np.array(carbono)
    # Em cada carbono de borda com duas ligações C–C, prolongar a bissetriz para o H.
    ch = []
    for i,p in enumerate(pos):
        viz = [a+b-i for a,b in cc if a==i or b==i]
        assert len(viz) in (2,3)
        if len(viz)==2:
            v = 2*p-pos[viz].sum(axis=0)
            h = p + v*.764/np.linalg.norm(v)
            ch.append([i,*h.round(6).tolist()])
    assert len(ch)==17
    return dict(c=carbono,cc=cc,ch=ch,aneis=aneis)


def modelo(g):
    # Hückel π uniforme. Um orbital por sítio C. Energia local nula e salto −1.
    # Os H terminam a borda. Eles não entram na matriz deste exemplo pedagógico.
    h=np.zeros((len(g['c']),)*2)
    for i,j in g['cc']:
        h[i,j]=h[j,i]=-1.
    e,v=np.linalg.eigh(h)
    assert np.max(abs(h@v-v*e))<1e-10
    assert np.max(abs(v.T@v-np.eye(len(e))))<1e-10
    return e,v.T**2


def dados():
    g=grafo()
    energia,prob=modelo(g)
    estados = {}
    for nome,k in zip('ABCD', (8,9,18,21)):
        assert np.count_nonzero(abs(energia-energia[k])<1e-6)==1
        peso=prob[k]
        estados[nome]=dict(indice=k,energia=round(float(energia[k]),9),
                           prob=peso.round(9).tolist())
    assert estados["A"]["prob"][0]==max(estados["A"]["prob"]) and estados["B"]["prob"][0]==0
    return dict(**g,estados=estados)


if __name__=='__main__':
    energia,prob=modelo(grafo())
    for k,(val,p) in enumerate(zip(energia,prob)):
        print('%02d   % .4f   topo %.4f   máx %.4f   razão %.3f   sítios fortes %2d' %
              (k,val,p[0],max(p),p[0]/max(p),sum(p>.25*max(p))))
