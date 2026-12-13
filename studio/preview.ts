import { execFileSync, spawn } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { join, relative } from 'node:path'
import { pipeline } from 'node:stream/promises'
import { once } from 'node:events'
import { REVISION } from 'three'
import { workspace } from '../engine/renderer/storage.ts'
import { hash } from '../engine/renderer/timeline.ts'
import { shots } from '../episodes/002-mouse/shots.ts'
import { openBrowser, seek } from './browser.ts'
import { start } from './server.ts'

const fps = 30,
  seconds = shots.at(-1)!.end,
  frames = fps * seconds
const width = 540,
  height = 960

export async function previewMouse(root: string) {
  const episode = '002-mouse'
  const session = workspace(root, episode)
  const file = join(session.work, 'mouse.mp4')
  const begin = performance.now()
  let browser, site
  try {
    site = await start(0)
    browser = await openBrowser()
    const page = await browser.newPage({ viewport: { width: 360, height: 640 }, deviceScaleFactor: 1.5 })
    const errors: string[] = []
    page.on('pageerror', err => errors.push(err.message))
    await page.goto(site.url + '#piloto')
    await page.waitForSelector('body[data-ready="true"]')
    await page.addStyleTag({
      content: '#view{position:fixed;inset:0;width:100vw;height:100vh;z-index:20} body{overflow:hidden}',
    })
    await seek(page, 0)
    await page.waitForFunction(() => document.querySelector('canvas')!.width === 540)
    const ready = performance.now()
    const encoder = spawn(
      'ffmpeg',
      [
        '-nostdin',
        '-loglevel',
        'error',
        '-f',
        'image2pipe',
        '-framerate',
        String(fps),
        '-vcodec',
        'mjpeg',
        '-i',
        'pipe:0',
        '-c:v',
        'libx264',
        '-pix_fmt',
        'yuv420p',
        '-preset',
        'veryfast',
        '-crf',
        '17',
        '-threads',
        '4',
        '-movflags',
        '+faststart',
        file,
      ],
      { stdio: ['pipe', 'ignore', 'inherit'] },
    )
    async function* images() {
      for (let i = 0; i < frames; i++) {
        await seek(page, i)
        if (errors.length) throw Error(errors[0])
        yield await page.screenshot({ type: 'jpeg', quality: 93 })
        if ((i + 1) % 150 === 0) console.log(i + 1, '/', frames, 'quadros')
      }
    }
    const [[code]] = await Promise.all([once(encoder, 'close'), pipeline(images(), encoder.stdin)])
    if (code !== 0) throw Error('Falha na codificação da prévia.')
    const rendered = performance.now()
    const probe = JSON.parse(
      execFileSync('ffprobe', ['-v', 'error', '-count_frames', '-show_streams', '-of', 'json', file], {
        encoding: 'utf8',
      }),
    )
    const video = probe.streams[0]
    if (
      probe.streams.length !== 1 ||
      video.codec_name !== 'h264' ||
      video.width !== width ||
      video.height !== height ||
      Number(video.nb_read_frames) !== frames ||
      Number(video.duration) !== seconds ||
      video.avg_frame_rate !== fps + '/1'
    )
      throw Error('Prévia incompatível com o roteiro.')
    const cuts = shots.map((shot, i) => {
      const first = (shots[i - 1]?.end ?? 0) * fps,
        last = shot.end * fps - 1
      return { name: shot.name, frames: [first, Math.round((first + last) / 2), last] }
    })
    const select = cuts.flatMap(c => c.frames.map(f => 'eq(n\\,' + f + ')')).join('+')
    const sheet = execFileSync('ffmpeg', [
      '-loglevel',
      'error',
      '-i',
      file,
      '-vf',
      'select=' + select + ',scale=162:288,tile=3x' + cuts.length + ':padding=2',
      '-frames:v',
      '1',
      '-q:v',
      '2',
      '-f',
      'image2pipe',
      '-vcodec',
      'mjpeg',
      'pipe:1',
    ])
    const bytes = readFileSync(file)
    const ms = {
      init: Math.round(ready - begin),
      renderAndEncode: Math.round(rendered - ready),
      review: Math.round(performance.now() - rendered),
    }
    const manifest = {
      episode,
      mode: 'preview',
      date: new Date().toISOString(),
      three: 'r' + REVISION,
      chromium: browser.version(),
      width,
      height,
      fps,
      seconds,
      frames,
      audio: false,
      cache: false,
      ms,
      cuts,
      sha256: hash(bytes),
    }
    const output = session.preview(bytes, sheet, manifest, [])
    console.log(relative(root, output), ms)
    return manifest
  } finally {
    site?.server.close()
    session.close()
    await browser?.close()
  }
}
