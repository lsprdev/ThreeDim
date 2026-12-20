"""Desenho de som e mixagem dos capítulos 4 a 9 a 48 kHz.
A cada tomada, usa a mesma régua da imagem e grava as cinco pistas mais o master.
"""
from pathlib import Path
import json
import math
import time
from tempfile import TemporaryDirectory
import numpy as np
from scipy.io import wavfile
import mixar as m

reg = json.loads((m.base / 'sincronia.json').read_text())
fps, sr = m.fps, m.sr
harmonia = {
    'd': [38, 45, 53, 64], 'f': [29, 48, 53, 64], 'c': [36, 48, 55, 64],
    'a': [33, 48, 52, 62], 'g': [31, 46, 53, 62], 'b': [34, 50, 57, 60],
    'D': [26, 45, 50, 65], 'e': [40, 47, 55, 62], 'F': [41, 48, 57, 64],
    'r': [38, 45, 52, 62]
}
# Acordes, ganho das camas, intensidade e presença do pulso rítmico.
partitura = {
    12: ('dc', .016, .28), 13: ('gbd', .015, .7), 14: ('faD', .018, .57), 15: ('bc', .014, .71),
    16: ('dc', .012, .62), 17: ('gb', .013, .34), 18: ('dfb', .015, .49),
    19: ('cgd', .017, .74), 20: ('abc', .016, .54),
    21: ('Dbc', .018, .49), 22: ('Fd', .013, .39), 23: ('gabd', .017, .55),
    24: ('fce', .016, .59), 25: ('ab', .014, .27), 26: ('gdc', .016, .63), 27: ('bd', .016, .43),
    28: ('dc', .014, .27), 29: ('gb', .015, .5), 30: ('cad', .015, .74),
    31: ('gDa', .018, .43), 32: ('bgd', .014, .2), 33: ('bcF', .016, .62),
    34: ('gbc', .016, .63), 35: ('Fcd', .015, .57), 36: ('bgd', .014, .74), 37: ('bcr', .016, .14)
}


class Som:
    def __init__(self, nome, dados, indice):
        self.nome = nome
        self.meta = dados
        self.a = dados['inicio']
        self.cenas = {int(i): d for i,d in reg['cenas'].items() if self.a <= d['inicio'] < dados['fim']}
        m.rng = np.random.default_rng(270012 + indice)
        m.n = (dados['fim'] - self.a) * sr // fps
        m.fim = m.n / sr
        m.musica, m.efeitos, m.sala, m.mecanismo = (np.zeros((m.n,2),np.float32) for _ in range(4))

    def quando(self, i, pos=0):
        c = self.cenas[i]
        x,y = zip(*c['pontos'])
        return float(c['inicio'] - self.a + np.interp(pos, x, y)) / fps

    def trilha(self):
        for i,c in self.cenas.items():
            s, fim = self.quando(i), (c['fim'] - self.a) / fps
            clima, vol, pulso = partitura[i]
            # O intervalo da aposta e a resposta final ganham espaço para a fala.
            if i == 17:
                fim = self.quando(17,10.43)
            if i in [18,37]:
                s += .53
            d = (fim - s) / len(clima)
            for j, sigla in enumerate(clima):
                a, b = s+d*j, s+d*(j+1)
                acorde = harmonia[sigla]
                m.almofada(max(0,a-.6), min(m.fim,b+.96), acorde, vol)
                # Variações de quatro notas do leitor, agora com mais espaço entre frases.
                tema = [62,69,65,64] if i<21 or i>=36 else [65,69,72,67] if i<28 else [57,64,62,65]
                tom = tema[(j+i)%4]
                if i in [12,16,21,28,36] and j==0:
                    tom = 50
                m.feltro(a+.09, tom, .016, -.24+j*.18, .95)
                for n in range(16):
                    t = a+d*n/16
                    if n in [0,6,10]:
                        m.nota(m.musica,t,m.f(acorde[0]),pulso*(.034 if not n else .019),
                               .22 if not n else .12,0,.006,16,.3)
                    if n in [3,5,11,14]:
                        nota = tema[[3,5,11,14].index(n)]
                        m.feltro(t,nota,.011*pulso*m.rng.uniform(.7,1.25),(-1)**n*.45,.26)
                    if n in [2,7,12]:
                        m.ar(m.musica,t,.081,(890,3400),.003*pulso,m.rng.uniform(-.43,.43),.015)
            # Um ar muito baixo dá continuidade entre cortes e desaparece no fim.
            real = (c['fim']-self.a)/fps - self.quando(i)
            for pan in [-.66,.66]:
                m.ar(m.sala,max(0,self.quando(i)-1.2),real+2.1,(70,660),.0034 if i<16 else .0017,pan)
        if self.nome=='privacidade':
            for s,n,g in [(6.42,50,.022),(7.54,57,.021),(9.13,65,.018),(10.18,64,.019),(11.72,62,.027)]:
                m.feltro(self.quando(37,s),n,g,m.rng.uniform(-.34,.34),1.03)

    def efeitos(self):
        q,M,F = self.quando,m.mecanismo,m.efeitos
        def toque(i,t,tom,pan=0,v=.64):
            m.retorno(q(i,t),tom,pan,v)
        def deslizar(i,a,b,de,ate,v=.013,pan=(-.46,.42)):
            m.varrer(F,q(i,a),q(i,b)-q(i,a),de,ate,v,pan)
        def ar(i,a,b,v=.012,pan=(-.39,.34),faixa=(163,1612)):
            m.ar(M,q(i,a),q(i,b)-q(i,a),faixa,v,pan)
        def clic(i,t,k=.68,pan=0,tom=1):
            m.clique(q(i,t),k,pan,tom)
        def peso(i,t,v=.6):
            m.grave(q(i,t),v)
        def papel(i,t,pan=0,v=1):
            s=q(i,t)
            for dt,h,k in [(0,1300,1),(.015,2250,.66),(.04,5300,.39)]:
                m.ar(M,s+dt,.27,(110,h),.013*v*k,pan)
        def troca(i,a,b):
            clic(i,a,.78,.19)
            for k in (-1,1):
                ar(i,a,b,.0067,(k*.34,-k*.34),(531,3570))
                deslizar(i,a,b,326+k*119,326-k*119,.012,(.36*k,-.36*k))
                s=q(i,b)+k*.029
                m.clique(s,1.02,.23*k,1+k*.17)
                m.nota(M,s,188+k*18,.063,.051,-.28*k,.002,214)
        if self.nome=='refrigerador':
            # Compressor, ancoragem na placa e circulação ilustrada.
            for s in np.arange(.12,q(15,8.2),1.07):
                m.ar(m.sala,s,.67,(81,384),.0058,-.23)
                m.nota(m.sala,s,106,.0074,.077,.31,.022,18)
            deslizar(12,.22,3.55,317,127,.009)
            toque(12,3.49,74,.25,.52)
            for j in range(5):
                deslizar(12,4.1+.46*j,4.72+.46*j,239,441,.006)
            ar(12,6.94,8.61,.009); toque(12,8.56,62,.26)
            deslizar(12,11.49,12.69,198,578,.013)
            clic(12,12.89,.59,.33,1.21)
            ar(13,.27,3.71,.009,(-.2,.37),(71,1280))
            deslizar(13,4.07,6.4,666,145,.011)
            for i in range(3):
                clic(13,7.3+i*.96,.48,.05,.75)
            m.nota(M,q(13,11.18),347,.024,.19,-.24,.004,182)
            ar(13,12.1,14.53,.008)
            peso(14,.14,.42)
            ar(14,2.65,3.87,.012)
            for i in range(7):
                s=q(14,6.46+.3*i)
                m.nota(F,s,m.f(65+i%3*2),.012,.076,m.rng.uniform(-.46,.25),.012,162)
            deslizar(14,8.44,10.22,126,352,.008)
            ar(14,11.32,13.83,.014);toque(14,14.71,81,.24,.43)
            deslizar(15,.07,2.44,794,268,.016,(-.53,.02))
            deslizar(15,2.66,4.96,268,794,.015,(.02,.53))
            toque(15,5.33,74,.37,.47)
            clic(15,8.51);clic(15,9.09,.53);toque(15,9.18,62)
            ar(15,9.74,11.32,.009)
        if self.nome=='interferencia':
            for j,(t,pan) in enumerate([(2.27,.28),(4.67,-.28),(5.68,.28)]):
                s=q(16,t)
                m.nota(M,s-.025,178,.073,.049,pan,.002,142)
                clic(16,t,1.25,pan,.65+.08*j)
                m.clique(s+.038,.38,pan,.72)
            ar(16,7,7.84,.009)
            toque(16,8.44,62,-.4);toque(16,10.42,69,-.1)
            clic(16,13.69,.75,.28);toque(16,14.06,74,.39,.57)
            for i in range(2):
                toque(17,.31+i*.11,65+i*4,.3,.48)
                toque(17,5.29+i*1.8,69,-.26+i*.24,.52)
            clic(17,9.96,.57,.27)
            for s in (11.55,12.42,13.31):
                clic(17,s,.42,.21,.91)
            peso(18,.09,.51);toque(18,.27,62,.3)
            deslizar(18,3.77,5.33,674,217,.013,(.34,-.44))
            for j in range(2):
                toque(18,6.74+j*.34,69+5*j,0,.43)
                deslizar(18,12.49+j*.31,13.36+j*.31,231,547,.01)
            ar(18,14.99,15.94,.012,(.35,-.27))
            for j,n in enumerate((62,69,65,64)):
                deslizar(19,1.01+j*.32,2.64+j*.32,255,414+j*56,.0075)
                toque(19,2.7+j*.33,n,.19+.05*j,.38)
            deslizar(19,5.53,6.92,354,747,.011)
            deslizar(19,8.27,9.16,651,234,.017,(.47,-.07))
            clic(19,9.07,.65,.26)
            ar(19,10.69,11.93,.011,(.48,.07));clic(19,11.94,.66,.18,.67)
            toque(19,14.43,62,.27);toque(19,14.73,69,.36)
            peso(19,15.41,.38)
            clic(20,1.14,.91);toque(20,2.14,74)
            deslizar(20,3.18,4.28,426,142,.012)
            ar(20,4.73,5.87,.009)
            for j in range(2):
                toque(20,6.07+j*.64,62+j*7,-.11,.42)
                toque(20,10.01+j*.19,65+j*4,.39,.51)
            ar(20,11.59,12.42,.009)
            for j,n in enumerate([62,69,65,64]):
                toque(20,16.14+j*.19,n,-.36+.24*j,.5)

        if self.nome=='molecula':
            ar(21,.84,2.48,.01)
            deslizar(21,3.94,4.86,314,167,.007)
            for i in range(4):
                clic(21,4.51+i*.103,.37,-.33+.22*i,.94)
            ar(21,6.58,7.51,.011);peso(21,8.56,.36)
            for i in range(12):
                clic(21,13.51+i*.14,.24,.32,1.06+i*.03)
            papel(22,.04,-.25);papel(22,1.91,.15,.47)
            ar(22,4.32,4.96,.009)
            for i in range(5):
                toque(22,5.2+i*.23,[62,69,65,64,62][i],-.33,.32)
            deslizar(22,7.69,9.4,223,438,.012)
            for i in range(8):
                clic(22,11.85+i*.16,.44,-.32+i*.1,.85+.04*i)
            peso(23,.11,.41);ar(23,1.23,2.76,.008)
            m.nota(M,q(23,2.69),1481,.015,.065,.13,.002,57)
            for j in range(13):
                clic(23,3.52+j*.078,.25,.41*math.cos(j*math.tau/13),1.22)
            for j in range(2):
                toque(23,5.04+j*.31,69+j*5,.36-.72*j,.4)
            ar(23,6.78,8.34,.009)
            # A cada quarto de volta, ouve-se uma das notas dos quatro pontos.
            for s,n,pan in zip([11.45,12.5,13.55,14.6],[62,69,65,64],[.36,.04,-.33,0]):
                deslizar(23,s-.57,s,221,325,.007)
                toque(23,s,n,pan,.69)
                clic(23,s,.47,pan,.86)
            ar(24,.13,2.4,.009)
            for a,b in [(2.76,5.77),(10.77,14.28)]:
                deslizar(24,a,b,155,361,.008)
                toque(24,b,62,.27,.42)
            toque(24,10.43,69,.21,.53);toque(24,12.15,65,.42,.53)
            toque(24,15.23,74,-.11,.51)
            ar(25,.33,2.06,.008);peso(25,3.3,.33)
            troca(25,6.43,7.52)
            for a in [10.05,10.32,10.51]:
                m.ar(F,q(25,a),.16,(430,4680),.012,.21,.049)
            deslizar(25,10.13,11.11,430,162,.011)
            for i in range(7):
                clic(26,1.51+i*.34,.32,-.27+.063*i,1.04+i*.046)
            for i in range(4):
                toque(26,5.93+i*.21,62+i*2,.32,.25)
            toque(26,6.82,57,-.1,.46)
            deslizar(26,10.33,11.83,288,536,.011)
            toque(26,12.37,69,.29,.51)
            for j in range(3):
                toque(27,[.14,2.58,3.85][j],[57,62,65][j],-.3+j*.16,.52)
            ar(27,8.39,9.26,.011)
        if self.nome=='privacidade':
            for j,at in enumerate([4.84,5.05]):
                s=q(28,at)
                m.nota(M,s,119,.055,.065,-.17,.006,9,.55)
                m.ar(M,s,.122,(111,738),.013,-.14)
                m.retorno(s+.1,[78,81][j],-.12,.78)
            ar(29,.43,2.4,.008)
            for j in [0,1]:
                toque(29,3.85+j*.26,69,-.33+.66*j,.51)
                toque(29,14.56+j*.11,69,-.33+.66*j,.62)
            deslizar(29,4.61,5.62,282,488,.009)
            deslizar(29,5.51,6.48,361,224,.009,(.4,-.4))
            for j in range(2):
                clic(29,12.4+.43*j,.57,-.39+.78*j,.95)
            for s in [.12,1.09,2.97,4.88,6.11,8.19,10.73,12.55]:
                clic(30,s,.45,-.19,1.29)
                m.nota(M,q(30,s),847,.016,.068,.14,.002,58)
            peso(30,8.21,.33)
            for j in range(2):
                toque(30,14.52+j*1.13,65+j*4,-.22+.56*j,.59)
            papel(31,.08,-.18);ar(31,3.36,5.31,.009)
            deslizar(31,7.85,10.46,272,89,.011)
            peso(31,10.38,.53)
            ar(31,12.53,15.27,.008)
            peso(32,.22,.32);papel(32,2.73,.27);papel(32,3.95,-.18)
            clic(32,4.21,.71,0,.56)
            for j in range(5):
                clic(32,5.84+j*.57,.28,-.29+j*.1,.96)
            toque(32,9.54,62,.08,.53)
            ar(32,12.68,15.94,.006)
            for j,n in enumerate([62,65,69]):
                toque(33,.86+.77*j,n,-.21+.24*j,.51)
            deslizar(33,4.15,6.49,157,404,.009)
            toque(33,6.36,69,-.22,.43)
            papel(34,.06,.14)
            for i in range(3):
                clic(34,5.68+.34*i,.49,-.27+.29*i,1.04)
            for i in range(2):
                toque(34,8.54+i*3.6,62+i*7,-.33+.65*i,.52)
            for i in range(6):
                papel(35,.43+.33*i,.33-.12*i,.43)
            toque(35,5.52,74,.25,.47)
            for j in [0,1]:
                s=11.68+j*3.07
                deslizar(35,s-1,s,235,445,.009)
                toque(35,s,69+j*5,.11+.28*j,.57)
            ar(35,16.65,18.43,.009)
            for i in range(2):
                clic(36,.51+i*.25,.8,-.39+.23*i)
                toque(36,.53+i*.25,62+i*3,-.39+.23*i,.59)
            ar(36,2.15,3.17,.012);peso(36,4.11,.39)
            troca(36,6.49,7.87)
            toque(36,8.46,69,.16)
            toque(36,9.22,74,.22,.59)
            ar(36,10.16,11.67,.01,(.42,-.38))
            peso(37,.11,.55)
            deslizar(37,1.51,3.55,221,103,.009)
            papel(37,6.17,.18,.61)
            toque(37,9.23,69,-.31,.52)
            ar(37,9.27,11.68,.006)
            clic(37,12.97,.64,.17,.86)
            toque(37,13.01,62,.04,.52)

    def mixar(self, destino):
        narra = m.voz(self.nome,self.meta['pausas'])
        self.trilha()
        self.efeitos()
        m.cauda(m.musica,1.67,.24)
        m.cauda(m.efeitos,.94,.155)
        m.cauda(m.mecanismo,.39,.083)
        tb = np.arange(m.n,dtype=np.float32)/sr
        fala = m.suave(m.energia(narra,.051,.141),.021,.26)
        fim = 1 - m.suave(tb,m.fim-.57,m.fim-.005)
        pausa = 1
        if self.nome=='interferencia':
            pausa = 1-m.suave(tb,self.quando(17,8.61),self.quando(17,10.41))+m.suave(tb,self.quando(18,.36),self.quando(18,.97))
        if self.nome=='privacidade':
            pausa = 1-m.suave(tb,self.quando(36,11.48),self.quando(36,13.36))+m.suave(tb,self.quando(37,.41),self.quando(37,1.63))
        m.musica *= ((1-.43*fala)*fim*pausa)[:,None]
        m.efeitos *= ((1-.23*fala)*fim)[:,None]
        m.mecanismo *= ((1-.18*fala)*fim)[:,None]
        m.sala *= fim[:,None]
        master = narra[:,None]+m.musica+m.efeitos+m.sala+m.mecanismo
        master = m.filtrar(master,28,'highpass').astype(np.float32)
        ref,pico=m.medir(master)
        ganho=min(-15.6-ref,-2.37-pico)
        master *= 10**(ganho/20)
        assert np.isfinite(master).all() and np.max(np.abs(master))<.99
        print(self.nome, 'LUFS', round(ref+ganho,2), 'dBTP', round(pico+ganho,2), flush=True)
        for nome,som in [('voz',narra),('mecanismo',m.mecanismo),('trilha',m.musica),
                         ('efeitos',m.efeitos),('ambiente',m.sala),('mix',master)]:
            wavfile.write(destino/(self.nome+'-'+nome+'.wav'),sr,som)
        return dict(quadros=self.meta['fim']-self.a,lufs=round(ref+ganho,2),pico=round(pico+ganho,2),ganho=round(ganho,4))


def main():
    destino = m.saida/'som'
    destino.mkdir(exist_ok=True)
    dados = {}
    with TemporaryDirectory(dir=m.saida,prefix='mix-') as d:
        work=Path(d)
        for j,(k,v) in enumerate(reg['tomadas'].items()):
            dados[k] = Som(k,v,j).mixar(work)
        duracao=round(time.monotonic()-m.inicio,2)
        for path in work.glob('*.wav'):
            path.replace(destino/path.name)
        (destino/'mix.json').write_text(json.dumps({'tomadas':dados,'segundos':duracao},indent=2)+'\n')
        print('Tempo de mixagem',duracao,'s')


if __name__=='__main__':
    main()
