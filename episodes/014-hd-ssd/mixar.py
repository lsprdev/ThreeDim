"""Mixagem local a 48 kHz. Não chama serviços de geração."""

from pathlib import Path
import json
import math
import subprocess as sp
import numpy as np

e = Path(__file__).resolve().parent
out = e.parents[1] / "local/014-hd-ssd"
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
                str(e / "tomada" / f"{nome}.mp3"),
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
    for n in json.loads((e / "sons.json").read_text())
}


def tocar(t, x, db, pan=0, ataque=0.008, solta=0.035, move=0):
    ini = samples(t)
    assert ini >= 0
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
    w = (np.sin(p) + 0.18 * np.sin(p * 2) + 0.065 * np.sin(p * 3.01)) * np.exp(
        -decai * x / d
    )
    tocar(t, w, db, pan, 0.006, min(0.085, d * 0.28), move)


def sinal(chave, d=0.86, db=-39, delay=0):
    for i, bit in enumerate("11010110"):
        tom(
            tc[chave] + delay + d * i / 8,
            659.255 if bit == "1" else 440,
            0.105,
            db,
            (i - 3.5) * 0.11,
        )


def leito(a, b, nome, db, offset=0, pan=0):
    dur = tc[b] - tc[a] - offset
    som(a, nome, db, dur, offset, pan, fade=0.19, ataque=0.21)


# Som mecânico. A abertura alterna duas perguntas com dois espaços para escuta.
som("duelo", "giro", -31, 3.1, 1.55, pan=-0.14, ataque=0.24, fade=0.4)
som("duelo", "busca", -21.5, 1.14, 1.69, pan=-0.06, fade=0.21)
som("abrir", "trava", -32, 0.85, 0.04)
som("abrir", "busca", -33, 1.76, 0.09, trecho=1.34)
som("eixo", "giro", -31, 1.22, -0.15, ataque=0.18, fade=0.27)
som("par", "micro", -38, 1.25, vel=1.5, pan=0.15)
sinal("oito", 1.08, -33, 0.83)
tom(tc["segredo"], 440, 1.75, -43, f2=441, decai=1.2)
leito("ano", "prato", "arquivo", -35)
som("fita", "giro", -38, 3.5, pan=0.18, vel=1.55)
for i in range(10):
    som("fita", "busca", -43, 0.11, 0.32 * i, pan=-0.4 + 0.08 * i, vel=1.4, trecho=0.5)
for i in range(5):
    som("pilha", "trava", -36, 0.21, 0.31 * i, vel=1.6 + i * 0.1)
som("elevador", "partida", -34, 2.15, vel=1.5)
som("elevador", "trava", -34, 0.38, 1.55)
som("prato", "partida", -31, 3.5, -1.05)
som("prato", "trava", -33, 0.85, 0.15, pan=0.23)
leito("prato", "agora", "giro", -32, 1.6, -0.11)
som("busca", "busca", -30, 2.95, pan=-0.32, move=0.58)
som("voo", "micro", -36, 1.6, vel=0.8, pan=0.28, move=-0.55)
som("passou", "micro", -30, 0.76, -0.25, pan=-0.67, move=1.34, vel=2.7)
leito("volta", "retira", "giro", -34)
som("volta", "micro", -31, 1.42, -0.04, pan=0.5, move=-1, vel=1.58)
for i in range(16):
    tom(tc["campo"] + 0.09 * i, 290 + 70 * (i % 3), 0.053, -41, i / 22 - 0.4, f2=195)
sinal("decodifica", 0.68, -33, 1.5)
tom(tc["relogio"] + 2.88, 960, 0.19, -37)
leito("jogo", "retira", "busca", -31, 1, -0.18)
som("retira", "partida", -33, 1.75, -0.22, vel=-1.6)
som("retira", "trava", -35, 0.54, 0.3)
leito("ram", "ponte", "arquivo", -40)
for chave in ("ram", "flash", "prototipo", "ponte", "retrato"):
    som(chave, "trava", -36, 0.39, vel=1.25)
for chave in ("nand", "camadas", "faixas"):
    for i in range(8):
        tom(
            tc[chave] + i * 0.193,
            220 * 2 ** ([0, 2, 4, 7, 9, 11, 12, 16][i] / 12),
            0.29,
            -40,
            i * 0.11 - 0.35,
        )
tom(tc["energia"], 485, 0.29, -35, f2=100)
for chave in ("ponte", "entrada", "mapa", "mergulho", "paralelo", "saida", "olho"):
    som(
        chave,
        "micro",
        -29 if chave == "mergulho" else -36,
        1.45,
        -0.25,
        pan=-0.44,
        vel=1.6,
        move=0.9,
    )
for chave in ("controle", "mapa", "bits"):
    for j in range(3):
        tom(tc[chave] + j * 0.11, 330 * 2 ** ([0, 4, 7][j] / 12), 0.31, -40)
tom(tc["conduz"], 185, 2, -39, f2=635, decai=0.85)
for j in range(4):
    for side in (-1, 1):
        tom(
            tc["canais"] + 0.31 * j,
            330 + side * 70 + 40 * j,
            0.22,
            -39,
            side * 0.53,
            f2=660,
        )
sinal("saida", 1, -36, 1.3)
leito("corrida", "quieto", "giro", -34, pan=-0.26)
som("corrida", "busca", -32, 3.5, pan=-0.24)
sinal("lembrar", 0.79, -34, 0.1)
sinal("valor", 0.79, -39, 0.02)
tom(tc["pixel"], 659, 0.48, -36)
som("gato", "gato", -31, 0.65, 0.74, pan=0.04, vel=1.29, fade=0.14)
sinal("fim", 0.82, -38, 1.93)
# Uma cama harmônica original, bem baixa. O intervalo de silêncio do SSD fica intacto.
for a, b, notas in [
    ("par", "ano", [110, 164.81]),
    ("ano", "agora", [82.4, 123.47, 164.81]),
    ("volta", "retira", [110, 164.81]),
    ("flash", "energia", [146.83, 220]),
    ("prototipo", "quieto", [110, 164.81, 220, 277.18]),
    ("lembrar", "gato", [146.83, 220, 293.66]),
]:
    for j, f in enumerate(notas):
        dur = tc[b] - tc[a]
        x = np.arange(samples(dur)) / sr
        sig = (
            np.sin(math.tau * x * f + 0.23 * np.sin(3 * x))
            * np.sin(np.pi * x / dur) ** 0.4
            * (1 + 0.28 * np.sin(x * 3 + j))
        )
        tocar(tc[a], sig, -49, (-1) ** j * 0.28, 0.32, 0.44)
# Atenuação suave durante a fala. Verificar o nível medido novamente no AAC.
env = np.sqrt(np.mean(voz.reshape(-1, 1600) ** 2, axis=1))
env = np.convolve(np.clip(env / 0.064, 0, 1), np.ones(7) / 7, "same")
sfx *= np.repeat(1 - 0.27 * env, 1600)[:, None]
salvar("efeitos", sfx)
mix = voz[:, None] + sfx
print("duração", total / sr, "pico da soma", float(abs(mix).max()))
salvar("soma", mix * min(1, 0.96 / abs(mix).max()))
