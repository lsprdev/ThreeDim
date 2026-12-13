import { spawn, execFileSync } from 'node:child_process'
import { Readable } from 'node:stream'
import { pipeline } from 'node:stream/promises'
import { join } from 'node:path'
import { readFileSync } from 'node:fs'
import { hash, timeline, type Format, type Episode, type Plan } from './timeline.ts'

export type Cache = {
  get(key: string): Buffer | undefined
  put(key: string, data: Buffer): void
}
export type Backend = {
  file: string
  angle: string
  signature: string
  versions: { node: string; arch: string; ffmpeg: string; revision: string; binary: string; libs: string[] }
}
type Result = { plan: Plan; clip: Buffer; reused: boolean; ms: number }

export function nativeBackend(file: string, angle: string, revision: string): Backend {
  const libs = ['libEGL.dylib', 'libGLESv2.dylib', 'libvk_swiftshader.dylib', 'libvulkan.dylib'].map(n =>
    hash(readFileSync(join(angle, n))),
  )
  const ffmpeg = execFileSync('ffmpeg', ['-version'], { encoding: 'utf8' }).split('\n')[0]
  const versions = {
    node: process.version,
    arch: process.arch,
    ffmpeg,
    revision,
    binary: hash(readFileSync(file)),
    libs,
  }
  return { file, angle, signature: hash(JSON.stringify(versions)), versions }
}

function run(args: string[], input: Buffer) {
  return execFileSync(
    'ffmpeg',
    ['-hide_banner', '-nostdin', '-loglevel', 'error', '-xerror', ...args, 'pipe:1'],
    { input, maxBuffer: 256 * 1024 * 1024 },
  )
}
function countFrames(clip: Buffer) {
  return Number(
    execFileSync(
      'ffprobe',
      [
        '-loglevel',
        'error',
        '-f',
        'h264',
        '-i',
        'pipe:0',
        '-count_packets',
        '-select_streams',
        'v:0',
        '-show_entries',
        'stream=nb_read_packets',
        '-of',
        'csv=p=0',
      ],
      { input: clip, encoding: 'utf8' },
    ),
  )
}
function exitStatus(child: ReturnType<typeof spawn>, name: string) {
  return new Promise<void>((resolve, reject) => {
    child.once('error', reject)
    child.once('close', (code, sig) =>
      code === 0 ? resolve() : reject(Error(name + ' terminou com ' + (code ?? sig))),
    )
  })
}

// Só os clipes já codificados ficam na memória. Os frames RGBA usam pipes.
async function encode(ep: Episode, p: Plan, fmt: Format, backend: Backend): Promise<Buffer> {
  const native = spawn(backend.file, [], {
    env: { DYLD_LIBRARY_PATH: backend.angle },
    stdio: ['pipe', 'pipe', 'inherit'],
  })
  const encoder = spawn(
    'ffmpeg',
    [
      '-nostdin',
      '-loglevel',
      'error',
      '-xerror',
      '-f',
      'rawvideo',
      '-pix_fmt',
      'rgba',
      '-framerate',
      String(fmt.fps),
      '-video_size',
      fmt.width + 'x' + fmt.height,
      '-i',
      'pipe:0',
      '-vf',
      'vflip',
      '-an',
      '-c:v',
      'libx264',
      '-threads',
      '4',
      '-crf',
      '15',
      '-preset',
      'veryfast',
      '-bf',
      '0',
      '-pix_fmt',
      'yuv420p',
      '-f',
      'h264',
      'pipe:1',
    ],
    { stdio: ['pipe', 'pipe', 'inherit'] },
  )
  const chunks: Buffer[] = []
  encoder.stdout.on('data', (b: Buffer) => chunks.push(b))
  try {
    await Promise.all([
      exitStatus(native, 'ANGLE'),
      exitStatus(encoder, 'FFmpeg'),
      pipeline(Readable.from(ep.packets(p, fmt)), native.stdin),
      pipeline(native.stdout, encoder.stdin),
    ])
  } catch (error) {
    native.kill()
    encoder.kill()
    throw error
  }
  const clip = Buffer.concat(chunks)
  if (!clip.length || countFrames(clip) !== p.frames) throw Error('Plano incompleto: ' + p.id)
  return clip
}

export async function render(
  ep: Episode,
  fmt: Format,
  backend: Backend,
  cache: Cache,
  options: { duration?: number; scene?: string } = {},
): Promise<Result[]> {
  const plans = timeline(ep, fmt, backend.signature, options.duration)
  const selected = plans.filter(
    (p, i) => !options.scene || p.id === options.scene || String(i + 1).padStart(2, '0') === options.scene,
  )
  if (!selected.length) throw Error('Plano desconhecido: ' + options.scene)
  const results: Result[] = []
  for (const plan of selected) {
    const start = performance.now()
    const saved = cache.get(plan.key)
    const clip = saved ?? (await encode(ep, plan, fmt, backend))
    if (!saved) cache.put(plan.key, clip)
    results.push({ plan, clip, reused: !!saved, ms: Math.round(performance.now() - start) })
  }
  return results
}

export function assemble(results: Result[], fmt: Format) {
  const stream = Buffer.concat(results.map(r => r.clip))
  const input = ['-f', 'h264', '-framerate', String(fmt.fps), '-i', 'pipe:0']
  // Sem B-frames, PTS e DTS são o índice local vezes a duração do quadro.
  const ts = 'round(N/(' + fmt.fps + '*TB))'
  const timestamps = 'setts=pts=' + ts + ':dts=' + ts + ':duration=round(1/(' + fmt.fps + '*TB))'
  const mp4 = run(
    [
      ...input,
      '-c:v',
      'copy',
      '-bsf:v',
      timestamps,
      '-video_track_timescale',
      String(fmt.fps * 1000),
      '-movflags',
      'frag_keyframe+empty_moov+default_base_moof',
      '-f',
      'mp4',
    ],
    stream,
  )
  return mp4
}
export function board(results: Result[], fmt: Format) {
  const width = fmt.width > fmt.height ? 288 : 144,
    height = Math.round((width * fmt.height) / fmt.width / 2) * 2
  const images = results.map(({ plan, clip }) => {
    const n = plan.frames
    // Um plano curto também precisa de três amostras na prancha.
    const indices = [0, Math.floor(n / 2), n - 1]
    const select = indices.map(i => 'eq(n\\,' + i + ')').join('+')
    const raw = run(
      [
        '-f',
        'h264',
        '-i',
        'pipe:0',
        '-vf',
        'select=' + select + ',scale=' + width + ':' + height,
        '-fps_mode',
        'passthrough',
        '-pix_fmt',
        'rgb24',
        '-f',
        'rawvideo',
      ],
      clip,
    )
    const bytes = width * height * 3
    const unique = Array.from(new Set(indices))
    if (raw.length !== bytes * unique.length) throw Error('Amostras inválidas em ' + plan.id)
    return Buffer.concat(
      indices.map(i => raw.subarray(unique.indexOf(i) * bytes, (unique.indexOf(i) + 1) * bytes)),
    )
  })
  return run(
    [
      '-f',
      'rawvideo',
      '-pix_fmt',
      'rgb24',
      '-video_size',
      width + 'x' + height,
      '-i',
      'pipe:0',
      '-vf',
      'tile=3x' + results.length + ':padding=2:color=0x11161d',
      '-frames:v',
      '1',
      '-q:v',
      '2',
      '-c:v',
      'mjpeg',
      '-f',
      'image2pipe',
    ],
    Buffer.concat(images),
  )
}
