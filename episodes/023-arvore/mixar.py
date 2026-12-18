"""Montagem da voz, cartão, sonificação dos dois microscópios e trilha original em 120 BPM."""
from pathlib import Path
import hashlib
import json
import math
import subprocess as sp

import numpy as np
from scipy.io import wavfile
from scipy.ndimage import uniform_filter1d, maximum_filter1d
from scipy.signal import butter, sosfilt, fftconvolve

base = Path(__file__).resolve().parent
cfg = json.loads((base / 'edicao.json').read_text())
out = base.parents[1] / '.cache' / 'threedim' / cfg['id']
out.mkdir(parents=True, exist_ok=True)
sr = 48000
fps = cfg['fps']
n = cfg['quadros'] * sr // fps
t = np.arange(n) / sr
tau = math.tau
rng = np.random.default_rng(231218)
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


def ambientes():
    # A abertura do cartão vem de uma única tomada seca.
    papel=efeito('papel',(137,12750))
    colocar(mecanismo,11.98,papel,.043,-.13)
    colocar(mecanismo,86.33,papel[::-1],.022,.10)
    for pos,fim,pitch in [(22.97,28.41,56),(40.26,46.88,78),(52.29,57.67,84),(57.58,64.02,110)]:
        s=np.arange(ix(fim-pos))/sr
        porta=suavizar(s,0,.56)*(1-suavizar(s,s[-1]-.59,s[-1]))
        onda=sum(a*np.sin(tau*(pitch*b*s+.18*np.sin(2.9*s))) for a,b in [(1,1),(.35,2.013),(.26,3),(.14,5)])
        for lado in [-1,1]:
            vento=filtro(rng.normal(size=len(s)),(62,512),'bandpass')
            colocar(ambiente,pos,(.010*onda+.006*vento/np.std(vento))*porta,1,.62*lado)
    # Calor e bandeja. A solenidade do som ambiente abre espaço para o traço.
    ar(ambiente,23.18,4.08,(230,1701),.015)
    for a in np.linspace(24.19,26.57,25):
        nota(mecanismo,a+rng.random()*.06,797+rng.random()*1473,.011,.021,.17,61,float(rng.uniform(-.75,.75)))
    ar(mecanismo,40.51,1.11,(147,1252),.023,-.32)
    for k,p in enumerate((42.06,43.01,43.96,45.02,52.48,53.25,54.12)):
        s=np.arange(ix(.59))/sr
        onda=np.sin(tau*(168*s+24*s**2+2*np.sin(6*s)))
        colocar(mecanismo,p,onda*np.sin(math.pi*s/.59)**2,.017,(-1)**k*.29)
    for j in range(13):
        ar(mecanismo,46.48+.109*j,.065,(1376,4772),.009,(-1)**j*.44,True)
        nota(mecanismo,46.49+.11*j,401+34*j,.014,.024,.13,26,.34*(-1)**j)
    # Variação de tensão audível. Nenhuma alegação sobre o som real da amostra.
    s=np.arange(ix(3.68))/sr
    amp=suavizar(s,0,.25)*(1-suavizar(s,3.12,3.65))
    sinal=np.sin(tau*(289*s+.07*np.sin(61*s)))+.3*np.sin(tau*448*s)
    colocar(mecanismo,53.75,sinal*amp*(.68+.29*np.sin(9*s)),.014)
    for i in range(12):
        clique(57.96+i*.112-.00171*i*i,.05,.34,.74+i*.036)

def gestos():
    # O motivo de três notas volta quando a estrela deixa o carbono à vista.
    for pos,midi,vol in [(0.014,76,.048),(.167,83,.034),(.33,90,.031),(.89,86,.021),
                        (1.38,83,.024),(2.28,78,.028),(3.21,81,.022),(3.98,86,.021),
                        (5.41,79,.036),(5.66,83,.027),(6.17,86,.031),(7.88,83,.026),
                        (9.35,88,.033),(12.91,78,.019),(14.14,83,.027),
                        (68.71,83,.027),(68.88,90,.025),(77.31,88,.032),(86.94,83,.026)]:
        sino(fx,pos,midi,vol,.29*np.sin(4*pos),.49)
    for a,nivel in [(0,.72),(5.58,.81),(11.9,.35),(19.65,.52),(23.31,.48),(26.58,.65),
                    (33.56,.54),(35.58,.67),(40.52,.44),(46.48,.57),(52.49,.55),
                    (57.48,.39),(63.62,.62),(66.63,.47),(68.73,.52),(73.13,.66),
                    (79.53,.4),(82.22,.5),(85.73,.48)]:
        impacto(a,nivel)
    for a,midi,vol,pan in [(0,76,.86,-.3),(.144,83,.62,.14),(.314,90,.56,.4),
                           (1.63,78,.54,.22),(2.65,71,.76,-.63),(3.45,76,.85,0),(4.28,78,.88,.55),
                           (5.61,79,.96,.23),(6.47,71,.67,-.29),(8.44,78,.62,.4),(9.17,83,1,-.32),
                           (13.72,79,.61,.33),(18.74,83,.79,-.31),(19,88,.62,.47),
                           (20.31,71,.49,-.26),(21.11,76,.49,.26),(27.1,71,.68,-.42),
                           (27.3,74,.62,.37),(27.51,78,.64,-.32),(30.01,83,.39,.28),
                           (32.17,86,.57,-.4),(35.70,79,.49,0),(39.48,78,.67,-.2),
                           (47.91,79,.81,.42),(49,76,.51,-.33),(51.94,83,.62,.3),
                           (59.51,74,.49,.31),(61.42,78,.66,-.36),(62.47,83,.63,.37),
                           (66.99,76,.45,-.34),(68.32,78,.75,-.48),(68.53,83,.79,.07),(68.77,90,.72,.51),
                           (70.1,71,.44,-.46),(71.09,83,.72,.53),(73.41,78,.68,0),
                           (76.67,71,.76,-.32),(76.93,78,.65,.24),(77.21,88,.99,.06),
                           (81.1,76,.75,-.36),(82.24,83,.66,.05),(84.46,79,.71,.32),
                           (86.12,71,.77,-.21),(86.39,76,.85,.08),(86.77,79,.52,.37)]:
        cristal(a,midi,vol,pan)
    for pos,dur,vol,sobe in [(4.97,.66,.81,False),(7.87,.66,.77,True),(9.67,.55,.81,False),
                             (11.45,.62,.59,True),(15.44,.57,.41,True),(19.21,.58,.76,False),
                             (22.86,.74,.55,True),(26.16,.65,.73,True),(33.32,.86,.81,False),
                             (34.46,1.09,.73,False),(37.48,.81,.68,True),(40.16,.54,.63,False),
                             (46.07,.76,.53,True),(47.89,.97,.47,True),(52.08,.74,.46,False),
                             (55.26,.81,.46,True),(57.11,.64,.54,False),(60.94,.62,.51,True),
                             (63.24,.61,.76,False),(65.6,1.28,.6,True),(67.96,.79,.53,True),
                             (69.21,.51,.64,True),(72.81,.54,.51,False),(78.38,.88,.94,False),
                             (82,.49,.52,False),(85.42,.65,.45,False)]:
        if pos in [7.87,15.44,19.21,37.48,47.89,60.94,69.21,72.81,85.42]:
            ar(fx,pos,dur,(380,1700),vol*.010,.2 if sobe else -.2)
        elif pos in [11.45,22.86,33.32,40.16,52.08,57.11,63.24,82]:
            ar(fx,pos,dur,(151,1017),vol*.017,-.15)
            nota(fx,pos+dur*.26,112,.024*vol,.123,.28,212,.25,.062)
        else:
            varrer(pos,dur,vol*.92,sobe)
    for a,vol in [(1.58,.54),(5.53,.92),(9.91,1.02),(14.34,.47),(19.67,.63),(22.13,.35),
                  (28.35,.74),(30.95,.71),(38.88,.73),(41.42,.86),(45.23,.50),(47.92,.54),
                  (53.69,.65),(57.49,.79),(61.24,.98),(63.66,.73),(69.81,.56),(70.97,.52),
                  (75.55,.72),(78.79,1.1),(79.41,.87),(80.91,.72),(83.03,.47)]:
        clique(a,.09,vol)
    for i in range(12):
        a=17.43+i*.133
        ar(fx,a,.123,(900,4790),.012,.35*math.sin(i*2.15))
    for a,q,dur in [(28.41,13,1.07),(30.94,10,1.15),(33.86,14,1.18),(50.26,5,.57),(51.22,6,.57),(64.17,7,1.26)]:
        for i in range(q):
            vol=.61 if q<=6 else .26
            nota(fx,a+i*dur/q,309*2**(i/q),.037*vol,.04,.31,75,(i/q-.5)*1.24)
            ar(fx,a+i*dur/q,.044,(1402,5518),.017*vol,(i/q-.5)*1.17,True)

def ritmo():
    acordes=[
        (40,[52,55,59,62,66]), (36,[48,55,59,62,64]), (31,[50,55,59,62,69]),
        (38,[50,57,62,66,71]), (33,[48,52,57,59,64]), (35,[51,54,57,59,66]),
        (35,[50,54,59,62,69]), (38,[52,57,62,66,71])]
    ordem=[0,0,1,6, 4,5,2,3, 0,6,4,5, 0,1,2,3, 4,4,5,5,
           0,6,1,1, 4,6,3,0, 1,4,5,5, 2,3,0,1, 4,6,5,5, 0,1,6,0]
    assert len(ordem)*sr*2==n
    for c,indice in enumerate(ordem):
        a=c*2.
        baixo,notas=acordes[indice]
        leve=c in {0,1,2,4,6,7,9,11,13,17,18,19,22,23,24,25,27,29,30,34,37,38,39,42,43}
        amp=.79 if leve else .97
        # Cama estéreo, duas oitavas separadas e contrabaixo sincopado.
        for j,p in enumerate(notas[:4]):
            nota(musica,a+.014*j,hz(p),.015*amp,.81,.11,1,.42*(-1)**j,.156)
            nota(musica,a+.016*j,hz(p)*1.003,.008*amp,1.04,.21,-2,-.46*(-1)**j,.171)
        ritmo=(0,5,9,14) if c%2 else (0,3,6,10,13)
        tema=(2,4,3,1) if c%2 else (1,2,4,2,3)
        for i in range(16):
            z=a+.125*i+.013*(i%2)
            if z>=86.7 or 78.43<=z<80.81: continue
            if i in ([0,8] if leve else [0,7,10] if c%2 else [0,6,8,14]):
                v=(.74 if i%4 else .99)*amp
                nota(musica,z,54,.143*v,.095,.31,158)
                ar(musica,z,.061,(682,3517),.024*v,0,True)
            if i in ([0,6,11] if leve else [0,3,6,10,13]):
                nota(musica,z+.007,hz(baixo+(12 if i==3 else 7 if i==13 else 0)),.076*amp,.154,.41,5,0,.01)
            if i in [4,12] and c!=43:
                for j in range(3):
                    ar(musica,z+.007*j,.134,(784,4912),.026*amp,.21*(j-1),True)
                nota(musica,z+.01,188,.052*amp,.051,.35,103)
            if i%4==2 or (c%4==3 and i in [7,9,15]):
                ar(musica,z,.077,(5844,13443),.015*amp,.28*(-1)**(i//4),True)
            if i in ritmo and (not leve or i in [0,9,10]):
                p=notas[tema[ritmo.index(i)]]
                nota(musica,z+.022,hz(p),.025*amp,.113,.52,6,.41*(-1)**i,.005)
                if c%4 in [1,2]:
                    sino(musica,z+.046,p+12,.011*amp,-.56*(-1)**i,.189)
                    nota(musica,z+.284,hz(p),.006,.214,.21,0,.39*(-1)**i,.018)
        if c in [2,7,15,16,24,30,32,37,41]:
            for j in range(6):
                ar(musica,a+.25*j,.124,(7600,12400),.006,.39*(-1)**j,True)
                sino(musica,a+.25*j,notas[(j+1)%4]+19,.006,.57*(-1)**j,.16)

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
    saida=1-suavizar(t,87.52,87.98)
    espaco=np.ones(n)
    for a,b,fator in [(0,.6,.39),(2.24,4.84,.42),(4.95,5.56,.91),(8.21,10.75,.46),(11.84,13.82,.49),
                      (17.32,18.82,.41),(22.49,24.15,.35),(26.23,27.01,.59),(33.54,35.73,.33),
                      (37.78,40.11,.33),(40.76,43.06,.23),(45.17,47.95,.63),(49.92,51.94,.64),
                      (52.43,53.19,.42),(54.33,56.45,.29),(57.38,58.64,.54),(60.72,61.61,.36),
                      (63.51,65.09,.37),(68.27,68.84,.37),(73.04,74.34,.47),(76.62,77.77,.53),
                      (78.56,80.71,.98),(81.03,81.62,.36),(84.75,86.47,.56),(86.67,87.99,.78)]:
        espaco *= 1-fator*(suavizar(t,a-.17,a)-suavizar(t,b,b+.13))
    pistas={'voz':voz[:,None],
            'ambiente':ambiente*((1-.60*fala)*saida)[:,None],
            'mecanismo':mecanismo*((1-.57*fala)*saida)[:,None],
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
