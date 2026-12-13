import { execFileSync, spawn } from 'node:child_process'
import { once } from 'node:events'
import { readFileSync, existsSync } from 'node:fs'
import { join, relative } from 'node:path'
import { pipeline } from 'node:stream/promises'
import { REVISION } from 'three'
import { workspace } from './storage.ts'
import { hash } from './timeline.ts'
import { openBrowser } from '../../studio/browser.ts'
import { prepareFilm } from '../../studio/capture.ts'
import { start } from '../../studio/server.ts'
export type Vertical = {
  episode: string
  fps: number
  seconds: number
  shots: readonly { start: number; name: string }[]
  voiceHash: string
  subtitles: () => string
  generateSrt?: boolean
  sources: string[]
  mix: (voice: string, work: string) => string
  models?: Record<string, string>
}
const width = 1080,
  height = 1920
export function validateVideo(
  file: string,
  {
    width,
    height,
    fps,
    frames,
    seconds,
  }: {
    width: number
    height: number
    fps: number
    frames: number
    seconds: number
  },
) {
  const probe = JSON.parse(
    execFileSync('ffprobe', ['-v', 'error', '-count_frames', '-show_streams', '-of', 'json', file], {
      encoding: 'utf8',
    }),
  )
  const [video, audio] = probe.streams
  if (
    probe.streams.length !== 2 ||
    video.codec_name !== 'h264' ||
    video.width !== width ||
    video.height !== height ||
    video.avg_frame_rate !== fps + '/1' ||
    Number(video.nb_read_frames) !== frames ||
    Number(video.duration) !== seconds ||
    audio.codec_name !== 'aac' ||
    audio.channels !== 2 ||
    Number(audio.sample_rate) !== 48000 ||
    Math.abs(Number(audio.duration) - seconds) > 0.025
  )
    throw Error('Duração, imagem ou áudio fora do formato de entrega.')
  execFileSync('ffmpeg', ['-v', 'error', '-xerror', '-i', file, '-f', 'null', '-'])
}
export async function renderVertical(root: string, spec: Vertical) {
  const { episode, fps, seconds, voiceHash, shots, subtitles, mix, models } = spec
  const frames = fps * seconds
  const folder = join(root, 'episodes', episode)
  const voice = join(folder, 'tomada/voz.mp3')
  if (!existsSync(voice) || hash(readFileSync(voice)) !== voiceHash)
    throw Error('Falta a tomada original. Restaure o MP3 local. Nenhuma síntese foi iniciada.')
  if (!spec.generateSrt && readFileSync(join(folder, 'legendas.srt'), 'utf8') !== subtitles())
    throw Error('Gere o SRT novamente com os tempos da montagem.')
  const sources = [
    'engine/renderer/vertical.ts',
    'studio/capture.ts',
    'studio/browser.ts',
    'engine/effects/lens.ts',
    ...spec.sources,
  ]
  const signature = hash(
    REVISION + JSON.stringify(models ?? {}) + sources.map(s => hash(readFileSync(join(root, s)))).join(''),
  )
  const session = workspace(root, episode)
  const begin = performance.now()
  let browser, site
  try {
    if (session.reuse(signature)) {
      console.log('Entrega verificada e sem alterações.')
      return session.output
    }
    const audio = mix(voice, session.work)
    const mixed = performance.now()
    site = await start(0)
    browser = await openBrowser(process.platform === 'darwin')
    const page = await browser.newPage()
    const { frame, backend } = await prepareFilm(page, site.url, width, height, episode, models)
    const ready = performance.now()
    const encoder = spawn(
      'ffmpeg',
      [
        '-v',
        'error',
        '-nostdin',
        '-f',
        'image2pipe',
        '-framerate',
        String(fps),
        '-vcodec',
        'mjpeg',
        '-i',
        'pipe:0',
        '-i',
        audio,
        '-map',
        '0:v',
        '-map',
        '1:a',
        '-c:v',
        'libx264',
        '-pix_fmt',
        'yuv420p',
        '-preset',
        'fast',
        '-crf',
        '19',
        '-threads',
        '5',
        '-c:a',
        'aac',
        '-b:a',
        '192k',
        '-movflags',
        '+faststart',
        join(session.work, 'reel.mp4'),
      ],
      { stdio: ['pipe', 'ignore', 'inherit'] },
    )
    async function* pictures() {
      for (let i = 0; i < frames; i++) {
        yield await frame(i)
        if ((i + 1) % 150 === 0) console.log(i + 1, '/', frames, 'quadros')
      }
    }
    try {
      const [[code]] = await Promise.all([once(encoder, 'close'), pipeline(pictures(), encoder.stdin)])
      if (code !== 0) throw Error('Falha ao codificar o vídeo.')
    } finally {
      if (encoder.exitCode === null) encoder.kill()
    }
    const rendered = performance.now()
    const ms = {
      mix: Math.round(mixed - begin),
      init: Math.round(ready - mixed),
      renderAndEncode: Math.round(rendered - ready),
      review: 0,
    }
    const manifest = {
      episode,
      date: new Date().toISOString(),
      format: { width, height, fps },
      audio: true,
      seconds,
      frames,
      three: 'r' + REVISION,
      chromium: browser.version(),
      backend,
      cache: false,
      ms,
      cuts: shots.map(s => ({ name: s.name, frame: Math.ceil(s.start * fps) })),
    }
    const output = session.finish(signature, manifest, file => {
      validateVideo(file, { width, height, fps, frames, seconds })
      ms.review = Math.round(performance.now() - rendered)
    })
    console.log(relative(root, output), ms, backend)
    return output
  } finally {
    session.close()
    site?.server.close()
    await browser?.close()
  }
}
