"""Som original da prévia. A tomada particular de Chris é a única entrada externa.
Rode com NumPy e SciPy. Não acessa a rede nem o adaptador de síntese.
"""
from pathlib import Path
import hashlib
import json
import math
import subprocess as sp
import tempfile
import time

import numpy as np
from scipy.signal import butter, sosfilt, oaconvolve
from scipy.ndimage import maximum_filter1d, uniform_filter1d
from scipy.io import wavfile

inicio = time.monotonic()
base = Path(__file__).resolve().parent
cfg = json.loads((base / 'abertura.json').read_text())
saida = base.parents[1] / '.cache' / 'threedim' / cfg['id']
saida.mkdir(exist_ok=True, parents=True)
sr, fps = 48000, cfg['fps']
fim = cfg['quadros'] / fps
n = cfg['quadros'] * sr // fps
tau = math.tau
rng = np.random.default_rng(20261220)
musica, efeitos, sala, mecanismo = (np.zeros((n, 2), np.float32) for _ in range(4))


def ix(s):
    return round(sr * s)


def tempo(s):
    return np.arange(ix(s)) / sr


def suave(t, a, b):
    u = np.clip((t - a) / (b - a), 0, 1)
    return u * u * (3 - 2 * u)


def filtrar(x, f, modo='lowpass', ordem=2):
    return sosfilt(butter(ordem, f, fs=sr, btype=modo, output='sos'), x, axis=0)


def energia(x, frente=.034, media=.06):
    p = np.abs(x) if x.ndim == 1 else np.max(np.abs(x), axis=1)
    pico = maximum_filter1d(p, ix(frente) * 2 + 1)
    return np.maximum(0, uniform_filter1d(pico, ix(media)))


def medir(a):
    r = sp.run(['ffmpeg', '-hide_banner', '-nostats', '-f', 'f32le', '-ar', str(sr),
                '-ac', str(a.ndim), '-i', '-', '-af', 'loudnorm=print_format=json',
                '-f', 'null', '-'], input=a.astype('<f4').tobytes(), stderr=sp.PIPE, check=True)
    dados, _ = json.JSONDecoder().raw_decode('{' + r.stderr.decode().rsplit('\n{', 1)[1])
    return float(dados['input_i']), float(dados['input_tp'])


def voz(nome=cfg['tomada'], pausas=cfg['pausas']):
    pasta = base / 'tomada'
    registros = json.loads((base / 'consumo.json').read_text())['tomadas']
    reg = next(r for r in registros if r['id'] == nome)
    mp3 = pasta / (nome + '.mp3')
    assert hashlib.sha256(mp3.read_bytes()).hexdigest() == reg['sha256']
    raw = sp.check_output(['ffmpeg', '-v', 'error', '-i', str(mp3),
                           '-ar', str(sr), '-ac', '1', '-f', 'f32le', '-'])
    x = np.frombuffer(raw, '<f4')
    saida = np.zeros(n, np.float32)
    pausas = pausas + [[len(x) / sr, 0]]
    shift = 0
    for (a, f), (b, _) in zip(pausas, pausas[1:]):
        # Abrir espaço só nos silêncios existentes. Nunca alterar a velocidade.
        if a:
            assert np.max(np.abs(x[ix(a - .004):ix(a + .004)])) < .011, a
        onda = x[ix(a):ix(b)].copy()
        fade = suave(tempo(.004), 0, .004)
        onda[:len(fade)] *= fade
        onda[-len(fade):] *= fade[::-1]
        shift += f * sr // fps
        assert ix(a) + shift + len(onda) < n
        saida[ix(a) + shift:ix(b) + shift] = onda
    y = filtrar(saida, 64, 'highpass')
    y += .09 * filtrar(y, [2100, 4020], 'bandpass')
    y /= np.maximum(1, energia(y, .014, .027) / .16) ** .57
    # A voz é central. O restante da sala e a trilha ocupam os lados.
    y *= .635 / np.max(np.abs(y))
    print('Voz', round(len(x) / sr, 3), 's +', round(shift / sr, 3), 's de pausas.')
    return y.astype(np.float32)


def por(pista, s, mono, ganho, pan=0):
    i = ix(s)
    assert i >= 0 and i < n
    y = mono[:n - i].copy()
    a = min(ix(.0009), len(y) // 3)
    b = min(ix(.008), len(y) // 3)
    y[:a] *= np.linspace(0, 1, a)
    y[-b:] *= np.linspace(1, 0, b)
    if isinstance(pan, tuple):
        p = np.linspace(*pan, len(y))
        bal = np.stack([1 - p, 1 + p], axis=1)
    else:
        bal = np.array([1 - pan, 1 + pan])
    pista[i:i + len(y)] += y[:, None] * ganho * np.sqrt(bal)


def f(nota):
    return 440 * 2 ** ((nota - 69) / 12)


def ar(pista, s, dur, faixa, ganho, pan=0, seco=0):
    t = tempo(dur)
    x = filtrar(rng.normal(size=len(t)), faixa, 'bandpass', 3)
    env = np.exp(-t / seco) if seco else np.sin(np.pi * t / dur) ** 2.2
    por(pista, s, x * env / x.std(), ganho, pan)


def nota(pista, s, hz, vol, cauda=.19, pan=0, ataque=.003, impulso=0, corpo=.19):
    t = tempo(cauda * 5.2 + ataque)
    p = tau * (hz * t + impulso * .021 * (1 - np.exp(-t / .021)))
    y = np.sin(p) + corpo * np.sin(2 * p) + corpo ** 2 * np.cos(3 * p)
    por(pista, s, y * np.exp(-t / cauda) * suave(t, 0, ataque), vol, pan)


def feltro(s, midi, gan, pan, cauda=.54):
    t = tempo(cauda * 5.3)
    h = f(midi)
    p = tau * h * t
    # Ataque curto de martelo, par de cordas e parciais levemente inarmônicos.
    y = .6 * np.sin(p) + .4 * np.sin(1.0021 * p)
    for m in range(2, 7):
        y += .69 ** m * np.exp(-t * 1.43 * m) * np.sin((m + .00049 * m * m) * p)
    por(musica, s, y * suave(t, 0, .012) * np.exp(-t / cauda), gan, pan)
    ar(musica, s, .042, (120, 2300), .124 * gan, pan, .011)


def almofada(s, fim, acorde, ganho):
    d = fim - s
    t = tempo(d)
    env = suave(t, 0, min(1.5, d * .31)) * (1 - suave(t, d * .64, d))
    for j, midi in enumerate(acorde):
        h = f(midi)
        p = tau * h * t
        y = np.sin(p + .14 * np.sin(t * 2.68)) + .38 * np.sin(1.003 * p + j)
        y += .26 * np.sin(2 * p + .34 * np.sin(1.6 * t + j))
        y += .073 * np.sin(3.0033 * p)
        pan = (-1) ** j * (.15 + j * .127)
        por(musica, s, y * env, ganho * (.7 ** j), pan)


def varrer(pista, s, dur, freq, ate, vol, pan=(-.4, .4)):
    t = tempo(dur)
    u = t / dur
    p = tau * (freq * t + .5 * (ate - freq) * t * u)
    y = np.sin(p) + .31 * np.cos(2 * p)
    por(pista, s, y * np.sin(math.pi * u) ** 1.97, vol, pan)


def clique(s, vol=1, pan=0, tom=1):
    nota(mecanismo, s, 961 * tom, .029 * vol, .015, pan, .0004, 544, .46)
    nota(mecanismo, s + .011, 427 * tom, .048 * vol, .019, pan, .001, 149, .26)
    ar(mecanismo, s, .049, (940, 6545), .037 * vol, pan, .01)


def retorno(s, midi, pan=0, ganho=1):
    nota(efeitos, s, f(midi), .033 * ganho, .22, pan, .003, 19)
    nota(efeitos, s + .006, f(midi + 12), .014 * ganho, .16, pan, .006)


def grave(s, vol):
    nota(efeitos, s, 47, .121 * vol, .25, 0, .004, 98, .29)
    ar(efeitos, s, .39, (74, 327), .034 * vol, 0, .061)


def trilha():
    # As quatro notas do leitor voltam na entrada da ótica, em outro registro.
    for a, b, notas, vol in [
        (0, 7.9, [38, 50, 57, 64], .012), (6.8, 14.91, [38, 53, 60, 64], .013),
        (13.14, 21.21, [34, 48, 57, 62], .012), (19.11, 27.5, [36, 50, 55, 64], .012),
        (25.1, 35.54, [38, 45, 53, 62], .014), (33.42, 41.3, [34, 50, 57, 60], .014),
        (39.71, 49.47, [33, 48, 52, 62], .011), (48.3, 57.1, [38, 45, 53, 64], .015),
        (55, 64.4, [36, 43, 52, 62], .013), (61.6, 71.6, [34, 41, 50, 57], .014),
        (73.85, 82.5, [38, 45, 53, 64], .014), (80.5, 90.3, [36, 43, 52, 62], .014),
        (87.94, 97.9, [31, 46, 53, 62], .016), (95.31, 106.83, [34, 50, 57, 60], .016),
        (105.85, 113.87, [26, 45, 50, 65], .026), (111.88, 118.73, [29, 48, 53, 64], .019),
        (115.99, 125.42, [34, 50, 57, 60], .017), (122.68, 132.97, [33, 48, 52, 60], .013),
        (130, 138.7, [31, 46, 53, 62], .013), (135.56, 142.73, [36, 48, 55, 64], .016),
        (140.27, 146.92, [38, 45, 53, 64], .018),
    ]:
        almofada(a, b, notas, vol)
    for s, mid, gain in [(.11, 50, .018), (4.78, 65, .028), (5.25, 64, .021),
                         (33, 69, .016), (38.71, 62, .016), (45.33, 65, .02),
                         (46.55, 64, .017), (49.78, 50, .028), (74.3, 62, .019),
                         (81.1, 60, .016), (87.9, 55, .023), (91.27, 62, .026),
                         (95.58, 69, .015), (102.27, 65, .018), (105.62, 64, .019),
                         (107.08, 50, .03), (107.25, 57, .019), (107.63, 65, .018),
                         (113.23, 64, .018), (116.7, 69, .022), (119.57, 67, .015),
                         (123.15, 65, .02), (126.6, 60, .018), (130.14, 64, .018),
                         (136.56, 55, .021), (143.83, 57, .02), (144.97, 62, .028)]:
        feltro(s, mid, gain, rng.uniform(-.36, .36), .91)
    for inicio, fim, pulso, baixos, ganho in [
        (8.02, 34.3, .619, [38, 34, 36, 38, 38, 34], .89),
        (49.81, 69.49, .617, [38, 38, 36, 34, 34], 1.),
        (74.25, 89.14, .61, [38, 38, 36, 36], .85),
        (107.07, 131.28, .722, [38, 29, 34, 33, 31], .79),
    ]:
        for j, s in enumerate(np.arange(inicio, fim, pulso / 2)):
            k = j % 16
            baixo = baixos[min(j // 16, len(baixos) - 1)]
            if k in [0, 6, 10]:
                nota(musica, s, f(baixo), ganho * (.026 if k == 0 else .013),
                     .19 if k == 0 else .117, 0, .004, 17, .34)
            if k in [3, 5, 11, 14]:
                m = [62, 69, 65, 64][[3, 5, 11, 14].index(k)]
                feltro(s, m, .009 * ganho * rng.uniform(.7, 1.23), (-1) ** j * .41, .19)
            if k in [2, 7, 9, 12]:
                ar(musica, s, .063, (920, 3060), .0035 * ganho, rng.uniform(-.48, .48), .012)



def foleys():
    # Vibração e aviso próprio de duas notas. Dois toques no tampo de borracha.
    for j, s in enumerate([.076, .234]):
        nota(mecanismo, s, 119, .064, .065, -.17, .006, 9, .55)
        ar(mecanismo, s, .128, (111, 746), .019, -.17)
        retorno(s + .103, [78, 81][j], -.12, .95)
    clique(2.49, .95, -.31)
    varrer(efeitos, 2.52, .73, 286, 651, .012)
    retorno(3.22, 74, .37, .71)
    ar(efeitos, 3.34, .61, (122, 1340), .011, .14)
    grave(3.69, .59)
    ar(efeitos, 7.57, .99, (210, 1771), .0095, (-.31, .29))
    grave(8.16, .47)
    for i in range(4):
        clique(8.37 + .081 * i, .42, -.35 + .21 * i, 1 + .14 * i)
    for s in [10.29, 12.65, 20.58, 26.93]:
        ar(mecanismo, s - .08, .23, (95, 723), .014, .09)
        nota(mecanismo, s, 149, .051, .062, .02, .001, 103, .34)
    for i in range(4):
        clique(12.66 + i * .121, .3, (i - 1.5) * .18, 1.16 + i * .02)
    for s, midi, pan in [(13.47, 62, -.37), (14.08, 65, -.12), (32.19, 69, .17)]:
        clique(s, .9, pan, 1.03)
        retorno(s + .026, midi, pan, .86)
    varrer(efeitos, 15.39, .75, 371, 212, .023, (-.37, -.12))
    nota(efeitos, 16.57, 146.83, .036, .174, -.32, .015, 42)
    for i, (s, m) in enumerate([(24.34, 62), (24.96, 69), (25.53, 65), (26.02, 64)]):
        clique(s, .58, (i - 1.5) * .21, .8)
        retorno(s, m, (i - 1.5) * .23, .43)
    clique(27.53, .96, .2)
    for k in (-1, 1):
        ar(mecanismo, 27.59, .94, (480, 4900), .0068, (.39 * k, -.39 * k))
        varrer(mecanismo, 27.59, 1.1, 326 + k * 119, 326 - k * 119, .015, (.37 * k, -.37 * k))
        pos = 28.765 + k * .038
        clique(pos, 1.22, .24 * k, 1. + k * .16)
        nota(mecanismo, pos, 188 + k * 18, .073, .052, -.26 * k, .002, 232)
    varrer(efeitos, 31.2, .88, 215, 440, .012)
    # Papel, lupa, lápis.
    for s, gain in [(34.48, 1), (34.69, .69), (38.57, .37)]:
        ar(mecanismo, s, .49, (375, 3410), .014 * gain, (-.37, .32))
        ar(mecanismo, s + .16, .18, (1740, 5930), .008 * gain, -.31)
    clique(42.11, .81, -.05, .65)
    for j in range(14):
        ar(mecanismo, 42.41 + j * .075, .093, (980, 7300), rng.uniform(.002, .006), .15 * math.sin(j / 2))
    retorno(43.65, 69, -.17, .65)
    varrer(efeitos, 45.33, .97, 269, 191, .014)
    # Teclas e confirmação. Nenhum disparo na linha do simulador após a resposta.
    ar(efeitos, 49.11, 1.16, (96, 1290), .015, (-.45, .37))
    grave(49.78, .58)
    for j, s in enumerate([53.41, 54.13, 55.87, 57.64, 58.64]):
        retorno(s, [62, 69, 65, 64, 60][j], -.35 + j * .16, .45)
    for j in range(14):
        s = 61.01 + .103 * j + rng.uniform(0, .049)
        clique(s, rng.uniform(.34, .69), rng.uniform(-.27, .12), rng.uniform(.68, 1.09))
        nota(mecanismo, s, 225, .013, .022, -.14, .001, 203)
    clique(62.5, .83, -.31)
    grave(63.61, .48)
    for j in range(2):
        varrer(efeitos, 64.5 + j * .48, 1.76, 135, 380 + j * 32, .009, (-.28 + j * .45, -.23 + j * .51))
        retorno(66.13 + j * .61, 62 + j * 7, -.32 + j * .64, .63)
    for j in range(3):
        clique(70.52 + 1.04 * j, .55, 0, 1.31)
    grave(73.62, .58)
    ar(efeitos, 73.59, .92, (130, 1470), .013, (.13, -.28))
    retorno(74.66, 74, -.2, .59)
    for s, pan in [(80.23, .19), (81.56, .31), (82.73, .3)]:
        clique(s, .88, pan, 1.22)
    retorno(82.8, 72, .31, .76)
    varrer(efeitos, 83.67, 1.36, 294, 523, .013, (-.24, .34))
    retorno(85.16, 74, .43, .53)
    # A volta às quatro posições abre o espaço estéreo do laboratório.
    grave(87.92, .64)
    for i, m in enumerate([62, 69, 65, 64]):
        retorno(89.59 + i * .27, m + 12, -.44 + i * .29, .45)
    ar(efeitos, 90.42, 1.52, (90, 1240), .016, (.19, -.27))
    grave(91.2, .79)
    for s in [92.46, 93.81]:
        clique(s, 1, 0, .61)
        nota(mecanismo, s, 134, .049, .11, .18, .006, 84, .66)
    ar(mecanismo, 92.34, 1.61, (136, 3110), .015, (-.08, .26))
    varrer(mecanismo, 92.44, 1.31, 82, 209, .018)
    for i, m in enumerate([62, 69, 65, 64]):
        retorno(93.34 + i * .136, m, -.49 + i * .28, .44)
    varrer(efeitos, 94.41, 1.93, 220, 880, .009)
    for s, m in [(101.73, 62), (102.48, 69), (105.92, 74)]:
        retorno(s, m, .19, .7)
    # De uma maquete à outra. O grave reforça o novo tamanho da máquina.
    ar(efeitos, 106.07, 1.74, (71, 1138), .019, (-.33, .25))
    grave(107.07, 1.04)
    nota(efeitos, 107.09, 293.67, .02, .89, .28, .031)
    nota(efeitos, 107.32, 440, .009, .79, -.23, .033)
    ar(mecanismo, 111.03, .64, (337, 2870), .008, (.27, -.22))
    retorno(113.93, 69, -.23, .56)
    varrer(efeitos, 115.87, 1.14, 414, 146.8, .021)
    clique(116.61, .94, -.04, .78)
    ar(mecanismo, 120.45, 1.11, (178, 3266), .014, (-.41, .4))
    ar(mecanismo, 121.53, .93, (750, 5830), .009, (-.41, .4))
    for j in range(11):
        clique(121.76 + j * .061, .21, -.37 + j * .07, 1.21 + .06 * j)
    ar(efeitos, 123.68, 1.45, (89, 920), .016, (.32, -.31))
    grave(124.78, .47)
    varrer(mecanismo, 126.39, 1.59, 146.83, 296, .015)
    retorno(127.95, 69, 0, .51)
    varrer(mecanismo, 129.55, 1.36, 299, 145, .014)
    clique(130.99, 1.09, 0, .76)
    grave(131.02, .44)
    for j, m in enumerate([57, 62, 65]):
        retorno(132.94 + j * .296, m, .29, .59)
    varrer(efeitos, 134.53, 1.32, 349, 330, .011)
    for j in range(4):
        varrer(efeitos, 136.91 + j * .631, .57, 147, 293.66, .011, (-.43, .33))
    retorno(140.32, 62, -.21, .69)
    retorno(141.91, 69, .17, .73)
    retorno(144.19, 62, .13, .56)
    retorno(144.91, 69, .23, .55)


def espaco():
    # Ar condicionado e eletrônica, sem pretensão de registrar o som de um laboratório.
    for a, b, v in [(0, 49.8, .49), (49.8, 71.8, .53), (73.76, 89.2, .56),
                    (89.2, 107.08, .86), (107.08, 116.62, 1.), (116.62, 132.3, .43),
                    (132.3, 146.88, .49)]:
        d = b - a
        t = tempo(d)
        e = suave(t, 0, .43) * (1 - suave(t, d - .76, d))
        for pan in (-.64, .64):
            x = filtrar(rng.normal(size=len(t)), [69, 627], 'bandpass')
            por(sala, a, x / x.std() * e, .0037 * v, pan)
        por(sala, a, np.cos(tau * 59.96 * t) * e, .005 * v)
    for s in np.arange(107.36, 116.04, .91):
        ar(sala, s, .61, (86, 450), .0066, -.3)
        nota(sala, s, 117, .009, .11, .18, .036, 13)


def cauda(onda, dur, ganho):
    for k in range(2):
        t = tempo(dur)
        ir = filtrar(rng.normal(size=len(t)), (176, 4100), 'bandpass')
        ir *= np.exp(-t * 6.1 / dur) * suave(t, .016, .052)
        ir /= np.linalg.norm(ir)
        onda[:, k] += ganho * oaconvolve(onda[:, k], ir.astype(np.float32))[:n]


def main():
    narra = voz()
    trilha()
    foleys()
    espaco()
    cauda(musica, 1.67, .24)
    cauda(efeitos, .94, .155)
    cauda(mecanismo, .39, .083)
    tb = np.arange(n, dtype=np.float32) / sr
    fala = suave(energia(narra, .051, .141), .021, .26)
    saida_final = 1 - suave(tb, 145.47, 146.99)
    musica[:] *= ((1 - .43 * fala) * saida_final * (1 - suave(tb, 69.42, 71.4)
                                                    + suave(tb, 73.84, 74.3)))[:, None]
    efeitos[:] *= ((1 - .23 * fala) * saida_final)[:, None]
    mecanismo[:] *= ((1 - .18 * fala) * saida_final)[:, None]
    master = narra[:, None] + musica + efeitos + sala + mecanismo
    master = filtrar(master, 28, 'highpass').astype(np.float32)
    ref, pico = medir(master)
    ganho = 10 ** (min(-15.6 - ref, -2.24 - pico) / 20)
    master *= ganho
    print('Master previsto', round(ref + 20 * math.log10(ganho), 2), 'LUFS,',
          round(pico + 20 * math.log10(ganho), 2), 'dBTP')
    assert np.isfinite(master).all() and np.max(np.abs(master)) < .99
    with tempfile.TemporaryDirectory(dir=saida, prefix='som-') as t:
        pasta = Path(t)
        for nome, som in [('voz', narra), ('mecanismo', mecanismo), ('trilha', musica),
                          ('efeitos', efeitos), ('ambiente', sala), ('mix', master)]:
            wavfile.write(pasta / (nome + '.wav'), sr, som.astype(np.float32))
        for p in pasta.glob('*.wav'):
            p.replace(saida / p.name)
    print('Som em', round(time.monotonic() - inicio, 2), 's')


if __name__ == '__main__':
    main()
