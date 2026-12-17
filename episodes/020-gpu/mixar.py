"""Voz, água, bombas, efeitos e trilha original. Montagem local a partir das tomadas conferidas."""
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
rng = np.random.default_rng(201217)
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
    trans = sp.check_output(['ffmpeg','-v','error','-i',str(base/'tomada'/(nome+'.mp3')),
                            '-ar',str(sr),'-ac','1','-f','f32le','-'])
    z = filtro(np.frombuffer(trans,'<f4').astype(float),corte,'bandpass')
    return z/np.std(z)


def tocar(pista, amostra, pos, fim, vol, pan=0, taxa=1, ataque=.04, soltar=.14, offset=0):
    dur = fim-pos
    z = np.arange(ix(dur))/sr
    valores = np.interp((taxa*z+offset)*sr,np.arange(len(amostra)),amostra,period=len(amostra))
    janela = suavizar(z,0,ataque)*(1-suavizar(z,dur-soltar,dur))
    colocar(pista, pos, valores*janela, vol, pan)


def pingo(pista, pos, tom=440, pan=0, vol=.05):
    # O som sobe no ataque. A ressonância curta identifica o mesmo marcador no retorno.
    z=np.arange(ix(.245))/sr
    a=1-np.exp(-z*42)
    fase=tau*tom*(1.6*z-.029*a)
    liquido=(np.sin(fase)+.16*np.sin(fase*2.03)+.054*np.sin(fase*3.99))*np.exp(-z*25)
    colocar(pista,pos,liquido*suavizar(z,0,.005),vol,pan)
    ar(pista,pos+.004,.074,(871,6372),vol*.25,pan,True)
    nota(pista,pos+.034,tom*1.606,vol*.24,.13,.22,11,pan,.007)


def ambientes():
    banho=efeito('chuveiro',(119,11590))
    bomba=efeito('bomba',(71,8190))
    # Uma abertura, o mesmo registro filtrado no desvio e água de volta na piada.
    tocar(agua,banho,0,4.13,.045,.14,1.015,.004,.36,.033)
    tocar(agua,banho,31.23,32.78,.030,.48,.91,.07,.31,1.46)
    tocar(agua,banho,66.51,68.68,.052,.16,.99,.017,.263,.03)
    ar(agua,1.83,2.21,(1650,8290),.009,.24)
    # Ao encher, a frequência das bolhas aumenta.
    for k in range(22):
        pingo(agua,4.09+.061*k,234+7.2*k,-.39,.014+.018*rng.uniform())
    ar(agua,4.03,1.53,(139,2502),.045,-.24)
    # Hélices de ar e núcleo da bomba. Compensamos o nível sob a voz na mixagem.
    z=np.arange(ix(3.97))/sr
    env=suavizar(z,0,1.04)*(1-suavizar(z,3.31,3.96))
    base_giro=75*z+48*z**1.26
    tonal=np.sin(tau*base_giro)+.22*np.sin(tau*2.13*base_giro)
    vento=filtro(rng.normal(size=z.size),(254,2140),'bandpass')
    colocar(mecanismo,18.03,env*(.74*tonal+.76*vento/np.std(vento)),.035,-.29)
    for j in range(3):
        ar(mecanismo,18.98+.35*j,2.07,(108+67*j,2222+331*j),.015,.18+j*.23)
    for ini,fim,vol,pan,taxa in [
        (.14,1.89,.021,-.28,.81),(9.39,10.99,.024,-.12,.94),
        (11.34,15.48,.032,.16,.87),(22.02,25.94,.042,-.31,1.08),
        (25.44,29.61,.030,.32,.91),(29.69,32.83,.026,-.21,.83),
        (32.52,37.30,.025,.24,.86),(36.99,39.85,.034,-.28,1.07),
        (45.92,48.19,.025,.16,.94),(61.02,63.89,.027,.23,.95)]:
        tocar(mecanismo,bomba,ini,fim,vol,pan,taxa,.18,.4)
    # O calor segue para o tanque enquanto a gota continua pelo canal.
    for ini,fin,direccion in [(24.61,27.98,1),(28.34,29.79,1),(32.89,36.9,-1),(37.41,39.21,-1)]:
        for i in range(11):
            pan=(i/10-.5)*direccion
            pos=ini+(fin-ini)*i/11
            ar(agua,pos,(fin-ini)*.25,(192,1416),.012,pan)
            if i%3==0:
                pingo(agua,pos,261+43*rng.uniform(),pan,.011)


def gestos():
    # Impulsos curtos em mudanças de escala e cortes relevantes.
    for pos,vol in [(.05,.79),(1.73,.69),(4.05,.71),(7.56,.52),(9.14,.51),(11.05,.86),
                    (12.26,.65),(15.53,.81),(16.99,.62),(18.11,.81),(22.11,.48),
                    (24.32,.83),(25.43,.74),(28.11,.37),(29.96,.89),(30.81,.42),
                    (32.74,.79),(34.39,.47),(37.23,.67),(39.93,.84),(41.26,.74),
                    (44.23,.92),(45.92,.63),(48.17,.55),(50.68,.78),(52.12,.65),
                    (53.78,.66),(55.96,.57),(57.97,.95),(60.87,.61),(63.93,.72),(66.54,.61)]:
        impacto(pos,vol)
    for k,pos in enumerate((1.78,4.06,9.00,11.15,12.20,14.33,15.52,18.13,21.99,25.27,29.96,32.77,
                            37.31,39.92,41.21,44.23,48.16,52.10,55.97,57.85,60.87,63.87,66.51)):
        l=.19+.198*rng.uniform()
        pan=.26*(-1)**k
        ar(fx,pos-l*.49,l,(151,1790),.0135,pan)
        if k%3==0:
            ar(fx,pos-l*.4,l,(1760,8511),.0065,-pan)
    for i,pos in enumerate((.49,1.16,2.1,2.56,3.12,4.95,5.76,6.87,7.75,8.4,9.52,9.83,10.35,
                     11.38,12.19,12.71,13.05,14.49,15.91,16.15,16.45,17.48,18.64,19.39,20.88,
                     23.16,24.59,25.83,26.79,27.53,28.55,30.82,31.56,32.84,33.51,34.27,
                     36.62,37.54,39.10,40.32,41.61,42.43,42.67,43.44,44.67,46.71,47.60,48.37,
                     50.45,51.29,54.63,56.29,58.13,58.45,59.22,60.16,61.66,62.24,63.96,65.27,67.37)):
        clique(pos,.27*math.cos(i*2),.62,.84+.39*rng.uniform())
    for pos in [3.19,8.40,53.72,59.26]:
        nota(fx,pos,587,.034,.115,.12,13,.06,.002)
        nota(fx,pos+.099,880,.025,.128,.09,5,.16,.002)
    for i in range(15):
        nota(fx,15.57+.071*i,330+(i%5)*82.5,.013,.046,.23,4,.37*math.cos(i),.01)
    # O marcador retorna com o mesmo par de notas.
    for pos,hz,pan,vol in [(2.26,420,.34,.045),(5.43,414,-.21,.030),(22.16,380,-.09,.116),
                          (22.39,462,.11,.081),(23.12,571,.12,.067),(25.08,452,.29,.032),
                          (26.54,385,-.05,.044),(27.51,498,.35,.044),(29.51,471,.46,.069),
                          (30.19,380,-.21,.066),(34.39,575,-.19,.036),(36.39,498,.31,.046),
                          (37.36,466,-.16,.04),(38.89,380,-.33,.106),(39.10,462,-.28,.080),
                          (46.31,422,.26,.034),(61.96,339,.22,.038),(66.81,423,.25,.054),(68.29,543,.13,.056)]:
        pingo(fx,pos,hz,pan,vol)
    for j in range(3):
        pos=34.365+j*.165
        ar(fx,pos,.69,(155,1440),.021,.21)
        nota(fx,pos,330*2**(j/6),.027,.145,.11,39,.12*j,.009)
    # Ponteiro, termômetro, abas do relógio e interruptor.
    for a,b,k in [(1.83,3.13,10),(48.32,50.55,9),(52.16,53.6,14),(56.12,57.73,15),(61.35,62.58,7)]:
        for j in range(k):
            clique(a+(b-a)*j/k,.12*(-1)**j,.43,.91+j*.016)
    for pos in (58.23,58.76,59.23,64.76,64.97,65.18,67.40):
        clique(pos,-.17,1.06,.49)
        clique(pos+.035,.21,.73,.73)
        ar(fx,pos,.14,(438,2170),.043,.08,True)
        nota(fx,pos,146.83,.06,.12,.31,75)

def ritmo():
    # A fundação é uma batida sincopada em 116 bpm. O arpejo reutiliza as alturas da gota.
    passo = 60/116/4
    compasso = passo*16
    notas = [(55.0,[220,329.63,392,493.88]),(65.406,[261.63,329.63,392,587.33]),
             (73.416,[220,293.66,369.99,440]),(49.0,[196,293.66,369.99,493.88])]
    for medida,comeco in enumerate(np.arange(.04,68.31,compasso)):
        raiz,acorde=notas[[0,0,1,3,0,0,2,3,0,1,2,2,0,3,1,0][medida%16]]
        escala=.89 if medida%8<4 else .78
        if 21<comeco<39:
            escala*=.83
        if medida%4 in (0,2):
            for k,h in enumerate(acorde[:3]):
                nota(musica,comeco,h,.015*escala,.91,.13,3,.41*(-1)**k,.24)
        for j in range(16):
            pos=comeco+passo*j+(.009 if j%2 else 0)
            if pos>68.30:
                continue
            if j in ([0,6,10] if medida%2 else [0,7,8,14]):
                g=escala*(.69 if j%8 else 1)
                nota(musica,pos,54.8,.158*g,.11,.39,152)
                ar(musica,pos,.061,(1001,2476),.022*g,.06,True)
            if j in (0,3,6,10,13) and not (medida%3==0 and j==6):
                h=raiz*(2 if j==13 else 1.5 if j==6 else 1)
                nota(musica,pos+.006,h,.082*escala,.129,.56,2,0,.007)
            if j in (4,12):
                for k in [-1,0,1]:
                    ar(musica,pos+.012*(k+1),.126,(1179,4022),.033*escala,.17*k,True)
                nota(musica,pos,174.62,.065*escala,.044,.26,132)
            if j in (2,6,10,14) or (medida%3==0 and j in (11,15)):
                ar(musica,pos,.071,(5157,14405),.015*escala,.16*(-1)**(j//4),True)
            if j in (0,3,7,10,14) and medida%4!=0:
                nota_idx=[0,1,3,2,1][[0,3,7,10,14].index(j)]
                h=acorde[(nota_idx+(medida%2))%4]
                v=.024*escala*(.64 if medida%2 else 1)
                nota(musica,pos+.015,h,v,.184,.19,13,(-1)**j*.31,.007)
                nota(musica,pos+.129,h*2,v*.24,.133,.17,8,(-1)**(j+1)*.44,.012)
    for pos,alturas in [(7.61,[329.63,392,493.88]),(39.91,[440,329.63,220]),(58.16,[220,329.63,440,659.25]),
                         (66.63,[220,293.66,440,587.33])]:
        for j,h in enumerate(alturas):
            nota(musica,pos+.2586*j,h,.026,.44,.19,1,.38*(-1)**j,.021)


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
    saida=1-suavizar(t,68.27,68.69)
    espaco=np.ones(n)
    for a,b,fator in [(3.43,4.01,.65),(21.82,22.60,.94),(28.68,29.99,.98),(32.72,33.78,.42),
                      (38.87,39.91,.85),(53.04,53.92,.95),(56.84,57.98,.99),(63.27,63.95,.66),
                      (66.52,68.68,.65)]:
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
