"""Mixa três encerramentos de 66 quadros. Roda offline com as tomadas originais."""
from hashlib import sha256
from pathlib import Path
import json
import math
import subprocess as sp
import numpy as np
from scipy.io import wavfile
from scipy.ndimage import maximum_filter1d, uniform_filter1d
from scipy.signal import butter, sosfilt, fftconvolve

base = Path(__file__).resolve().parent
cfg = json.loads((base / 'edicao.json').read_text())
cache = base.parents[1] / '.cache' / 'threedim' / cfg['id']
cache.mkdir(parents=True, exist_ok=True)
sr = 48000
n = sr * cfg['quadros'] // cfg['fps']
t = np.arange(n)/sr
tau = math.tau


def ix(segundos):
    return int(round(segundos*sr))


def curva(x, a, b):
    p = np.clip((x-a)/(b-a), 0, 1)
    return p*p*(3-2*p)


def medida(x):
    p = sp.run(['ffmpeg','-hide_banner','-f','f32le','-ar',str(sr),'-ac',str(x.ndim),
                '-i','-','-af','loudnorm=print_format=json','-f','null','-'],
               stderr=sp.PIPE, input=x.astype('<f4').tobytes(), check=True)
    v, _ = json.JSONDecoder().raw_decode('{'+p.stderr.decode().rsplit('\n{', 1)[1])
    return float(v['input_i']), float(v['input_tp'])


def pico(x, a, b):
    return np.maximum(0,uniform_filter1d(maximum_filter1d(abs(x),ix(a)*2+1),ix(b)))


def filtro(x, faixa, tipo='bandpass'):
    return sosfilt(butter(2,faixa,btype=tipo,fs=sr,output='sos'),x)


def leitura(op):
    fonte = base / 'tomada' / (op['id']+'.mp3')
    assert sha256(fonte.read_bytes()).hexdigest() == op['voz']
    data = sp.check_output(['ffmpeg','-v','error','-nostdin','-i',fonte,
                            '-ac','1','-ar',str(sr),'-f','f32le','-'])
    x = np.frombuffer(data,'<f4').astype(float)
    inicio = ix(op['atraso'])
    assert inicio+len(x) <= n
    voz = np.zeros(n)
    voz[inicio:inicio+len(x)] = x
    voz = filtro(voz,72,'highpass')
    voz /= np.maximum(1,pico(voz,.018,.032)/.185)**.63
    voz *= 10**((-19.8-medida(voz)[0])/20)
    assert abs(voz[-ix(.09):]).max()<.004
    return voz


class Som:
    def __init__(self, seed):
        self.rng = np.random.default_rng(seed)
        self.fx = np.zeros((n,2))
        self.beat = np.zeros_like(self.fx)

    def colocar(self, pos, x, ganho, lado, beat=False):
        i = ix(pos)
        assert 0<=i<n
        x = x[:n-i].copy()
        fade = min(ix(.015),len(x)//4)
        x[-fade:] *= curva(np.arange(fade)[::-1],0,fade)
        pan = [math.sqrt(1-lado),math.sqrt(1+lado)]
        faixa = self.beat if beat else self.fx
        faixa[i:i+len(x)] += x[:,None]*pan*ganho

    def nota(self, pos, hz, amp, queda, lado=0, desliza=0, cor=.19, beat=True):
        u = np.arange(ix(queda*5.8))/sr
        p = tau*(hz*u+desliza*.023*(1-np.exp(-u/.023)))
        x = np.sin(p) + cor*np.sin(2*p) + cor**2*np.sin(3*p)
        x *= curva(u,0,.0017)*np.exp(-u/queda)
        self.colocar(pos,x,amp,lado,beat)

    def ar(self, pos, dur, faixa, amp, lado=0, macio=False, beat=False):
        u = np.arange(ix(dur))/sr
        v = filtro(self.rng.normal(size=len(u)),faixa)
        env = np.sin(math.pi*u/dur)**2.2 if macio else curva(u,0,.0007)*np.exp(-u/(.15*dur))
        self.colocar(pos, v*env/v.std(),amp,lado,beat)

    def toque(self, pos, nivel=1):
        self.nota(pos,61,.106*nivel,.087,0,117,.34)
        self.nota(pos+.014,120,.072*nivel,.115,0,24,.23)
        self.ar(pos,.049,(1000,3400),.017*nivel,beat=True)

    def estalo(self, pos, nivel, lado, volta=False):
        # Golpe da capa, ressonância do corpo e clique da lâmina.
        self.ar(pos,.084,(2350,9500),.043*nivel,lado)
        self.nota(pos+.002,1330 if volta else 950,.047*nivel,.012,lado,308,.21,False)
        self.ar(pos+.008,.059,(460,2150),.065*nivel,lado)
        self.nota(pos+.011,528 if volta else 286,.078*nivel,.025,lado,80,.31,False)
        self.nota(pos+.019,1820,.012*nivel,.046,lado,26,.13,False)

    def arranjo(self, nome, m):
        # A cadência de três notas usa a família de frequências da batida da D.
        for i,hz in enumerate([360,540,720]):
            self.nota(m['assinar']+.121*i,hz,.035-.003*i,.112+.03*i,(-1+i)*.23,-27,.24)
        self.ar(m['convite']-.235,.265,(260,2500),.014 if nome=='click' else .023,.16,True)
        self.toque(.018,.92)
        self.toque(m['convite'],.72)
        self.toque(m['assinar'],.94)
        for i,pos in enumerate([.06,.288,.522,.762,1.28,1.725,1.96]):
            self.ar(pos,.081,(5300,11300),.012*(-.21*(i%2)+1),(-1)**i*.28,beat=True)
        if nome=='curious':
            self.toque(m['foco'],.56)
            self.ar(.052,.28,(490,2400),.021,-.27,True)
            self.nota(m['foco'],720,.031,.071,.13,-117,.19,False)
            for j in range(6):
                self.ar(m['obturador']-.115+j*.014,.044,(1620,6410),.018+.003*j,-.35+j*.08)
            self.estalo(m['obturador']-.011,.86,-.12)
            self.estalo(m['obturador']+.064,.47,.19,True)
            self.ar(1.12,.244,(1600,4900),.015,.27,True)
        elif nome=='click':
            for i,k in enumerate([m['clique'],m['assinar']]):
                self.ar(k-.16,.179,(370,2840),.020,-.21,True)
                self.estalo(k,1.34-i*.14,-.14+i*.28)
                self.estalo(m['soltar'] if i==0 else k+.151,.63,.24,True)
                self.nota(k+.156,1150,.014,.086,.1,28,.12,False)
                for j in range(4):
                    self.nota(k+.039*j+.033,720+180*j,.015,.021,-.4+j*.25,60,.19,False)
            self.toque(.493,.55)
            self.toque(m['clique'],.74)
        else:
            for i in range(10):
                k=.065+i*.202
                self.estalo(k,.42,(-1)**i*.28,i%2==0)
            self.toque(m['chip'],.83)
            self.ar(m['chip']-.162,.25,(172,1890),.026,-.31,True)
            self.estalo(m['chip'],.62,.15)
            self.estalo(m['parar'],.64,.1,True)
        for i in range(2):
            # Reflexão de sala curta nos objetos, com a voz seca no centro.
            ir = self.rng.normal(size=ix(.26))
            u = np.arange(len(ir))/sr
            ir = filtro(ir,4900,'lowpass')*np.exp(-u/.057)*curva(u,0,.018)
            wet = fftconvolve(self.fx[:,i],ir/np.linalg.norm(ir))[:n]
            self.fx[:,i] += .14*wet

    def mixar(self, op):
        voz = leitura(op)
        curva_fim = 1-curva(t,t[-1]-.125,t[-1]-.013)
        base = 1-.32*np.minimum(1,pico(voz,.065,.095)/.094)
        efeitos = self.fx*(curva_fim*base*1.09)[:,None]
        musica = self.beat*(curva_fim*base*1.19)[:,None]
        voz *= curva(t,0,.006)*(1-curva(t,t[-1]-.031,t[-1]-.01))
        final = voz[:,None]+musica+efeitos
        ganho = 10**((-16.85-medida(final)[0])/20)
        controle = pico(np.max(abs(final),axis=1),.007,.011)
        auto = ganho/np.maximum(1,controle*ganho/.714)
        trilhas = {'voz':voz*auto,'efeitos':efeitos*auto[:,None],'batida':musica*auto[:,None]}
        final = trilhas['voz'][:,None]+trilhas['efeitos']+trilhas['batida']
        vol,tp = medida(final)
        print(op['id'],vol,'LUFS',tp,'dBTP', 'voz',medida(trilhas['voz'])[0], 'fundo',medida(trilhas['batida']+trilhas['efeitos'])[0])
        assert -17.5<=vol<=-16 and tp < -1.25
        assert np.corrcoef(final.T)[0,1]>.94
        for camada,x in {**trilhas,'mix':final}.items():
            wavfile.write(cache/(op['id']+'-'+camada+'.wav'),sr,x.astype('float32'))


if __name__=='__main__':
    for i,op in enumerate(cfg['opcoes']):
        p = Som(16122026+i)
        p.arranjo(op['id'],{k:v/cfg['fps'] for k,v in op['marcas'].items()})
        p.mixar(op)
