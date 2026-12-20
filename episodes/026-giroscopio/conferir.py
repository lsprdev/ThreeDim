"""Confere o MP4 e suas legendas. Não gera mídia nem depende do serviço de voz."""
from pathlib import Path
import hashlib
import json
from tempfile import TemporaryDirectory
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
    assert hashlib.sha256((base/estrutura['modelo']).read_bytes()).hexdigest() == estrutura['sha256']
    assert len(estrutura['grupos']) == 12
    glb = (base/estrutura['modelo']).read_bytes()
    assert glb[:4] == b'glTF' and int.from_bytes(glb[8:12],'little') == len(glb)
    cena = json.loads(glb[20:20+int.from_bytes(glb[12:16],'little')])
    assert set(estrutura['grupos']) <= {n['name'] for n in cena['nodes']}
    placa, = [n for n in cena['meshes'] if n['name'] == 'Patrocinio_Neutro']
    assert 'TEXCOORD_0' in placa['primitives'][0]['attributes']
    assert {'Base', 'Massa', 'FlexuraX', 'FlexuraY', 'Moldura'} <= set(estrutura['grupos'])
    print('Conferidos GLB, grupos e UV da superfície neutra.')


def capturar(tempo):
    rgb = sp.check_output(['ffmpeg','-nostdin','-v','error','-xerror','-ss',str(tempo),
        '-i',filme,'-an','-frames:v','1','-pix_fmt','rgb24','-f','rawvideo','-'])
    return np.frombuffer(rgb,np.uint8).reshape(1920,1080,3).astype(np.int16).transpose(2,0,1)


def centro_cobre(frame,x1,x2,y1,y2):
    r,g,b=capturar(frame/fps)[:,y1:y2,x1:x2]
    y,x=np.nonzero((r>175)&(r-g>50)&(g-b>15)&(b<147))
    assert len(x)>4500
    return int(np.median(x))+x1,int(np.median(y))+y1


def trajetorias():
    # Leia a ficha real do filme, separando-a das marcas laranja no anel externo.
    x,y=centro_cobre(551,665,875,570,870)
    u,v=centro_cobre(686,490,725,860,1090)
    xf,yf=centro_cobre(713,490,725,860,1090)
    assert 780<x<815 and abs(y-721)<=4
    assert 581<u<610 and 989<v<1010
    assert abs(xf-u)<4 and abs(yf-v)<4
    print('Ficha · câmera fixa', (x,y), '· móvel', (u,v), '· comparação', (xf,yf))
    # Desvio transversal da massa quando o arraste muda de sentido.
    xd,yd=centro_cobre(1100,295,723,514,1063)
    xe,ye=centro_cobre(1144,295,723,514,1063)
    assert abs(xd-xe)<9 and yd-ye>54
    # Mesma passagem para a direita. Quanto mais rápida a volta, maior a amplitude.
    alturas=[centro_cobre(i,310,708,494,799)[1] for i in (1401,1461,1554)]
    lento,rapido,invertido=alturas
    assert invertido+50<635<lento<rapido-38
    print('Massa em Y · direita e esquerda',yd,ye,'· dente em Y · lento, rápido e inverso',alturas)
    barras=[]
    for f in (1401,1461):
        r,g,b=capturar(f/fps)[:,1021:1049,:]
        a=((r>150)&(g>170)&(b<96))[:,181:452]
        c=((r<178)&(g>151)&(b>164))[:,617:888]
        barras.append(tuple(int(np.median(m.sum(axis=1))) for m in (a,c)))
    (al,bl),(ar,br)=barras
    assert 0<ar<al<bl<br
    print('Larguras das cargas A e B · lento e rápido',barras)


def curvas():
    # A curva amarela deve estar acima da origem na ida e abaixo na volta.
    leituras=[]
    for f,meio in [(99,959),(1781,915)]:
        r,g,b=capturar(f/fps)
        curva=(r>142)&(g>180)&(g>r)&(b<102)
        y,x=np.nonzero(curva[meio-50:meio+51,552:899])
        assert len(x)>1300
        # Ao destacar o valor, a caixa inteira ganha escala. Meça a linha
        # de repouso na própria curva, à esquerda do início da rotação.
        origem=np.median(y[x<28])
        final=np.median(y[x>315])
        assert abs(origem-50)<6 and abs(final-origem)<1.5
        pulso=np.median(y[(x>124)&(x<168)])-origem
        leituras.append(round(float(pulso),1))
    assert leituras[0]<-31 and leituras[1]>28
    print('Curvas em relação ao zero, em pixels de tela',leituras)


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


def conferir_vertical(recibo):
    # O revisor de Reels lê o formato geral da plataforma. Traduz apenas os nomes,
    # as unidades e os caminhos do HTIS fora da árvore de trabalho, sem alterar o recibo.
    dados = ler(canal/'canal.json')['formats'][cfg['format']]
    inicio = [int(np.ceil(a*fps)) for a,_ in cfg['planos']] + [recibo['corte']]
    doc = {**recibo,'episode': recibo['episodio'], 'seconds': recibo['frames']/recibo['fps'],
           'cuts':[{'frame':i} for i in inicio],
           'format':{'width':dados['width'],'height':dados['height'],'fps':recibo['fps']}}
    with TemporaryDirectory(prefix='giroscopio-revisao-') as pasta:
        raiz_tmp = Path(pasta)
        ep = raiz_tmp/'episodes'/base.name
        meta = raiz_tmp/'.cache'/'threedim'/base.name
        ep.mkdir(parents=True)
        meta.mkdir(parents=True)
        (meta/'final.json').write_text(json.dumps(doc))
        (ep/'legendas.srt').symlink_to(filme.with_suffix('.srt'))
        (ep/'descricao.txt').symlink_to(base/'descricao.txt')
        (raiz_tmp/'exports').symlink_to(raiz/'exports',target_is_directory=True)
        sp.run(['node',raiz/'.agents/skills/threedim-reels/scripts/revisar.mjs',
                base.name,'--sem-patrocinio'],check=True,cwd=pasta)


def fidelidade():
    pasta = mix.parent/'planos'
    if not pasta.is_dir():
        return
    provas = sorted(int(p.stem) for p in pasta.glob('*.png'))
    assert len(provas) == len(cfg['planos'])*3 == 90
    with TemporaryDirectory(prefix='giroscopio-ssim-') as tmp:
        selecao = '+'.join('eq(n,'+str(i)+')' for i in provas)
        filtro = (f"[0:v]select='{selecao}',setpts=N/({fps}*TB)[filme];"
                  f"[1:v]scale=out_color_matrix=bt709:in_range=full:out_range=tv,format=yuv420p[ref];"
                  "[filme][ref]ssim=stats_file=similaridade.txt")
        sp.run(['ffmpeg','-nostdin','-v','error','-xerror','-i',filme,'-framerate',str(fps),
                '-pattern_type','glob','-i',pasta/'*.png','-lavfi',filtro,'-an','-f','null','-'],
                cwd=tmp,check=True)
        texto=(Path(tmp)/'similaridade.txt').read_text()
        valores=np.array([float(x) for x in re.findall(r'All:([0-9.]+)',texto)])
        print(f'SSIM de {len(valores)} quadros · média {valores.mean():.6f} · mínimo {valores.min():.6f}')
        assert len(valores)==len(provas) and valores.min()>.95 and valores.mean()>.98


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
    assert volt.max() < 35 and volt.mean()<12
    trajetorias()
    curvas()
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
        for nome, inicio, fim in [('Abertura',0,4.533),('Ponte',4.533,9.3),('Sensor',9.3,13.667),
                                  ('Câmera fixa',13.667,18.4),('Disco',18.4,24.667),('Bloco',24.667,30.267),
                                  ('Desvio',30.267,38.867),('Dentes',38.867,45.9),('Carga',45.9,49.9),
                                  ('Inversão',49.9,53.033),('Repouso',53.033,57.733),('Resposta',57.733,corte/fps)]:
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
    conferir_vertical(recibo)
    fidelidade()
    print('SHA-256',recibo['sha256'])
