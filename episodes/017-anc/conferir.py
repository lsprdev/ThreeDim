"""Auditoria dos três MP4, com referência das pistas antes da limpeza do cache."""
from pathlib import Path
from hashlib import sha256
import json
import re
import subprocess as sp
import numpy as np
from scipy.io import wavfile
from scipy.signal import correlate

base = Path(__file__).resolve().parent
spec = json.loads((base / 'edicao.json').read_text())
raiz = base.parents[1]
pasta = raiz / 'exports' / spec['id']
cache = raiz / '.cache/threedim' / spec['id']
fps, frames = spec['fps'], spec['quadros']
sr = 48000
dur = frames / fps
assert dur <= 20
texto = json.loads((base / 'audio.json').read_text())['items'][0]['text']
assert texto == ' '.join(' '.join(b.splitlines()[2:]) for b in
                          (base / 'legendas.srt').read_text().strip().split('\n\n'))
assert set(spec['versoes']) == {'a','b','d'}


def db(x):
    return 20*np.log10(max(float(x), 1e-10))


def ler(caminho, *args):
    return sp.check_output(['ffmpeg', '-v', 'error', '-xerror', '-nostdin', '-i', str(caminho), *args, '-'])


def revisar(v, nome):
    filme = pasta / (nome+'.mp4')
    assert 0 < filme.stat().st_size < 100*1024**2
    probe = sp.check_output(['ffprobe', '-v', 'error', '-show_streams', '-of', 'json', filme])
    video, audio = json.loads(probe)['streams']
    assert video['codec_name'] == 'h264' and video['pix_fmt'] == 'yuv420p'
    assert video['avg_frame_rate'] == f'{fps}/1' and float(video['duration']) == dur
    assert (video['width'], video['height']) == (1080, 1920)
    assert all(video[k] == 'bt709' for k in ('color_space', 'color_transfer', 'color_primaries'))
    assert audio['codec_name'] == 'aac' and int(audio['sample_rate']) == sr and audio['channels'] == 2
    assert abs(float(audio['duration'])-dur) < .024
    # Uma mesma amostragem nos três cortes mede área de verde vivo por quadro.
    mini = np.frombuffer(ler(filme, '-an', '-vf', 'scale=180:320:flags=area', '-pix_fmt','rgb24',
                             '-f','rawvideo'), np.uint8).reshape(-1,320,180,3)
    r,g,b = np.moveaxis(mini,3,0)
    assert len(mini) == frames and np.all(np.sum(g > 109, axis=(1,2)) > 25)
    volt = 100*((r>=130) & (g>=165) & (g>r) & (b<95)).mean(axis=(1,2))
    print(f'{v.upper()} · área verde viva · média {volt.mean():.2f}% · máximo {volt.max():.2f}%')
    if v=='d':
        assert volt.max()<5, 'Apenas pequenos acentos em Volt na versão D'
    pcm = np.frombuffer(ler(filme, '-vn', '-f', 'f32le'), '<f4').reshape(-1,2)
    mono = pcm.mean(axis=1)[:int(dur*sr)]
    assert len(mono) == sr*dur
    # O sinal das duas pistas deve chegar a zero também depois de AAC e soma mono.
    def nivel(a,b):
        y = mono[round(a*sr):round(b*sr)]
        return db(np.sqrt(np.mean(y.astype(float)**2)))
    pausas = [nivel(4.63,5.20), nivel(14.78,15.37)]
    assert max(pausas)<-60
    tempo = np.arange(len(mono))/sr
    dft = np.fft.rfft(mono[:round(.35*sr)]*np.hanning(round(.35*sr)))
    tom = np.argmax(abs(dft))/.35
    assert abs(tom-spec['tomHz'])<.01
    sinal = abs(np.mean(mono[:sr//4]*np.exp(-2j*np.pi*tempo[:sr//4]*tom)))*2
    assert db(sinal)>-32
    mix = cache / (('b' if v=='d' else v)+'-mix.wav')
    if mix.is_file():
        freq, ref = wavfile.read(mix)
        assert freq == sr
        dif = np.argmax(correlate(mono, ref.mean(axis=1), method='fft'))+1-len(mono)
        assert abs(dif) < 2
        print('Deslocamento AAC', dif, 'amostras')
    rel = sp.run(['ffmpeg','-hide_banner','-nostdin','-i',filme,'-vn','-af',
                  'loudnorm=print_format=json','-f','null','-'],stderr=sp.PIPE,check=True)
    val = json.loads(re.search(r'\{\s*"input_i"[^}]+\}',rel.stderr.decode()).group())
    lufs,pico = float(val['input_i']),float(val['input_tp'])
    assert -17 <= lufs <= -14.7 and pico < -1.1
    print(nome,round(filme.stat().st_size/2**20,2),'MiB',lufs,'LUFS',pico,'dBTP',
          round(tom),'Hz', 'pausas', [round(d) for d in pausas],'dBFS',sha256(filme.read_bytes()).hexdigest()[:12])
    return sha256(ler(filme,'-map','0:a:0','-c:a','copy','-f','data')).hexdigest()


trilhas = {v:revisar(v,nome) for v,nome in spec['versoes'].items()}
assert trilhas['b'] == trilhas['d'] != trilhas['a']
print('AAC idêntico em B e D', trilhas['b'])
