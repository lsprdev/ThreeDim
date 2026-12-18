"""Voz, mecanismo da antena, propulsão, sonificação do radar e trilha original. Montagem local a partir das tomadas conferidas."""
from pathlib import Path
import hashlib
import json
import math
import subprocess as sp

import numpy as np
from scipy.io import wavfile
from scipy.ndimage import uniform_filter1d, maximum_filter1d
from scipy.signal import butter, sosfilt, fftconvolve

base = Path(__file__).resolve().parent
cfg = json.loads((base / 'edicao.json').read_text())
out = base.parents[1] / '.cache' / 'threedim' / cfg['id']
out.mkdir(parents=True, exist_ok=True)
sr = 48000
fps = cfg['fps']
n = cfg['quadros'] * sr // fps
t = np.arange(n) / sr
tau = math.tau
rng = np.random.default_rng(221217)
musica = np.zeros((n,2))
fx = np.zeros_like(musica)
ambiente = np.zeros_like(musica)
mecanismo = np.zeros_like(musica)

def ix(s):
    return round(s * sr)


def suavizar(x, a, b):
    p = np.clip((x-a)/(b-a), 0, 1)
    return p*p*(3-2*p)


def lufs(x):
    r = sp.run(['ffmpeg', '-hide_banner', '-f', 'f32le', '-ar', str(sr), '-ac',
                str(x.ndim), '-i', '-', '-af', 'loudnorm=print_format=json',
                '-f', 'null', '-'], input=x.astype('<f4').tobytes(), stderr=sp.PIPE, check=True)
    data, _ = json.JSONDecoder().raw_decode('{' + r.stderr.decode().rsplit('\n{', 1)[1])
    return float(data['input_i']), float(data['input_tp'])


def salvar(name, x):
    wavfile.write(out / (name+'.wav'), sr, x.astype('float32'))


def filtro(x, freq, modo='lowpass', order=2):
    return sosfilt(butter(order, freq, btype=modo, fs=sr, output='sos'), x, axis=0)


def envelope(x, frente, media):
    pico = maximum_filter1d(abs(x), ix(frente)*2+1)
    return np.maximum(0, uniform_filter1d(pico, ix(media)))


def locucao():
    for reg in json.loads((base/'consumo.json').read_text())['tomadas']:
        assert hashlib.sha256((base/'tomada'/(reg['id']+'.mp3')).read_bytes()).hexdigest() == reg['sha256']
    raw = sp.check_output(['ffmpeg', '-v', 'error', '-i', str(base / 'tomada/voz.mp3'),
                           '-ar', str(sr), '-ac', '1', '-f', 'f32le', '-'])
    original = np.frombuffer(raw, '<f4').astype(float)
    voz = np.zeros(n)
    cortes = cfg['voz'] + [{'corte': len(original) / sr}]
    for c, prox in zip(cortes, cortes[1:]):
        src = original[ix(c['corte']):ix(prox['corte'])].copy()
        if c['corte']:
            assert max(abs(src[:ix(.005)])) < .01
        fade = suavizar(np.arange(ix(.004)), 0, ix(.004))
        src[:len(fade)] *= fade
        src[-len(fade):] *= fade[::-1]
        k = ix(c['corte'] + c['deslocamento'])
        assert k+len(src) <= n and not np.any(voz[k:k+len(src)])
        voz[k:k+len(src)] = src
    voz = filtro(voz, 72, 'highpass')
    # Reduz só os picos fortes do narrador. As pausas permanecem pausas.
    voz /= np.maximum(1, envelope(voz, .018, .032)/.185)**.63
    voz *= 10**((-19.2-lufs(voz)[0])/20)
    return voz



def colocar(pista, pos, onda, ganho, pan=0):
    i = ix(pos)
    z = np.arange(len(onda))/sr
    w = onda * suavizar(z,0,.00065)*(1-suavizar(z,z[-1]-.009,z[-1]))
    pista[i:i+len(onda)] += w[:n-i,None] * ganho * np.sqrt([1-pan,1+pan])


def nota(pista, pos, hz, ganho, queda, timbre=.29, var=0, pan=0, ataque=.002):
    z = np.arange(ix(queda*5+.022))/sr
    fase = tau*(hz*z + var*.022*(1-np.exp(-z/.022)))
    onda = np.sin(fase)+timbre*np.sin(2*fase)+timbre**2*np.sin(fase*3)+timbre**3*np.sin(fase*4)
    colocar(pista,pos,onda*suavizar(z,0,ataque)*np.exp(-z/queda),ganho,pan)


def ar(pista, pos, dur, banda, ganho, pan=0, seco=False):
    z = np.arange(ix(dur))/sr
    onda = filtro(rng.normal(size=len(z)),banda,'bandpass')
    forma = np.exp(-z/(dur*.125)) if seco else np.sin(math.pi*z/dur)**2.45
    colocar(pista, pos, onda*forma/np.std(onda), ganho, pan)


def clique(pos, pan=0, vol=1, pitch=1):
    nota(fx,pos,1090*pitch,.036*vol,.013,.28,552,pan,.0005)
    nota(fx,pos+.016,479*pitch,.044*vol,.029,.27,84,pan,.001)
    ar(fx,pos,.075,(1300,7000),.039*vol,pan,True)


def impacto(pos, ganho=1):
    nota(fx,pos,49,.161*ganho,.186,.34,151)
    nota(fx,pos+.012,97.998,.057*ganho,.099,.44,78)
    ar(fx,pos,.29,(79,546),.042*ganho,.02,True)


def efeito(nome, corte):
    arquivo=base/'tomada'/(nome+'.mp3')
    for item in json.loads((base/'consumo.json').read_text())['reuso']:
        if item['id']==nome:
            arquivo=base.parent/item['episodio']/'tomada'/(nome+'.mp3')
            assert hashlib.sha256(arquivo.read_bytes()).hexdigest()==item['sha256']
    trans = sp.check_output(['ffmpeg','-v','error','-i',str(arquivo),
                            '-ar',str(sr),'-ac','1','-f','f32le','-'])
    z = filtro(np.frombuffer(trans,'<f4').astype(float),corte,'bandpass')
    return z/np.std(z)


def tocar(pista, amostra, pos, fim, vol, pan=0, taxa=1, ataque=.04, soltar=.14, offset=0):
    dur = fim-pos
    z = np.arange(ix(dur))/sr
    valores = np.interp((taxa*z+offset)*sr,np.arange(len(amostra)),amostra,period=len(amostra))
    janela = suavizar(z,0,ataque)*(1-suavizar(z,dur-soltar,dur))
    colocar(pista, pos, valores*janela, vol, pan)


def trava(a, vol=1, pan=0, p=1):
    for i,(d,h) in enumerate([(0,146),(.014,460),(.047,342),(.053,790),(.076,1710)]):
        ar(mecanismo,a+d,.088,(672,6744),vol*(.054 if not i%2 else .026),pan,True)
        nota(mecanismo,a+d,h*p,.055*vol,.039 if i!=4 else .061,.32,86,pan)
    nota(mecanismo,a+.041,86*p,.067*vol,.103,.46,148,pan)


def ambientes():
    malha=efeito('abertura',(106,12000))
    motor=efeito('motor',(38,7500))
    # Estalos do desdobramento. O trecho principal toca inteiro só em órbita.
    tocar(mecanismo,malha[::-1],35.93,37.79,.044,.09,1.92,.026,.066,.2)
    tocar(mecanismo,malha,49.24,53.61,.055,.03,1,.016,.14)
    tocar(mecanismo,malha,49.268,53.60,.015,-.64,1.008,.084,.13,.044)
    for a,vol,pan,p in [(23.64,.72,0,1.18),(29.83,.92,0,1.25),(33.076,.88,-.29,1.08),
                        (37.703,.76,.11,.93),(45.674,1.02,.05,.61),(48.32,1.23,0,.81),
                        (50.78,.45,.31,1.27),(53.205,.90,0,.98)]:
        trava(a,vol,pan,p)
    for a in [23.16,25.19,31.62,36.45,49.92,51.45]:
        # Pequenas rotações dos pinos.
        z=np.arange(ix(.362))/sr
        x=np.sin(tau*(1240*z+179*z*z+np.sin(22*z)*1.2))
        colocar(mecanismo,a,x*np.sin(math.pi*z/.362)**3,.009,-.27)
    for i in range(2):
        k=1 if i else -1
        ar(mecanismo,44.72,.974,(77,580),.039,k*.54)
        ar(mecanismo,48.30,.75,(241,5240),.037,k*.63)
        tocar(mecanismo,motor,46.433+i*.025,48.442,.067 if i==0 else .043,k*.52,
              .91+i*.19,.27,.33,.21+i*.536)
    ar(mecanismo,46.55,.53,(56,684),.099)
    nota(mecanismo,46.66,46,.139,.322,.28,119)
    # Vento sobre os campos, tecido do guarda-chuva e superfície do rio.
    for a,b,vol in [(16.73,20.04,.014),(56.24,57.89,.013),(68.61,71.37,.011),(79.93,84.47,.015)]:
        for k in [-1,1]:
            ar(ambiente,a,b-a,(141,1296),vol,k*.68)
            ar(ambiente,a+.17,b-a-.17,(1780,4536),vol*.19,-k*.68)
    for a,h in [(22.53,.66),(23.07,.63),(24.71,.57)]:
        ar(ambiente,a,h,(681,3462),.018)
        ar(ambiente,a+.023,h*.84,(217,711),.025)
    for j in range(45):
        a=80.38+rng.random()*2.4
        nota(ambiente,a,rng.uniform(210,693),.012,.029,.20,-81,rng.uniform(-.73,.73),.007)


def eco(a,v=1,pan=0,hz=587.33):
    # Um sinal sonoro para ilustrar o trajeto de ida e volta.
    for j in range(4):
        nota(fx,a+j*.184,hz*(1-.015*j),v*.044*.44**j,.119,.15,96,
             pan if j==0 else (-1)**j*.46,.006)
    nota(fx,a+.009,hz*.5,v*.038,.089,.28,23,pan)
    ar(fx,a,.064,(621,5133),.021*v,pan,True)


def gestos():
    for a,v in [(.09,.90),(1.28,.47),(2.35,.71),(3.76,.61),(7.2,.53),(9.18,.87),
                (14.26,.54),(16.99,.59),(20.06,.89),(27.76,.47),(29.90,.42),(33.78,.40),
                (35.1,.78),(37.73,.44),(40.63,.8),(43.85,.60),(45.73,.73),(46.66,1),
                (48.17,.76),(49.55,.39),(53.23,.79),(53.83,.54),(56.37,.51),(61.11,.75),
                (64.81,.54),(68.50,.71),(73.76,.84),(77.82,.62),(80.69,.96),(84.28,.44)]:
        impacto(a,v)
    for a,d,v,pan in [(0,1.47,.032,-.40),(1.61,.79,.023,.25),(3.49,.52,.017,.03),(4.4,1.1,.018,.37),
                      (6.31,1,.015,.27),(8.64,.83,.024,-.18),(11.49,.72,.012,.18),
                      (14.17,1.44,.019,.43),(16.31,.92,.029,-.31),(19.48,.98,.025,.25),
                      (21.66,.75,.017,-.2),(24.58,1.2,.017,.43),(26.62,1.17,.021,-.3),
                      (29.42,.65,.022,.14),(31.44,1.66,.034,.51),(32.43,.79,.022,-.63),
                      (34.56,.96,.032,.35),(35.79,1.88,.014,.14),(37.54,.87,.018,-.36),
                      (39.86,.98,.016,.46),(43.33,.95,.022,-.3),(45.44,.94,.032,0),
                      (47.71,.79,.025,.20),(48.88,1.02,.022,-.35),(50.74,2.33,.028,.27),
                      (53.49,.55,.024,-.16),(54.34,1.98,.019,.27),(55.95,.69,.017,-.17),
                      (57.52,.68,.024,.36),(60.75,.75,.024,-.13),(64.53,.52,.017,.34),
                      (65.32,2.24,.012,-.19),(68.04,.75,.021,.12),(69.8,.96,.014,.38),
                      (71.08,.64,.015,-.24),(73.37,.85,.022,.29),(75.63,1.84,.017,-.3),
                      (77.65,1.43,.015,-.15),(79.75,1.76,.018,.21),(82.33,.87,.018,.23),
                      (83.27,1.96,.018,-.32),(85.2,1.09,.014,.29)]:
        ar(fx,a,d,(119,1312),v,pan)
        ar(fx,a+d*.21,d*.73,(1624,6880),v*.32,-pan)
    for a,p in [(2.71,.18),(5.42,-.3),(7.11,.24),(11.95,.12),(17.39,0),(22.3,-.24),
                (25.71,.25),(27.88,.35),(29.46,.12),(31.48,.35),(34.69,.06),(39.46,.32),
                (41.52,.28),(44.41,.12),(45.04,-.27),(49.58,.04),(52.53,-.2),
                (56.81,.12),(60.14,.27),(61.77,.4),(64.79,.29),(67.65,-.42),(71.42,-.25),
                (72.58,.17),(74.16,-.3),(76.85,0),(77.67,.21),(81.29,-.19),(83.59,.12)]:
        clique(a,p,.54,1.03)
    for j in range(14):
        clique(5.42+j*.113,-.27,.31,.62+j*.056)
    for j in range(7):
        clique(38.26+j*.132,-.34,.31,.84+j*.035)
    for a,v,p in [(17.46,.87,.13),(28.40,1,.38),(56.81,.83,0),(78,1,0),(81.52,.72,.17)]:
        eco(a,v,p)
        eco(a+.155,v*.76,-p,880)
    for a,h,p in [(15.69,659,.2),(58.65,587,-.26),(59.18,587,-.26),(60.36,880,.22),
                  (61.96,587,.20),(62.69,659,.21),(63.41,880,.21),(64.13,986,.22),
                  (68.82,587,-.18),(69.60,880,.32),(70.34,587,.43),(76.21,370,.20)]:
        eco(a,.92,p,h)
    for j in range(27):
        nota(fx,65.12+j*.091,392+rng.integers(0,6)*98,.012,.019,.16,87,.60*(j/13-1))


def ritmo():
    # 45 compassos a 125 bpm. A abertura mecânica interrompe a base por quatro tempos.
    passo=.12
    acordes=[
        (55,[220,329.63,392,493.88,659.26]),
        (43.654,[174.61,261.63,329.63,440,523.25]),
        (65.406,[196,261.63,329.63,392,587.33]),
        (49,[196,293.66,369.99,440,587.33]),
        (36.708,[220,293.66,349.23,440,523.25])]
    ordem=[0,1,2,3, 0,0,1,3, 4,4,1,3, 0,2,1,1, 4,3,0,1, 0,3,1,3,
           0,4,4,1, 0,2,4,3, 0,2,1,3, 0,0,4,3, 1,3,4,1,0]
    assert ix(len(ordem)*16*passo)==n
    for c,indice in enumerate(ordem):
        a=c*16*passo
        base,notas=acordes[indice]
        leve=c in (8,9,14,15,16,20,25,26,27,30,36,37,41,44)
        v=.79 if leve else .99
        for j,hz in enumerate(notas[:3]):
            nota(musica,a+.025*j,hz*.5,.017*v,.96,.15,2,.34*(-1)**j,.145)
            nota(musica,a+.013*j,hz*1.003,.005*v,.80,.23,0,-.44*(-1)**j,.20)
        for i in range(16):
            z=a+passo*i+(.009 if i%2 else 0)
            if z>85.89 or 51.26<z<53.24:
                continue
            if i in ([0,8] if leve else [0,6,10,14] if c%2 else [0,7,8,11]):
                vol=(.70 if i%4 else 1)*v
                nota(musica,z,52,.153*vol,.099,.29,163)
                ar(musica,z,.047,(721,3387),.025*vol,0,True)
            if i in ([0,7,12] if leve else [0,3,7,10,13]):
                factor=1.5 if i==10 else 2 if i in [3,13] and c%3 else 1
                nota(musica,z+.005,base*factor,.079*v,.164,.49,7,.01,.009)
            if i in [4,12]:
                for j in range(3):
                    ar(musica,z+.010*j,.114,(916,5071),.028*v,.2*(j-1),True)
                nota(musica,z+.01,181,.058*v,.049,.27,98)
            if i%4==2 or (not leve and c%4==3 and i in [1,3,7,13,15]):
                ar(musica,z,.073,(4987,14229),.016*v,.27*(-1)**(i//4),True)
            motif=[1,4,6,9,12,15]
            if i in motif and not leve:
                sel=([1,3,2,4,2,3] if c%2 else [0,2,1,3,1,4])[motif.index(i)]
                hz=notas[sel]
                vol=.023*v*(.65 if c%2 else 1)
                nota(musica,z,hz,vol,.134,.24,12,.27*(-1)**i,.006)
                nota(musica,z+passo*1.5,hz*.5,vol*.47,.213,.19,4,-.41*(-1)**i,.011)
    for a,notas in [(.04,[440,659.26]),(7.12,[392,587.33]),(9.17,[329.63,440,659.26]),
                    (17.04,[293.66,440]),(27.79,[293.66,523.25]),(33.81,[293.66,392,587.33]),
                    (40.68,[440,659.26]),(49.52,[293.66,349.23,440]),
                    (53.26,[261.63,329.63,440,659.26]),(64.87,[220,392,493.88]),
                    (77.96,[349.23,440]),(81.65,[220,329.63,440]),(84.34,[329.63,493.88,659.26])]:
        for j,h in enumerate(notas):
            nota(musica,a+.164*j,h,.031,.39,.15,2,.37*(-1)**j,.016)


def mixar():
    voz=locucao()
    ambientes()
    gestos()
    ritmo()
    for pista,tempo,vol in [(ambiente,.095,.092),(fx,.092,.083),(musica,.115,.072)]:
        for ch in range(2):
            z=np.arange(ix(.45))/sr
            ir=filtro(rng.normal(size=z.size),5527,'lowpass')*np.exp(-z/tempo)*suavizar(z,0,.015)
            pista[:,ch]+=vol*fftconvolve(pista[:,ch],ir/np.linalg.norm(ir))[:n]
    fala=np.minimum(1,envelope(voz,.077,.134)/.088)
    saida=1-suavizar(t,85.98,86.39)
    espaco=np.ones(n)
    for a,b,fator in [(1.54,2.11,.54),(4.23,5.39,.42),(8.99,9.18,.74),(16.26,17.47,.65),
                      (19.63,20.05,.56),(23.18,23.85,.61),(27.18,28.41,.65),(29.39,30.21,.61),
                      (32.66,33.48,.72),(37.52,38.08,.81),(40.32,40.98,.46),(45.55,46.62,.82),
                      (47.37,48.86,.42),(49.15,50.32,.69),(50.94,53.25,.88),(56.22,56.89,.52),
                      (58.49,60.92,.56),(63.44,64.46,.54),(68.1,68.69,.77),(69.38,70.77,.62),
                      (72.51,73.67,.82),(77.44,78.59,.58),(79.45,80.53,.74),(85.55,86.39,.65)]:
        espaco *= 1-fator*(suavizar(t,a-.17,a)-suavizar(t,b,b+.13))
    pistas={'voz':voz[:,None],
            'ambiente':ambiente*((1-.60*fala)*saida)[:,None],
            'mecanismo':mecanismo*((1-.57*fala)*saida)[:,None],
            'efeitos':fx*((1-.41*fala)*saida)[:,None],
            'trilha':musica*((1-.33*fala)*espaco*saida*1.14)[:,None]}
    total=sum(pistas.values())
    ganho=10**((-15.93-lufs(total)[0])/20)
    limite=ganho/np.maximum(1,envelope(np.max(abs(total),axis=1),.008,.013)*ganho/.732)
    for nome,onda in pistas.items():
        salvar(nome,(onda*limite[:,None]).squeeze())
    total*=limite[:,None]
    l,pico=lufs(total)
    print('Mixagem',l,'LUFS ·',pico,'dBTP · correlação',round(float(np.corrcoef(total.T)[0,1]),3))
    assert -16.9<l<-15 and pico < -1.15
    salvar('mix',total)


if __name__=='__main__':
    mixar()
