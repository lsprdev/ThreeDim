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
faixa = ler(canal/'canal.json')['formats'][cfg['format']]['targetSeconds']
assert fps == 30 and corte == cfg['quadros'] and faixa[0] <= duracao <= faixa[1]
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
    assert volt.max() < 5
    # Medir a abertura no filme entregue. O corpo e as asas prateadas ficam
    # fora da máscara verde e os textos estão acima e abaixo do recorte.
    def largura(seg):
        plano = mini[round(seg*fps),32:80]
        r,g,b = np.moveaxis(plano.astype(float),-1,0)
        y,x = np.nonzero((r>76)&(g>106)&(g>b*1.48)&(r>b*1.13))
        assert len(x)>10
        return int(x.max()-x.min()+1)*12
    larguras = [largura(s) for s in (50.84,51.23,51.55,52.16,53.43)]
    print('Extensão projetada da malha durante a abertura em px',larguras)
    assert larguras[-1] > 4*larguras[0] and larguras[-1] > 680
    assert larguras[0] <= larguras[1] < larguras[2] < larguras[3]
    # Mesmo detalhe à beira do rio. Cheia escura na simulação, azul na ilustração.
    def campo(seg):
        return mini[round(seg*fps),54:60,40:46,:].astype(float).mean(axis=(0,1))
    antes, depois, agua, nuvem = map(campo,[75.35,78.63,81.78,19.92])
    assert min(antes)>99 and max(depois)<32
    assert agua[2]-agua[0]>62 and min(nuvem)>133
    print('Campo antes, depois, em cores e sob nuvens · RGB',
          [s.round().astype(int).tolist() for s in (antes,depois,agua,nuvem)])
    # Seguir a ponta da vareta em torno do eixo no centro da tela, a cada quadro.
    # A coordenada procurada vem da rotação desenhada, a amostra vem do MP4.
    a=round(31.3*fps)
    n=round(33.3*fps)-a+1
    args=['-an','-ss',str(a/fps),'-frames:v',str(n),'-vf',
          'crop=800:470:110:474,scale=400:235:flags=area','-pix_fmt','rgb24','-f','rawvideo']
    recorte=np.frombuffer(decodificar(filme,*args),np.uint8).reshape(n,235,400,3)
    for j,plano in enumerate(recorte):
        p=min(1,max(0,((a+j)/fps-31.42)/(33.11-31.42)))
        angulo=.008+p*p*(3-2*p)*(np.pi-.146)
        x=round((202+310*np.cos(.008)+310*np.cos(angulo)-110)/2)
        y=round((567+310*np.sin(.008)+310*np.sin(angulo)-474)/2)
        r,g,b=np.moveaxis(plano[y-9:y+10,x-9:x+10],-1,0)
        assert np.sum((r>140)&(g>179)&(b<105))>=32, (a+j,x,y)
    print('Ponta da vareta acompanhada em',n,'quadros consecutivos')
    for item in ['capa','previa']:
        aux = filme.with_name(item+'.jpg')
        info = json.loads(sp.check_output(['ffprobe','-v','error','-show_streams','-of','json',aux]))
        v = info['streams'][0]
        assert (v['width'],v['height']) == ((1080,1920) if item=='capa' else (1206,1603))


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
    assert np.corrcoef(pcm.T)[0,1]>.86
    emenda = corte*sr//fps
    if mix.is_file():
        ref = amostras(mix)
        for nome, inicio, fim in [('Abertura',0,4),('Área',4,9.15),('Satélite',9.15,16.95),
                                  ('Vale',16.95,20.04),('Vareta',20.04,33.72),('Mecanismo',33.72,43.84),
                                  ('Kinetica-1',43.84,49.54),('Órbita',49.54,57.86),('Radar',57.86,68.47),
                                  ('Água',68.47,73.72),('Cheia',73.72,corte/fps)]:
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
