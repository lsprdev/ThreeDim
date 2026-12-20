"""Confere o MP4 e suas legendas. Não gera mídia nem depende do serviço de voz."""
from pathlib import Path
import hashlib
import json
import re
import subprocess as sp

import numpy as np
from scipy.signal import correlate
from scipy.ndimage import binary_closing

base = Path(__file__).resolve().parent
raiz = base.parents[1]
canal = raiz / 'channels' / 'hightechinseconds'


def ler(path):
    return json.loads(path.read_text(encoding='utf-8'))


cfg = ler(base/'edicao.json')
estrutura = ler(base/'modelos.json')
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


def validar_modelo():
    assert estrutura['grupos'] == ['Prensa', 'Rolo', 'Lamina', 'Acao', 'Pilha']
    assert hashlib.sha256((base/estrutura['modelo']).read_bytes()).hexdigest() == estrutura['sha256']
    o = cfg['oferta']
    assert estrutura['instancias'] == 31 and o['porPilha'] == 100_000
    assert estrutura['instancias']*o['porPilha'] == o['acoes'] == 3_100_000
    assert o['precoCentavos']*o['acoes'] == o['bruto']*100 == 1_860_000_000
    assert o['comissaoCentavos']*o['acoes'] == 120_900_000
    assert o['precoCentavos']-o['comissaoCentavos'] == 561
    assert o['bruto']-o['liquidoEstimado'] == 2_200_000
    assert o['revendaHipotetica'] == 10
    print('Oferta e maços conferidos com o manifesto do Blender e os valores da ficha.')


def capturar(tempo):
    rgb = sp.check_output(['ffmpeg','-nostdin','-v','error','-xerror','-ss',str(tempo),
        '-i',filme,'-an','-frames:v','1','-pix_fmt','rgb24','-f','rawvideo','-'])
    return np.frombuffer(rgb,np.uint8).reshape(1920,1080,3).astype(np.int16).transpose(2,0,1)


def trechos(mask, largura):
    xs=np.flatnonzero(binary_closing(mask,[True]*4))
    return [(int(s[0]),int(s[-1])) for s in np.split(xs,np.where(np.diff(xs)>1)[0]+1) if len(s)>=largura]


def contagem():
    # Mede o papel claro no MP4. Independente das coordenadas de cada instância no player.
    for tempo in [41.87,42.28]:
        r,g,b=capturar(tempo)
        papel=((r>120)&(g>122)&(b>104))[460:910]
        fileiras=trechos(papel.sum(axis=1)>28,16)
        contagem=[len(trechos(papel[a:b+1].sum(axis=0)>4,32)) for a,b in fileiras]
        print(f'Pilhas em {tempo} s · {contagem}')
        assert contagem==[10,10,10,1]
    # A parte laranja já está solta. A rotação altera a largura aparente em cerca de 1 px.
    r,g,b=capturar(53.46)
    esq=((g>136)&(g-r>51)&(b>92))[663:763]
    dir=((r>200)&(r>g+57)&(g>b+34))[763:803,810:]
    a=int((esq.sum(axis=0)>51).sum())
    c=int((dir.sum(axis=0)>20).sum())
    print(f'Fita no corte · {a} px e {c} px · {100*c/(c+a):.2f}%')
    assert abs(a+c-773)<8 and abs(c/(a+c)-.39/6)<.005


def trajetos():
    # Centros de cor nas faixas da ação e do dinheiro, sem usar os tempos de animação.
    for inicio, fim in [(24.1,25.95),(62.93,70.5)]:
        xs=[]
        for tempo in [inicio, fim]:
            r,g,b=capturar(tempo)
            laranja=((r>200)&(r>g+57)&(g>b+34))[530:678]
            dinheiro=((g-r>56)&(g>141)&(b>124))[977:1111]
            x_acao=int(np.median(np.where(laranja.sum(axis=0)>25)[0]))
            x_valor=int(np.median(np.where(dinheiro.sum(axis=0)>6)[0]))
            xs.append((x_acao,x_valor))
        print(f'Troca entre {inicio} e {fim} s · posição da faixa e do dinheiro {xs}')
        assert xs[0][0]<310 and xs[0][1]>750
        assert xs[1][0]>830 and xs[1][1]<268
    def destaque(tempo):
        r,g,b=capturar(tempo)
        return int(((r>148)&(g>172)&(b<95))[753:852,418:606].sum())
    assert destaque(67.56)<60 and destaque(68.88)>950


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
    contagem()
    trajetos()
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
        for nome, inicio, fim in [('Abertura',0,8.85),('Empresa',8.85,17.06),('Oferta',17.06,23.76),
                                  ('Compra',23.76,28.87),('Escala',28.87,35.41),('Quantidade',35.41,42.91),
                                  ('Bruto',42.91,49.06),('Comissão',49.06,53.91),('Líquido',53.91,60.44),
                                  ('Revenda',60.44,67.88),('Resposta',67.88,71.03),('Retomada',71.03,corte/fps)]:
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
    validar_modelo()
    validar_legendas()
    validar_imagem()
    validar_som()
    recibo = ler(mix.parent/'final.json')
    assert recibo['episodio'] == cfg['id'] and recibo['final'] == escolha
    assert recibo['frames'] == quadros and recibo['corte'] == corte
    assert recibo['sha256'] == hashlib.sha256(filme.read_bytes()).hexdigest()
    print('SHA-256',recibo['sha256'])
