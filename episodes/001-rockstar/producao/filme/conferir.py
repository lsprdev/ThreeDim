"""Filmstrip of every shot and chapter thumbnails. Local files only."""
import json,subprocess
from pathlib import Path
root=Path('../..')
tmp=Path('/private/tmp/rock-doc')
images=root/'capitulos'
images.mkdir(exist_ok=True)
def ff(*cmd):
    subprocess.run(['ffmpeg','-nostdin','-v','error','-y',*cmd],check=True)
stills=[(0,24.8),(11,19.9),(18,27.8),(25,2.4),(32,2.8),(40,21.1),(46,28.9)]
for i,(n,s) in enumerate(stills):
    src=tmp/f'ch{n}.mp4' if n else tmp/'abertura-narrada.mp4'
    ff('-ss',str(s),'-i',src,'-vf','scale=384:216','-frames:v','1','-q:v','3',images/f'{i}.jpg')
frame=[53,181,286,371,449,502,594,687,738,820]
for s in json.load(open('montagem.json'))['shots']:
    frame.append((s['start']+s['end'])//2)
assert len(frame)==52
expr='+'.join('eq(n\\,'+str(n)+')' for n in frame)
ff('-i',root/'rockstar.mp4','-vf','select='+expr+',scale=512:288,tile=4x13:padding=3:color=0x111620','-frames:v','1','-q:v','2',root/'planos-filme.jpg')
