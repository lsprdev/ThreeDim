"""Recompose a single existing take, with natural silences at the edit points."""
import json, subprocess
from pathlib import Path
tmp=Path('/private/tmp/rock-doc')
tmp.mkdir(exist_ok=True)
shots=json.load(open('montagem.json'))['shots']
(tmp/'pontos.h').write_text('static double cut[]={'+','.join(map(str,[0.]*11+[s['start']/24-35 for s in shots]+[265.]))+'};')
filters=[f'[0:a]asplit={len(shots)}'+''.join(f'[v{i}]' for i in range(len(shots)))]
for i,s in enumerate(shots):
    a,b=s['inPoint'],s['outPoint']
    f=f"[v{i}]atrim=start={a}:end={b},asetpts=PTS-STARTPTS,afade=t=in:d=0.007,afade=t=out:st={b-a-.01}:d=0.01,"
    if s['rate']!=1:f+=f"atempo={s['rate']},"
    filters.append(f"{f}adelay={round((s['onset']-35)*1000)}:all=1[a{i}]")
filters.append(''.join(f'[a{i}]' for i in range(len(shots)))+f'amix=inputs={len(shots)}:normalize=0,loudnorm=I=-14.5:TP=-2:LRA=7:dual_mono=true,aresample=48000,pan=stereo|c0=c0|c1=c0,apad,atrim=end=265[out]')
subprocess.run(['ffmpeg','-v','error','-y','-i','pedro.mp3','-filter_complex',';'.join(filters),'-map','[out]','-c:a','pcm_s16le',tmp/'fala.wav'],check=True)
