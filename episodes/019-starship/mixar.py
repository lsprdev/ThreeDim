"""Voz, motores, efeitos e trilha original. Montagem local a partir das tomadas conferidas."""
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
rng = np.random.default_rng(191216)
eventos = cfg['demonstracoes']
a,b,c,d = [eventos[k]/fps for k in ('primeiroCorte','segundoCorte','pulsoInicio','pulsoFim')]
assert b - a == d - c == 1
musica = np.zeros((n,2))
fx = np.zeros_like(musica)
motores = np.zeros_like(musica)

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


def onda_motor():
    raw = sp.check_output(['ffmpeg','-v','error','-i',str(base/'tomada/motor.mp3'),
                           '-ar',str(sr),'-ac','1','-f','f32le','-'])
    som = filtro(np.frombuffer(raw,'<f4').astype(float),(38,7300),'bandpass')
    som -= .64*filtro(som,(545,3900),'bandpass')
    return som / np.std(som)


motor = onda_motor()


def jato(ini, fim, vol, pan, velocidade, ataque, saida):
    tempo = fim - ini
    z = np.arange(ix(tempo))/sr
    i = np.arange(len(z))*velocidade + rng.integers(0,len(motor))
    j = i.astype(int)
    onda = motor[j%len(motor)]*(1-(i-j))+motor[(j+1)%len(motor)]*(i-j)
    vibra = .86 + .068*np.sin(tau*3*z)+.064*np.sin(tau*7.2*z+.5)
    forma = suavizar(z,0,ataque)*(1-suavizar(z,tempo-saida,tempo))
    colocar(motores,ini,onda*forma*vibra,vol,pan)


def desenho_motor():
    # O lado do estéreo acompanha cada voo. O intervalo também se ouve em mono.
    for parametros in [
        (0,2.45,.043,0,.93,.035,.13),
        (2.34,a,.084,.72,1.17,.29,.034), (2.34,b,.059,-.7,.78,.32,.034),
        (5.49,8.42,.025,0,.84,.31,.31), (8.47,9.61,.053,.19,1.23,.12,.12),
        (17.75,21.61,.068,-.1,.76,1.03,.19), (21.37,23.35,.046,.34,1.42,.11,.73),
        (30.87,34.6,.062,.16,.92,.064,.21), (34.41,37.7,.032,.18,1.06,.18,.042),
        (40.65,42.43,.047,0,.96,.21,.18), (42.62,44.04,.049,-.29,.81,.12,.13),
        (44,46.36,.057,0,.71,.32,.69),
        (46.74,47.44,.058,.7,1.17,.07,.027), (46.74,48.44,.041,-.69,.78,.1,.027),
        (c,d,.103,0,1,.024,.024), (56.07,58.5,.045,.05,1.16,.63,.28),
        (62.25,64.44,.022,.02,.74,.19,.99), (66.72,68.45,.051,.36,.98,.08,.14),
        (68.51,70.72,.054,-.24,1.18,.093,.39), (70.75,73.81,.034,0,.83,.3,1.14)]:
        jato(*parametros)
    for i,pan in [(a,.57),(b,-.57),(47.44,.52),(48.44,-.52)]:
        clique(i,pan,1.18,.79)
        nota(fx,i,147.1,.077,.063,.41,146,pan)
    for i in range(1,10):
        clique(a+i*.1,0,.145,1+i*.036)
    # Dois tons distintos reforçam o intervalo entre o canal direito e o esquerdo.
    nota(fx,a,659,.053,.12,.1,0,.39)
    nota(fx,b,440,.061,.128,.1,0,-.39)
    for i in (c,d):
        clique(i,0,1.2,.87)
        nota(fx,i,740,.061,.071,.08,0)

def desenho_cena():
    for i,nivel in [(.028,.93),(2.38,.74),(5.39,.82),(8.48,.71),(9.52,.82),(13.07,.69),
                    (16.33,1.00),(18.05,.85),(21.43,1.08),(23.56,.67),(25.19,.53),
                    (30.93,.96),(34.55,.81),(37.64,.54),(39.41,.72),(42.66,.92),
                    (44.02,.86),(48.8,.89),(50.83,.89),(52.04,.79),(56.08,1.18),
                    (59.34,.91),(61.81,.61),(64.77,.49),(66.72,.85),(68.5,.64),(70.79,.61),(73.6,.79)]:
        impacto(i,nivel)
    # Reservar o vento para deslocamentos físicos. Os cortes de texto seguem a bateria.
    for i in [2.38,8.44,10.7,13.01,16.32,21.02,22.16,24.79,31.55,34.54,38.6,42.62,
              46.79,52.08,56.04,61.78,66.64,70.64]:
        pan = .36*math.cos(tau*i)
        escala = .85+.21*math.cos(i*4)
        ar(fx,i-.234*escala,.452*escala,(150,2150*escala),.0115,pan)
        if escala > .86:
            ar(fx,i-.12,.226,(1450,6840),.005,-pan)
    for i in [.24,1.21,2.68,6.16,6.64,9.49,10.99,12.21,13.63,15.11,16.91,
              18.21,21.54,22.02,23.55,24.24,25.35,28.19,31.73,32.57,34.99,35.74,36.31,
              37.7,39.46,40.09,41.23,43.1,45.55,46.51,48.93,50.59,50.86,51.27,52.3,
              53.68,56.29,57.52,60.07,61.98,63.77,65.24,65.76,67.61,70.82,71.85,72.37,73.6]:
        clique(i,.33*math.sin(12*i),.79,.72+.56*rng.uniform())
    # Fechamento dos braços da torre e trava do mecanismo.
    for inicio in [9.47,73.59]:
        ar(fx,inicio-.31,.39,(116,943),.054,.13)
        ar(fx,inicio+.08,.175,(2650,8250),.012,-.22)
        for k in range(3):
            clique(inicio+k*.031,(-1)**k*.31,1.24,.41+.24*k)
            ar(fx,inicio+k*.021,.16,(470,2380),.049,.23*(-1)**k,True)
        nota(fx,inicio,294,.07,.175,.27,9)
        nota(fx,inicio+.064,880,.034,.23,.17,5,.17)
    # Rebobinar, ignição da nave, rotação, espuma no mar e relógio mecânico.
    z=np.arange(ix(.98))/sr
    agudo=np.sin(tau*(178*z+970*(z**2)-498*z**3))
    colocar(fx,15.18,agudo*np.sin(z*math.pi/.98)**1.4,.046)
    for j in range(11):
        clique(15.17+.072*j,.28-j*.042,.49,.45+j*.071)
    for x in [17.87,21.39,30.94,42.69,54.7,68.48]:
        ar(motores,x,.314,(51,284),.095,0,True)
        ar(motores,x,.22,(144,1220),.031,-.19,True)
        nota(motores,x,78,.103,.102,.38,152)
    ar(fx,21.33,.18,(790,4900),.046,.24,True)
    ar(fx,23.52,1.64,(100,1190),.034,.41)
    ar(fx,40.46,2.19,(1190,6970),.029,-.36)
    ar(fx,40.91,1.63,(190,1720),.016,.36)
    for x in [48.87,50.51,50.87]:
        clique(x,-.17,.97,.57)
        clique(x+.032,.16,.67,.44)
        nota(fx,x,193,.082,.079,.31,72)
    for i in range(25):
        clique(58.5+i*.041,.42*((i%5)-2)/2,.34,.49+i*.029)
    for i in range(18):
        clique(62.36+i*.068,.11,.3,1.17-i*.033)
    # Lembrete sonoro ligado à direção da seta.
    for pos,seq in [(25.29,[440,554,659]),(31.68,[659,554,440]),(67.38,[659,554,440])]:
        for j,hz in enumerate(seq):
            nota(fx,pos+j*.078,hz,.037,.077,.13,9,(j-1)*(.26 if pos<30 else -.26))
    for i in (65.17,65.69):
        nota(fx,i,554 if i<65.6 else 740,.034,.12,.12,22,-.2 if i<65.6 else .2)


def batida():
    # O pulso de 120 bpm dá duas batidas por segundo. As frases voltam nos cortes de ação.
    arranjo=[(0.04,3.4,55,1),(5.36,8.47,55,.9),(8.47,12.98,73.416,.68),(13.03,14.7,61.735,.73),
             (16.33,21.01,73.416,1),(21.02,25.2,55,.94),(25.21,30.72,61.735,.8),
             (30.88,34.47,73.416,.9),(34.52,37.4,55,.7),(38.56,42.58,46.249,.76),
             (42.61,46.76,55,.96),(46.80,48.75,61.735,.71),(48.78,52.03,73.416,.81),
             (52.04,54.4,55,.64),(56.08,58.49,73.416,.97),(58.51,61.73,55,.9),
             (61.78,64.78,61.735,.78),(64.79,68.42,73.416,.88),(68.44,70.67,61.735,.93),
             (70.77,74.02,73.416,.85)]
    # A última frase recupera as notas da abertura, com resolução antes do convite.
    for j,hz in enumerate((220,293.66,440,554.37,587.33)):
        nota(musica,70.79+j*.51,hz,.036,.49,.18,2,(-1)**j*.37,.048)
    for m,(ini,fim,raiz,ganho) in enumerate(arranjo):
        for j,instante in enumerate(np.arange(ini,fim-.055,.125)):
            k=j%16
            if k in (0,6,8,14):
                peso=ganho*(.93 if k%8==0 else .58)
                nota(musica,instante,57,.138*peso,.10,.34,135)
                ar(musica,instante,.049,(1210,3630),.029*peso,0,True)
            if k in (0,3,6,10,13):
                tom=raiz*(1.5 if k==10 else 2 if k==13 else 1)
                nota(musica,instante+.008,tom,.075*ganho,.145,.43,4,0,.008)
            if k in (4,12):
                for h in range(3):
                    ar(musica,instante+.01*h,.126,(840,4400),.032*ganho,.16*(h-1),True)
                nota(musica,instante,166,.064*ganho,.052,.19,124)
            if k in (2,6,10,14) or (m%3==1 and k in (11,15)):
                ar(musica,instante,.077,(5210,11760),.013*ganho,.23*(-1)**(j//4),True)
            if k in (0,7,10,14) and m not in (0,3,8,13):
                ratio=[1,1.5,2,1.5] if m%2==0 else [2,1.5,1,.75]
                tom=raiz*4*ratio[[0,7,10,14].index(k)]
                nota(musica,instante,tom,.024*ganho,.152,.22,3,.27*(-1)**(j//4),.011)
        if m in (2,4,9,10,14,16,19):
            for hz,pan in [(raiz*2,-.51),(raiz*3,.53),(raiz*4,-.24)]:
                nota(musica,ini,hz,.017*ganho,1.12,.15,2,pan,.38)

def mixar():
    voz = locucao()
    desenho_motor()
    desenho_cena()
    batida()
    for trilha,tamanho,tempo,vol in [(fx,.41,.096,.084),(musica,.51,.109,.066)]:
        for ch in range(2):
            z=np.arange(ix(tamanho))/sr
            ir=filtro(rng.normal(size=z.size),4480,'lowpass')*np.exp(-z/tempo)*suavizar(z,0,.019)
            trilha[:,ch] += vol*fftconvolve(trilha[:,ch],ir/np.linalg.norm(ir))[:n]
    presenca = np.minimum(1,envelope(voz,.079,.143)/.086)
    saida = 1-suavizar(t,73.97,74.39)
    respiro = (1-suavizar(t,3.08,3.64)+suavizar(t,5.32,5.5))
    respiro *= (1-suavizar(t,54.07,54.59)+suavizar(t,55.98,56.12))
    respiro *= (1-suavizar(t,37.25,37.67)+suavizar(t,38.5,38.63))
    pistas = {'voz':voz[:,None],
              'motores':motores*((1-.63*presenca)*saida*1.02)[:,None],
              'efeitos':fx*((1-.39*presenca)*saida*.98)[:,None],
              'trilha':musica*((1-.37*presenca)*respiro*saida*1.20)[:,None]}
    total = sum(pistas.values())
    ganho = 10**((-15.92-lufs(total)[0])/20)
    limite = ganho/np.maximum(1,envelope(np.max(abs(total),axis=1),.007,.011)*ganho/.726)
    for nome,onda in pistas.items():
        salvar(nome,(onda*limite[:,None]).squeeze())
    total *= limite[:,None]
    l,pico=lufs(total)
    print('Mixagem',l,'LUFS ·',pico,'dBTP · correlação',round(float(np.corrcoef(total.T)[0,1]),3))
    assert -16.9<l<-15 and pico < -1.15
    salvar('mix',total)


if __name__=='__main__':
    mixar()
