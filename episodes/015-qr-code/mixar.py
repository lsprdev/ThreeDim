"""Mixagem local a 48 kHz. Não chama serviços de geração."""

import json
import math
import subprocess as sp
from pathlib import Path

import numpy as np

e = Path(__file__).resolve().parent
out = e.parents[1] / "local/015-qr-code"
out.mkdir(exist_ok=True, parents=True)
cfg = json.loads((e / "edicao.json").read_text())
tc = {p["id"]: p["frame"] / 30 for p in cfg["planos"]}
sr = 48000
total = cfg["quadros"] * 1600
samples = lambda t: round(sr * t)


def ler(nome, fx):
    return np.frombuffer(
        sp.check_output(
            [
                "ffmpeg",
                "-v",
                "error",
                "-i",
                str(
                    (e.parent / "014-hd-ssd" if nome in {"gato", "micro"} else e)
                    / "tomada"
                    / f"{nome}.mp3"
                ),
                "-af",
                fx,
                "-ac",
                "1",
                "-ar",
                str(sr),
                "-f",
                "f32le",
                "-",
            ]
        ),
        dtype="<f4",
    )


def salvar(nome, sinal):
    sp.run(
        [
            "ffmpeg",
            "-v",
            "error",
            "-y",
            "-f",
            "f32le",
            "-ar",
            str(sr),
            "-ac",
            str(sinal.ndim),
            "-i",
            "-",
            "-c:a",
            "pcm_s24le",
            str(out / (nome + ".wav")),
        ],
        input=sinal.astype("<f4").tobytes(),
        check=True,
    )


def rampa(n, ataque, solta):
    env = np.ones(n, dtype="f")
    for side, dur in [(env, ataque), (env[::-1], solta)]:
        m = min(n, samples(dur))
        side[:m] *= np.sin(np.linspace(0, np.pi / 2, m)) ** 2
    return env


def ganho(db):
    return 10 ** (db / 20)


def normalizar(x, db, peak=0.7):
    rms = np.sqrt(np.mean(x * x) + 1e-12)
    return x * min(ganho(db) / rms, peak / (np.max(abs(x)) + 1e-8))


raw = ler(
    "voz",
    "highpass=f=70,equalizer=f=290:t=q:w=1.1:g=-1,equalizer=f=3200:t=q:w=1:g=0.7,acompressor=threshold=0.18:ratio=2:attack=15:release=95",
)
voz = np.zeros(total, dtype="f")
for a, b, off in cfg["trechos"]:
    pedaco = raw[samples(a) : samples(b)]
    k = samples(a + off)
    voz[k : k + len(pedaco)] = pedaco * rampa(len(pedaco), 0.003, 0.006)
voz = normalizar(voz, -19, 0.87)
salvar("locucao", voz)
sfx = np.zeros((total, 2), dtype="f")
banco = {
    n: ler(n, "highpass=f=48,lowpass=f=15500")
    for n in [*json.loads((e / "sons.json").read_text()), "gato", "micro"]
}


def tocar(t, x, db, pan=0, ataque=0.008, solta=0.035, move=0):
    ini = samples(t)
    assert 0 <= ini < total
    n = min(len(x), total - ini)
    z = normalizar(x[:n], db, min(0.36, ganho(db + 15))) * rampa(n, ataque, solta)
    p = np.linspace(pan, pan + move, n, dtype="f") if move else pan
    sfx[ini : ini + n, 0] += z * np.sqrt(1 - p)
    sfx[ini : ini + n, 1] += z * np.sqrt(1 + p)


def som(
    chave,
    nome,
    db,
    d=0,
    delta=0,
    pan=0,
    vel=1,
    trecho=0,
    fade=0.08,
    ataque=0.01,
    move=0,
):
    inicio = tc[chave] + delta
    src = banco[nome]
    if d == 0:
        d = (len(src) / sr - trecho) / abs(vel)
    if vel < 0:
        src = src[::-1]
    y = np.interp(
        (np.arange(samples(d)) * abs(vel) + trecho * sr) % len(src),
        np.arange(len(src)),
        src,
    )
    tocar(inicio, y, db, pan, ataque, fade, move)


def tom(t, f, d, db, pan=0, f2=None, decai=4, move=0):
    x = np.arange(samples(d)) / sr
    p = math.tau * (x * f + 0.5 * ((f2 or f) - f) * x * x / d)
    w = (np.sin(p) + 0.18 * np.sin(p * 2) + 0.065 * np.sin(p * 3.01)) * np.exp(-decai * x / d)
    tocar(t, w, db, pan, 0.006, min(0.085, d * 0.28), move)


# Pequena trilha original. Contrabaixo dedilhado com corda de Karplus e Strong
# e resposta de marimba. Tempo de 120 bpm. As pausas acompanham os cortes.
rng = np.random.default_rng(3315)


def nota(m):
    return 440 * 2 ** ((m - 69) / 12)


def corda(m, inicio, nivel, dur=0.4, pan=-0.13):
    n = samples(dur)
    d = round(sr / nota(m) - 0.5)
    exc = rng.normal(size=d)
    exc -= exc.mean()
    # Ataque de dedo. Posição do toque seleciona harmônicos da corda.
    exc = exc - np.roll(exc, d // 5)
    for j in range(32):
        exc = (exc + np.roll(exc, 1)) * 0.5
    w = np.zeros(n)
    for i in range(0, n, d):
        w[i : i + d] = exc[: min(d, n - i)]
        exc = 0.96 * (exc + np.roll(exc, 1)) * 0.5
    x = np.arange(n) / sr
    w = w / (1e-7 + np.std(w)) + 0.82 * np.sin(math.tau * nota(m) * x) * np.exp(-6 * x)
    tocar(inicio, w, nivel, pan, 0.003, 0.062)


def madeira(m, inicio, nivel, dur=0.38, pan=0.12):
    x = np.arange(samples(dur)) / sr
    p = math.tau * nota(m) * x
    w = sum(
        a * np.sin(p * f) * np.exp(-x * dec)
        for a, f, dec in [(1, 1, 9), (0.22, 2.001, 18), (0.30, 3.98, 26), (0.09, 9.35, 40)]
    )
    tocar(inicio, w, nivel, pan, 0.002, 0.055)


def pulso(t):
    x = np.arange(samples(0.11)) / sr
    w = np.exp(-32 * x) * np.sin(math.tau * (69 * x + 2.3 * (1 - np.exp(-41 * x))))
    tocar(t, w, -34, 0, 0.002, 0.036)


def guizo(plano, dt, nivel, dur=0.61):
    # Mesma tomada, lado e velocidade no detalhe e no plano de revelação.
    som(plano, "guizo", nivel, dur, dt, pan=0.39, vel=1.09, trecho=0.045, fade=0.153)


# Quatro compassos, a frase final muda quando a câmera encontra as peças.
def frase(inicio, raiz, resposta, db=-36):
    for delta, baixo in [(0, 0), (0.75, 7), (1.5, 12)]:
        corda(raiz + baixo, inicio + delta, db - 1.2, 0.30 if delta else 0.51)
    for i, (at, m) in enumerate(resposta):
        madeira(raiz + 24 + m, inicio + at, db - 0.12, 0.31, 0.18 - 0.2 * (i % 2))
    pulso(inicio)
    pulso(inicio + 1)


def motivo(inicio):
    frase(inicio, 38, [(0.26, 3), (0.48, 7), (1.26, 10), (1.46, 9)])
    frase(inicio + 2, 34, [(0.50, 7), (1.27, 5)])
    frase(inicio + 4, 36, [(0.24, 4), (0.75, 7), (1.23, 9), (1.50, 7)])
    frase(inicio + 6, 33, [(0.47, 4), (1.02, 7), (1.26, 4)])


frase(0.08, 38, [(0.28, 3), (0.51, 7), (1.26, 10)], -35)

frase(tc["copias"] + 0.035, 38, [(0.26, 3), (0.51, 7), (1.26, 10)])
frase(tc["copias"] + 2.035, 34, [(0.53, 7), (1.27, 5)])
corda(45, 9.0, -36, 0.47)
for i in range(2):
    madeira(69 if i == 0 else 73, tc["escolha"] + 0.14 + 0.44 * i, -31, 0.41, -0.23 + 0.42 * i)
motivo(11.30)
motivo(19.30)
frase(27.3, 38, [(0.27, 3), (0.75, 7), (1.26, 12)], -35)
corda(34, 29.36, -33, 0.58)
madeira(65, 29.64, -36)
madeira(69, 29.78, -36)
# A trilha para no guizo. O gato responde no espaço sem voz.
corda(38, 34.29, -31, 0.36)
corda(45, 34.76, -34, 0.27)
frase(tc["seguir"] - 0.07, 38, [(0.23, 3), (0.49, 7), (0.78, 10), (1.02, 12), (1.45, 7)], -33.5)
corda(38, 38.76, -31, 0.49)
madeira(74, 38.82, -31, 0.44)
musica = sfx.copy()
sfx.fill(0)


# Efeitos diegéticos em perspectiva e sons convencionais da visualização.
som("aposta", "loja", -45, total / sr, pan=0.05, ataque=0.06, fade=0.31)
som("aposta", "pecas", -28, 0.27, 0.08, pan=-0.31, vel=0.99, ataque=0.004)
som("aposta", "pecas", -29, 0.24, 0.53, pan=0.28, vel=1.19, ataque=0.004)
som("flagra", "pecas", -26, 0.28, 0.22, pan=-0.53, vel=0.94, move=0.48)
guizo("aposta", 2.125, -27.1)
guizo("flagra", 1.76, -30, 0.48)
som("flagra", "pecas", -26.3, 0.3, 1.67, pan=-0.26, move=0.72, vel=1.28)
som("copias", "fita", -33, 0.39, -0.15, pan=0.18, vel=2.4, fade=0.1)
som("copias", "pecas", -29, 0.28, 0.20, pan=-0.27, vel=1.2)
som("copias", "pecas", -30, 0.32, 0.97, pan=0.37, vel=1.01)
for k, pl in enumerate(("canto", "meio", "perda")):
    som(
        pl,
        "pecas",
        -26.2,
        1.21,
        0.12,
        pan=-0.48 + 0.15 * k,
        vel=1.04 + k * 0.13,
        trecho=0.70,
        move=0.83 - 0.15 * k,
    )
    som(pl, "micro", -38, 0.69, 0.16, pan=-0.51, vel=2.25, trecho=0.21, move=0.9)
    for j in range(6):
        madeira(74 + 2 * j, tc[pl] + 0.16 + j * 0.077, -44, 0.119, -0.27 + j * 0.12)
som("celular", "micro", -32, 0.57, -0.044, vel=1.94, trecho=0.42, pan=-0.2, move=0.45)
for i in range(2):
    tom(tc["leituraA"] + 0.24 + 0.16 * i, 265, 0.129, -28, -0.28 + 0.48 * i, 164)
    tom(tc["leituraB"] + 0.42 + 0.30 * i, 784 + 262 * i, 0.131, -27, -0.29 + 0.58 * i)
for t, key, pan in [(0.24, "alvo", -0.39), (0.31, "tres", 0.40), (0.91, "tres", -0.46)]:
    som(key, "pecas", -33, 0.17, t, vel=1.65, pan=pan)
    tom(tc[key] + t, 659 if pan < 0 else 880, 0.127, -35, pan, 784)
for i, midi in enumerate([74, 78, 81]):
    madeira(midi, tc["registrar"] + 0.10 + i * 0.205, -30, 0.31, [-0.28, 0.31, -0.16][i])
som("mergulho", "micro", -32, 1.13, -0.065, pan=0.28, vel=1.79, move=-0.47)
for i in range(10):
    tom(tc["lacuna"] + 0.24 + i * 0.095, 480 + i * 44, 0.08, -41, -0.44 + 0.08 * i)
som("correcao", "pecas", -34, 1.31, 0.02, vel=-1.1, trecho=1.02, pan=-0.4, move=0.75)
for i in range(7):
    madeira(
        [62, 65, 69, 74, 77, 81, 86][i],
        tc["correcao"] + 0.05 + i * 0.126,
        -39,
        0.44,
        -0.4 + i * 0.13,
    )
som("dados", "micro", -36, 0.92, 0.14, vel=1.95, pan=0.53, move=-0.9)
for i, fr in enumerate([880, 1175]):
    tom(tc["texto"] + 0.33 + 0.12 * i, fr, 0.175, -32, 0.13)
guizo("camera", -0.325, -26.8)
som("replay", "fita", -27.9, 1.179, -0.055, pan=0.11, vel=1.21, move=-0.29)
guizo("culpado", 0.12, -29.5, 0.51)
som("culpado", "pecas", -25, 0.32, 0.72, pan=-0.22, move=0.61, vel=1.28)
som("miado", "gato", -22.4, 0.775, 0.22, pan=0.04, vel=1.14, fade=0.17)
som("seguir", "pecas", -31, 1.12, 0.94, pan=0.24, vel=1.22, trecho=0.55, move=0.41)
som("volta", "micro", -31.5, 0.75, -0.07, vel=2.03, trecho=0.16, pan=0.33, move=-0.56)
som("volta", "pecas", -27, 0.18, 0.49, pan=-0.12, vel=0.82)

# Abaixe a trilha e os ruídos nos trechos falados, com antecipação e soltura suaves.
env = np.sqrt(np.mean(voz.reshape(-1, 1600) ** 2, axis=1))
env = np.minimum(1, env / 0.042)
env = np.convolve(
    np.pad(env, (4, 4), "edge"),
    [0.05, 0.075, 0.1, 0.15, 0.17, 0.18, 0.13, 0.09, 0.055],
    mode="valid",
)
red = np.interp(np.arange(total) / 1600, np.arange(len(env)), env)[:, None]
# Pequenas reflexões só na trilha, preservando a fala direta no centro.
for dt, vol in [(0.031, 0.096), (0.064, 0.062), (0.117, 0.038), (0.149, 0.023)]:
    delay = samples(dt)
    musica[delay:] += vol * musica[:-delay, ::-1]
musica *= 1.11 - 0.325 * red
sfx *= 1.08 - 0.24 * red
salvar("trilha", musica)
salvar("efeitos", sfx)
amb = musica + sfx
salvar("ambiente", amb)
mix = voz[:, None] + amb
pico = float(abs(mix).max())
print(
    "Duração",
    total / sr,
    "pico",
    round(pico, 3),
    "RMS da trilha e efeitos",
    *(round(10 * np.log10(np.mean(v**2)), 1) for v in (musica, sfx)),
)
salvar("soma", mix * min(1, 0.94 / pico))
