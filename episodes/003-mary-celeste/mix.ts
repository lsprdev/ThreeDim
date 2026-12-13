import { execFileSync } from 'node:child_process'
import { join } from 'node:path'
import { fade } from '../../engine/animation/motion.ts'
import { random } from '../../library/environments/kit.ts'
import { sections, seconds } from './edit.ts'

const hz = 48000
const wave = (t: number, f: number) => Math.sin(t * f * 2 * Math.PI)
// Trilha original. Vento e mar em estéreo, cordas graves, sino e impactos.
function score() {
  const samples = new Float32Array(seconds * hz * 2)
  const rand = random(341)
  for (let ch = 0; ch < 2; ch++) {
    let low = 0,
      mid = 0
    for (let i = 0; i < seconds * hz; i++) {
      const t = i / hz
      const inside = fade(t, 21.25, 21.95) * (1 - fade(t, 37.1, 37.55))
      const last = fade(t, 45.2, 47)
      const n = rand() * 2 - 1
      low += 0.012 * (n - low)
      mid += 0.21 * (n - mid)
      const swell = 0.54 + 0.24 * wave(t, 0.19) + 0.13 * wave(t + ch * 0.3, 0.357) + 0.1 * wave(t, 0.73)
      const sea = (low * 0.54 + mid * 0.061 + n * 0.005) * swell * (1 - inside * 0.72)
      const rain = fade(t, 42.55, 43.34) * (1 - fade(t, 45.52, 46.26)) * 0.014 * n
      const f = ch * 0.14
      const chord =
        0.028 * wave(t, 55 + f) +
        0.019 * wave(t, 82.407 + f) +
        0.014 * wave(t, 110.08 - f) +
        0.009 * wave(t, 164.81 + f) +
        0.009 * wave(t, 220 - f) +
        0.0055 * wave(t, 246.94 + f)
      const high =
        0.009 *
        (wave(t, 261.63 - f) * (1 - last) + wave(t, 329.63 + f) * last) *
        (0.55 + 0.39 * wave(t, 0.093))
      const hush = 1 - 0.83 * fade(t, 39, 40.4) * (1 - fade(t, 42.3, 42.96))
      samples[i * 2 + ch] = (sea + rain + chord * (0.62 + 0.29 * wave(t, 0.115)) + high) * hush
    }
    for (const start of [0.04, 3.66, 7.52, 15.11, 18.57, 21.46, 26, 37.38, 42.65, 46.06, 49.54]) {
      for (let i = 0; i < 3.3 * hz; i++) {
        const t = i / hz
        samples[(Math.round(start * hz) + i) * 2 + ch] +=
          0.129 * wave(t, 45 + 36 * Math.exp(-12 * t)) * Math.exp(-2.57 * t) * fade(t, 0, 0.03)
      }
    }
    for (const [start, note] of [
      [0.16, 440],
      [6.88, 329.63],
      [15.18, 220],
      [26.18, 293.66],
      [29.46, 329.63],
      [37.37, 220],
      [46.08, 329.63],
      [49.38, 440],
      [52.96, 220],
    ]) {
      for (let i = 0; i < Math.min(5, seconds - start - 0.001) * hz; i++) {
        const t = i / hz
        const tone = wave(t, note) + 0.53 * wave(t, note * 1.503 + ch * 0.39) + 0.27 * wave(t, note * 2.14)
        samples[(Math.round(start * hz) + i) * 2 + ch] +=
          0.023 * tone * Math.exp(-1.16 * t) * fade(t, 0, 0.032)
      }
    }
  }
  return Buffer.from(samples.buffer)
}
export function mix(voice: string, work: string) {
  const file = join(work, 'mix.wav')
  const filters = ['[0:a]asplit=' + sections.length + sections.map((_, i) => '[in' + i + ']').join('')]
  sections.forEach(({ start, at }, i) => {
    const end = sections[i + 1]?.start ?? 47.52
    filters.push(
      `[in${i}]atrim=start=${start}:end=${end},asetpts=PTS-STARTPTS,afade=t=in:d=0.006,afade=t=out:st=${end - start - 0.012}:d=0.012,adelay=${Math.round(at * 1000)}:all=1[out${i}]`,
    )
  })
  filters.push(
    sections.map((_, i) => '[out' + i + ']').join('') +
      `amix=inputs=${sections.length}:normalize=0,highpass=f=75,aresample=48000,apad,atrim=end=${seconds},pan=stereo|c0=c0|c1=c0,asplit=2[voice][key]`,
    '[1:a]afade=t=in:d=0.25,afade=t=out:st=53.3:d=1.7[music]',
    '[music][key]sidechaincompress=threshold=0.031:ratio=3:attack=17:release=380[bed]',
    '[voice][bed]amix=inputs=2:normalize=0,loudnorm=I=-15:TP=-2:LRA=8,aresample=48000[out]',
  )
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
      String(hz),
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
