"""FlipTrack. Foley de bancada e música originais, voz de Liam e mixagem em estéreo."""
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
rng = np.random.default_rng(25122026)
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


def plastico(p, pan=0, amp=1, tom=1):
    # O toque curto vem antes da parada no apoio, que soa mais grave e mais larga.
    for desloca, ganho, pitch in [(0, .69, 1.12), (.026, 1, .93), (.054, .25, 1.14)]:
        a = p+desloca
        v = ganho*amp
        for f, nivel, d in [(626,.054,.014),(1539,.062,.006),(2188,.041,.008),(4033,.021,.012)]:
            nota(mecanismo,a,f*tom*pitch,nivel*v,d,.04,66,pan,.0004)
        ar(mecanismo,a,.048,(750,7750),.057*v,pan,True)
        nota(mecanismo,a+.002,206*tom,.061*v,.022,.36,69,pan)
    ar(mecanismo,p+.01,.083,(365,1760),.03*amp,pan,True)


def rele(p, pan=0, v=1):
    ar(mecanismo,p,.047,(1800,10400),.064*v,pan,True)
    nota(mecanismo,p,365,.073*v,.023,.33,172,pan,.0004)
    nota(mecanismo,p+.012,1762,.055*v,.012,.16,334,pan,.0007)
    ar(mecanismo,p+.018,.053,(363,2667),.076*v,pan,True)


def mola(p):
    z=np.arange(ix(.52))/sr
    onda=np.zeros(len(z))
    for f, k in [(937,.046),(1492,.033),(1920,.032),(2421,.017)]:
        fase=tau*(f*z+240*.043*(1-np.exp(-z/.043))+.231*np.cos(189*z))
        onda+=k*np.exp(-z/.086)*np.sin(fase)
    colocar(mecanismo,p,onda,.73,.32)
    for i in range(6):
        ar(mecanismo,p+i*.038,.073,(1600,6700),.018,.24,True)


def percurso(a,b,volume,pan,sentido=1,escala=1):
    # Trem de passos com rampas e roletes passando na emenda da guia.
    z=np.arange(ix(b-a))/sr
    r=min(.3,(b-a)*.29)
    env=suavizar(z,0,r)*(1-suavizar(z,z[-1]-r,z[-1]))
    vel=36+escala*210*env*(.86+.14*np.sin(tau*z/(b-a)))
    fase=tau*np.cumsum(vel)/sr
    trilho=filtro(rng.normal(size=len(z)),(314,3430),'bandpass')
    onda=(np.sin(fase)+.48*np.sin(2*fase)+.3*np.sin(4*fase)+
          .14*np.sin(8*fase)+trilho*(.52+.21*np.sin(fase/4)))
    colocar(mecanismo,a,onda*np.sqrt(env),.018*volume,pan)
    for i in range(7):
        u=(i+.5)/7
        ar(mecanismo,a+u*(b-a),.14,(283,2403),.014*volume,sentido*(u-.5),True)


def aviso(p,midi,amp,pan=0):
    f=hz(midi)
    for i,k in [(1,1),(2.002,.36),(3.97,.12)]:
        nota(fx,p,f*i,.037*amp*k,.238/i,.021,7,pan,.006)


def gestos():
    rele(.018,-.06,1.14)
    plastico(.276,0,1.58)
    impacto(.30,.78)
    for i in range(9):
        rele(.085+.085*i,(i-4)*.10,.20)
    for a,b,p in [(1.01,2.02,.20),(3.19,4.25,-.17),(5.38,6.41,.21),(12.23,12.92,-.19),
                  (14.46,15.34,.15),(16.67,17.92,-.17),(22.25,24.28,.17),(25.73,27.12,-.15),
                  (29.84,30.67,.16),(36.73,37.93,-.21),(39.26,40.27,.24),(49.21,50.37,-.22),
                  (54.37,55.16,.22),(56.09,56.76,-.14),(60.43,61.77,.14)]:
        ar(fx,a,b-a,(240,1520),.010,p)
        ar(fx,a+.12,b-a,(63,490),.012,-p)
    for i,z in enumerate([2.05,3.48,4.64,9.23,10.14,12.78,14.64,15.23,16.88,18.44,19.56,21.47,
                          27.37,29.32,30.15,32.23,36.35,38.01,40.21,44.93,45.84,46.82,58.39,59.82]):
        clique(z,(-1)**i*.18,.68,.81+.13*(i%4))
    aviso(5.53,74,.89,-.17)
    aviso(5.82,69,.83,.17)
    ar(ambiente,5.61,2.83,(203,783),.016,.28)
    plastico(6.19,.24,.98,1.07)
    plastico(16.37,-.1,.76)
    # Desenho hipotético e feixe de fios crescendo com a matriz.
    for i in range(34):
        rele(22.45+i*.046,float(rng.uniform(-.5,.5)),.107+i*.009)
    impacto(24.28,.91)
    percurso(26.31,30.32,.99,-.13,-1)
    for i in range(9):
        rele(33.44+.177*i,.13-.04*i,.49)
    percurso(37.97,40.36,.79,.08)
    percurso(41.33,42.34,.84,.22)
    plastico(42.37,.37,1.16,1.1)
    # A coluna incorreta termina em um intervalo descendente.
    aviso(42.63,67,.75,.2)
    aviso(42.79,63,.72,.22)
    percurso(43.29,43.94,.93,0,-1,1.5)
    percurso(44.97,46.97,.76,-.16)
    rele(47.48,-.11,1.1)
    impacto(47.50,.74)
    percurso(47.62,48.78,.7,-.19,1,.52)
    rele(48.67,-.18,.84)
    plastico(50.12,-.19,1.12,.73)
    percurso(51.86,54.4,.84,.11,1,.43)
    ar(mecanismo,52.17,1.67,(457,3783),.021,-.17)
    plastico(54.10,-.18,1.45,.99)
    mola(55.08)
    rele(55.49,.21,.61)
    percurso(55.69,58.21,.76,.14,1,.68)
    aviso(60.36,74,.61,.13)
    percurso(61.65,63.58,.55,.17)
    aviso(62.72,69,.82,-.13)
    aviso(63.09,74,1.11,.16)
    impacto(63.07,.72)


def ritmo():
    # Sessenta e três segundos em 120 BPM. Ataques nas trocas de escala.
    grade=[(38,(57,60,65,69)),(34,(53,57,62,65)),(41,(57,60,65,67)),(36,(55,60,62,64))]
    for compasso in range(32):
        base_n, acorde=grade[compasso%4]
        for i in range(16):
            z=.30+compasso*2+i*.125
            if z>63.44:
                continue
            reduzido=compasso in (0,1,2,4,8,12,15,20,22,23,24,25,26,27,28,31)
            amp=.72 if reduzido else 1
            if i in ((0,10) if reduzido else (0,6,10,14)):
                nota(musica,z,52,.129*amp,.082,.16,182,0,.0013)
                ar(musica,z,.046,(429,4772),.024*amp,.07,True)
            if i in ([0,11] if reduzido else [0,3,7,11,14]):
                f=hz(base_n+(12 if i==3 else 7 if i==14 else 0))
                nota(musica,z+.006,f,.071*amp,.137,.47,8,0,.006)
            if i in (4,12):
                nota(musica,z,174,.046*amp,.052,.38,186)
                for j in range(3):
                    ar(musica,z+.007*j,.089,(808,6934),.017*amp,.18*(j-1),True)
            if i%4==2 or (compasso%4==3 and i in (5,7,15)):
                ar(musica,z+.009,.083,(5385,11752),.012*amp,(-1)**(i//4)*.29,True)
            if i in ([3,10] if reduzido else [2,5,10,13]):
                for j,m in enumerate(acorde):
                    nota(musica,z+.011*j,hz(m),.016*amp,.100,.37,16,.21*(j-1.5),.006)
            if not reduzido and i in (0,6,9,14):
                m=acorde[(i+compasso)%4]+12
                nota(musica,z+.01,hz(m),.0176,.108,.29,9,.29,.003)
                nota(musica,z+.19,hz(m),.006,.106,.20,5,-.37,.008)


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
    saida=1-suavizar(t,63.47,63.785)
    espaco=np.ones(n)
    for a,b,fator in [(0,1.3,.23),(4.32,5.87,.66),(8.2,10.02,.55),(12.43,14.19,.56),
                       (20.52,22.06,.62),(25.67,27.18,.44),(33.2,35.05,.63),(40.07,41.6,.47),
                       (42.06,43.8,.5),(44.41,47.01,.37),(47.11,48.4,.09),(49.52,51.68,.38),
                       (52.24,55.88,.42),(57.78,59.2,.53),(62.34,63.79,.33)]:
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
