"""Duas mixagens e um teste de interferência. B e D compartilham o áudio."""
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
out = base.parents[1] / '.cache/threedim' / cfg['id']
out.mkdir(exist_ok=True, parents=True)
sr = 48000
n = sr * cfg['quadros'] // cfg['fps']
t = np.arange(n) / sr
tau = math.tau
hz = cfg['tomHz']


def ix(s):
    return round(s * sr)


def suavizar(x, a, b):
    p = np.clip((x-a)/(b-a), 0, 1)
    return p*p*(3-2*p)


def curva(table, col):
    y = np.full(n, float(table[0][col]))
    for a, b in zip(table, table[1:]):
        if b[col] != a[col]:
            y += (b[col]-a[col]) * suavizar(t, a[0], b[0])
    return y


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
    raw = sp.check_output(['ffmpeg', '-v', 'error', '-i', str(base / 'tomada/voz.mp3'),
                           '-ar', str(sr), '-ac', '1', '-f', 'f32le', '-'])
    original = np.frombuffer(raw, '<f4').astype(float)
    voz = np.zeros(n)
    cortes = cfg['voz'] + [{'corte': len(original) / sr}]
    for c, prox in zip(cortes, cortes[1:]):
        src = original[ix(c['corte']):ix(prox['corte'])].copy()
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


voz = locucao()
duck = 1 - .34 * np.minimum(1, envelope(voz, .09, .15)/.095)
# A mesma senoide é invertida amostra por amostra. Não há automação de volume
# sobre o resultado da soma. As duas fontes seguem ativas nas duas pausas.
osc = np.sin(tau*hz*t) * .098 * suavizar(t, 0, .022)
a = curva(cfg['onda'], 1) * osc
b = curva(cfg['onda'], 2) * -osc
soma = a+b
for ini, fim in [(4.50, 7.25), (14.57, 17.97)]:
    trecho = slice(ix(ini), ix(fim))
    assert np.max(np.abs(soma[trecho])) < 1e-12
    assert np.sqrt(np.mean(a[trecho]**2)) > .06
salvar('liam', voz)
salvar('tom', a)
salvar('inverso', b)


class Pistas:
    def __init__(self, indice):
        self.rng = np.random.default_rng(20261216 + indice)
        self.fx = np.zeros((n, 2))
        self.trilha = np.zeros_like(self.fx)

    def colocar(self, start, wave, ganho, pan=0, musica=False):
        i = ix(start)
        j = np.arange(len(wave))/sr
        w = wave * (1-suavizar(j, j[-1]-.018, j[-1]))
        # Lei de potência constante, sem separar as senoides de demonstração.
        s = np.array([math.sqrt(1-pan), math.sqrt(1+pan)])
        (self.trilha if musica else self.fx)[i:i+len(w)] += w[:n-i,None]*s*ganho

    def som(self, start, d, f, ganho, pan=0, ataque=.003, queda=.1, timbre=.2,
            slide=0, musica=False):
        x = np.arange(ix(d))/sr
        phase = tau*(f*x + slide*.024*(1-np.exp(-x/.024)))
        y = np.sin(phase) + timbre*np.sin(2*phase) + timbre**2*np.sin(3*phase)
        self.colocar(start, y*suavizar(x, 0, ataque)*np.exp(-x/queda), ganho, pan, musica)

    def ar(self, pos, d, ganho, lo, hi, pan=0, seco=False):
        x = np.arange(ix(d))/sr
        y = filtro(self.rng.normal(size=len(x)), (lo,hi), 'bandpass')
        env = (np.exp(-x/(d*.135))*suavizar(x, 0, .001) if seco else np.sin(math.pi*x/d)**2.8)
        self.colocar(pos, y*env/np.std(y), ganho, pan)

    def tecla(self, pos, pan=0, nivel=1):
        self.ar(pos, .084, .033*nivel, 1200, 6800, pan, True)
        self.som(pos, .11, 680, .041*nivel, pan, .0008, .018, .26, 620)
        self.som(pos+.016, .125, 272, .044*nivel, pan, .001, .024, .41, 45)

    def pulso(self, pos, nivel=1):
        self.som(pos,.39,61,.146*nivel,0,.001,.091,.38,127,True)
        self.ar(pos,.051,.023*nivel,1100,3700,0,True)

    def cauda(self, tempo, nivel):
        # Uma resposta estéreo curta criada para cada arranjo.
        x = np.arange(ix(tempo))/sr
        for i in range(2):
            y = filtro(self.rng.normal(size=len(x)), 4500)
            y *= np.exp(-x/(tempo*.217))*suavizar(x, 0, .023)
            wet = fftconvolve(self.fx[:,i]+self.trilha[:,i],y/np.linalg.norm(y))[:n]
            self.trilha[:,i] += nivel*wet

    def mix(self, v, f, m):
        # Os movimentos param para que se possa ouvir o instante da anulação.
        espaco = 1-suavizar(t,4.23,4.46)+suavizar(t,5.27,5.56)
        espaco *= 1-suavizar(t,14.32,14.55)+suavizar(t,15.48,15.79)
        espaco *= 1-suavizar(t,17.84,17.999)
        fx = self.fx*(espaco*duck*f)[:,None]
        musica = self.trilha*(espaco*duck*m)[:,None]
        salvar(v+'-efeitos',fx)
        salvar(v+'-musica',musica)
        master = fx + musica + (soma+voz)[:,None]
        ganho = 10**((-15.8-lufs(master)[0])/20)
        master *= ganho
        ceiling = .735
        controle = envelope(np.max(abs(master),axis=1),.007,.011)
        master /= np.maximum(1, controle/ceiling)[:,None]
        assert abs(master).max()<.82
        nivel, pico = lufs(master)
        print(v, 'LUFS',nivel, 'dBTP',pico, 'correlação',round(np.corrcoef(master.T)[0,1],3))
        assert -17 <= nivel <= -14.7 and pico < -1.1
        salvar(v+'-mix',master)


# A · contatos, relés, varredura do traço e notas de vidro em resposta ao mic.
p = Pistas(1)
for s,pan,g in [(.15,-.24,1), (1.65,.1,.88), (2.62,-.3,.62), (3.32,-.1,.91),
                (3.81,.3,1.25), (5.53,0,1.2), (6.31,-.26,.73), (6.49,.28,.73),
                (7.28,-.4,.84),(7.85,-.16,.96),(9.51,.26,1.08),(10.55,-.27,1),
                (12.15,.22,.86),(13.52,-.11,1),(14.31,.11,1),(15.57,-.22,.75),
                (15.98,.22,.71),(17.55,0,.82)]:
    p.tecla(s,pan,g)
for s in (1.51,3.13,5.29,7.02,9.09,10.35,11.86,14.04,17.62):
    p.ar(s,.36,.022,320,3400,-.15)
for s, note in [(1.72,480),(2.62,720),(3.36,960),(5.6,360),(7.82,960),
                (8.12,1200),(9.56,480),(11.24,720),(12.16,540),(13.57,720),
                (14.35,480),(15.53,480),(15.94,720),(16.55,960)]:
    p.som(s,.71,note,.045,.18,.004,.125,.12,10)
    p.som(s,.59,note*.25,.064,0,.002,.15,.23,20,True)
for s in (1.67,3.32,5.55,9.50,12.12,15.66):
    p.pulso(s,.68)
for j in range(10):
    p.ar(8.48+.065*j,.047,.023,1350,4100,-.56+.104*j,True)
p.cauda(.37,.088)
p.mix('a',1,.82)

# B e D · golpes secos, recortes de ruído, pulso sincopado e baixo curto.
p = Pistas(2)
for s in (.03, .85, 1.67, 2.27, 3.23, 3.68, 4.03, 5.53, 6.45, 7.3, 8.1, 8.55,
          9.45,10.55,11.33,12.19,13.14,13.59,14.23,15.57,16.53,17.04):
    p.pulso(s,.96)
    p.som(s,.44,90 if s<9.4 else 120,.078,0,.006,.128,.27,22,True)
for s in (.59,1.38,2.06,2.94,3.85,5.96,6.94,7.79,8.97,10.09,10.92,11.69,12.69,13.97,15.98,16.86,17.55):
    for j in range(3):
        p.ar(s+.011*j,.116,.044-j*.004,740,4800,.13*(j-1),True)
    p.som(s,.16,175,.05,0,.002,.047,.49,108)
for s in (1.46,2.84,3.37,5.28,7.02,9.12,10.19,11.86,13.15,13.94,15.49,17.43):
    p.ar(s,.43,.037,200,2740,.22)
    p.som(s+.12,.24,149,.042,.3,.011,.065,.32,461)
for j,s in enumerate((.23,.44,1.89,2.7,3.27,3.49,3.69,5.61,6.15,6.36,7.51,8.77,
                      9.70,10.72,11.4,12.48,13.38,14.31,16.48,16.68,17.22)):
    p.ar(s,.102,.027,5300,11800,(-1)**j*.31,True)
for s in (3.85,5.53,9.45,13.52,15.65,17.04):
    for k,freq in enumerate((360,540,720)):
        p.som(s+k*.021,.30,freq,.029,.20*(k-1),.005,.087,.27,-41,True)
p.cauda(.34,.071)
p.mix('b',1,.92)
