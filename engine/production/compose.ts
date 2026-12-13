import { execFileSync, spawn } from 'node:child_process'
import { once } from 'node:events'
import { readFileSync, rmSync, globSync } from 'node:fs'
import { REVISION } from 'three'
import { join } from 'node:path'
import { pipeline } from 'node:stream/promises'
import type { Page } from 'playwright-core'
import type { Variant } from '../subtitles/paint.ts'
import { workspace } from '../renderer/storage.ts'
import { hash } from '../renderer/timeline.ts'
import { start } from '../../studio/server.ts'
import { openBrowser } from '../../studio/browser.ts'
import { prepareFilm } from '../../studio/capture.ts'
import { mix } from '../../episodes/003-mary-celeste/mix.ts'
import { mary, readPlan, type Production } from './read.ts'

declare global {
  interface Window {
    layer: (n: number, variant: Variant) => Promise<string>
    capture: (from: number, until: number) => void
  }
}

// As imagens comprimidas só existem nesta página de captura, durante a comparação.
async function prepare(page: Page, plan: Production, width: number, height: number) {
  await page.evaluate(
    async ({ plan, width, height }) => {
      const path = '/engine/subtitles/paint.ts'
      const { paint } = await import(path)
      const canvas = document.createElement('canvas')
      canvas.width = width
      canvas.height = height
      const c = canvas.getContext('2d')!
      const clean: string[] = []
      const image = new Image()
      window.capture = (from, until) => {
        for (let i = from; i < until; i++) clean[i] = window.threeDimFrame(i, false)
      }
      window.layer = async (n, variant) => {
        image.src = clean[n] ?? window.threeDimFrame(n, false)
        await image.decode()
        c.drawImage(image, 0, 0)
        paint(c, plan, n, variant)
        return canvas.toDataURL('image/jpeg', 0.956).split(',')[1]
      }
    },
    { plan, width, height },
  )
}
async function encode(page: Page, plan: Production, variant: Variant, audio: string, output: string) {
  const encoder = spawn(
    'ffmpeg',
    [
      '-v',
      'error',
      '-nostdin',
      '-f',
      'image2pipe',
      '-framerate',
      String(plan.fps),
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
      output,
    ],
    { stdio: ['pipe', 'ignore', 'inherit'] },
  )
  async function* frames() {
    for (let i = 0; i < plan.frames; i++) {
      const data = await page.evaluate(([n, variant]) => window.layer(n, variant), [i, variant] as const)
      yield Buffer.from(data, 'base64')
    }
  }
  try {
    const [[code]] = await Promise.all([once(encoder, 'close'), pipeline(frames(), encoder.stdin)])
    if (code !== 0) throw Error('Erro ao compor o vídeo.')
  } finally {
    if (encoder.exitCode === null) encoder.kill()
  }
}
function verify(path: string, plan: Production, width: number, height: number) {
  const [video, audio] = JSON.parse(
    execFileSync('ffprobe', ['-v', 'error', '-count_frames', '-show_streams', '-of', 'json', path], {
      encoding: 'utf8',
    }),
  ).streams
  const seconds = plan.frames / plan.fps
  if (
    video.codec_name !== 'h264' ||
    video.width !== width ||
    video.height !== height ||
    video.avg_frame_rate !== plan.fps + '/1' ||
    +video.nb_read_frames !== plan.frames ||
    +video.duration !== seconds ||
    audio.codec_name !== 'aac' ||
    audio.channels !== 2 ||
    +audio.sample_rate !== 48000 ||
    !(Math.abs(+audio.duration - seconds) < 0.025)
  )
    throw Error('Falha na validação do corte')
  const sound = execFileSync(
    'ffmpeg',
    ['-v', 'error', '-xerror', '-i', path, '-map', '0:a', '-c:a', 'copy', '-f', 'adts', '-'],
    { maxBuffer: 8 * 1024 * 1024 },
  )
  return { sound: hash(sound), digest: hash(readFileSync(path)) }
}
const elapsed = (start: number) => Math.round(performance.now() - start)
// Assinatura separada da entrega de referência. A revisão em lote usa resolução menor.
function signature(root: string, plan: Production, variant: Variant) {
  const files = globSync(
    [
      'engine/{animation,cameras,effects,lighting,subtitles,production}/*.ts',
      'engine/shapes.ts',
      'library/{environments,objects}/*.ts',
      'episodes/' + mary + '/*.ts',
      'studio/{browser,capture}.ts',
    ],
    { cwd: root },
  )
  const sources = files
    .filter(s => !s.endsWith('.test.ts'))
    .sort()
    .map(s => hash(readFileSync(join(root, s))))
  return hash(JSON.stringify([REVISION, variant, plan, sources]))
}
export async function compose(root: string, style?: Variant, destination = root) {
  const plan = readPlan(root, mary)
  if (!plan.speech.reusable || !plan.captions.length)
    throw Error('Falta a tomada compatível do Mary Celeste ou o alinhamento. Nenhuma síntese foi iniciada.')
  const width = style ? 1080 : 540,
    height = (width * 16) / 9
  const key = style ? signature(root, plan, style) : ''
  const job = workspace(destination, mary)
  let site, browser
  try {
    if (style && job.reuse(key)) {
      console.log('Entrega verificada e sem alterações.')
      return job.output
    }
    const begin = performance.now()
    const audio = mix(join(root, 'episodes', mary, 'tomada/voz.mp3'), job.work)
    const mixMs = elapsed(begin)
    site = await start(0)
    browser = await openBrowser(process.platform === 'darwin')
    const page = await browser.newPage()
    const { backend } = await prepareFilm(page, site.url, width, height)
    await prepare(page, plan, width, height)
    console.log(
      backend,
      '· Chromium',
      browser.version(),
      '·',
      width + ' × ' + height,
      '·',
      plan.fps + ' fps',
    )
    if (style) {
      const start = performance.now()
      await encode(page, plan, style, audio, join(job.work, 'reel.mp4'))
      const manifest = {
        episode: mary,
        date: new Date().toISOString(),
        format: { width, height, fps: plan.fps },
        frames: plan.frames,
        seconds: plan.frames / plan.fps,
        audio: true,
        style,
        backend,
        three: 'r' + REVISION,
        chromium: browser.version(),
        ms: { mix: mixMs, renderAndCompose: elapsed(start) },
        captions: plan.captions.length,
        voice: plan.speech.key,
        cuts: plan.plans.map(p => ({ name: p.name, frame: p.start })),
      }
      const file = job.finish(key, manifest, path => {
        verify(path, plan, width, height)
        execFileSync('ffmpeg', ['-v', 'error', '-xerror', '-i', path, '-f', 'null', '-'])
      })
      console.log('Entrega verificada · ' + style, manifest.ms)
      return file
    }
    const render = performance.now()
    for (let i = 0; i < plan.frames; i += 60) {
      await page.evaluate(([from, end]) => window.capture(from, end), [i, Math.min(i + 60, plan.frames)])
    }
    const renderMs = elapsed(render)
    console.log({ mixMs, renderMs, frames: plan.frames })
    let previous
    for (const variant of ['ouro', 'gelo'] as const) {
      const path = join(job.work, 'prova.mp4')
      const start = performance.now()
      await encode(page, plan, variant, audio, path)
      const composeMs = elapsed(start)
      const result = verify(path, plan, width, height)
      if (previous && (result.digest === previous.digest || result.sound !== previous.sound))
        throw Error('A comparação não preservou o áudio ou não mudou a imagem.')
      previous = result
      console.log({ variant, composeMs, verifyMs: elapsed(start) - composeMs, ...result })
      rmSync(path)
    }
    console.log('Duas composições verificadas com a mesma faixa AAC. Entrega preservada.')
  } finally {
    job.close()
    site?.server.close()
    await browser?.close()
  }
}
