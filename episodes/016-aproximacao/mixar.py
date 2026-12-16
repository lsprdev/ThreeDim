"""Mixagem local a 48 kHz. Não chama serviços de geração."""

import json
import math
import subprocess as sp
from pathlib import Path

import numpy as np
from scipy.signal import butter, fftconvolve, sosfilt

e = Path(__file__).resolve().parent
out = e.parents[1] / "local/016-aproximacao"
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
                    (
                        e.parent / "014-hd-ssd"
                        if nome in {"trava", "micro"}
                        else e.parent / "015-qr-code"
                        if nome == "loja"
                        else e
                    )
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
    for n in [*json.loads((e / "sons.json").read_text()), "trava", "micro", "loja"]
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


# Trilha original. Duas notas reaparecem no cartão, na catraca e no retorno do trem.
tau = math.tau
rng = np.random.default_rng(1697)


def tempo(d):
    return np.arange(samples(d), dtype=float) / sr


def nota(n):
    return 440 * 2 ** ((n - 69) / 12)


def filtrar(x, lo, hi):
    return sosfilt(butter(3, [lo, hi], fs=sr, btype="bandpass", output="sos"), x)


def ruido(d, lo, hi):
    return filtrar(rng.standard_normal(samples(d)), lo, hi)


def feltro(t, n, db, d=1.77, p=0.18, vidro=0.28):
    x = tempo(d)
    f = nota(n)
    at = 1 - np.exp(-158 * x)
    y = np.zeros_like(x)
    for a, k, h in [
        (1, 1, 2.84),
        (0.33, 2.001, 5.5),
        (0.27, 3.004, 5),
        (vidro, 4.038, 5.39),
        (0.065, 7.14, 18.6),
    ]:
        fase = f * k * x * tau
        y += a * np.exp(-h * x) * (0.65 * np.sin(fase) + 0.35 * np.sin(fase * 1.00134 + 0.36))
    y = y * at + 0.021 * ruido(d, 1212, 5600) * np.exp(-75 * x)
    tocar(t, y, db, p, 0.001, 0.13, -0.23 * p)


def pad(t, acorde, db, d):
    x = tempo(d)
    for k, pan in enumerate([-0.83, 0.75]):
        y = np.zeros_like(x)
        for j, n in enumerate(acorde):
            f = nota(n)
            for i, v in enumerate([-0.047, 0, 0.034]):
                freq = f * 2 ** ((v + 0.019 * k) / 12)
                fase = (
                    tau * freq * x + 0.09 * np.sin(tau * (2.72 + 0.12 * i) * x) + rng.random() * tau
                )
                y += (np.sin(fase) + 0.28 * np.sin(fase * 2 + 0.16) + 0.1 * np.sin(fase * 3)) / (
                    1 + 0.16 * j
                )
        y *= 0.86 + 0.12 * np.cos(x * 12) + 0.2 * np.cos(x * 4)
        tocar(t, y, db - 3, pan, 0.52, 0.89)


def grave(t, n, db, d=1.04):
    x = tempo(d)
    p = tau * (x * nota(n) + 0.593 * (1 - np.exp(-28 * x)))
    y = np.sin(p) + 0.31 * np.sin(2 * p) + 0.128 * np.sin(3 * p)
    tocar(t, y * np.exp(-2.21 * x), db, 0, 0.013, 0.16)


def batida(t, db):
    x = tempo(0.33)
    fase = tau * (47 * x + 1.63 * (1 - np.exp(-46 * x)))
    y = np.sin(fase) * np.exp(-13 * x) + 0.21 * ruido(0.33, 422, 2114) * np.exp(-86 * x)
    tocar(t, y, db, 0, 0.002, 0.06)


def reverb(pista, dur, db, lo, hi):
    # Cauda decorrelacionada curta. Voz seca no centro.
    x = tempo(dur)
    for i in [0, 1]:
        ir = ruido(dur, lo, hi) * np.exp(-6.31 * x / dur) * (1 - np.exp(-75 * x))
        ir[: samples(0.017)] = 0
        ir = ir / (np.linalg.norm(ir) + 1e-6)
        pista[:, i] += ganho(db) * fftconvolve(pista[:, i], ir, mode="full")[:total]


for t, ac, d in [
    (0, [50, 57, 64, 65], 3.93),
    (3.05, [46, 53, 57, 62], 3.33),
    (5.31, [43, 50, 57, 58], 3.37),
    (7.52, [48, 55, 62, 64], 3.33),
    (9.75, [45, 52, 58, 64], 3.0),
    (11.64, [50, 57, 60, 65], 3.77),
    (14.3, [46, 53, 60, 65], 3.42),
    (16.48, [48, 55, 62, 64], 3.78),
    (19.7, [45, 52, 61], 2.29),
    (22.32, [38, 50, 57, 65], 3.74),
    (24.71, [46, 53, 60, 65], 3.32),
    (27.01, [43, 50, 57, 58], 4.32),
    (30.32, [45, 52, 58, 61], 2.96),
    (32.32, [48, 55, 58, 64], 2.86),
    (34.14, [46, 53, 60, 65], 2.07),
    (35.45, [50, 57, 64, 65], 2.46),
]:
    pad(t, ac, -35.0 if t < 20 or t > 22 else -39, d)
    grave(t + 0.013, ac[0] - 12 if ac[0] > 41 else ac[0], -31.4 if t != 19.7 else -35)
for t, n in [
    (0.035, 62),
    (0.52, 69),
    (1.0, 74),
    (1.56, 77),
    (2.04, 76),
    (3.12, 65),
    (3.61, 69),
    (4.12, 72),
    (4.85, 74),
    (5.32, 62),
    (6.36, 69),
    (7.56, 67),
    (8.04, 72),
    (8.56, 74),
    (9.1, 79),
    (9.78, 76),
    (10.83, 73),
    (11.72, 65),
    (12.01, 69),
    (12.53, 74),
    (13.5, 77),
    (14.36, 65),
    (15.4, 69),
    (15.91, 72),
    (16.45, 67),
    (16.99, 72),
    (17.52, 76),
    (18.54, 79),
    (19.09, 81),
    (19.61, 76),
    (20.09, 69),
    (21.05, 61),
    (22.42, 50),
    (23.61, 62),
    (24.78, 65),
    (25.79, 69),
    (26.32, 72),
    (27.32, 74),
    (28.29, 69),
    (29.37, 65),
    (30.44, 64),
    (31.44, 69),
    (32.22, 76),
    (32.71, 70),
    (33.02, 72),
    (33.77, 76),
    (34.16, 65),
    (34.69, 69),
    (35.45, 74),
    (35.93, 77),
    (36.35, 81),
    (37.36, 74),
]:
    feltro(
        t,
        n,
        -34.7 if t < 3 or 20 < t < 23 or t > 35 else -37.4,
        1.71,
        -0.23 if n % 2 else 0.21,
        0.126,
    )
for t0, passo, n, raiz in [
    (0.038, 0.511, 5, 38),
    (3.103, 0.516, 4, 34),
    (5.28, 0.55, 4, 31),
    (7.54, 0.552, 4, 36),
    (9.76, 0.482, 4, 33),
    (11.7, 0.532, 5, 38),
    (14.36, 0.517, 4, 34),
    (16.43, 0.513, 7, 36),
    (22.43, 0.58, 4, 38),
    (24.74, 0.53, 4, 34),
    (27.05, 0.542, 6, 31),
    (30.46, 0.535, 3, 33),
    (32.15, 0.508, 4, 36),
    (34.1, 0.484, 3, 34),
    (35.5, 0.486, 4, 38),
]:
    for j in range(n):
        t = t0 + j * passo
        batida(t, -31 if j % 2 == 0 else -37.8)
        if j % 2 == 1:
            grave(t, raiz + 12, -37, 0.33)
        if 2.6 < t < 19.75 or 23.4 < t < 36.9:
            for k in range(2):
                p = t + passo * (0.25 + k * 0.5)
                v = ruido(0.094, 3800, 9000)
                tocar(
                    p, v * np.exp(-76 * tempo(0.094)), -47.7 + 2 * k, (-1) ** k * 0.44, 0.001, 0.057
                )
            seq = (12, 19, 24, 19)
            feltro(t + 0.5 * passo, raiz + seq[j % 4] + 12, -40, 0.414, 0.3 * (-1) ** j, 0.09)

musica = sfx
reverb(musica, 1.39, -14.6, 390, 5260)
# Respiração antes da resposta. O movimento do trem termina junto com a luz.
curva = np.interp(
    np.arange(total) / sr,
    [0, 1.9, 2.7, 7.4, 19.8, 21.44, 22.14, 22.45, 34, 35.66, 37.58, 38.08, 39.61],
    [1.03, 1, 1.13, 1.06, 1.11, 0.42, 0.04, 1.24, 1.06, 1.18, 1.04, 0.05, 0.0],
)
musica *= curva[:, None]
sfx = np.zeros_like(musica)


def vento(t, d, db, pan=-0.5, move=0.83, passa=1100):
    x = tempo(d)
    y = ruido(d, 125, passa) * np.exp(-(((x / d - 0.58) / 0.225) ** 2))
    y += 0.37 * ruido(d, 92, 2450) * np.exp(-(((x / d - 0.48) / 0.193) ** 2))
    tocar(t, y, db, pan, 0.085, 0.092, move)


def farois(t):
    for i, n in enumerate((79, 86)):
        feltro(t + i * 0.088, n, -33.1 - i, 1.15, -0.23 + i * 0.41, 0.13)
    tom(t - 0.031, 301, 0.212, -33.7, 0, 574, 2.1)


def comboio(t, db):
    # Vento amplo, rodas de aço nas juntas, cauda de freio e ressonância do túnel.
    d = 3.74
    x = tempo(d)
    e = np.exp(-(((x - 1.88) / 1.13) ** 4))
    y = ruido(d, 58, 750)
    y += 0.883 * ruido(d, 120, 370)
    y += 0.22 * ruido(d, 740, 1918)
    y += 0.134 * np.sin(tau * (127 * x - 6.7 * x * x) + 0.18 * np.sin(x * 18))
    y += 0.149 * np.sin(tau * (82 * x - 2.8 * x * x))
    tocar(t, e * y, db, -0.65, 0.55, 0.36, 1.2)
    for i in range(9):
        q = t + 0.301 + i * 0.354
        for j in range(2):
            tempo_batida = tempo(0.16)
            z = ruido(0.16, 70, 2473) * np.exp(-34 * tempo_batida) + 0.5 * np.sin(
                tau * 146 * tempo_batida
            ) * np.exp(-25 * tempo_batida)
            tocar(q + 0.105 * j, z, db - 2.7 - j * 3.5, -0.45 + i * 0.123, 0.003, 0.082)
    freio = np.sin(tau * (1295 * x - 68 * x * x) + 0.79 * np.sin(21 * x))
    freio += 0.34 * np.sin(tau * (2461 * x - 107 * x * x) + 0.64 * np.cos(31 * x))
    tocar(t, np.exp(-(((x - 2.71) / 0.35) ** 2)) * freio, db - 16, 0.3, 0.02, 0.27)


som("toque", "loja", -42.4, 2.88, fade=0.624)
vento(0.042, 0.735, -33.7, 0.33, -0.58, 1440)
farois(0.686)
som("farol", "micro", -42.7, 1.06, 0.02, vel=0.69, fade=0.39, pan=-0.22, move=0.55)
vento(2.151, 1.34, -29.8, passa=1482)
comboio(1.96, -29.4)
som(
    "plataforma",
    "estacao",
    -36.7,
    3.18,
    -0.637,
    vel=0.523,
    ataque=0.5,
    fade=0.52,
    pan=-0.56,
    move=1.05,
)
som("troco", "moeda", -26.85, 2.26, -0.135, vel=0.867, pan=-0.36, move=0.69)
for i in range(7):
    tom(
        6.31 + 0.129 * i - 0.0085 * i * i,
        970 + i * 161,
        0.087,
        -35.3 - 0.26 * i,
        -0.21 + 0.04 * i,
        decai=4.2,
    )
som("troco", "moeda", -32, 0.53, 1.66, vel=0.79, pan=0.16)
vento(7.27, 0.711, -33.8, passa=3807)
som("octopus", "loja", -41.1, 3.992)
vento(9.665, 0.85, -35)
som("catraca", "trava", -31.8, 0.463, 0.573, vel=1.68)
tom(10.424, 1210, 0.104, -29.2, -0.148, decai=0.49)
som("catraca", "catraca", -26.1, 1.092, 0.824, vel=0.48, pan=-0.22, move=0.57)
vento(10.7, 1.152, -34.5, 0.27, -0.69)
som("cafe", "loja", -41, 9, fade=1.7)
som("cafe", "cafe", -27, 1.718, 1.39, pan=-0.48, vel=1.2)
tom(13.145, 2228, 0.39, -37.2, -0.51, 2240, 5)
vento(13.84, 0.826, -36.75, 0.48, -0.57)
som("aparelhos", "micro", -42.2, 1.01, 0.47, pan=0.54, move=-0.75, vel=-1.174)
for i, f in enumerate([468, 702, 936]):
    tom(15.576 + i * 0.102, f, 0.496, -36.5 - i * 0.72, 0.26 - 0.23 * i)
vento(16.317, 0.601, -36.5, passa=3250)
som("nfc", "inducao", -37.8, 2.9, 0.14, vel=1.12, pan=-0.25, move=0.49)
vento(19.674, 0.658, -33)
som("pergunta", "loja", -47.2, 1.62, fade=0.88)
vento(22.007, 0.613, -32.8, 0.14, -0.27, passa=736)
som("origem", "trava", -28.4, 0.558, 0.124, pan=0.12, vel=1.18)
vento(22.59, 1.04, -31.6, -0.14, 0.87, 1856)
som("origem", "trava", -31.2, 0.295, 0.928, pan=0.62, vel=1.89)
som("cobre", "inducao", -31.5, 3.75, -0.23, pan=-0.31, move=0.61, vel=0.836)
som("campo", "micro", -41.4, 1.734, -0.16, pan=0.22, vel=0.682, move=-0.53)
for i in range(6):
    t = 24.735 + i * 0.492
    tom(t, 183 + i * 1.14, 0.48, -37.6, -0.26 + 0.08 * i, 254, 1.7)
    tom(t + 0.031, 547, 0.335, -44.8, 0.23 - 0.065 * i, 556, 2.63)
vento(26.7, 0.959, -35.1)
som("antena", "trava", -33, 0.249, 0.389, vel=2.01)
vento(27.618, 0.738, -34.1, 0.27, -0.47, 2950)
som("antena", "micro", -38.7, 1.03, 0.926, vel=-1.28, pan=-0.57, move=0.97)
for i in range(13):
    t = 28.292 + i * 0.145
    tom(
        t, nota([62, 65, 69, 72, 74, 77, 81][i % 7]), 0.35, -40.8, 0.35 * math.sin(1.9 * i), decai=3
    )
vento(30.192, 0.638, -35.36, 0.36, -0.71, 3100)
for i, f in enumerate([924, 932, 948, 958, 977, 987, 1005, 1015]):
    tom(
        f / 30,
        (0.75 if i < 2 else 1) * [659, 988][i % 2],
        0.162,
        -32.4 - 0.62 * (i % 2),
        -0.27 + 0.45 * (i % 2),
        decai=2.64,
    )
    tom(f / 30, 196, 0.16, -37, 0, 162, 2.66)
som("resposta", "inducao", -36.7, 1.52, 0.031, vel=1.95)
vento(33.967, 1.137, -30.1, 0.47, -0.86)
for i in range(2):
    som("volta", "trava", -31, 0.398, 0.399 + 0.367 * i, pan=0.24 - i * 0.44, vel=1.42 + i * 0.36)
som("volta", "loja", -41.75, 5.556, fade=0.795)
som(
    "volta",
    "estacao",
    -39.4,
    2.25,
    1.056,
    trecho=0.85,
    vel=0.54,
    ataque=0.528,
    fade=0.43,
    pan=-0.56,
    move=1.12,
)
farois(35.604)
vento(37.109, 0.854, -33.6, 0.099, -0.46, 1870)
tom(37.873, 733, 0.246, -34.2, 0, 175, 1.9)
# O sinal de conclusão fica separado da alimentação, com a aprovação já no visor.
tom(39.067, 1284, 0.1, -29.3, 0.07, 1284, 0.95)
tom(39.186, 1660, 0.122, -31.1, 0.062, 1660, 1.68)
feltro(39.19, 74, -35.2, 0.431, 0.04)
reverb(sfx, 0.553, -17.3, 266, 6826)
sfx[-samples(0.1) :] *= np.linspace(1, 0, samples(0.1))[:, None]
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
