"""Conferência do filme entregue. Use --pistas antes de descartar as camadas."""
from pathlib import Path
import hashlib
import json
import re
import subprocess as sp
import sys
import numpy as np
from scipy.io import wavfile

ep = Path(__file__).resolve().parent
root=ep.parents[1]
cache=root/'.cache'/'threedim'/ep.name
out=root/'exports'/ep.name
mp4=out/'reel.mp4'

def ler(p):
    return json.loads(p.read_text())

def ff(*args):
    return sp.check_output(['ffmpeg','-nostdin','-v','error','-xerror',*args])

def conferir():
    dados=ler(cache/'final.json')
    with mp4.open('rb') as f:
        assert hashlib.file_digest(f,'sha256').hexdigest()==dados['sha256']
        f.seek(0)
        assert 0<f.read(56).find(b'moov')
    cfg=ler(ep/'edicao.json')
    fps=cfg['fps']
    total=dados['format']['frames']
    q=cfg['finalizacao']['quadros']
    finais=ler(ep.parent/'018-htis-finais'/'edicao.json')
    op=next(o for o in finais['opcoes'] if o['id']==dados['final'])
    assert {'episodio':ep.name,'final':op['id']} in ler(root/'channels/hightechinseconds/motion/rotacao.json')
    assert total==q+finais['quadros']<=fps*600
    assert dados['medicao']['pico']< -1 and -18<=dados['medicao']['lufs']<=-13
    srt=(out/'reel.srt').read_text().strip().split('\n\n')
    expected=' '.join([c['fala'] for c in ler(ep/'leitura.json')['cenas']]+[l[2] for l in op['legendagem']])
    texto=' '.join(' '.join(b.splitlines()[2:]) for b in srt)
    assert texto==expected.replace('P Q three','PQ3')
    def tempo(c):
        h,m,s,ms=map(int,re.split(r'[:,]',c))
        return h*3600+m*60+s+ms/1000
    fim=0
    for i,b in enumerate(srt):
        n,ts,*linhas=b.splitlines()
        a,z=map(tempo,ts.split(' --> '))
        assert int(n)==i+1 and a>=fim and z>a+.59
        assert len(linhas)<=2 and max(map(len,linhas))<=37
        fim=z
    assert len(srt)==dados['legendas'] and abs(fim-total/fps)<.001
    print('Legendas',len(srt),'palavras',len(texto.split()),'final',op['id'],flush=True)
    # Percorrer a sequência inteira em ordem de apresentação e examinar a luz dos quadros.
    cmd=['ffmpeg','-v','error','-nostdin','-xerror','-i',str(mp4),'-an','-vf','scale=192:108:flags=area',
         '-pix_fmt','rgb24','-f','rawvideo','-']
    marcadores={1493,2678,4379,6221,8590,10544,11668,13889,q}
    alvos=[234.13,236.86,267.7,332.66,379.74,381.68,383.72,525.6,532.32]
    amostras={round(s*fps):s for s in alvos}
    apagados=[]
    i=0
    with sp.Popen(cmd,stdout=sp.PIPE) as p:
        while True:
            buf=p.stdout.read(192*108*3)
            if not buf:break
            frame=np.frombuffer(buf,np.uint8).reshape(108,192,3)
            if frame.max()<62:apagados.append(i)
            if i in marcadores:
                assert frame.std()>3 and frame.max()>95, i
            if i in amostras:
                cor=(frame[:,:,0]>146)&(frame[:,:,1]>174)&(frame[:,:,2]<107)
                print('Volt',amostras[i],int(cor.sum()),flush=True)
                if i==round(236.86*fps):
                    assert cor[69:77,127:161].sum()>55 and cor[76:85,127:161].sum()<18
                if i==round(332.66*fps):
                    assert cor[81:93,128:171].sum()>12
            i+=1
        assert p.wait()==0
    assert i==total
    assert len(apagados)<fps
    print('Vídeo',i,'quadros. Transições escuras',apagados,flush=True)
    if '--pistas' in sys.argv:
        faixas=[(cache/'mix.wav',0,cfg['abertura'])]
        for nome,r in ler(ep/'sincronia.json')['tomadas'].items():
            faixas.append((cache/'som'/(nome+'-mix.wav'),r['inicio'],r['fim']))
        # Verificar as seis fontes e a faixa AAC completa, inclusive o convite.
        fontes=[*faixas,(root/'exports'/finais['id']/(op['arquivo']+'.mp4'),q,total)]
        assert len(fontes)==len(dados['sons'])
        entradas=[]
        filtros=[]
        for i,(p,a,b) in enumerate(fontes):
            assert dados['sons'][i]['quadros']==b-a
            with p.open('rb') as arq:
                assert hashlib.file_digest(arq,'sha256').hexdigest()==dados['sons'][i]['sha256']
            entradas.extend(['-i',str(p)])
            n=(b-a)*48000//fps
            fade=f',afade=t=out:ss={n-960}:ns=960' if i==0 else ''
            filtros.append(f'[{i}:a]atrim=end_sample={n},asetpts=PTS-STARTPTS{fade}[s{i}]')
        filtros.append(''.join(f'[s{i}]' for i in range(len(fontes)))+f'concat=n={len(fontes)}:v=0:a=1[som]')
        formato=['-f','hash','-hash','sha256','-']
        fonte=ff(*entradas,'-filter_complex',';'.join(filtros),'-map','[som]','-c:a','aac','-b:a','256k','-ar','48000','-ac','2',*formato)
        destino=ff('-i',str(mp4),'-map','0:a:0','-c:a','copy',*formato)
        print('AAC',fonte.strip(),destino.strip(),flush=True)
        assert fonte==destino
        for caminho,a,b in faixas:
            sr,onda=wavfile.read(caminho,mmap=True)
            assert sr==48000
            n=(b-a)*sr//fps
            amostra=ff('-ss',str(a/fps),'-i',str(mp4),'-t',str((b-a)/fps),'-vn','-ac','2','-ar','48000','-f','f32le','-')
            y=np.frombuffer(amostra,'<f4').reshape(-1,2)
            assert len(y)==n
            x=onda[:n]
            cc=np.corrcoef(x.mean(axis=1),y.mean(axis=1))[0,1]
            canais=[np.corrcoef(x[:,j],y[:,j])[0,1] for j in range(2)]
            cc2=np.corrcoef(x[:,0]-x[:,1],y[:,0]-y[:,1])[0,1]
            print(caminho.name,'mono',round(cc,6),'L/R',*[round(c,6) for c in canais],'diferença',round(cc2,5),flush=True)
            assert cc>.998 and min(canais)>.998
    print('Conferência concluída.',flush=True)

if __name__=='__main__':
    conferir()
