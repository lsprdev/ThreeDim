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
estrutura = ler(base/'modelos.json')['parametros']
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
    from molecula import dados
    novo=dados()
    for chave in ('aneis','c','cc','ch'):
        assert json.loads(json.dumps(novo[chave]))==estrutura[chave]
    for nome,estado in estrutura['estados'].items():
        assert abs(sum(estado['prob'])-1)<1e-7
        assert abs(novo['estados'][nome]['energia']-estado['energia'])<1e-7
        assert np.allclose(novo['estados'][nome]['prob'],estado['prob'],rtol=0,atol=1e-7)
    print('Modelo do Blender confere com o cálculo local de 4 estados de 39 carbonos.')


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
    # Verificação no arquivo comprimido. Durante a troca entre os estados a câmera
    # fica travada no carbono central em (511,484), a 144 px por unidade.
    a=round(77.07*fps)
    n=round(80.6*fps)-a+1
    args=['-an','-ss',str(a/fps),'-frames:v',str(n),'-vf',
          'crop=700:540:160:284,scale=350:270:flags=area','-pix_fmt','rgb24','-f','rawvideo']
    recorte=np.frombuffer(decodificar(filme,*args),np.uint8).reshape(n,270,350,3)
    def cor(i,r=8):
        u,v=estrutura['c'][i]
        x=round((511+u*144-160)/2)
        y=round((484+(4.586-v)*144-284)/2)
        return recorte[:,y-r:y+r+1,x-r:x+r+1,:].mean(axis=(1,2))
    topo=cor(0)
    galhos=np.stack([cor(2,12),cor(4,12)])
    v1=(round(78.66*fps)-a)
    v2=(round(79.58*fps)-a)
    # O topo claro dá lugar ao carbono verde e há duas manchas vermelhas novas.
    assert topo[:v1].min()>180
    assert np.min(topo[v2:,1]-topo[v2:,0])>30
    assert np.max(topo[v2:].mean(axis=1))<154
    assert np.min(galhos[:,v2:,0]) > np.max(galhos[:,:v1,0])+65
    # Até o hidrogênio acima do carbono iluminado conserva a mesma posição.
    referencia=recorte[:,32:58,163:188,:]
    claro=referencia.min(axis=3)>139
    assert np.all(claro.sum(axis=(1,2))>98)
    print(f'Troca de energia em {n} quadros · topo RGB médio {np.round(topo[:v1].mean(axis=0)).astype(int)} e {np.round(topo[v2:].mean(axis=0)).astype(int)}')
    print('Canal vermelho nos dois ramos',np.round(galhos[:,:v1,0].mean(axis=1)).astype(int),
          'e',np.round(galhos[:,v2:,0].mean(axis=1)).astype(int))
    # No comparativo dos anéis, ambos os traçados têm os mesmos vértices.
    forma=decodificar(filme,'-an','-ss','52.05','-frames:v','1','-pix_fmt','rgb24','-f','rawvideo')
    rgb=np.frombuffer(forma,np.uint8).reshape(1920,1080,3).astype(np.int16)
    for centro in [298,724]:
        for j in [10,11]:
            for i in estrutura['aneis'][j]:
                u,v=estrutura['c'][i]
                x,y=round(centro+117*u),round(357-117*v)
                r,g,b=np.moveaxis(rgb[y-10:y+11,x-10:x+11],-1,0)
                # O lado compartilhado entre os dois polígonos fica verde no fim.
                if i in estrutura['aneis'][11]:
                    assert np.sum((g-r>65)&(b>126))>50
                else:
                    assert np.sum((r-b>70)&(g>108))>50
    print('Os dois troncos preservam os cinco e os seis vértices do modelo.')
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
        for nome, inicio, fim in [('Escolha',0,5.56),('Árvore',5.56,11.89),('Cartão',11.89,19.63),
                                  ('Laboratórios',19.63,28.35),('Escala',28.35,37.83),('Tronco',37.83,40.48),
                                  ('Força',40.48,52.48),('Corrente',52.48,63.57),('Cor',63.57,69.45),
                                  ('Brilho',69.45,73.04),('Estrela',73.04,82.2),('Cartão final',82.2,corte/fps)]:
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
