// Som original estéreo em PCM de 48 kHz. Os tempos seguem os contatos da animação.
export function sound() {
  const rate = 48000
  const audio = new Float32Array(rate * 15 * 2)
  const { sin, exp, PI } = Math,
    tau = 2 * PI
  let seed = 5
  const rand = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
  function layer(start: number, len: number, pan: number, fn: (t: number, u: number) => number) {
    const offset = Math.round(start * rate)
    for (let n = 0; n < len * rate && n + offset < 15 * rate; n++) {
      const index = (offset + n) * 2
      const x = fn(n / rate, n / rate / len) * Math.min(1, n / 36, (len * rate - n) / 200)
      audio[index] += x * (1 - pan)
      audio[index + 1] += x * (1 + pan)
    }
  }
  // Chuva nos vidros. Gotas individuais passam sobre o fundo difuso.
  for (const side of [-1, 1]) {
    let low = 0,
      mid = 0
    layer(0, 15, 0.78 * side, t => {
      const n = 2 * rand() - 1
      low += 0.021 * (n - low)
      mid += 0.43 * (n - mid)
      return (0.9 + 0.14 * sin(t * 1.4 + side) + 0.1 * sin(t * 3)) * (0.013 * mid + 0.064 * low)
    })
  }
  for (let i = 0; i < 1200; i++) {
    const f = 950 + rand() * 3400
    layer(
      rand() * 15,
      0.025 + rand() * 0.06,
      rand() * 1.8 - 0.9,
      (t, u) => 0.022 * exp(-9 * u) * sin(tau * f * t * (1 + 0.25 * u)),
    )
  }
  // Notas sustentadas e pulsos graves.
  for (const [at, f] of [
    [0, 73.42],
    [2.3, 110],
    [4.65, 65.41],
    [7, 98],
    [8.4, 55],
    [10.5, 82.41],
    [12, 110],
  ]) {
    layer(
      at,
      Math.min(5.5, 15 - at),
      0,
      (t, u) =>
        0.025 *
        sin(PI * u) *
        (sin(tau * f * t) + 0.45 * sin(tau * f * 2.007 * t) + 0.18 * sin(tau * f * 3 * t)),
    )
  }
  function impact(at: number, f: number, length: number, gain: number, pan = 0) {
    let air = 0
    layer(at, length, pan, (t, u) => {
      air += Math.min(0.87, f / 2300 + 0.09) * (rand() * 2 - 1 - air)
      return (
        gain *
        (exp(-6 * u) * (sin(tau * f * t * (1 - 0.19 * u)) + 0.31 * sin(tau * f * 2.39 * t)) +
          0.99 * exp(-15 * u) * air)
      )
    })
  }
  for (let i = 1; i <= 8; i++) {
    const at = i * 0.5
    const pan = -0.3 + 0.056 * i
    impact(at, 91 + (i % 2) * 11, 0.32, 0.117, pan)
    impact(at + 0.016, 409, 0.088, 0.055, pan)
    impact(at + 0.074, 169, 0.192, 0.044, pan)
  }
  // Encosto, interruptor e partida do terminal.
  impact(6.16, 73, 0.46, 0.124)
  layer(
    5.84,
    0.42,
    0.11,
    (t, u) => 0.024 * sin(PI * u) ** 2 * sin(tau * 243 * t * (1 - 0.25 * u) + 0.37 * sin(t * 88)),
  )
  impact(200 / 24, 324, 0.16, 0.18, 0.16)
  impact(206 / 24, 574, 0.081, 0.064, 0.16)
  layer(200 / 24, 1.3, 0, (t, u) => 0.06 * exp(-4 * u) * sin(tau * (43 * t + 1.06 * (1 - exp(-61 * t)))))
  for (const [at, hz] of [
    [8.62, 523.25],
    [8.76, 783.99],
  ])
    layer(at, 0.51, 0.08, (t, u) => 0.044 * exp(-6 * u) * sin(tau * hz * t))
  // As duas mãos alternam a cada cinco quadros. Cada tecla também produz um som ao voltar.
  for (let frame = 241; frame <= 360; frame += 5) {
    const pan = frame % 10 === 1 ? -0.22 : 0.22
    const f = 252 + rand() * 89
    impact((frame - 1) / 24, f, 0.105, 0.058 + rand() * 0.046, pan)
    impact((frame - 1) / 24 + 0.006, f * 4, 0.05, 0.045, pan)
    impact((frame - 1) / 24 + 0.088, f * 2.24, 0.038, 0.032, pan)
  }
  for (let i = 0; i < audio.length; i++)
    audio[i] *= Math.min(1, i / (rate * 0.16), (audio.length - i) / (rate * 0.85))
  return Buffer.from(audio.buffer)
}
