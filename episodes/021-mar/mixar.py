"""Voz, mar, propulsão, efeitos e trilha original. Montagem local a partir das tomadas conferidas."""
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
rng = np.random.default_rng(211217)
musica = np.zeros((n,2))
fx = np.zeros_like(musica)
agua = np.zeros_like(musica)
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


def ambientes():
    mar=efeito('ondas',(60,12400))
    motor=efeito('motor',(36,7200))
    # O mar chega antes do corte para o plano aberto. O aço range no balanço do convés.
    for a,b,off,v,r in [(0,3.05,.96,.037,.91),(2.79,5.95,.33,.024,.95),
                        (5.78,9.66,.27,.015,.70),(44.13,48.54,.3,.023,.88),
                        (48.23,53.76,1.48,.035,1.06),(52.11,56.1,1.12,.025,.84),
                        (55.75,58.7,1.0,.026,.79),(67.15,70.68,.13,.018,.9)]:
        tocar(agua,mar,a,b,v*.80,-.38,r,.32,.37,off)
        tocar(agua,mar,a+.01,b,v*.56,.68,r*1.011,.27,.45,off+.085)
    for a,b,vol,taxa,offset in [(0,1.72,.017,.5,1.34),(5.88,9.51,.033,.8,.464),
                                 (9.62,13.06,.025,1.29,1.11),(18.28,20.84,.060,.79,.09),
                                 (27.15,33.13,.032,.85,.26),(33.5,36.29,.023,1.29,1.12),
                                 (57.12,60.25,.060,.77,.84),(70.33,72.48,.054,1.055,1.14)]:
        tocar(mecanismo,motor,a,b,vol,-.18,taxa,.127,.49,offset)
        tocar(mecanismo,motor,a+.014,b,vol*.53,.68,taxa*1.12,.035,.41,offset+.27)
    # Abertura dos gases e corpo grave da partida. O arquivo continua identificado como foto.
    for pos,v in [(18.31,.88),(57.19,1),(70.36,.93)]:
        ar(mecanismo,pos-.23,.39,(180,2164),.031*v)
        ar(mecanismo,pos,.61,(57,865),.086*v,.03,True)
        impacto(pos+.066,v)
        nota(mecanismo,pos+.058,51,.052*v,.44,.48,59)
    for pos in (49.86,51.93,54.34):
        nota(mecanismo,pos,119,.045,.29,.21,-38,.24,.11)
        nota(mecanismo,pos+.12,168,.024,.18,.33,-45,-.43,.055)


def marcar(pos,vol=1,pan=0):
    clique(pos,pan,vol*.56,1.22)
    nota(fx,pos,659.25,.046*vol,.098,.12,70,pan,.004)
    nota(fx,pos+.104,987.77,.036*vol,.15,.09,51,pan,.004)


def gestos():
    # A revelação, o primeiro estágio e o mesmo sinal quando o reencontramos.
    impacto(.052,.89)
    for pos,v in [(1.77,.92),(2.88,.61),(13.07,.88),(17.53,.75),(20.53,.88),(27.31,.71),
                  (37.28,.59),(40.52,.77),(48.43,.75),(55.96,.74),(64.28,.42),(67.14,.55)]:
        impacto(pos,v)
    for pos,d,v,pan in [(.91,1.03,.032,-.17),(2.63,.48,.021,.32),(4.05,.59,.012,.13),
                        (12.72,.55,.026,-.23),(14.35,.63,.016,-.08),(15.82,.83,.024,.26),
                        (17.11,.55,.016,.07),(20.02,.863,.025,.23),(22.22,1.1,.012,.22),
                        (25.53,.81,.023,.44),(26.74,.82,.027,.22),(28.69,.59,.016,-.32),
                        (32.97,.62,.019,-.08),(33.57,1.07,.017,.29),(36.78,.74,.024,.46),
                        (38.24,1.36,.016,.35),(43.81,1.78,.022,-.22),(48.1,.51,.022,-.35),
                        (51.17,.98,.023,.18),(55.68,.49,.023,-.12),(59.7,.57,.021,.37),
                        (62.39,.52,.016,-.16),(63.72,.92,.026,.39),(66.88,.53,.023,-.4),
                        (68.44,.88,.016,-.39),(70.01,.59,.029,.027)]:
        ar(fx,pos,d,(126,1282),v,pan)
        ar(fx,pos+d*.22,d*.68,(1421,6180),v*.34,-pan)
    for pos,v,pan in [(3.03,1,0),(27.51,.9,-.22),(34.62,.9,0),(69.84,.86,-.4)]:
        marcar(pos,v,pan)
    for j in range(3):
        clique(4.57+j*.16,-.3,.4,1-j*.16)
    # Obturador com duas cortinas, abertura da carenagem e desencaixe.
    for pos in (5.85,9.57):
        for i,p in enumerate([0,.028,.103,.136]):
            ar(fx,pos+p,.086,(317,6050),.063 if not i%2 else .026,.11*(-1)**i,True)
            nota(fx,pos+p,414 if i<2 else 241,.053,.034,.44,269)
        nota(fx,pos+.08,146,.045,.06,.5,70)
    for pos,pan in [(13.41,.22),(14.55,-.32),(15.4,.3),(16.36,-.3),(22.28,-.1),
                    (24.47,.25),(26.31,.36),(28.93,.33),(35.55,.4),(37.46,-.4),
                    (38.3,-.23),(39.45,.38),(42.24,-.25),(43.88,-.42),(49.87,.3),
                    (51.52,-.24),(54.23,.27),(62.55,.3),(65.32,.36),(68.73,.33)]:
        clique(pos,pan,.68,.83)
    for pos,v in [(14.47,.64),(33.22,1)]:
        impacto(pos,v*.95)
        ar(fx,pos,.35,(331,4871),.07*v,.06,True)
        for j,h in enumerate([143,401,614,1426]):
            nota(fx,pos+.04*j,h,.048*v,.043,.43,40,.24*(-1)**j)
    for j in range(9):
        clique(31.9+j*.135,.16,.32,1.25-.075*j)
    for j,h in enumerate([246.94,164.81]):
        nota(fx,40.51+j*.143,h,.066,.11,.43,37,.22)
    # Deslocamento no mapa e confirmação da nova área. Um pulso por satélite.
    for pos,lista,p in [(45.41,[329.63,493.88,659.26],.31),(60.22,[440,554.37,659.26],-.24),
                       (64.44,[554.37,659.26],.24)]:
        for j,h in enumerate(lista):
            nota(fx,pos+j*.21,h,.048,.16,.158,54,p,.008)
            clique(pos+j*.21,p,.32,1.23)
    for j in range(6):
        clique(62.58+j*.083,.31,.38,1.0+.041*j)

def ritmo():
    # A 124 bpm o corte seguinte ao gancho cai na sétima batida.
    passo=60/124/4
    acordes=[(55,[329.63,440,493.88,659.26]),(49,[293.66,369.99,440,587.33]),
             (41.203,[246.94,329.63,392.00,493.88]),(65.406,[261.63,329.63,392,523.25])]
    for compasso,a in enumerate(np.arange(.01,72.19,passo*16)):
        h,notas=acordes[[0,0,1,2,0,0,3,1,2,2,3,1,0,0,1,0][compasso%16]]
        seco=(32<a<37 or 48.1<a<55.94 or 67<a<70)
        v=.81 if seco else .96 if a<28 else 1
        for j,hz in enumerate(notas[:3]):
            nota(musica,a+.016*j,hz*.5,.014*v,.97,.15,2,.37*(-1)**j,.23)
        for i in range(16):
            z=a+passo*i+(.011 if i%2 else 0)
            if z>71.92:
                break
            if i in ([0,8] if seco else [0,6,10] if compasso%2 else [0,7,8,14]):
                k=(.75 if i%4 else 1)*v
                nota(musica,z,53,.147*k,.099,.36,167)
                ar(musica,z,.055,(1028,3218),.025*k,.12,True)
            if i in (0,3,7,10,13):
                hz=h*(1.5 if i==10 else 2 if i==13 and compasso%3 else 1)
                nota(musica,z+.005,hz,.079*v,.158,.56,6,0,.009)
            if i in (4,12):
                for j in range(3):
                    ar(musica,z+.011*j,.108,(948,5082),.029*v,.18*(j-1),True)
                nota(musica,z+.012,176,.06*v,.053,.25,109)
            if i%4==2 or (not seco and compasso%4==3 and i in [3,13,15]):
                ar(musica,z,.065,(4687,14194),.016*v,.24*(-1)**(i//4),True)
            if i in (1,6,9,12,15) and not seco and compasso%4:
                hz=notas[[0,2,3,1,2][(1,6,9,12,15).index(i)]]
                vol=.023*v*(.68 if compasso%2 else 1)
                nota(musica,z,hz,vol,.181,.19,9,.31*(-1)**i,.008)
                nota(musica,z+passo,hz*.5,vol*.42,.233,.16,4,-.46*(-1)**i,.013)
    for pos,notas in [(1.76,[440,659.26]),(16.19,[329.63,493.88,659.26]),(20.45,[329.63,440,493.88,659.26]),
                     (35.14,[493.88,659.26]),(42.29,[440,493.88]),(55.87,[329.63,440,493.88,659.26]),
                     (70.42,[220,329.63,440,659.26])]:
        for j,h in enumerate(notas):
            nota(musica,pos+.236*j,h,.032,.45,.13,1,.37*(-1)**j,.018)


def mixar():
    voz=locucao()
    ambientes()
    gestos()
    ritmo()
    for pista,tempo,vol in [(agua,.095,.092),(fx,.092,.083),(musica,.115,.072)]:
        for ch in range(2):
            z=np.arange(ix(.45))/sr
            ir=filtro(rng.normal(size=z.size),5527,'lowpass')*np.exp(-z/tempo)*suavizar(z,0,.015)
            pista[:,ch]+=vol*fftconvolve(pista[:,ch],ir/np.linalg.norm(ir))[:n]
    fala=np.minimum(1,envelope(voz,.077,.134)/.088)
    saida=1-suavizar(t,72.04,72.48)
    espaco=np.ones(n)
    for a,b,fator in [(1.49,1.75,.77),(4.09,5.52,.62),(5.75,6.22,.86),(9.52,9.85,.71),
                      (14.38,14.82,.53),(18.25,19.03,.62),(26.82,27.22,.71),(31.79,33.22,.8),
                      (34.37,35.08,.99),(39.98,40.54,.72),(43.64,43.99,.55),(45.28,45.79,.54),
                      (48.1,50.37,.76),(54.11,55.79,.48),(57.08,57.92,.59),(62.41,62.89,.57),
                      (66.82,67.4,.75),(69.82,70.34,.88),(71.67,72.49,.5)]:
        espaco *= 1-fator*(suavizar(t,a-.17,a)-suavizar(t,b,b+.13))
    pistas={'voz':voz[:,None],
            'agua':agua*((1-.60*fala)*saida)[:,None],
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
