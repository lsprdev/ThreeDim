"""Confere imagem, SRT e som no arquivo codificado. Não faz chamadas externas."""
from pathlib import Path
import hashlib
import json
import re
import subprocess as sp
import sys
from tempfile import TemporaryDirectory

import numpy as np

base = Path(__file__).resolve().parent
raiz = base.parents[1]
cache = raiz / '.cache' / 'threedim' / base.name
canal = raiz / 'channels' / 'hightechinseconds'
assert sys.argv[1:] in [['--previa'], ['--final']], 'Use --previa ou --final.'
previa = sys.argv[1] == '--previa'
filme = cache / 'preview.mp4' if previa else raiz / 'exports' / base.name / 'reel.mp4'


def ler(arq):
    return json.loads(arq.read_text())


def sha(arq):
    return hashlib.sha256(arq.read_bytes()).hexdigest()


meta = ler(cache / ('preview.json' if previa else 'final.json'))
edicao = cache / 'guia.json' if previa and not meta['narracao'] else base / 'edicao.json'
cfg = ler(edicao)
perfil = ler(canal / 'canal.json')
assert cfg['id'] == base.name and cfg['format'] == '9:16'
fps, sr = cfg['fps'], 48_000
corte = cfg['quadros']
assert fps == 30 and corte == cfg['finalizacao']['quadros']
blocos = cfg['legendas'].copy()
inicios = [c['ini'] for c in cfg['cenas']]
material = ler(base / 'modelos.json')
assert sha(base / material['modelo']) == material['sha256']
if previa:
    assert meta['guia'] == sha(edicao) and meta['episode'] == base.name
    quadros = corte
else:
    finais = ler(raiz / 'episodes' / perfil['motion']['endingProject'] / 'edicao.json')
    opcao, = [x['final'] for x in ler(canal / 'motion/rotacao.json') if x['episodio'] == base.name]
    fecho, = [x for x in finais['opcoes'] if x['id'] == opcao]
    convite = raiz / 'exports' / finais['id'] / (fecho['arquivo']+'.mp4')
    assert meta['final'] == opcao and meta['chamada'] == sha(convite)
    assert meta['corte'] == corte and meta['sha256'] == sha(filme)
    assert sha(base / 'tomada/voz.mp3') == cfg['voz'][0]['sha256']
    blocos.extend([[(corte+a)/fps, (corte+b)/fps, txt] for a, b, txt in fecho['legendagem']])
    inicios.append(corte)
    quadros = corte + finais['quadros']
    assert 45 <= quadros/fps <= 180
duracao = quadros / fps


def dados():
    v, a = json.loads(sp.check_output(['ffprobe', '-v', 'error', '-show_streams', '-of', 'json', filme]))['streams']
    assert v['codec_name'] == 'h264' and v['pix_fmt'] == 'yuv420p' and v['color_space'] == 'bt709'
    assert (v['width'], v['height'], v['avg_frame_rate']) == (1080, 1920, '30/1')
    assert int(v['nb_frames']) == quadros and abs(float(v['duration']) - duracao) < .001
    assert a['codec_name'] == 'aac' and int(a['sample_rate']) == sr and a['channels'] == 2
    assert abs(float(a['duration']) - duracao) < .025
    assert float(a['start_time']) == 0 and float(v['start_time']) == 0
    tamanho = filme.stat().st_size / 2**20
    assert 0 < tamanho < 100
    print(f'{filme.name} · {quadros} quadros · {duracao:.3f} s · {tamanho:.2f} MiB · {sha(filme)}')


def tempo(s):
    ms = round(s * 1000)
    return f'{ms//3600000:02}:{ms//60000%60:02}:{ms//1000%60:02},{ms%1000:03}'


def legendas():
    srt = re.split(r'\n\s*\n', filme.with_suffix('.srt').read_text().strip())
    assert len(srt) == len(blocos)
    fim = 0
    for j, ((a, b, txt), bloco) in enumerate(zip(blocos, srt)):
        assert abs(a-fim) < .000001 and b > a and len(txt.splitlines()) <= 2
        assert bloco == f'{j+1}\n{tempo(a)} --> {tempo(b)}\n{txt}'
        fim = b
    assert abs(fim - duracao) < .00001
    fala = ' '.join(x[2].replace('\n', ' ') for x in cfg['legendas']).replace('Time 2', 'Time Two')
    assert fala == ler(base / 'audio.json')['items'][0]['text']
    for (a, b, _), marcas in zip(cfg['legendas'], cfg['palavras']):
        assert a <= marcas[0]+.002 and marcas[-1] < b and marcas == sorted(marcas)
    print(f'{len(srt)} blocos de legenda · {len(fala.split())} palavras no corpo · fim {tempo(fim)}')


def em(cena, q):
    ini, fim = [cfg['cenas'][cena][k] for k in ('ini', 'fim')]
    return round(ini + (fim - ini - 1) * q)


def amostra(y, x, h, raio=7):
    return int(np.median(y[(h-raio)//2:(h+raio)//2, (x-raio)//2:(x+raio)//2]))


def imagens():
    # Um quadro por vez. A decodificação em meia escala mantém a leitura dos pixels
    # internos do oito sem precisar de um segundo filme inteiro em memória.
    trajeto = [em(c, q) for c in [1, 8] for q in [.14, .60, .99]]
    alvos = set(trajeto + [em(5, .78), em(6, .75), corte-1])
    medir = {}
    cortes = {}
    cmd = ['ffmpeg', '-nostdin', '-v', 'error', '-xerror', '-i', filme,
           '-an', '-vf', 'scale=540:960:flags=area,format=gray', '-f', 'rawvideo', '-']
    with sp.Popen(cmd, stdout=sp.PIPE) as ff:
        for i in range(quadros):
            y = np.frombuffer(ff.stdout.read(540*960), dtype=np.uint8).reshape(960, 540)
            if i < corte:
                # A região engloba as duas linhas e o movimento de entrada do texto.
                letras = y[590:743, :]
                assert np.count_nonzero(letras > 168) > 240, f'Legenda ausente no quadro {i}'
                if i in alvos:
                    medir[i] = y.copy()
                if i in inicios or i+1 in inicios or i == corte-1:
                    cortes[i] = int(y.max())
        assert ff.stdout.read(1) == b'' and ff.wait() == 0
    assert min(cortes.values()) > 200
    print('Abertura, sombra e retorno em níveis de cinza de 8 bits do MP4')
    for j in [0, 3]:
        diferencas = []
        for i in trajeto[j:j+3]:
            y = medir[i]
            claro, escuro = amostra(y, 764, 664), amostra(y, 764, 714)
            dez = amostra(y, 361, 665) - amostra(y, 320, 713)
            diferencas.append(claro-escuro)
            assert dez > 180
        print('Com luz traseira' if j else 'Sem luz traseira', diferencas)
        sol, sombra, retorno = diferencas
        assert min(sol, retorno) > 185 and abs(sol-retorno) < 15
        assert (sombra > 155 and sol-sombra > 10) if j else sombra < 55
    assert medir[em(5, .78)][301:460, 176:327].max() < 12
    assert medir[em(6, .75)][335:413, 120:190].max() < 12
    assert medir[corte-1][290:425, 186:317].std() > 70
    print('Escuro com e sem o mapa, retorno ao sol, cortes e presença das legendas verificados.')


def fidelidade():
    # Referências renderizadas em outra execução. Selecionar apenas os quadros
    # do corte atual, pois a locução desloca os instantes medidos na prévia.
    pasta = cache / 'planos'
    if not pasta.is_dir():
        return
    indices = [i for c in cfg['cenas'] for i in (c['ini'], (c['ini']+c['fim'])//2, c['fim']-1)]
    with TemporaryDirectory(prefix='pebble-ssim-') as pasta_tmp:
        tmp = Path(pasta_tmp)
        for j, i in enumerate(indices):
            ref = pasta / f'{i:04}.png'
            with ref.open('rb') as png:
                cabecalho = png.read(24)
            assert int.from_bytes(cabecalho[16:20], 'big') == 1080, 'Refaça --planos 0 1080.'
            (tmp / f'{j:03}.png').symlink_to(ref)
        selecao = '+'.join(f'eq(n,{i})' for i in indices)
        filtro = (f"[0:v]select='{selecao}',setpts=N/({fps}*TB)[mp4];"
                  "[1:v]scale=out_color_matrix=bt709:in_range=full:out_range=tv,format=yuv420p[png];"
                  "[mp4][png]ssim=stats_file=ssim.txt")
        sp.run(['ffmpeg', '-v', 'error', '-nostdin', '-xerror', '-i', filme, '-framerate', str(fps),
                '-i', '%03d.png', '-lavfi', filtro, '-an', '-f', 'null', '-'], cwd=tmp, check=True)
        valores = [float(x) for x in re.findall(r'All:([0-9.]+)', (tmp/'ssim.txt').read_text())]
        assert len(valores) == len(indices) and min(valores) > .96, valores
        print(f'{len(indices)} referências · SSIM médio {np.mean(valores):.5f} · mínimo {min(valores):.5f}')


def ouvir(arq):
    pcm = sp.check_output(['ffmpeg', '-v', 'error', '-nostdin', '-xerror', '-i', arq,
                           '-vn', '-ar', str(sr), '-ac', '2', '-f', 'f32le', '-'])
    return np.frombuffer(pcm, '<f4').reshape(-1, 2)


def som():
    amostras = sr*quadros//fps
    audio = ouvir(filme)[:amostras]
    assert len(audio) == amostras and np.isfinite(audio).all()
    medir = sp.run(['ffmpeg', '-hide_banner', '-nostdin', '-i', filme, '-vn',
                    '-af', 'loudnorm=print_format=json', '-f', 'null', '-'], stderr=sp.PIPE, check=True)
    info, _ = json.JSONDecoder().raw_decode('{' + medir.stderr.decode().rsplit('\n{', 1)[1])
    loud, pico = float(info['input_i']), float(info['input_tp'])
    assert -19 <= loud <= -13 and pico < -1
    print(f'{amostras} amostras por canal · {loud} LUFS · {pico} dBTP')

    def comparar(nome, a, b):
        assert len(a) == len(b)
        rel = float(np.linalg.norm(a-b)/np.linalg.norm(b))
        assert rel < .15, (nome, rel)
        print(f'{nome} · sinal/erro {(-20*np.log10(rel)):.1f} dB')

    marco = sr*corte//fps
    if (cache / 'mix.wav').exists():
        assert ler(cache / 'mix.json')['guia'] == sha(edicao)
        comparar('Mixagem do corpo', audio[:marco], ouvir(cache / 'mix.wav'))
    if not previa:
        comparar('Encerramento', audio[marco:], ouvir(convite)[:amostras-marco])
    for c in cfg['cenas']:
        x = audio[sr*c['ini']//fps:sr*c['fim']//fps]
        assert np.max(np.abs(x)) > .02, c['nome']


def prancha():
    """Seis quadros do próprio MP4 para comparar os dois trajetos e as duas sombras."""
    pontos = [em(0, .49), em(1, .60), em(4, .83), em(6, .53), em(8, .60), em(9, .18)]
    selecao = '+'.join(f'eq(n,{i})' for i in pontos)
    filtro = f"select='{selecao}',scale=360:640:flags=lanczos,tile=3x2:color=0x36404A:padding=3"
    sp.run(['ffmpeg', '-v', 'error', '-nostdin', '-xerror', '-y', '-i', filme, '-an',
            '-vf', filtro, '-frames:v', '1', '-q:v', '1', cache / 'prancha.jpg'], check=True)


def vertical():
    # Adaptar apenas os campos do recibo no diretório descartável do revisor.
    with TemporaryDirectory(prefix='pebble-') as d:
        pasta = Path(d)
        ep = pasta / 'episodes' / base.name
        recibo = pasta / '.cache' / 'threedim' / base.name
        midia = pasta / 'exports' / base.name
        for sub in [ep, recibo, midia]:
            sub.mkdir(parents=True)
        (ep / 'legendas.srt').symlink_to(filme.with_suffix('.srt'))
        (ep / 'descricao.txt').symlink_to(base / 'descricao.txt')
        (midia / 'reel.mp4').symlink_to(filme)
        ficha = {'episode': base.name, 'sha256': sha(filme), 'seconds': duracao, 'frames': quadros,
                 'cuts': [{'frame': i} for i in inicios], 'format': {'width': 1080, 'height': 1920, 'fps': fps}}
        (recibo / 'final.json').write_text(json.dumps(ficha))
        sp.run(['node', raiz / '.agents/skills/threedim-reels/scripts/revisar.mjs',
                base.name, '--sem-patrocinio'], cwd=pasta, check=True)


dados()
legendas()
imagens()
fidelidade()
som()
if previa:
    prancha()
else:
    vertical()
