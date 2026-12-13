import { execFileSync } from 'node:child_process'
import { join } from 'node:path'
import { lead, seconds, slot, span, presses } from './edit.ts'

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
  // Ostinato em ré menor, com pausas na entrada da marca e no desligamento.
  const beat = 0.525
  for (let i = 0; i < 96; i++) {
    const at = i * beat
    const f = [73.4162, 55, 65.4064, 49][Math.floor(i / 4) % 4]
    const ad = at >= slot.start - 0.2 && at < slot.end
    const weight = ad ? 0.38 : at > 35.64 && at < 37.55 ? 0.13 : 1
    if (i % 2 === 0) {
      event(at, 0.4, 0, s => 0.069 * weight * exp(-10 * s) * sin(tau * (52 * s - 1.14 * exp(-39 * s))))
      note(at, f, 0.039 * weight, 1.64)
    }
    note(at, f * [4, 6, 8, 12, 6, 9, 8, 6][i % 8], 0.014 * weight, 0.86, sin(i) * 0.52)
    let last = 0
    event(at + 0.254, 0.092, -0.21, s => {
      seed = (Math.imul(1664525, seed) + 1013904223) >>> 0
      const x = seed / 2147483648 - 1
      const result = (x - last) * exp(-61 * s) * weight * 0.013
      last = x
      return result
    })
  }
  function air(at: number, len: number, volume: number, pan: number) {
    let lp = 0,
      hp = 0
    event(at, len, pan, (_, u) => {
      seed = (Math.imul(1664525, seed) + 1013904223) >>> 0
      lp += 0.22 * (seed / 2147483648 - 1 - lp)
      hp += 0.024 * (lp - hp)
      return volume * (lp - hp) * sin(Math.PI * u) ** 2
    })
  }
  for (const t of [1.91, 11.58, 13.66, 16.4, 22.7, 26.38, 30.52, 34.14, 41.16, 44.32, 46.25]) {
    air(t - 0.255, 0.51, 0.086, 0.21)
    note(t, 110, 0.062, 0.76)
  }
  for (const t of [1.39, ...presses]) {
    note(t, 983, 0.079, 0.046)
    note(t + 0.012, 2150, 0.042, 0.081)
    air(t - 0.015, 0.044, 0.154, -0.25)
  }
  for (const t of [2, 24, 30.5, 48.2]) air(t, 2.3, 0.038, -0.21)
  for (const t of [16.5, 16.68, 16.95])
    note(t, [440, 659, 880][t === 16.5 ? 0 : t === 16.68 ? 1 : 2], 0.044, 1.16)
  for (const [t, len, pan] of [
    [26.48, 3.84, 0],
    [32.2, 4.1, -0.48],
    [37.57, 3.34, 0.48],
    [44.32, 1.91, 0.1],
  ]) {
    event(
      t,
      len,
      pan,
      (s, u) =>
        0.018 * (sin(tau * 78 * s) + 0.51 * sin(tau * 156.3 * s)) * Math.min(1, u * 12, (1 - u) * 14),
    )
    air(t, len, 0.029, pan)
  }
  for (let j = 0; j < 6; j++) note(31 + j * 0.435, 554 + 46 * j, 0.031, 0.24)
  note(36.23, 394, 0.075, 0.13, -0.54)
  for (let j = 0; j < 10; j++) note(41.25 + 0.175 * j, 380 * 2 ** (j / 12), 0.031, 0.131)
  for (const [i, f] of [293.66, 440, 587.32].entries()) note(48.81 + i * 0.18, f, 0.049, 1.7)
  return Buffer.from(track.buffer)
}

export function mix(voice: string, work: string, enabled: boolean, altVoice?: string) {
  const length = enabled ? seconds : seconds - span
  const output = join(work, 'mix.wav')
  // A faixa original tem uma leitura. Os cortes ficam nos silêncios da tomada.
  const cuts = (id: string, src: string) => {
    const replace = id === 'voz' && altVoice
    if (enabled && !replace) return [src + 'anull[' + id + ']']
    return [
      src + 'asplit=2[' + id + '0][' + id + '1]',
      '[' + id + '0]atrim=end=' + slot.start + ',asetpts=PTS-STARTPTS[' + id + 'A]',
      '[' + id + '1]atrim=start=' + slot.end + ',asetpts=PTS-STARTPTS[' + id + 'B]',
      ...(replace
        ? [
            '[2:a]aresample=48000,aformat=channel_layouts=stereo,apad,atrim=end=' +
              span +
              ',asetpts=PTS-STARTPTS[nova]',
          ]
        : []),
      '[' +
        id +
        'A]' +
        (replace ? '[nova]' : '') +
        '[' +
        id +
        'B]concat=n=' +
        (replace ? 3 : 2) +
        ':v=0:a=1[' +
        id +
        ']',
    ]
  }
  const filters = [
    '[0:a]highpass=f=68,aresample=48000,adelay=' +
      Math.round(lead * 1000) +
      ':all=1,apad,atrim=end=' +
      seconds +
      ',pan=stereo|c0=c0|c1=c0[seca]',
    ...cuts('voz', '[seca]'),
    ...cuts('cama', '[1:a]'),
    '[voz]asplit=2[v][key]',
    '[cama]afade=t=out:st=' + (length - 1.35) + ':d=1.3[music]',
    '[music][key]sidechaincompress=threshold=0.036:ratio=3:attack=12:release=260[bed]',
    '[v][bed]amix=inputs=2:normalize=0,loudnorm=I=-15:TP=-2:LRA=8,aresample=48000[out]',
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
      ...(altVoice ? ['-i', altVoice] : []),
      '-filter_complex',
      filters.join(';'),
      '-map',
      '[out]',
      '-c:a',
      'pcm_s16le',
      output,
    ],
    { input: score() },
  )
  return output
}
