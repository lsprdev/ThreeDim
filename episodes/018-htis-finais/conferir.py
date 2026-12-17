"""Auditoria local dos encerramentos. Não realiza requisições de rede."""
import hashlib
import json
import subprocess as sp
from pathlib import Path

import numpy as np
from scipy.io import wavfile
from scipy.signal import correlate
from mixar import cfg,base,cache,medida,n,sr

raiz = base.parents[1]
out = raiz/'exports'/cfg['id']
audios = json.loads((base/'audio.json').read_text())['items']
custo = json.loads((base/'vozes.json').read_text())['tomadas']
perfil = json.loads((raiz/'channels/hightechinseconds/canal.json').read_text())
assert cfg['estilo']==perfil['motion']['id'] and cfg['id']==perfil['motion']['endingProject']
assert len(audios)==len(custo)==len(cfg['opcoes'])==3
assert sum(item['consumo'] for item in custo)==38
assert all(item['eventos']==1 for item in custo)
assert all(v['caracteres']==len(a['text']) for v,a in zip(custo,audios))
assert cfg['quadros']==66 and cfg['fps']==30
assert 532+cfg['quadros']<=20*cfg['fps']


def assinatura(arquivo):
    return hashlib.sha256(arquivo.read_bytes()).hexdigest()


def raw(arquivo,*args):
    return sp.check_output(['ffmpeg','-v','error','-nostdin','-xerror','-i',arquivo,*args,'-'])


def revisar(op,fala):
    nome=op['id']
    assert fala['id']==nome
    assert assinatura(base/'tomada'/(nome+'.mp3'))==op['voz']
    legendas=(base/(nome+'.srt')).read_text().strip().split('\n\n')
    assert fala['text']==' '.join(c.splitlines()[-1] for c in legendas)
    assert len(legendas)==2 and '00:00:02,200' in legendas[-1]
    arquivo=out/(op['arquivo']+'.mp4')
    meta=json.loads(sp.check_output(['ffprobe','-v','error','-show_streams','-of','json',arquivo]))
    v,a=meta['streams']
    assert (v['width'],v['height'],v['avg_frame_rate'])==(1080,1920,'30/1')
    assert (v['codec_name'],v['pix_fmt'],int(v['nb_frames']))==('h264','yuv420p',66)
    assert all(v[c]=='bt709' for c in ['color_space','color_transfer','color_primaries'])
    assert (a['codec_name'],a['sample_rate'],a['channels'])==('aac','48000',2)
    assert float(v['duration'])==2.2 and abs(float(a['duration'])-2.2)<.023
    img=np.frombuffer(raw(arquivo,'-an','-vf','scale=180:320:flags=area','-pix_fmt','rgb24',
                          '-f','rawvideo'),'u1').reshape(-1,320,180,3)
    r,g,b=np.moveaxis(img,3,0)
    verde=100*((r>=130)&(g>=165)&(g>r)&(b<95)).mean(axis=(1,2))
    assert len(img)==66 and verde.max()<5
    assert np.all((g[:,238:249,32:138]>136).sum(axis=(1,2))>60)
    assert np.all((g[:,30:40,13:40]>147).sum(axis=(1,2))>10)
    assert np.all((g[:,:285]>140).sum(axis=(1,2))>500)
    pcm=np.frombuffer(raw(arquivo,'-vn','-f','f32le'),'<f4').reshape(-1,2)[:n]
    assert len(pcm)==n
    assert np.corrcoef(pcm.T)[0,1]>.92
    valor,topo=medida(pcm)
    assert -17.55<=valor<=-15.9 and topo<-1.25
    if (cache/(nome+'-mix.wav')).exists():
        camadas={}
        for fx in ['voz','batida','efeitos','mix']:
            taxa,x=wavfile.read(cache/(nome+'-'+fx+'.wav'))
            assert taxa==sr and len(x)==n and np.max(abs(x))>.01
            camadas[fx]=x
        assert np.allclose(camadas['voz'][:,None]+camadas['batida']+camadas['efeitos'],
                           camadas['mix'],atol=1e-6)
        atraso=np.argmax(correlate(pcm.mean(axis=1),camadas['mix'].mean(axis=1),method='fft'))-n+1
        assert atraso==0
        print('Atraso em amostras',atraso)
    print(nome,round(arquivo.stat().st_size/2**20,2),'MiB',valor,'LUFS',topo,'dBTP',
          'verde médio e máximo',round(verde.mean(),2),round(verde.max(),2),assinatura(arquivo)[:12])


for opcao,fala in zip(cfg['opcoes'],audios):
    revisar(opcao,fala)
d=raiz/'exports/017-anc/04-pulso.mp4'
if d.is_file():
    assert assinatura(d)=='8525d2a124348c4f49c485355f028672e315be52fe9a86eec71944f1e4f161bd'
    print('D preservada')
