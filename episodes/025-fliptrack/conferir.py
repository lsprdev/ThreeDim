"""Confere o MP4 e suas legendas. Não gera mídia nem depende do serviço de voz."""
from pathlib import Path
import hashlib
import json
from tempfile import TemporaryDirectory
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
    assert hashlib.sha256((base/estrutura['modelo']).read_bytes()).hexdigest() == estrutura['sha256']
    assert estrutura['instancias'] == cfg['painel']['linhas'] * cfg['painel']['colunas'] == 450
    glb = (base/estrutura['modelo']).read_bytes()
    assert glb[:4] == b'glTF' and int.from_bytes(glb[8:12],'little') == len(glb)
    cena = json.loads(glb[20:20+int.from_bytes(glb[12:16],'little')])
    assert set(estrutura['grupos']) <= {n['name'] for n in cena['nodes']}
    assert 'Patrocinio_Neutro' in [n['name'] for n in cena['meshes']]
    for nome, valor in estrutura['originais'].items():
        arquivo = raiz/'local'/base.name/'originais'/(nome+'.stl')
        if arquivo.exists():
            assert hashlib.sha256(arquivo.read_bytes()).hexdigest() == valor
    print('Conferidos GLB, grupos e originais disponíveis.')


def capturar(tempo):
    rgb = sp.check_output(['ffmpeg','-nostdin','-v','error','-xerror','-ss',str(tempo),
        '-i',filme,'-an','-frames:v','1','-pix_fmt','rgb24','-f','rawvideo','-'])
    return np.frombuffer(rgb,np.uint8).reshape(1920,1080,3).astype(np.int16).transpose(2,0,1)


def trechos(mask, largura):
    xs=np.flatnonzero(binary_closing(mask,[True]*4))
    return [(int(s[0]),int(s[-1])) for s in np.split(xs,np.where(np.diff(xs)>1)[0]+1) if len(s)>=largura]


def amarelo(rgb):
    r,g,b=rgb
    return (r>130)&(g>160)&(b<94)


def contagem():
    # Máscara por cor na imagem comprimida. Comparação com o padrão das 450 casas.
    sinal=amarelo(capturar(623/fps))
    ys=np.rint(712+15.73*(np.arange(1,10)-5)).astype(int)
    xs=np.rint(481+15.96*(np.arange(1,51)-25.5)).astype(int)
    lido=[[sinal[y-2:y+3,x-2:x+3].mean()>.5 for x in xs] for y in ys]
    fonte=sp.check_output(['node','--input-type=module','-e',
        "import {pixel} from './mecanica.mjs';console.log(JSON.stringify(Array.from({length:9},(_,i)=>"+
        "Array.from({length:50},(_,j)=>pixel(j+1,i+1)))))"],cwd=base)
    assert np.array_equal(lido,json.loads(fonte))
    print('Matriz conferida no quadro 623 · 50 × 9 ·',np.sum(lido),'faces amarelas')
    r,g,b=capturar(1005/fps)
    cobre=((r>160)&(r>g+21)&(g>b+15))[320:1140,339:571]
    linhas=trechos(cobre.sum(axis=1)>21,15)
    assert len(linhas)==9,linhas
    print('Bobinas isoladas por cor no quadro 1005 ·',len(linhas))


def trajetos():
    # Amostras no último algarismo e na coluna vizinha. A perspectiva muda no plano final.
    ensaios=[(1239,484,520,105,103,'1000'),(1279,484,520,105,103,'1001'),
             (1798,590,495,106,104,'1010')]
    for n,x0,y0,dx,dy,linha in ensaios:
        sinal=amarelo(capturar(n/fps))
        linhas=[]
        for i in range(5):
            y=y0+dy*i
            linhas.append(''.join('1' if sinal[y-17:y+18,x-17:x+18].mean()>.58 else '0'
                                  for x in (x0+j*dx for j in range(4))))
        print(f'Quadro {n} · colunas 33–36 · ' + ' / '.join(linhas))
        assert linhas == ['1110',linha,'1110','1010','1110']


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
    with TemporaryDirectory(prefix='fliptrack-revisao-') as pasta:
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
    assert len(provas) == len(cfg['planos'])*3 == 84
    with TemporaryDirectory(prefix='fliptrack-ssim-') as tmp:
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
        for nome, inicio, fim in [('Pino',0,5.433),('Portão',5.433,12.433),('Autor',12.433,17.467),
                                  ('Modelo',17.467,20.8),('Hipótese',20.8,26.033),('Carro',26.033,30.033),
                                  ('Bobinas',30.033,36.2),('Linha',36.2,41.3),('Atraso',41.3,43.967),
                                  ('Disparo',43.967,47.4),('Corte',47.4,58.3),('Resposta',58.3,corte/fps)]:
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
