"""Som de prensa, maços, dois percursos e uma trilha original em 120 BPM."""
from pathlib import Path
import hashlib
import json
import math
import subprocess as sp

import numpy as np
from scipy.io import wavfile
from scipy.ndimage import uniform_filter1d, maximum_filter1d
from scipy.signal import butter, sosfilt, fftconvolve, resample_poly

base = Path(__file__).resolve().parent
cfg = json.loads((base / 'edicao.json').read_text())
out = base.parents[1] / '.cache' / 'threedim' / cfg['id']
out.mkdir(parents=True, exist_ok=True)
sr = 48000
fps = cfg['fps']
n = cfg['quadros'] * sr // fps
t = np.arange(n) / sr
tau = math.tau
rng = np.random.default_rng(241218)
musica = np.zeros((n,2))
fx = np.zeros_like(musica)
ambiente = np.zeros_like(musica)
mecanismo = np.zeros_like(musica)

def ix(s):
    return round(s * sr)


def suavizar(x, a, b):
    p = np.clip((x-a)/(b-a), 0, 1)
    return p*p*(3-2*p)


def lufs(x):
    r = sp.run(['ffmpeg', '-hide_banner', '-f', 'f32le', '-ar', str(sr), '-ac',
                str(x.ndim), '-i', '-', '-af', 'loudnorm=print_format=json',
                '-f', 'null', '-'], input=x.astype('<f4').tobytes(), stderr=sp.PIPE, check=True)
    data, _ = json.JSONDecoder().raw_decode('{' + r.stderr.decode().rsplit('\n{', 1)[1])
    return float(data['input_i']), float(data['input_tp'])


def salvar(name, x):
    wavfile.write(out / (name+'.wav'), sr, x.astype('float32'))


def filtro(x, freq, modo='lowpass', order=2):
    return sosfilt(butter(order, freq, btype=modo, fs=sr, output='sos'), x, axis=0)


def envelope(x, frente, media):
    pico = maximum_filter1d(abs(x), ix(frente)*2+1)
    return np.maximum(0, uniform_filter1d(pico, ix(media)))


def locucao():
    for reg in json.loads((base/'consumo.json').read_text())['tomadas']:
        assert hashlib.sha256((base/'tomada'/(reg['id']+'.mp3')).read_bytes()).hexdigest() == reg['sha256']
    raw = sp.check_output(['ffmpeg', '-v', 'error', '-i', str(base / 'tomada/voz.mp3'),
                           '-ar', str(sr), '-ac', '1', '-f', 'f32le', '-'])
    original = np.frombuffer(raw, '<f4').astype(float)
    voz = np.zeros(n)
    cortes = cfg['voz'] + [{'corte': len(original) / sr}]
    for c, prox in zip(cortes, cortes[1:]):
        src = original[ix(c['corte']):ix(prox['corte'])].copy()
        if c['corte']:
            assert max(abs(src[:ix(.005)])) < .01
        fade = suavizar(np.arange(ix(.004)), 0, ix(.004))
        src[:len(fade)] *= fade
        src[-len(fade):] *= fade[::-1]
        k = ix(c['corte'] + c['deslocamento'])
        assert k+len(src) <= n and not np.any(voz[k:k+len(src)])
        voz[k:k+len(src)] = src
    voz = filtro(voz, 72, 'highpass')
    # Reduz só os picos fortes do narrador. As pausas permanecem pausas.
    voz /= np.maximum(1, envelope(voz, .018, .032)/.185)**.63
    voz *= 10**((-19.2-lufs(voz)[0])/20)
    return voz



def colocar(pista, pos, onda, ganho, pan=0):
    i = ix(pos)
    z = np.arange(len(onda))/sr
    w = onda * suavizar(z,0,.00065)*(1-suavizar(z,z[-1]-.009,z[-1]))
    pista[i:i+len(onda)] += w[:n-i,None] * ganho * np.sqrt([1-pan,1+pan])


def nota(pista, pos, hz, ganho, queda, timbre=.29, var=0, pan=0, ataque=.002):
    z = np.arange(ix(queda*5+.022))/sr
    fase = tau*(hz*z + var*.022*(1-np.exp(-z/.022)))
    onda = np.sin(fase)+timbre*np.sin(2*fase)+timbre**2*np.sin(fase*3)+timbre**3*np.sin(fase*4)
    colocar(pista,pos,onda*suavizar(z,0,ataque)*np.exp(-z/queda),ganho,pan)


def ar(pista, pos, dur, banda, ganho, pan=0, seco=False):
    z = np.arange(ix(dur))/sr
    onda = filtro(rng.normal(size=len(z)),banda,'bandpass')
    forma = np.exp(-z/(dur*.125)) if seco else np.sin(math.pi*z/dur)**2.45
    colocar(pista, pos, onda*forma/np.std(onda), ganho, pan)


def clique(pos, pan=0, vol=1, pitch=1):
    nota(fx,pos,1090*pitch,.036*vol,.013,.28,552,pan,.0005)
    nota(fx,pos+.016,479*pitch,.044*vol,.029,.27,84,pan,.001)
    ar(fx,pos,.075,(1300,7000),.039*vol,pan,True)


def impacto(pos, ganho=1):
    nota(fx,pos,49,.161*ganho,.186,.34,151)
    nota(fx,pos+.012,97.998,.057*ganho,.099,.44,78)
    ar(fx,pos,.29,(79,546),.042*ganho,.02,True)


def efeito(nome, corte):
    arquivo=base/'tomada'/(nome+'.mp3')
    trans = sp.check_output(['ffmpeg','-v','error','-i',str(arquivo),
                            '-ar',str(sr),'-ac','1','-f','f32le','-'])
    z = filtro(np.frombuffer(trans,'<f4').astype(float),corte,'bandpass')
    return z/np.std(z)



def hz(midi):
    return 440*2**((midi-69)/12)


def sino(pista,pos,midi,vol,pan=0,dur=.44):
    """Ataque de feltro, corpo de celesta e parciais agudos curtos em estéreo."""
    s = np.arange(ix(dur*4.3))/sr
    f = hz(midi)
    for lado in (-1,1):
        fase = tau*f*(1+lado*.0013)*s
        arpejo = np.zeros_like(s)
        for razao,ganho,dec in [(1,1,1),(2.003,.24,.42),(2.77,.13,.18),(4.05,.10,.27),(5.41,.062,.12)]:
            arpejo += ganho*np.sin(fase*razao)*np.exp(-s/(dur*dec))
        colocar(pista,pos+(.002 if lado==1 else 0),arpejo*suavizar(s,0,.0023),.51*vol,pan*.6+lado*.39)
    ar(pista,pos,.064,(1590,6440),vol*.096,pan,True)


def cristal(pos,tom,vol=.7,pan=0,ext=.34):
    sino(fx,pos,tom,.047*vol,pan,ext)
    sino(fx,pos+.093,tom+12,.015*vol,-pan,ext*.74)
    ar(fx,pos,.181,(4000,8200),vol*.004,pan)


def varrer(pos,dur,vol=1,sobe=True):
    s=np.arange(ix(dur))/sr
    f0,f1=(178,973) if sobe else (911,99)
    fase=tau*(f0*s+.5*(f1-f0)*s*s/dur)
    onda=filtro(rng.normal(size=s.size),(287,1717),'bandpass')
    onda=.54*np.sin(fase)+.26*np.sin(fase*1.495)+.58*onda/np.std(onda)
    for j in [-1,1]:
        colocar(fx,pos+max(j*.034,0),onda*np.sin(np.pi*s/dur)**3,.018*vol,j*.76)


def impressao(pos, inicio, fim, velocidade=1, ganho=.021, panorama=0):
    audio = efeito('impressora', (134, 6800))[ix(inicio):ix(fim)]
    audio = resample_poly(audio, 100, round(100*velocidade))
    colocar(mecanismo, pos, audio, ganho, panorama)


def cedula(pos, dur=.24, pan=.1, vol=1):
    # Duas flexões do papel e a borda batendo na mesa.
    ar(mecanismo,pos,dur,(510,3854),.016*vol,pan)
    ar(mecanismo,pos+.021,dur*.51,(2320,6451),.008*vol,-pan)
    ar(mecanismo,pos+dur*.64,.082,(388,2720),.027*vol,pan,True)
    nota(mecanismo,pos+dur*.65,185,.035*vol,.031,.56,72,pan)


def carimbo(pos, volume=.9):
    nota(mecanismo,pos,99,.126*volume,.094,.40,245)
    ar(mecanismo,pos,.16,(219,3780),.076*volume,0,True)
    ar(mecanismo,pos+.043,.071,(671,2627),.041*volume,-.1,True)
    nota(mecanismo,pos+.073,729,.034*volume,.031,.21,-74,.21)


def numerador(a,b,vol):
    # O som de catraca desacelera junto com os tambores.
    for i in range(16):
        p=i/15
        pos=a+(b-a)*(.36*p+.64*p**2)
        pan=(p-.5)*.91
        ar(mecanismo,pos,.034,(1160,4890),.018*vol,pan,True)
        nota(mecanismo,pos,317-80*p,.027*vol,.011,.65,73,pan,.0006)
    clique(b,.21,.71*vol,1.24)


def ambientes():
    # Um sopro curto, com a sala por trás da gravação real da máquina.
    for a,b in [(0,3.48),(17.03,20.31),(28.87,31.68),(49.07,53.88),(54.02,60.42)]:
        ar(ambiente,a,b-a,(108,371),.0038,.2)
        ar(ambiente,a,b-a,(528,1418),.0018,-.22)
    for a,b in [(9.39,17.02),(39.54,43.42),(64.69,67.38)]:
        ar(ambiente,a,b-a,(105,667),.0048,-.14)
        for i,p in enumerate([40,47,52]):
            nota(ambiente,a+.025*i,hz(p),.007,(b-a)*.55,.18,0,.32*(i-1),.38)
    # A passagem da luz pela cidade resolve o som do laser em três alturas.
    s=np.arange(ix(2.62))/sr
    p=tau*(227*s+42*s*s-9*s*s*s+1.1*np.sin(4*s))
    onda=(np.sin(p)+.18*np.sin(p*2.002)+.24*np.sin(1.5*p))
    colocar(ambiente,11.65,onda*np.sin(np.pi*s/2.62)**1.28,.012,-.19)


def gestos():
    impressao(.026,0,2.39,1.17,.025,-.17)
    numerador(.78,1.88,.8)
    impacto(.012,.57)
    carimbo(1.69,.67)
    cristal(1.923,76,.53,.25)
    cedula(3.27,.317,-.18)
    impacto(3.48,.64)
    for a,pan in [(5.04,-.49),(5.44,.43),(5.89,0)]:
        cedula(a,.33,pan,.84)
    cristal(6.023,71,.56,0,.171)
    clique(7.37,-.45,.73,1.05)
    clique(8.10,.45,.99,1.31)
    varrer(8.72,1.08,.89,False)
    cedula(8.89,.467,-.27,.54)
    clique(10.09,.16,.60,.83)
    varrer(11.65,.56,.77)
    cristal(12.16,74,.57,.34)
    impacto(12.85,.71)
    for i in range(3):
        cristal(13.605+i*.341,[62,66,69][i],.50,.6*i-.6,.24)
    for i in range(6):
        nota(fx,15.61+.121*i,hz([64,67,71,74,76,79][i]),.019,.069,.16,4,-.58+.2*i)
    impressao(17.12,.37,2.4,1.30,.021,.07)
    for i in range(3):
        cedula(17.55+i*.371,.252,.34*(i-1),.7)
    for i in range(3):
        clique(20.399+i*.27,.27*(i-1),.63,.96+i*.19)
    varrer(21.81,.72,.65)
    impacto(22.58,.72)
    cristal(22.64,76,.64)
    # A ação tem um motivo de papel e o dinheiro, um par de notas curtas.
    cedula(23.86,.28,-.33)
    cedula(24.61,.39,.45)
    cristal(25.66,71,.62,.4)
    cristal(25.93,76,.71,-.43)
    clique(26.03,-.36,.62)
    cristal(27.18,67,.67,.27)
    varrer(28.27,.62,.58)
    for i in range(11):
        cedula(28.912+i*.066,.177,.41*(-1)**i,.52+.024*i)
    carimbo(29.73,.71)
    impacto(30.76,.41)
    clique(31.95,.26,.82)
    numerador(32.48,33.49,.85)
    cristal(33.56,76,.71,.4)
    varrer(35.16,1.20,.87,False)
    # Os trinta apoios têm acento no fim de cada fileira. O 31º cai isolado.
    for i in range(1,30):
        pos=36.15+i*.075
        v=.81 if i%10==9 else .32
        pan=(i%10-4.5)*.135
        ar(mecanismo,pos,.083,(401,3188),.048*v,pan,True)
        nota(mecanismo,pos,141+i%10*7,.084*v,.037,.4,173,pan)
    cedula(38.43,.32,-.27)
    carimbo(38.885,.95)
    impacto(38.9,.56)
    cristal(39.49,71,.86,.22)
    clique(41.423,-.16,.61)
    clique(43.278,.28,.6,1.38)
    numerador(43.54,45.13,.96)
    for i,p in enumerate([67,71,76]):
        cristal(45.108+i*.07,p,.76,.35*(i-1))
    carimbo(47.552,1.22)
    impacto(47.553,.76)
    impressao(49.145,.89,1.91,.88,.022,-.24)
    clique(50.39,-.16,.56,.72)
    varrer(50.84,.67,.47)
    nota(mecanismo,51.56,620,.026,.122,.51,202,.34)
    impressao(52.032,1.71,2.4,.85,.034,.37)
    carimbo(52.282,1.18)
    cristal(52.47,79,.57,.56,.203)
    cristal(52.65,71,.57,-.39,.205)
    impressao(53.956,.07,1.85,1.17,.022,-.1)
    impressao(56.35,.28,.93,.96,.016,.15)
    impressao(57.482,.74,2.4,1.36,.019,-.1)
    cristal(58.468,74,.88,.23)
    cedula(59.16,.28,.37)
    cedula(60.392,.453,.27)
    cristal(60.82,71,.64,0,.177)
    cedula(61.55,.504,-.43)
    clique(62.71,.33,.78,1.2)
    cristal(63.01,71,.56,.42)
    cedula(63.67,.52,.07,.72)
    # Reduz o ritmo até o espectador ter tempo de adivinhar o destino do dinheiro.
    for i in range(4):
        clique(65.135+.545*i,.21*(-1)**i,.40+.056*i,1.25-.05*i)
    impacto(67.916,1.08)
    nota(fx,67.92,220,.059,.11,.33,53)
    cedula(68.672,.44,.37)
    cristal(69.837,71,.73,.32)
    cristal(70.088,76,.86,-.42)
    clique(70.142,-.39,.79)
    cedula(71.134,.33,-.19)
    clique(71.472,-.27,.71)
    cedula(73.19,.31,.32)
    clique(73.433,.31,.77)
    cristal(74.395,76,.71)


def ritmo():
    # Baixo, acordes de tecla curta e aro. A síncope vem do motor interrompido pelo corte.
    acordes=[
        (40,[52,55,59,62,66]), (36,[52,55,57,59,62]),
        (33,[48,55,59,60,64]), (35,[51,54,57,59,63]),
        (31,[50,55,59,62,69]), (38,[50,54,57,60,64])]
    ordem=[0,0,2,3, 0,1,4,5, 2,3,2,3, 0,1,4,5, 2,3,0,1, 4,5,2,3,
           0,1,2,3, 4,5,0,1, 2,3,0,1, 3,0]
    assert len(ordem)*2-1==n/sr
    for c,h in enumerate(ordem):
        a=c*2.
        baixo,notas=acordes[h]
        suave=c in {0,1,4,5,6,10,12,14,16,18,21,22,24,25,26,27,28,30,32,33,37}
        amp=.71 if suave else 1
        for j,p in enumerate(notas[:4]):
            nota(musica,a+.008*j,hz(p),.012*amp,.723,.15,1,.35*(-1)**j,.105)
            nota(musica,a+.014*j,hz(p)*1.002,.0066*amp,.888,.19,-2,-.56*(-1)**j,.166)
        for i in range(16):
            z=a+.125*i+.012*(i%2)
            if z>74.4 or 65.48<z<67.94: continue
            if i in ([0,8] if suave else [0,7,10] if c%2 else [0,6,8,14]):
                v=(.74 if i%4 else .99)*amp
                nota(musica,z,56,.151*v,.108,.32,153)
                ar(musica,z,.058,(671,3722),.024*v,0,True)
            if i in ([0,6,11] if suave else [0,3,6,10,13]):
                nota(musica,z+.007,hz(baixo+(12 if i==3 else 7 if i==13 else 0)),.084*amp,.165,.39,5,0,.007)
            if i in [4,12]:
                for j in range(3):
                    ar(musica,z+.007*j,.113,(901,5140),.026*amp,.24*(j-1),True)
                nota(musica,z+.01,181,.058*amp,.044,.44,137)
                nota(musica,z+.019,452,.019*amp,.021,.57,101,-.28)
            if i%4==2 or (c%4==3 and i in [7,9,15]):
                ar(musica,z,.082,(6820,13674),.014*amp,.34*(-1)**(i//4),True)
            if i in ([3,10] if suave else [0,3,7,10,14]):
                # Acordes secos e reforço de oitava só na nota de cima.
                for j,p in enumerate(notas[1:4]):
                    nota(musica,z+j*.009,hz(p),.017*amp,.076,.54,17,.28*(1-j),.003)
                if not suave and i in [3,10]:
                    sino(musica,z+.019,notas[(c+i)%5]+12,.013,-.45*(-1)**c,.147)
            if i in [6,14] and c in [1,5,9,13,15,17,19,24,29,31,35]:
                p=notas[(i//3)%5]+12
                nota(musica,z,hz(p),.020,.111,.39,51,.31,.003)
                nota(musica,z+.18,hz(p),.006,.089,.21,0,-.41,.006)

def mixar():
    voz=locucao()
    ambientes()
    gestos()
    ritmo()
    for pista,tempo,vol in [(ambiente,.095,.092),(fx,.092,.083),(musica,.115,.072)]:
        for ch in range(2):
            z=np.arange(ix(.45))/sr
            ir=filtro(rng.normal(size=z.size),5527,'lowpass')*np.exp(-z/tempo)*suavizar(z,0,.015)
            pista[:,ch]+=vol*fftconvolve(pista[:,ch],ir/np.linalg.norm(ir))[:n]
    fala=np.minimum(1,envelope(voz,.077,.134)/.088)
    saida=1-suavizar(t,74.54,74.99)
    espaco=np.ones(n)
    for a,b,fator in [(0,1.94,.55),(3.05,3.58,.75),(5.05,6.11,.32),(8.53,9.49,.60),
                      (11.53,13.67,.51),(17.18,18.68,.4),(20.16,22.66,.36),(25.3,26.1,.48),
                      (28.79,30.38,.48),(32.37,33.86,.4),(35.42,39.26,.43),(43.57,45.52,.58),
                      (46.88,47.74,.54),(51.31,52.89,.53),(54.12,55.68,.43),(57.26,58.6,.49),
                      (60.33,61.24,.38),(64.93,65.56,.43),(65.57,68.03,.99),(69.6,70.27,.39),
                      (72.79,74.88,.47)]:
        espaco *= 1-fator*(suavizar(t,a-.17,a)-suavizar(t,b,b+.13))
    pistas={'voz':voz[:,None],
            'ambiente':ambiente*((1-.60*fala)*saida*1.80)[:,None],
            'mecanismo':mecanismo*((1-.57*fala)*saida*1.31)[:,None],
            'efeitos':fx*((1-.41*fala)*saida)[:,None],
            'trilha':musica*((1-.33*fala)*espaco*saida*1.14)[:,None]}
    total=sum(pistas.values())
    ganho=10**((-15.93-lufs(total)[0])/20)
    limite=ganho/np.maximum(1,envelope(np.max(abs(total),axis=1),.008,.013)*ganho/.732)
    for nome,onda in pistas.items():
        salvar(nome,(onda*limite[:,None]).squeeze())
    total*=limite[:,None]
    l,pico=lufs(total)
    print('Mixagem',l,'LUFS ·',pico,'dBTP · correlação',round(float(np.corrcoef(total.T)[0,1]),3))
    assert -16.9<l<-15 and pico < -1.15
    salvar('mix',total)


if __name__=='__main__':
    mixar()
