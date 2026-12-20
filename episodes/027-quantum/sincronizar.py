"""Mapeia o tempo de cada maquete para a tomada real de Chris.
As pausas são inserções de silêncio em regiões verificadas do áudio original.
"""
from pathlib import Path
import hashlib
import json
import math
import re
import subprocess as sp
import numpy as np

ep = Path(__file__).resolve().parent
def ler(nome):
    return json.loads((ep/(nome+'.json')).read_text())

ed=ler('edicao')
cache=ep.parents[1]/'.cache'/'threedim'/ed['id']
cache.mkdir(exist_ok=True,parents=True)
fps=ed['fps']
sr=48000
cenas=ler('leitura')['cenas']
itens=ler('audio')['items']
tomadas=ler('consumo')['tomadas']
assert len(tomadas)==len(itens)==5
# Tempo de corte no MP3 em segundos, extensão em quadros. A última parcela
# de cada lista é a respiração depois da tomada, fora do áudio recebido.
pausas={
    'refrigerador': ([[0,9],[3.28,12],[6.24,14],[8.16,6],[9.04,9],[12.98,19],
        [16.36,12],[18.21,14],[19.63,6],[21.39,16],[22.9,5],[25.49,23],
        [28.66,15],[29.74,5],[33.57,13],[35.08,15],[36.86,6],[40.86,19],
        [42.68,17],[44.42,12],[47.64,11],[48.53,3],[50.65,12]],16),
    'interferencia': ([[0,12],[2.33,13],[4.72,19],[6.52,8],[9.22,9],[10.14,19],
        [11.37,8],[13.1,12],[14.32,9],[16.72,6],[18.46,14],[19.48,13],
        [20.92,48],[21.85,10],[24.72,18],[26.1,7],[28.28,14],[31.48,17],
        [33.71,12],[35.28,17],[39.27,14],[41.58,13],[43.27,12],[45.74,12],
        [47.82,11],[49.57,22],[51.27,10],[53.06,6],[55.55,14],[56.78,7],[59.16,20]],23),
    'molecula': ([[0,10],[3.22,13],[7.86,13],[10.64,9],[13.83,20],[15.37,4],
        [18.46,16],[23.72,18],[25.37,17],[32.26,19],[35.15,10],[37.11,11],
        [38.06,8],[39.05,8],[40.02,8],[42.45,22],[44.07,15],[46.63,16],
        [54.05,16],[56.01,17],[58.22,9],[60.59,16],[61.79,6],[63.44,8],[65.45,10],
        [68.05,16],[73.37,12],[76.69,16],[79.56,18],[81.17,6],[84.34,14]],20),
    'privacidade': ([[0,12],[1.16,15],[5.11,19],[7.44,24],[12.34,14],[13.62,9],
        [15.27,14],[18.24,14],[20.32,8],[21.64,8],[23.8,17],[27.26,19],
        [31.89,21],[36.49,14],[41.04,16],[49.03,17],[50.61,17],[54.4,5],
        [56.88,15],[59.81,18],[63.14,28],[66.51,9],[70.36,12],[72.28,6],
        [77.08,19],[78.82,6],[85.19,14],[88.35,13],[90.95,15],[93.05,20],
        [94.9,13],[96.8,7],[99.58,13],[101.11,4],[107.68,18],[109.71,21],
        [111.32,11],[115.21,17],[116.96,12],[118.72,16],[122.36,33],[123.22,15],
        [127.69,6],[129.37,18]],26)
}
# Âncora = segundo de animação no roteiro, índice da palavra, antecedência
# em quadros. A câmera abre uma fração de segundo antes do assunto da fala.
ancoras={
    12:[(4.1,8),(6.9,14),(9.1,19)],
    13:[(3.9,10),(6.5,14),(8.2,18),(10.4,24),(13.4,31)],
    14:[(3.6,8),(5.1,11),(8.3,23),(11.2,26),(14,33)],
    15:[(2.5,5),(5,10),(8.3,16),(10.6,20),(12.7,28)],
    16:[(3.4,7),(7.1,16),(9.7,22),(13.1,29)],
    17:[(3.3,6),(5,9),(7,14),(9.6,19,8),(11.45,22)],
    18:[(3.7,7),(6.1,13),(8.2,17),(11.9,25),(14.2,30)],
    19:[(4.4,9),(8,17),(9.9,21),(13.2,28),(15.3,35)],
    20:[(2.5,4),(4.7,10),(7.6,18),(11.9,26),(15.9,34)],
    21:[(3.7,8),(8.5,20),(11.7,28)],
    22:[(4.8,11),(8.7,20),(11.7,26)],
    23:[(3.4,9),(6.9,17),(9.4,24),(11.45,29,-3),(12.5,30,-3),(13.55,31,-3),(14.6,32,-3)],
    24:[(2.6,6),(6.2,14),(10,23),(14,32)],
    25:[(3,5),(5.7,13),(8,20),(9.7,25)],
    26:[(3.2,7),(5.6,12),(9.7,23)],
    27:[(2.5,4),(6.1,13),(8.9,19)],
    28:[(2.3,4),(4.8,10),(7.8,16)],
    29:[(3.3,7),(7.2,16),(9.2,20),(12,26)],
    30:[(2.5,5),(4.2,9),(6.1,15),(10.7,25),(13.8,32)],
    31:[(4,9),(8.4,19),(12.6,29)],
    32:[(1.9,3),(5.4,12),(8.4,19),(12.6,27)],
    33:[(3.2,6),(7.2,15),(10.5,20)],
    34:[(4.3,9),(7.2,17),(10.9,25),(13.8,32)],
    35:[(2.6,5),(7.3,15),(11.1,25),(13.7,30),(16.3,34)],
    36:[(2,4),(6.2,15),(8.5,19),(10.1,23)],
    37:[(1.2,1),(4.4,11),(6.1,14),(9.1,22),(12.52,31,2)]
}
# Ajustes de articulação conferidos no espectrograma da contagem em inglês.
numeros={29:(37.42,37.86),30:(38.35,38.81),31:(39.25,39.81),32:(40.23,40.88)}
def calcular():
    prox=ed['abertura']
    info={'voz':'chris','tomadas':{},'cenas':{}}
    todos={}
    idx=11
    for item,reg in zip(itens[1:],tomadas[1:]):
        nome=item['id']
        assert reg['id']==nome
        src=ep/'tomada'/(nome+'.mp3')
        path=src.with_name('tempos-'+nome+'.json')
        assert hashlib.sha256(src.read_bytes()).hexdigest()==reg['sha256']
        assert hashlib.sha256(path.read_bytes()).hexdigest()==reg['alinhamento']
        a=json.loads(path.read_text())
        ini=a['character_start_times_seconds']
        fim=a['character_end_times_seconds']
        fala=item['text']
        assert ''.join(a['characters'])==fala
        desc=np.frombuffer(sp.check_output(['ffmpeg','-nostdin','-v','error','-i',str(src),
            '-ar',str(sr),'-ac','1','-f','f32le','-']),'<f4')
        resp,cauda=pausas[nome]
        for t,n in resp[1:]:
            x=desc[round((t-.005)*sr):round((t+.005)*sr)]
            assert np.max(np.abs(x))<.008,(nome,t,np.max(np.abs(x)))
        iniq=prox
        ate=iniq+math.ceil(len(desc)/sr*fps)+sum(n for t,n in resp)+cauda
        info['tomadas'][nome]={'inicio':iniq,'fim':ate,'pausas':resp}
        def tempo(s):
            return s+(iniq+sum(n for t,n in resp if t<=s))/fps
        pos=0
        while pos<len(fala):
            c=cenas[idx]
            idx+=1
            frase=c['fala']
            assert fala[pos:pos+len(frase)]==frase
            palavras=[]
            for j,m in enumerate(re.finditer(r'\S+',frase)):
                h,f=ini[pos+m.start()],fim[pos+m.end()-1]
                if idx==23 and j in numeros:h,f=numeros[j]
                # Uma pausa vem depois da última consoante, nunca dentro da legenda anterior.
                last=next((d for d,_ in resp if d>h),len(desc)/sr)
                end=tempo(h)+max(.06,min(f,last)-h)
                palavras.append([m[0],round(tempo(h),4),round(end,4)])
            todos[idx]=palavras
            ini_frame=iniq if not pos else round(palavras[0][1]*fps)-(2 if idx in (18,37) else 6)
            pts=[[0,0]]
            for t,j,*l in ancoras[idx]:
                pts.append([t,round(palavras[j][1]*fps)-ini_frame-(l or [4])[0]])
            info['cenas'][idx]={'inicio':ini_frame,'pontos':pts}
            pos+=len(frase)+1
        prox=ate
    assert idx==37
    for i,reg in info['cenas'].items():
        reg['fim']=info['cenas'][i+1]['inicio'] if i<37 else prox
        pts=reg['pontos']
        total=reg['fim']-reg['inicio']
        pts.append([cenas[i-1]['segundos'],total])
        assert all(b[1]>a[1] for a,b in zip(pts,pts[1:])),(i,pts)
        print(i,reg['inicio'],round(total/fps,2),'s',min(b[1]-a[1] for a,b in zip(pts,pts[1:])))
    assert prox+66<=600*fps
    ed['finalizacao']['quadros']=prox
    for path,doc in [(ep/'edicao.json',ed),(ep/'sincronia.json',info),(cache/'palavras.json',todos)]:
        tmp=path.with_suffix('.tmp')
        tmp.write_text(json.dumps(doc,ensure_ascii=False,indent=2)+'\n')
        tmp.replace(path)
    print('Filme',prox+66,'quadros',(prox+66)/fps,'s')
if __name__=='__main__':calcular()
