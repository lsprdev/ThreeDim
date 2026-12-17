"""Confere o MP4 e suas legendas. Não gera mídia nem depende do serviço de voz."""
from pathlib import Path
import hashlib
import json
import re
import subprocess as sp

import numpy as np
from scipy.signal import correlate

base = Path(__file__).resolve().parent
raiz = base.parents[1]
canal = raiz / 'channels' / 'hightechinseconds'


def ler(path):
    return json.loads(path.read_text(encoding='utf-8'))


cfg = ler(base/'edicao.json')
finais = ler(raiz/'episodes'/ler(canal/'canal.json')['motion']['endingProject']/'edicao.json')
escolha, = [r['final'] for r in ler(canal/'motion/rotacao.json') if r['episodio'] == cfg['id']]
cta, = [item for item in finais['opcoes'] if item['id'] == escolha]
filme = raiz/'exports'/cfg['id']/'reel.mp4'
mix = raiz/'.cache'/'threedim'/cfg['id']/'mix.wav'
convite = raiz/'exports'/finais['id']/(cta['arquivo']+'.mp4')
fps, sr = cfg['fps'], 48000
corte = cfg['finalizacao']['quadros']
quadros = corte + finais['quadros']
duracao = quadros / fps
assert fps == 30 and corte == cfg['quadros'] and 60 < duracao <= cfg['finalizacao']['limiteSegundos']
assert 0 < filme.stat().st_size < 100*1024**2


def decodificar(arq, *args):
    return sp.check_output(['ffmpeg', '-nostdin', '-v', 'error', '-xerror', '-i', arq, *args, '-'])


def validar_legendas():
    blocos = filme.with_suffix('.srt').read_text(encoding='utf-8').strip().split('\n\n')
    esperado = cfg['legendas'] + [[(corte+a)/fps, (corte+b)/fps, txt] for a,b,txt in cta['legendagem']]
    assert len(blocos) == len(esperado)
    final = 0
    for i, (bloco, (a,b,txt)) in enumerate(zip(blocos, esperado), 1):
        numero, faixa, texto = bloco.split('\n', 2)
        assert int(numero) == i and txt == texto and len(texto.splitlines()) <= 2
        h1,m1,s1,ms1,h2,m2,s2,ms2 = map(int, re.findall(r'\d+', faixa))
        ini = ((h1*60+m1)*60+s1)*1000+ms1
        fim = ((h2*60+m2)*60+s2)*1000+ms2
        assert final == ini == round(a*1000) and ini < fim == round(b*1000)
        final = fim
    assert final == round(duracao*1000)
    print(f'{len(blocos)} legendas até {final} ms · {cta["nome"]} a partir de {corte/fps:g} s')


def validar_imagem():
    dados = sp.check_output(['ffprobe','-v','error','-show_streams','-of','json',filme])
    video, audio = json.loads(dados)['streams']
    assert (video['width'],video['height']) == (1080,1920)
    assert video['codec_name'] == 'h264' and video['pix_fmt'] == 'yuv420p'
    assert all(video[k] == 'bt709' for k in ('color_space','color_transfer','color_primaries'))
    assert video['avg_frame_rate'] == f'{fps}/1' and float(video['duration']) == duracao
    assert int(video['nb_frames']) == quadros and float(video['start_time']) == 0
    assert audio['codec_name'] == 'aac' and audio['channels'] == 2 and int(audio['sample_rate']) == sr
    assert abs(float(audio['duration'])-duracao) < .024 and float(audio['start_time']) == 0
    pix = decodificar(filme,'-an','-vf','scale=90:160:flags=area','-pix_fmt','rgb24','-f','rawvideo')
    mini = np.frombuffer(pix,np.uint8).reshape(quadros,160,90,3)
    r,g,b = np.moveaxis(mini,-1,0)
    assert (np.sum(g>109,axis=(1,2))>6).all(), 'Quadro sem conteúdo'
    volt = 100*((r>=130)&(g>=165)&(g>r)&(b<95)).mean(axis=(1,2))
    print(f'{quadros} quadros · {duracao:.3f} s · {filme.stat().st_size/1024**2:.2f} MiB')
    print(f'Verde vivo em 90 × 160 · média {volt.mean():.2f}% · máximo {volt.max():.2f}%')
    # O bocal central deve estar aceso durante exatamente os 30 quadros do segundo pulso.
    a,b = (cfg['demonstracoes'][k] for k in ('pulsoInicio','pulsoFim'))
    brilho = g[a-2:b+2,46:69,33:53].mean(axis=(1,2))
    assert np.array_equal(np.where(brilho>120)[0],np.arange(2,32)), brilho


def amostras(arq):
    return np.frombuffer(decodificar(arq,'-vn','-ar',str(sr),'-ac','2','-f','f32le'),'<f4').reshape(-1,2)


def alinhamento(nome, recebido, referencia):
    assert len(recebido) == len(referencia)
    x = recebido.mean(axis=1)
    y = referencia.mean(axis=1)
    atraso = int(np.argmax(correlate(x,y,method='fft')))-len(y)+1
    corr = np.corrcoef(x,y)[0,1]
    print(f'{nome} · diferença {atraso} amostras · correlação {corr:.5f}')
    assert atraso == 0 and corr > .98


def validar_som():
    pcm = amostras(filme)[:quadros*sr//fps]
    assert len(pcm) == quadros*sr//fps and np.isfinite(pcm).all()
    mono = pcm.mean(axis=1)
    def nivel(a,b,onda=mono):
        secao = onda[round(a*sr):round(b*sr)].astype(float)
        return 10*np.log10(max(1e-12,np.mean(secao**2)))
    a,b,c,d = (cfg['demonstracoes'][k]/fps for k in ('primeiroCorte','segundoCorte','pulsoInicio','pulsoFim'))
    assert b-a == d-c == 1
    assert nivel(a+.15,b-.08,pcm[:,0]) > nivel(a+.15,b-.08,pcm[:,1])+4
    antes,durante,depois = nivel(a-.19,a-.015),nivel(a+.15,b-.08),nivel(b+.21,b+.39)
    print(f'Chamas em mono · antes {antes:.1f} · entre os cortes {durante:.1f} · depois {depois:.1f} dBFS')
    assert antes > durante+2 and durante > depois+10
    assert nivel(c+.18,d-.15) > max(nivel(c-.12,c-.01),nivel(d+.13,d+.28))+14
    emenda = corte*sr//fps
    if mix.is_file():
        ref = amostras(mix)
        for nome, inicio, fim in [('Cortes',a-.4,b+.4),('Pulso',c-.4,d+.4),('Resposta',70.8,corte/fps)]:
            janela = slice(round(inicio*sr),round(fim*sr))
            alinhamento(nome,pcm[janela],ref[janela])
    else:
        print('Sem mix temporário. Confira o alinhamento do corpo após mixar.py.')
    alinhamento('Chamada',pcm[emenda:],amostras(convite)[:len(pcm)-emenda])
    teste = sp.run(['ffmpeg','-hide_banner','-nostdin','-i',filme,'-vn','-af','loudnorm=print_format=json',
                    '-f','null','-'],check=True,stderr=sp.PIPE)
    dados,_ = json.JSONDecoder().raw_decode('{' + teste.stderr.decode().rsplit('\n{',1)[1])
    lufs,pico = float(dados['input_i']),float(dados['input_tp'])
    print(f'Áudio final · {lufs} LUFS · {pico} dBTP')
    assert -17 < lufs < -14 and pico <= -1


if __name__ == '__main__':
    validar_legendas()
    validar_imagem()
    validar_som()
    recibo = ler(mix.parent/'final.json')
    assert recibo['episodio'] == cfg['id'] and recibo['final'] == escolha
    assert recibo['frames'] == quadros and recibo['corte'] == corte
    assert recibo['sha256'] == hashlib.sha256(filme.read_bytes()).hexdigest()
    print('SHA-256',recibo['sha256'])
