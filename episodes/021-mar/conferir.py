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
    # Após a separação, a posição do mesmo corpo avança em relação ao fundo.
    def detalhe(inicio, n, x, y, w, h):
        args=['-an','-ss',str(inicio),'-frames:v',str(n),'-vf',
              f'crop={w}:{h}:{x}:{y},scale={w//2}:{h//2}:flags=area','-pix_fmt','rgb24','-f','rawvideo']
        return np.frombuffer(decodificar(filme,*args),np.uint8).reshape(n,h//2,w//2,3)
    estagio = detalhe(34.95,68,180,432,760,680)
    r,g,b = np.moveaxis(estagio,-1,0)
    marcador=(r>129)&(g>160)&(g>r)&(b<102)
    assert (marcador.sum(axis=(1,2))>60).all()
    # O lado esquerdo do anel exclui a seta que cresce à direita.
    borda=np.array([np.nonzero(q)[1].min() for q in marcador])*2 + 180
    print('Primeiro estágio · borda esquerda do anel em',len(borda),'quadros ·',borda[0],'→',borda[-1],'px')
    assert borda[-1]-borda[0]>122 and np.min(np.diff(borda))>=-6
    # Em vistas de cima, a área de queda muda da posição laranja para a verde.
    def cor_no_anel(seg, x, y, raio, risco):
        trecho=detalhe(seg,1,x-136,y-136,272,272)[0].astype(float)
        r,g,b = np.moveaxis(trecho,-1,0)
        cor=(r>144)&(r>g+35)&(g>b+25) if risco else (g>154)&(g>r)&(b<96)
        yy,xx=np.mgrid[:136,:136]
        anel=(np.abs(np.hypot(xx-68,yy-68)*2-raio)<5)
        return np.count_nonzero(cor & anel)
    x,y=cfg['exemplo']['queda']
    dx,dy=cfg['exemplo']['deslocamento']
    laranja=cor_no_anel(41,x,y,cfg['exemplo']['raio'],True)
    verde=cor_no_anel(47,x+dx,y+dy,cfg['exemplo']['raio'],False)
    assert min(laranja,verde)>125
    print('Área de queda · amostras no perímetro em terra e no mar',laranja,verde)
    for item in ['capa','previa']:
        aux = filme.with_name(item+'.jpg')
        info = json.loads(sp.check_output(['ffprobe','-v','error','-show_streams','-of','json',aux]))
        v = info['streams'][0]
        assert (v['width'],v['height']) == ((1080,1920) if item=='capa' else (1206,1603))


def validar_arquivo():
    # Comparação das duas janelas de arquivo com a fonte original, após reenquadramento e H.264.
    for i, ficha in enumerate(cfg['arquivo']):
        imagem=raiz/'local'/cfg['id']/ficha['imagem']
        assert hashlib.sha256(imagem.read_bytes()).hexdigest()==ficha['sha256']
        w,h=(579,870) if i else (1763,965)
        src=np.frombuffer(decodificar(imagem,'-pix_fmt','rgb24','-f','rawvideo'),np.uint8).reshape(h,w,3)
        for seg in ([10.4,12.2] if i else [6.6,8.5]):
            a,b=(9.57,13.05) if i else (5.85,9.57)
            u=(seg-a)/(b-a)
            k=u*u*(3-2*u)
            sc=.855+.077*k if i else .805+.058*k
            xx=511-w*sc*(.5 if i else .467)
            yy=322+(-13-22*k if i else 701-h*sc)
            y,x=np.mgrid[352:961:3,281:742:3]
            amostra=src[((y+.5-yy)/sc).astype(int),((x+.5-xx)/sc).astype(int)]
            img=sp.check_output(['ffmpeg','-nostdin','-v','error','-ss',str(seg),'-i',filme,'-frames:v','1',
                                 '-pix_fmt','rgb24','-f','rawvideo','-'])
            obs=np.frombuffer(img,np.uint8).reshape(1920,1080,3)[y,x]
            corr=np.corrcoef(amostra.ravel(),obs.ravel())[0,1]
            print(f'Arquivo · {ficha["nome"]} aos {seg:g} s · correlação {corr:.5f}')
            assert corr>.975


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
        for nome, inicio, fim in [('Abertura',0,3.8),('Arquivo',5.8,12.3),('Órbita',21.9,24.2),
                                    ('Separação',32.8,37.2),('Rotas',40,46.05),('Convés',49.5,54.5),
                                    ('Decolagem',57.2,60.84),('Resposta',66.6,corte/fps)]:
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
    validar_arquivo()
    validar_som()
    recibo = ler(mix.parent/'final.json')
    assert recibo['episodio'] == cfg['id'] and recibo['final'] == escolha
    assert recibo['frames'] == quadros and recibo['corte'] == corte
    assert recibo['sha256'] == hashlib.sha256(filme.read_bytes()).hexdigest()
    print('SHA-256',recibo['sha256'])
