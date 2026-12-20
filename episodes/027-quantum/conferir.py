"""Auditoria da prévia horizontal a partir do MP4, incluindo leitura dos pixels."""
import hashlib
import json
import re
import subprocess as sp
from pathlib import Path

import numpy as np
from scipy.ndimage import find_objects, label
from scipy.io import wavfile

ep = Path(__file__).resolve().parent
cfg = json.loads((ep / 'abertura.json').read_text())
cache = ep.parents[1] / '.cache' / 'threedim' / cfg['id']
video = cache / 'preview.mp4'
registro = json.loads((cache / 'preview.json').read_text())
assert hashlib.sha256(video.read_bytes()).hexdigest() == registro['sha256']
fps, frames = cfg['fps'], cfg['quadros']
segundos = frames / fps
assert segundos == 147 and registro['seconds'] == segundos
probe = json.loads(sp.check_output(['ffprobe', '-v', 'error', '-count_frames',
                                   '-show_streams', '-of', 'json', str(video)]))
v, a = probe['streams']
assert (v['width'], v['height'], v['avg_frame_rate']) == (1920, 1080, '30/1')
assert (v['codec_name'], v['pix_fmt'], v['color_space']) == ('h264', 'yuv420p', 'bt709')
assert int(v['nb_read_frames']) == frames and float(v['duration']) == segundos
assert (a['codec_name'], a['channels'], a['sample_rate']) == ('aac', 2, '48000')
assert abs(float(a['duration']) - segundos) < .025
assert registro['medicao']['pico'] < -1 and -18 < registro['medicao']['lufs'] < -13

srt = (cache / 'preview.srt').read_text().strip().split('\n\n')
fala = ' '.join(' '.join(c.splitlines()[2:]) for c in srt)
assert fala == json.loads((ep / 'audio.json').read_text())['items'][0]['text']
assert len(srt) == 60 and len(fala.split()) == 345
fim = 0
for i, bloco in enumerate(srt):
    numero, intervalo, *linhas = bloco.splitlines()
    assert int(numero) == i + 1 and 1 <= len(linhas) <= 2
    assert all(len(s) <= 37 for s in linhas)
    h1, m1, s1, ms1, h2, m2, s2, ms2 = map(int, re.findall(r'\d+', intervalo))
    inicio = (3600 * h1 + 60 * m1 + s1) * 1000 + ms1
    assert inicio >= fim
    fim = (3600 * h2 + 60 * m2 + s2) * 1000 + ms2
    assert inicio + 590 <= fim <= segundos * 1000

# Verificar mono, canais independentes e relação com a montagem sem compressão.
audio = sp.check_output(['ffmpeg', '-v', 'error', '-nostdin', '-xerror', '-i', str(video),
                         '-vn', '-ac', '2', '-ar', '48000', '-f', 'f32le', '-'])
x = np.frombuffer(audio, '<f4').reshape(-1, 2)
assert np.isfinite(x).all() and abs(x).max() < 1
assert abs(len(x) - 48000 * segundos) < 1025
assert .001 < np.std(x[:, 0] - x[:, 1]) < .13
assert np.std(x.mean(axis=1)) > .02
sr, master = wavfile.read(cache / 'mix.wav', mmap=True)
assert sr == 48000 and master.shape == (48000 * segundos, 2)
cc = np.corrcoef(master[::16].mean(axis=1), x[:len(master):16].mean(axis=1))[0, 1]
assert cc > .986, cc
print('Áudio', registro['medicao'], 'correlação AAC × WAV em mono', round(float(cc), 5))


def quadro(t):
    raw = sp.check_output(['ffmpeg', '-nostdin', '-v', 'error', '-xerror',
                           '-ss', str(t), '-i', str(video), '-an', '-frames:v', '1',
                           '-vf', 'scale=960:540:flags=lanczos', '-pix_fmt', 'rgb24', '-f', 'rawvideo', '-'])
    return np.frombuffer(raw, 'u1').reshape(540, 960, 3)


def acesos(t, a, b):
    r, g, azul = quadro(t)[a:b].transpose(2, 0, 1)
    mascara = (r > 115) & (g > 141) & (azul < 99)
    ilhas, _ = label(mascara)
    return sorted(round((x.start + x.stop) * .5) for y, x in find_objects(ilhas)
                  if (x.stop - x.start) >= 18 and (y.stop - y.start) >= 17)


ab = acesos(16, 79, 252)
ac = acesos(33.93, 85, 247)
atomos = acesos(97.33, 181, 357)
print('Posições horizontais em 960 px', ab, ac, atomos)
assert len(ab) == len(ac) == 2 and len(atomos) == 4
assert abs(ab[0] - ac[0]) < 55 and ac[1] - ab[1] > 110
assert 1.53 < (ac[1] - ac[0]) / (ab[1] - ab[0]) < 2.34
assert max(np.diff(atomos)) < min(np.diff(atomos)) * 1.28

# Na aposta, medir as alturas no centro das duas barras, sem incluir os textos.
grafico = quadro(71.6)
alturas = []
for j in (310, 650):
    m = grafico[80:457, j - 12:j + 12, 1].mean(axis=1) > 106
    blocos = [sl.stop - sl.start for (sl,) in find_objects(label(m)[0])]
    alturas.append(max(blocos))
print('Barras do simulador em 960 px', alturas)
assert alturas[0] > 160 and alturas[1] > alturas[0]
assert abs(alturas[1] / alturas[0] - 507 / 493) < .011

# Revisão de continuidade. A saída é pequena e independe da taxa do monitor.
ff = sp.Popen(['ffmpeg', '-v', 'error', '-nostdin', '-xerror', '-i', str(video), '-an',
               '-vf', 'scale=160:90', '-f', 'rawvideo', '-pix_fmt', 'gray', '-'], stdout=sp.PIPE)
amostras = []
anterior = None
iguais = 0
for k in range(frames):
    raw = ff.stdout.read(14400)
    assert len(raw) == 14400
    if k < frames - 21:
        assert np.frombuffer(raw, 'u1').std() > 4.5, k
    iguais = iguais + 1 if raw == anterior else 0
    assert iguais < fps, k
    anterior = raw
assert ff.stdout.read() == b'' and ff.wait() == 0
print(frames, 'quadros,', len(cfg['planos']), 'planos e', len(srt), 'legendas conferidos.')
