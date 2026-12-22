"""Partitura e efeitos do relógio. Uma amostra a cada 1/48.000 s, 1.600 por quadro."""
import hashlib
import json
import math
from pathlib import Path
import subprocess as sp

import numpy as np
from scipy.io import wavfile
from scipy.ndimage import maximum_filter1d, uniform_filter1d
from scipy.signal import butter, sosfilt

base = Path(__file__).resolve().parent
out = base.parents[1] / '.cache' / 'threedim' / base.name
guia = base / 'edicao.json' if (base / 'tomada/tempos.json').exists() else out / 'guia.json'
cfg = json.loads(guia.read_text())
sr = 48_000
fps = cfg['fps']
n = cfg['quadros'] * sr // fps
dur = n / sr
t = np.arange(n) / sr
rng = np.random.default_rng(100822)
tau = math.tau
musica, mecanismo, efeitos = [np.zeros((n, 2)) for _ in range(3)]
eventos = []


def am(s):
    return round(s * sr)


def instante(i, q):
    cena = cfg['cenas'][i]
    return (cena['ini'] + q * (cena['fim'] - cena['ini'] - 1)) / fps


def fala(i):
    return cfg['legendas'][i][0]


def rampa(x, a, b):
    u = np.clip((x - a) / (b - a), 0, 1)
    return u*u*(3 - 2*u)


def filtro(x, hz, tipo='bandpass'):
    return sosfilt(butter(2, hz, fs=sr, btype=tipo, output='sos'), x, axis=0)


def picos(x, antes=.011, media=.020):
    valores = abs(x) if x.ndim == 1 else abs(x).max(axis=1)
    pico = maximum_filter1d(valores, am(antes)*2 + 1)
    return np.maximum(0, uniform_filter1d(pico, am(media)))


def nivel(x):
    dados = sp.run(['ffmpeg', '-nostdin', '-hide_banner', '-ar', str(sr), '-ac', str(x.ndim),
                    '-f', 'f32le', '-i', 'pipe:0', '-af', 'loudnorm=print_format=json', '-f', 'null', '-'],
                   input=x.astype('<f4').tobytes(), stderr=sp.PIPE, check=True)
    stats, _ = json.JSONDecoder().raw_decode('{' + dados.stderr.decode().rsplit('\n{', 1)[1])
    return {k: float(stats[c]) for k, c in [('lufs', 'input_i'), ('picoDbtp', 'input_tp')]}


def ajustar(x, alvo):
    return x * 10 ** ((alvo - nivel(x)['lufs']) / 20)


def gravar(nome, x):
    wavfile.write(out / (nome + '.wav'), sr, x.astype('float32'))


def colocar(pista, onde, som, ganho, pan=0):
    inicio = am(onde)
    a, b = max(0, inicio), min(inicio + len(som), n)
    if a >= b:
        return
    x = som[a-inicio:b-inicio] * ganho
    pista[a:b, 0] += x * math.sqrt(.5 - .5*pan)
    pista[a:b, 1] += x * math.sqrt(.5 + .5*pan)


def nota(pista, pos, midi, ganho, cauda, pan=0, ataque=.005, brilho=.3, salto=0, vidro=False):
    hz = 440 * 2 ** ((midi - 69) / 12)
    x = t[:am(6*cauda)]
    fase = tau * (hz*x + salto*.022*(1 - np.exp(-x/.022)))
    fm = brilho * np.sin(2*fase) * np.exp(-x / (.42*cauda))
    sinal = np.sin(fase + fm) + .21*np.sin(fase*2.002) * np.exp(-x/.10)
    if vidro:
        sinal += .25 * np.sin(fase*3.051) * np.exp(-x/.12) + .11 * np.sin(fase*5.019) * np.exp(-x/.055)
    env = rampa(x, 0, ataque) * np.exp(-x / cauda) * (1-rampa(x, 5.5*cauda, 6*cauda))
    colocar(pista, pos, sinal * env, ganho, pan)


def sopro(pista, pos, tempo, faixa, ganho, pan=0, seco=False):
    x = t[:am(tempo)] / tempo
    ruido = filtro(rng.normal(size=len(x)), faixa)
    ruido /= np.std(ruido)
    env = rampa(x, 0, .032)*np.exp(-6.4*x) if seco else np.sin(np.pi*x)**2
    colocar(pista, pos, ruido * env, ganho, pan)


def retorno(pista, intervalo, ganho):
    # Reflexos curtos e alternados para abrir a imagem. O centro fica livre para a fala.
    inicial = filtro(pista, (380, 5100))
    for i in [1, 2, 3]:
        d = am(i * intervalo)
        pista[d:] += inicial[:-d, ::-1 if i % 2 else 1] * ganho**i


def registrar(s, acao):
    eventos.append({'quadro': round(s * fps), 'evento': acao})


def botao(s, liga):
    registrar(s, 'Acender a luz traseira' if liga else 'Apagar a luz')
    for j, dx in enumerate([0, .041]):
        sopro(mecanismo, s+dx, .038, (2100, 9100), .059/(1+j), .14, True)
        nota(mecanismo, s+dx, (77 if liga else 70)-7*j, .102/(1+j), .015, .14, .0008, .25, 430)
        nota(mecanismo, s+dx, 50, .060/(1+j), .026, 0, .0006, .1, 170)


def reflexo(s, frio=False, escala=1):
    registrar(s, 'Luz transmitida' if frio else 'Luz refletida')
    for i, midi in enumerate([78, 81, 88] if frio else [74, 81, 86]):
        nota(efeitos, s + i*.074, midi, escala*.027*(1-.13*i), .28, -.2+.19*i, .011, .17, 0, True)
    sopro(efeitos, s-.13, .56, (3400, 9200), .0032 * escala, .12)


apagar = instante(5, .312)
acender = (fala(24)+.21 + fala(25)-.18)/2
desligar = fala(33) + .505*(dur-fala(33))


def partitura(inicio, fim, pular=0):
    # A cadência conclui no interruptor. O andamento se adapta à interpretação.
    compassos = round((fim-inicio)*114/240)
    batida = (fim - inicio) / (4*compassos)
    acordes = [(38, 57, 61, 64, 66), (42, 57, 61, 64, 69),
               (35, 57, 61, 62, 66), (31, 54, 57, 59, 62)]
    for c in range(compassos):
        a = inicio + 4*c*batida
        fim_frase = c == compassos-1
        baixo, *acorde = acordes[0 if pular and fim_frase else (c + pular) % 4]
        for j, midi in enumerate(acorde):
            nota(musica, a + .011*j, midi, .018, .87, (j-1.5)*.37, .061, .24)
        for j in ([0, 1.5, 3] if c%2 and not fim_frase else [0, 2.5]):
            nota(musica, a+j*batida, baixo + (12 if j == 3 else 0), .104 if j==0 else .077, .28, 0, .008, .4, 13)
        if not fim_frase:
            for j in ([0, 1.5, 2.75] if c%4==2 else [0, 2]):
                nota(musica, a+j*batida, 32, .144, .085, 0, .001, .08, 155)
                sopro(musica, a+j*batida, .038, (360, 1950), .018, 0, True)
            for j in [1, 3]:
                x = a+j*batida+.01
                sopro(musica, x, .147, (1200, 5220), .020, -.15, True)
                nota(musica, x, 58, .036, .043, -.15, .002, .42, 105)
            for j in range(8):
                x = a + (.5*j + .025*(j%2))*batida
                sopro(musica, x, .062 if j%4 != 3 else .129, (6200, 11300),
                      .005+.004*(j%2), (-1)**j*.31, True)
        # A mesma figura volta em outra inversão quando a tela acende.
        patron = [(0, 0), (.75, 2), (1.5, 3), (2.5, 1), (3.5, 2)]
        for j, (paso, k) in enumerate(patron):
            if (fim_frase and j > 1) or (c%2 and j in [0, 3]):
                continue
            m = acorde[(k+(1 if pular else 0))%4] + 12
            nota(musica, a + paso*batida, m, .021-.001*j, .163, .39*math.sin(paso*3.7+c), .006, .55)
    return round(60 / batida, 2)


def executar():
    andamentos = [partitura(.022, apagar), partitura(acender+.015, dur-.14, 2)]
    retorno(musica, .196, .22)
    # A sombra bloqueia a luz ambiente. A repetição usa o mesmo gesto estéreo.
    for i in [1, 8]:
        for a, b, pan in [(.19, .50, .43), (.753, .984, -.18)]:
            x, y = instante(i, a), instante(i, b)
            registrar((x+y)/2, 'Passagem da sombra')
            sopro(mecanismo, x, y-x, (195, 960), .014, pan)
            sopro(mecanismo, x+(y-x)*.33, (y-x)*.68, (1850, 4650), .0027, -pan*.41)
    reflexo(.32)
    sopro(mecanismo, .03, .82, (460, 1750), .013, .28)
    sopro(mecanismo, fala(6)-.12, 1.82, (240, 795), .016, -.12)
    nota(mecanismo, fala(6), 62, .027, .24, .14, .009, .32, 32, True)
    sopro(efeitos, fala(9)+.20, 2.72, (155, 1110), .014, -.13)
    for j, midi in enumerate([74, 78, 81, 85, 86]):
        nota(efeitos, fala(10)+j*.138, midi, .021, .077, -.41+.19*j, .002, .55, 18)
    sopro(efeitos, instante(3, .826), .94, (401, 2660), .005, .21)
    for j in [14, 15, 25, 26, 31, 32]:
        alto = j in [15, 26, 32]
        nota(efeitos, fala(j), 78 if alto else 69, .025, .19, .28 if alto else -.28, .015, .36, 0, True)
    reflexo(fala(16)+.10, escala=.69)
    sopro(efeitos, apagar-.52, .6, (186, 1310), .017)
    botao(apagar, False)
    # O relógio segue ligado. Pulsos discretos ilustram a alimentação no escuro.
    for j in range(5):
        pos = fala(21) + .2 + j
        if pos > acender-.34:
            break
        nota(efeitos, pos, 47, .058, .123, 0, .02, .5, 47)
        nota(efeitos, pos+.053, 71, .013, .059, -.15, .004, .32)
    for j in range(3):
        nota(efeitos, fala(22)+.093*j, 74+j*2, .015, .116, .2, .004, .52)
    botao(acender, True)
    reflexo(acender+.052, True)
    reflexo(fala(27)+.027, True, .56)
    botao(desligar, False)
    reflexo(desligar+.05)
    retorno(efeitos, .174, .29)
    abafar = (1-rampa(t, apagar-.041, apagar+.056)) + rampa(t, acender-.055, acender+.070)
    musica[:] *= abafar[:, None]
    return andamentos


def locucao():
    voz = np.zeros(n)
    reg, = cfg['voz']
    assert reg['corte'] == 0
    src = base / 'tomada/voz.mp3'
    assert hashlib.sha256(src.read_bytes()).hexdigest() == reg['sha256']
    pcm = sp.check_output(['ffmpeg', '-v', 'error', '-i', str(src), '-ar', str(sr), '-ac', '1',
                           '-f', 'f32le', 'pipe:1'])
    original = np.frombuffer(pcm, '<f4').astype(float)
    borda = rampa(np.arange(am(.004)), 0, am(.004))
    original[:len(borda)] *= borda
    original[-len(borda):] *= borda[::-1]
    k = am(reg['deslocamento'])
    assert k + len(original) <= n
    voz[k:k+len(original)] = filtro(original, 70, 'highpass')
    voz /= np.maximum(1, picos(voz, .018, .032) / .185) ** .62
    return ajustar(voz, -18.9)


def mixar():
    bpm = executar()
    ensaio = bool(cfg.get('ensaio'))
    voz = None if ensaio else locucao()
    saida = np.zeros((n, 2))
    if voz is not None:
        gravar('fala', voz)
        saida += voz[:, None]
    locutor = 0 if voz is None else uniform_filter1d(rampa(picos(voz, .092, .051), .019, .089), am(.16))
    fade = rampa(t, 0, .012) * (1-rampa(t, dur-.35, dur-.022))
    camadas = [('musica', musica, -25.1, .38), ('mecanismo', mecanismo, -31.6, .18),
               ('efeitos', efeitos, -29.5, .21)]
    for nome, stem, alvo, reducao in camadas:
        x = ajustar(filtro(stem, 32, 'highpass'), alvo) * (fade * (1 - reducao * locutor))[:, None]
        gravar(nome, x)
        saida += x
    saida = ajustar(saida, -17.4 if ensaio else -15.65)
    saida /= np.maximum(1, picos(saida, .009, .015)[:, None] / .73)
    dado = nivel(saida)
    assert np.isfinite(saida).all() and dado['picoDbtp'] < -1.45 and -19 < dado['lufs'] < -14
    gravar('mix', saida)
    meta = {'guia': hashlib.sha256(guia.read_bytes()).hexdigest(), 'ensaio': ensaio, 'bpm': bpm,
            'amostras': n, 'hz': sr, 'canais': 2, **dado, 'eventos': sorted(eventos, key=lambda e: e['quadro'])}
    (out/'mix.json').write_text(json.dumps(meta, ensure_ascii=False, indent=2)+'\n')
    print('Prévia' if ensaio else 'Liam', dur, 'segundos', dado, 'andamentos', bpm, 'bpm')


if __name__ == '__main__':
    mixar()
