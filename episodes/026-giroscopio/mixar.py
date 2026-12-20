"""Giroscópio. Efeitos e música originais, voz de Liam e mixagem em estéreo."""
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
rng = np.random.default_rng(26122026)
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
    voz *= 10**((-18.8-lufs(voz)[0])/20)
    return voz


def colocar(pista, pos, onda, ganho, pan=0):
    i = ix(pos)
    z = np.arange(len(onda))/sr
    w = onda * suavizar(z,0,.00065)*(1-suavizar(z,z[-1]-.004,z[-1]))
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

def hz(midi):
    return 440*2**((midi-69)/12)



def deslizar(p, duracao, f0, f1, ganho, inicio=-.4, fim=.4, pista=mecanismo):
    x = np.arange(ix(duracao))/sr
    u = x/duracao
    fase = tau*(f0*x+.5*(f1-f0)*x*u)
    sinal = (.63*np.sin(fase)+.3*np.sin(2*fase)+.11*np.sin(3*fase))
    s = sinal*np.sin(math.pi*u)**1.8*ganho
    pan = inicio+(fim-inicio)*u
    k = ix(p)
    pista[k:k+len(s)] += s[:,None]*np.sqrt(np.stack((1-pan,1+pan),axis=1))


def pulso(pos,midi,vol=.95,pan=0):
    nota(fx,pos,hz(midi),.040*vol,.153,.12,26,pan)
    nota(fx,pos+.007,hz(midi+12),.015*vol,.073,.29,0,pan)


def visor(p,vol=1):
    clique(p,-.16,.76*vol,1.06)
    ar(mecanismo,p+.008,.062,(510,3370),.049*vol,-.21,True)
    nota(mecanismo,p+.029,235,.071*vol,.02,.62,381)
    clique(p+.082,.23,.56*vol,.87)
    nota(mecanismo,p+.106,179,.088*vol,.027,.4,71)


def gestos():
    # O mesmo gesto e o mesmo som de confirmação nos dois repousos.
    for a,b,vol in [(0,1.28,1),(4.86,6.48,.66),(9.58,11.38,.52)]:
        ar(fx,a,b-a,(240,1250),.014*vol,-.25)
        deslizar(a,b-a,137,683,.037*vol)
        pulso(b,74,.94*vol,.18)
        clique(b+.014,.1,.85*vol)
    impacto(.019,.68)
    pulso(3.52,69,.87,.28)
    ar(fx,4.28,.38,(420,2100),.033,-.08)
    visor(6.79)
    pulso(8.07,74,.66)
    for a in (10.14,10.46,10.83):
        clique(a,.2,.41,1.17)
    # Ambiente leve de água e vento para a vista da ponte.
    for a,d in ((0,11.98),(51.93,8.65)):
        ar(ambiente,a,d,(160,640),.0079,-.37)
        ar(ambiente,a+.06,d*.83,(440,1410),.0041,.58)
    # Separação do vidro, tampa do encapsulamento e entrada na escala microscópica.
    for a in (11.94,24.83):
        visor(a,.76)
        ar(mecanismo,a,.76,(174,1704),.023,.24)
        deslizar(a,.62,139,525,.032,.11,-.52)
        impacto(a+.7,.52)
    pulso(13.07,76,.68)
    impacto(13.68,.64)
    ar(ambiente,13.72,10.8,(119,771),.006,-.13)
    # Ficha sem atrito. O som marca o lançamento e as duas câmeras, sem
    # colisão com a borda nem atrito contínuo inexistente na experiência.
    for a,pan in [(16.28,.47),(20.46,.14)]:
        nota(mecanismo,a,322,.091,.048,.27,232)
        ar(mecanismo,a,.07,(630,2650),.052,0,True)
        clique(a+.017,.09,.52,1.39)
        deslizar(a,1.8,309,492 if a<18 else 156,.021,0,pan)
        pulso(a+1.8,78 if a<18 else 74,.72,pan)
    ar(fx,18.29,1.32,(177,1178),.021,-.26)
    for i in range(8):
        clique(18.48+i*.17,math.sin(i*.65)*.4,.201,.7+i*.068)
    impacto(22.98,.49)
    pulso(23.16,69,.53,-.34)
    pulso(23.34,74,.62,.28)
    # Sonificação do bloco, transportada para a faixa audível e em estéreo.
    pulso(25.94,74,.59)
    clique(27.18,-.1,.73,.84)
    for i in range(-6,7):
        a=36+2/3+22/15*i
        direita=i%2==0
        pan=.56 if direita else -.56
        if 27.84<a<39.41:
            deslizar(a-.65,1.3,188 if direita else 311,311 if direita else 188,.029,-pan,pan)
            nota(mecanismo,a+.54,hz(62 if direita else 57),.043,.053,.35,41,pan)
        elif 39.41<=a<45.7:
            pulso(a,76 if direita else 69,.54,pan)
            deslizar(a-.5,1,284 if direita else 365,365 if direita else 284,.017,-pan,pan)
    for a,pan in [(30.31,-.16),(33.5,.25),(35.99,.23),(37.41,-.26),(39.91,.21)]:
        clique(a,pan,.75)
    ar(fx,38.72,1.18,(130,940),.023,.43)
    impacto(39.95,.39)
    for a,j in [(40.82,1),(42.39,-1),(43.72,1),(45.1,-1)]:
        pulso(a,73+j*4,.61,j*.4)
    for a,nota0,x in [(45.93,57,-.21),(47.67,62,0),(48.69,69,.25),(50.26,62,-.22)]:
        pulso(a,nota0+12,.66,x)
        clique(a+.027,x,.64,.82)
    deslizar(47.5,1.36,174,692,.037)
    ar(fx,49.73,.51,(138,1290),.025,-.24)
    deslizar(49.97,3.53,577,139,.031,.5,-.5)
    ar(fx,51.72,.52,(290,1630),.021,-.21)
    pulso(53.5,74,.96,.18)
    clique(53.516,.11,.83)
    for i in range(3):
        a=54.16+.97*i
        deslizar(a,.9,196,315,.016,-.31,.34)
    pulso(57.77,69,.77,-.38)
    pulso(59.23,74,.87,.31)
    nota(fx,59.51,hz(81),.012,.29,.15,4,.11)


def ritmo():
    # 120 BPM. Baixo e pequenos arpejos com eco no canal oposto.
    acordes=[(38,57,62,64,66),(33,57,61,64,71),(35,54,59,62,66),(31,55,59,62,69)]
    passos=(0,3,5,7,10,12,14,15)
    figura=(2,4,3,1,2,4,2,3)
    for compasso in range(30):
        a=compasso*2+.016
        acorde=acordes[(compasso//2+(1 if 12<=compasso<21 else 0))%4]
        nivel=.72 if compasso in (0,1,9,11,12,26,27,28,29) else 1
        for i in (1,2,3,4):
            nota(musica,a+i*.012,hz(acorde[i]),.010*nivel,.80,.14,0,(i-2.5)*.36,.194)
        for b in ((0,1.25) if compasso%2==0 else (0,.75,1.5)):
            nota(musica,a+b,hz(acorde[0]),.061*nivel,.221,.33,17,0,.008)
        if compasso not in (1,9,12,26,28,29):
            for x in (0,.75,1.5) if compasso%3==0 else (0,1):
                nota(musica,a+x,51,.116*nivel,.071,.19,187)
                ar(musica,a+x,.036,(480,2350),.016,0,True)
            for x in (.5,1.5):
                ar(musica,a+x,.126,(1200,6800),.023*nivel,.14,True)
                nota(musica,a+x,216,.021*nivel,.045,.4,68)
            for j in range(8):
                ar(musica,a+j*.25+.005,.057 if j%2 else .082,(6100,12900),(.005+.005*(j%2))*nivel,
                   -.17 if j%2 else .31,True)
        for j,passo in enumerate(passos):
            if j%2==1 and compasso%4!=3 or compasso>=28 and j>3:
                continue
            pos=a+passo*.125
            h=hz(acorde[figura[(j+compasso//3)%8]]+(12 if j in (1,4) else 0))
            pan=math.cos(passo*.44)*.48
            nota(musica,pos,h,.014*nivel,.115,.31,3,pan,.008)
            nota(musica,pos+.376,h,.006*nivel,.152,.11,0,-pan,.012)
    for i,h in enumerate((50,57,62,69)):
        nota(musica,59.17+i*.044,hz(h),.024,.422,.21,2,-.39+i*.26,.02)


def mixar():
    voz=locucao()
    gestos()
    ritmo()
    for pista,tempo,vol in [(ambiente,.099,.111),(mecanismo,.06,.082),(fx,.102,.078),(musica,.128,.089)]:
        for ch in range(2):
            z=np.arange(ix(.49))/sr
            ir=filtro(rng.normal(size=z.size),5527,'lowpass')*np.exp(-z/tempo)*suavizar(z,0,.015)
            pista[:,ch]+=vol*fftconvolve(pista[:,ch],ir/np.linalg.norm(ir))[:n]
    fala=np.minimum(1,envelope(voz,.077,.134)/.088)
    saida=1-suavizar(t,60.52,60.958)
    espaco=np.ones(n)
    for a,b,fator in [(0,1.39,.37),(3.38,4.57,.34),(6.43,7.61,.52),(11.65,13.23,.46),
                       (15.88,18.19,.6),(19.96,22.09,.58),(24.5,26.68,.52),(30.29,31.71,.52),
                       (35.71,38.67,.32),(40.1,42.45,.5),(49.91,51.74,.47),(52.8,54.24,.17),
                       (55.75,57.74,.43),(59.1,60.97,.45)]:
        espaco*=1-(1-fator)*suavizar(t,a-.19,a)*(1-suavizar(t,b,b+.19))
    pistas={'voz':voz[:,None],
            'ambiente':ambiente*((1-.48*fala)*saida)[:,None],
            'mecanismo':mecanismo*((1-.39*fala)*saida*1.43)[:,None],
            'efeitos':fx*((1-.33*fala)*saida*1.05)[:,None],
            'trilha':musica*((1-.34*fala)*espaco*saida*1.16)[:,None]}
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
