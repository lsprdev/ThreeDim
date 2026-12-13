"""Cortes nos silêncios da tomada original aos 100 Hz. Não chama a API."""
import json
from pathlib import Path
def load(name):
    return json.loads(Path(name+'.json').read_text())
def save(name,data):
    Path(name+'.json').write_text(json.dumps(data,ensure_ascii=False,indent=2)+'\n')
# Timecodes de origem do Pedro, uma entrada por plano + fim
cuts=[0,4.13,11.55,16.30,20.79,25.95,31.48,36.78,
      42.61,47.01,53.20,58.87,63.98,69.72,75.28,
      79.81,85.55,90.85,96.04,102.44,108.14,113.47,
      119.22,124.45,128.54,135.15,139.20,143.78,147.19,153.98,
      156.92,164.15,171.65,178.54,185.94,192.26,
      197.09,203.28,207.10,211.81,217.22,222.45,228]
shots=[]
for start,end,title,lines in load('roteiro'):
    i=len(shots)
    sz=len(lines)
    lengths=[cuts[j+1]-cuts[j] for j in range(i,i+sz)]
    # Hold the last shot into the fade
    if end==300:lengths[-1]+=1.72
    lo,hi=-3,5
    for _ in range(32):
        pad=(lo+hi)/2
        slots=[min(8,max(4.62,n+pad)) for n in lengths]
        if sum(slots)<end-start:lo=pad
        else:hi=pad
    pos=start
    for (key,line),slot in zip(lines,slots):
        j=len(shots)
        a,b=cuts[j:j+2]
        duration=b-a
        reserve=.16 if key!='last' else 1.86
        rate=round(max(1.,duration/(slot-reserve)),5)
        pause=slot-duration/rate
        onset=round(pos+(.22 if key=='last' else .41*pause),3)
        shots.append(dict(id=11+j,key=key,start=round(pos*24),end=round((pos+slot)*24),
                          text=line,inPoint=a,outPoint=b,rate=rate,onset=onset))
        pos+=slot
    print(title,round(pos,2),round(sum(lengths),2),max(p['rate'] for p in shots[i:]))
    assert round(pos*24)==end*24
assert len(shots)+1==len(cuts) and shots[-1]['end']==7200
save('montagem',dict(fps=24,shots=shots))

# Relative boundaries inside each utterance. A bar separates caption changes.
breaks=[
 [2.36],[2.36,5.94],[2.21],[2.22],[1.81,3.32],[2.32,4.29],[2.42],
 [2.42,4.43],[2.34],[2.46,3.87],[2.09,3.41],[2.09],[1.94,4.30],[1.84,3.20],
 [2.11],[2.38],[2.43],[2.53],[2.72],[2.23,4.17],[1.97,3.36],
 [1.85,3.31],[2.26],[2.03],[2.37,4.88],[2.03],[1.56,2.94],[1.99],[2.44,3.99],
 [],[2.84,5.28],[1.84,5.07],[2.96,5.01],[2.59,5.49],[1.92,4.58],
 [2.91],[3.06],[],[2.74],[1.36,3.03],[3.17],[2.48,4.01]]
captions=load('../captions')
phrases=Path('legendas.txt').read_text().splitlines()
assert len(breaks)==len(phrases)==len(shots)
voice=load('../abertura/roteiro')
for s,marks,line in zip(shots,breaks,phrases):
    onset=s['onset']
    times=[onset]+[onset+v/s['rate'] for v in marks]+[min(s['end']/24-.02,onset+(s['outPoint']-s['inPoint'])/s['rate']+.14)]
    assert len(times)==len(line.split('|'))+1
    voice.append(dict(inicio=onset, fim=round(times[-1],3),texto=s['text']))
    for a,b,text in zip(times,times[1:],line.split('|')):
        assert b-a>1 and len(text)<49 and round(a,3)>=captions[-1][1], text
        captions.append([round(a,3),round(b,3),text])
save("legendas",captions)
def stamp(t):
    m=round(t*1000)
    return '00:%02d:%02d,%03d'%(m//60000,(m//1000)%60,m%1000)
Path('../../filme.srt').write_text(''.join(f'{i}\n{stamp(a)} --> {stamp(b)}\n{txt}\n\n' for i,(a,b,txt) in enumerate(captions,1)))
Path('../../falas.js').write_text('window.falas = '+json.dumps(voice,ensure_ascii=False,indent=1)+'\n')
