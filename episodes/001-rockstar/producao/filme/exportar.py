"""Join the approved opening without another video encode. Add native chapter marks."""
from pathlib import Path
import json,subprocess
tmp=Path('/private/tmp/rock-doc')
root=Path('../..')
parts=[0,11,18,25,32,40,46]
chapters=[[0,35,'O quarto',[]]]+json.load(open('roteiro.json'))
def ff(*cmd):
    subprocess.run(['ffmpeg','-nostdin','-v','error','-y',*cmd],check=True)
def check(path,n):
    info=json.loads(subprocess.check_output(['ffprobe','-v','error','-of','json','-show_streams',path]))
    vid=info['streams'][0]
    assert (vid['width'],vid['height'],vid['time_base'],vid['avg_frame_rate'],int(vid['nb_frames']))==(1920,1080,'1/12288','24/1',n),(path,vid)
    if n==7200:
        sound=info['streams'][1]
        assert sound['codec_name']=='aac' and abs(float(sound['duration'])-300)<.024
ff('-i',tmp/'abertura-narrada.mp4','-map','0:v:0','-an','-c:v','copy',tmp/'v0.mp4')
meta=[';FFMETADATA1','title=O garoto que hackeou a Rockstar usando uma TV de hotel','genre=Documentário']
concat=[]
for (a,b,name,lines),number in zip(chapters,parts):
    path=tmp/f'v{number}.mp4'
    check(path,(b-a)*24)
    concat.append(f"file '{path.name}'\nduration {b-a}\n")
    meta.append(f'[CHAPTER]\nTIMEBASE=1/1000\nSTART={a*1000}\nEND={b*1000}\ntitle={name}')
(tmp/'caps.ffmeta').write_text('\n'.join(meta)+'\n')
(tmp/'lista.ffconcat').write_text('ffconcat version 1.0\n'+''.join(concat))
for audio,stem in [('master','rockstar'),('sem-voz','rockstar-trilha')]:
    out=root/(stem+'.tmp.mp4')
    ff('-f','concat','-safe','0','-i',tmp/'lista.ffconcat','-i',tmp/(audio+'.m4a'),'-i',tmp/'caps.ffmeta',
       '-map','0:v:0','-map','1:a:0','-map_metadata','2','-map_chapters','2','-metadata:s:a:0','language=por',
       '-c','copy','-movflags','+faststart',out)
    check(out,7200)
    out.replace(root/(stem+'.mp4'))
    print(stem,'OK')
