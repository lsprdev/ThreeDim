import { execFileSync } from 'node:child_process'
import { join } from 'node:path'
import { lead, seconds } from './edit.ts'

const rate = 48000,
  tau = 2 * Math.PI
const { sin, exp } = Math
function score() {
  const track = new Float32Array(seconds * rate * 2)
  let seed = 13
  function event(at: number, duration: number, pan: number, sample: (t: number, u: number) => number) {
    const start = Math.round(at * rate)
    for (let i = 0; i < duration * rate && start + i < seconds * rate; i++) {
      const pos = (start + i) * 2
      const x = sample(i / rate, i / rate / duration) * Math.min(1, i / 140, (duration * rate - i) / 500)
      track[pos] += x * (1 - pan)
      track[pos + 1] += x * (1 + pan)
    }
  }
  function note(at: number, hz: number, volume: number, len: number, pan = 0) {
    event(
      at,
      len,
      pan,
      (t, u) =>
        volume *
        exp(-5 * u) *
        (sin(tau * hz * t) + 0.24 * sin(tau * hz * 2.001 * t) + 0.08 * sin(tau * hz * 3 * t)),
    )
  }
  // Pulso, baixo e arpejo. A música abre espaço no close da leitura.
  const beat = 0.55
  const roots = [55, 65.4064, 49, 73.4162]
  for (let i = 0; i < 72; i++) {
    const t = i * beat,
      f = roots[Math.floor(i / 4) % 4]
    const duck = t > 9.9 && t < 18 ? 0.43 : 1
    if (i % 2 === 0) {
      event(
        t,
        0.33,
        0,
        (s, u) => duck * 0.055 * exp(-4 * u) * sin(tau * (49 * s + 1.95 * (1 - exp(-36 * s)))),
      )
      note(t, f, 0.033 * duck, 1.16)
    }
    const top = [440, 523.25, 659.26, 587.33, 392, 440, 329.63, 293.66][i % 8]
    note(t + 0.26, top, 0.012 * duck, 0.45, i % 2 ? 0.45 : -0.38)
    note(t + 0.48, top, 0.005 * duck, 0.57, i % 2 ? -0.45 : 0.38)
    if (i % 4 === 0)
      event(
        t,
        2.4,
        0,
        (s, u) => 0.011 * duck * sin(Math.PI * u) ** 2 * (sin(tau * f * 4 * s) + sin(tau * f * 6.012 * s)),
      )
  }
  for (const t of [3.31, 11.21, 26.94, 31.58, 36.05]) {
    note(t, 1318.51, 0.049, 0.16)
    note(t + 0.062, 1975.53, 0.029, 0.21)
  }
  for (let i = 0; i < 13; i++) note(28.46 + 0.091 * i, 470 + i * 42, 0.014, 0.078, -0.4 + i * 0.063)
  for (const t of [5.76, 9.92, 13.1, 18.57, 23.1, 28.4, 38.46]) {
    let low = 0
    event(t - 0.38, 0.72, 0.13, (s, u) => {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
      low += (seed / 2147483648 - 1 - low) * 0.073
      return 0.114 * sin(Math.PI * u) ** 4 * (low + sin(tau * (74 * s + 117 * s * s)) * 0.16)
    })
  }
  for (const t of [18.34, 19.17]) {
    note(t, 147, 0.071, 0.18)
    note(t + 0.029, 723, 0.024, 0.091)
  }
  note(39.61, 440, 0.027, 1.1, -0.25)
  note(39.79, 659.26, 0.023, 1.1, 0.24)
  return Buffer.from(track.buffer)
}

export function mix(voice: string, work: string) {
  const file = join(work, 'mix.wav')
  const filters = [
    '[0:a]highpass=f=70,aresample=48000,adelay=' +
      Math.round(lead * 1000) +
      ':all=1,apad,atrim=end=' +
      seconds +
      ',pan=stereo|c0=c0|c1=c0,asplit=2[voice][key]',
    '[1:a]afade=t=out:st=40:d=1[music]',
    '[music][key]sidechaincompress=threshold=0.039:ratio=2.5:attack=15:release=285[bed]',
    '[voice][bed]amix=inputs=2:normalize=0,loudnorm=I=-15:TP=-2:LRA=8,aresample=48000[out]',
  ]
  execFileSync(
    'ffmpeg',
    [
      '-v',
      'error',
      '-i',
      voice,
      '-f',
      'f32le',
      '-ar',
      String(rate),
      '-ac',
      '2',
      '-i',
      'pipe:0',
      '-filter_complex',
      filters.join(';'),
      '-map',
      '[out]',
      '-c:a',
      'pcm_s16le',
      file,
    ],
    { input: score() },
  )
  return file
}
