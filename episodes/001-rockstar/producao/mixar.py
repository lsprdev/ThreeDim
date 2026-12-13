"""Fit one ElevenLabs take to the cuts without sending the script a second time."""
from pathlib import Path
import hashlib, json, subprocess

def mix(base):
    tmp = Path('/private/tmp/rock-doc')
    take = base/'tomada'
    dest = tmp/'abertura-narrada.mp4'
    cues = json.loads((base/'roteiro.json').read_text())
    studio = (take/'elevenlabs.json').is_file()
    if studio:
        # Keep words intact and place the Amazon device on its own cut.
        record = json.loads((take/'elevenlabs.json').read_text())
        words = record['palavras']
        timing = {'characters': [w['text'] for w in words],
                  'character_start_times_seconds':[w['start'] for w in words],
                  'character_end_times_seconds':[min(w['end'],record['duracao']) for w in words]}
        if cues[4]['texto'] == 'Um celular. E um pequeno aparelho da Amazon.':
            cues[4:5] = [
                dict(inicio=18.0, fim=19.72, texto='Um celular.'),
                dict(inicio=19.9, fim=21.99, texto='E um pequeno aparelho da Amazon.'),
            ]
    else:
        timing = json.loads((take/'tempos.json').read_text())
    text = ' '.join(c['texto'].strip() for c in cues)
    starts, ends = timing['character_start_times_seconds'],timing['character_end_times_seconds']
    src = ''.join(timing['characters'])
    offsets = [i for i,s in enumerate(timing['characters']) for _ in s if not _.isspace()]
    if ''.join(text.split()) != ''.join(src.split()):
        raise ValueError('O texto diverge da tomada. A voz foi salva para revisão manual.')
    # The word marks on the original take are approximate. Cut on its measured
    # silent intervals so consonants aren't clipped, especially the G in GTA.
    edits = []
    if studio and record.get('sha256') == hashlib.sha256((take/'voz.mp3').read_bytes()).hexdigest():
        edits = record.get('cortes', [])
    filters = ['[0:a]aresample=48000,highpass=f=65,asplit=%d'%len(cues)+''.join(f'[s{i}]' for i in range(len(cues)))]
    ptr=0
    indexes=[]
    for c in cues:
        a=ptr
        ptr+=len(''.join(c['texto'].split()))
        indexes.append((starts[offsets[a]],ends[offsets[ptr-1]]))
    for i,c in enumerate(cues):
        start,stop=indexes[i]
        start=max(0,start-.045,(start+indexes[i-1][1])/2 if i else 0)
        stop=min(stop+.08,(stop+indexes[i+1][0])/2 if i+1<len(indexes) else stop+.08)
        if edits:
            start,stop = edits[i]['original']
            c={**c, **edits[i]}
        slot=c['fim']-c['inicio']
        speed=max(1 if studio else .92,(stop-start)/slot)
        delay=round(c['inicio']*1000)
        filters.append(f'[s{i}]atrim=start={start:.4f}:end={stop:.4f},asetpts=PTS-STARTPTS,atempo={speed:.6f},afade=t=in:d=0.006,adelay={delay}:all=1[v{i}]')
    filters.append(''.join(f'[v{i}]' for i in range(len(cues)))+f'amix=inputs={len(cues)}:normalize=0,loudnorm=I=-14.5:TP=-2:LRA=7:dual_mono=true,aresample=48000,pan=stereo|c0=c0|c1=c0[voz]')
    filters.append('[voz]asetpts=N/SR/TB,apad=whole_len=1680000,atrim=end_sample=1680000[dry]')
    dry=tmp/'narracao-35s.wav'
    subprocess.run(['ffmpeg','-v','error','-y','-i',take/'voz.mp3',
                    '-filter_complex',';'.join(filters),'-map','[dry]','-c:a','pcm_s16le',dry],check=True)
    blend=("[0:a]volume=0.62:enable='lt(t,33.25)'[mus];"
           "[mus][1:a]amix=inputs=2:normalize=0:duration=first,alimiter=limit=0.93:level=false:latency=true[out]")
    partial=tmp/'montagem.tmp.mp4'
    subprocess.run(['ffmpeg','-v','error','-y','-i',tmp/'abertura.mp4','-i',dry,
                    '-filter_complex',blend,'-map','0:v:0','-map','[out]','-c:v','copy',
                    '-c:a','aac','-b:a','224k','-ar','48000','-movflags','+faststart','-t','35',partial],check=True)
    partial.replace(dest)
    print('Vídeo com narração salvo em',dest)
if __name__=='__main__':
    mix(Path(__file__).resolve().parent/'abertura')
