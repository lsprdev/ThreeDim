import { execFileSync } from 'node:child_process'
import { copyFileSync, existsSync, mkdirSync, readFileSync, constants } from 'node:fs'
import { join, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { REVISION } from 'three'
import { hash } from '../../engine/renderer/timeline.ts'
import { workspace } from '../../engine/renderer/storage.ts'
import { validateVideo } from '../../engine/renderer/vertical.ts'
import { openBrowser } from '../../studio/browser.ts'
import { three } from './three.ts'
import { sound } from './sonoplastia.ts'

const folder = import.meta.dirname
const root = resolve(folder, '../..')
const episode = '005-investigador'
const local = join(root, 'local', episode)
const source = join(local, 'turno.blend')
const output = { width: 1600, height: 900, fps: 24, frames: 360, seconds: 15 }
const engines = ['three', 'eevee', 'cycles'] as const
type Times = Record<(typeof engines)[number] | 'glb', number>

function signature() {
  const code = ['render.py', 'comparar.ts', 'three.ts', 'sonoplastia.ts'].map(file =>
    hash(readFileSync(join(folder, file))),
  )
  return hash([REVISION, hash(readFileSync(source)), ...code].join('/'))
}

async function header(work: string, times: Times) {
  const browser = await openBrowser(true)
  try {
    const page = await browser.newPage({ viewport: { width: 1600, height: 900 } })
    await page.evaluate(
      seconds => {
        document.body.style.margin = '0'
        const canvas = document.createElement('canvas')
        canvas.width = 1600
        canvas.height = 900
        document.body.appendChild(canvas)
        const c = canvas.getContext('2d')!
        c.fillStyle = '#0d0e13'
        c.fillRect(0, 0, 1600, 900)
        const accents = ['#a8bdff', '#ffb88c', '#dfb9fe']
        for (const [i, name] of ['Three.js', 'Blender EEVEE', 'Blender Cycles'].entries()) {
          const x = 84 + 490 * i
          c.fillStyle = accents[i]
          c.fillRect(x, 31, 4, 23)
          c.font = '600 24px -apple-system, Arial'
          c.fillStyle = '#f8f8fc'
          c.fillText(name, x + 17, 51)
          c.textAlign = 'right'
          c.font = '15px Menlo, monospace'
          c.fillStyle = '#c2c4d3'
          c.fillText('Render · ' + seconds[i].toFixed(1).replace('.', ',') + ' s', x + 450, 49)
          c.textAlign = 'left'
        }
      },
      engines.map(e => times[e]),
    )
    await page.screenshot({ path: join(work, 'placa.png') })
  } finally {
    await browser.close()
  }
}

export async function compose(
  session: ReturnType<typeof workspace>,
  work: string,
  times: Times,
  revision = signature(),
) {
  const t = performance.now()
  await header(work, times)
  const inputs = engines.flatMap(e => [
    '-framerate',
    '24',
    '-start_number',
    '1',
    '-i',
    join(work, e, 'f%04d.jpg'),
  ])
  const filters = engines.map(
    (_, i) => `[v${i}][${i + 1}:v]overlay=${84 + i * 490}:76:shortest=1[v${i + 1}]`,
  )
  const graph = [
    '[0:v]format=yuv420p[v0]',
    ...filters,
    '[4:a]volume=9.5dB,alimiter=limit=0.79:attack=4:release=80:level=false:latency=true[a]',
  ].join(';')
  execFileSync(
    'ffmpeg',
    [
      '-v',
      'error',
      '-xerror',
      '-loop',
      '1',
      '-framerate',
      '24',
      '-i',
      join(work, 'placa.png'),
      ...inputs,
      '-f',
      'f32le',
      '-ar',
      '48000',
      '-ac',
      '2',
      '-i',
      'pipe:0',
      '-filter_complex',
      graph,
      '-map',
      '[v3]',
      '-map',
      '[a]',
      '-t',
      '15',
      '-c:v',
      'libx264',
      '-pix_fmt',
      'yuv420p',
      '-crf',
      '16',
      '-movflags',
      '+faststart',
      '-c:a',
      'aac',
      '-b:a',
      '192k',
      join(session.work, 'reel.mp4'),
    ],
    { input: sound() },
  )
  const manifest = {
    episode,
    date: new Date().toISOString(),
    format: { width: output.width, height: output.height, fps: 24 },
    seconds: 15,
    frames: 360,
    audio: true,
    glb: hash(readFileSync(join(work, 'turno.glb'))),
    times,
    composition: (performance.now() - t) / 1000,
  }
  if (revision !== signature()) throw Error('A cena ou os scripts mudaram durante a renderização.')
  const result = session.finish(revision, manifest, file => validateVideo(file, output))
  console.log(result, manifest)
}

async function compare() {
  const session = workspace(root, episode)
  try {
    const blender = process.env.BLENDER || 'blender'
    const launch = (args: string[]) =>
      execFileSync(blender, ['-b', '--factory-startup', '--offline-mode', '--disable-autoexec', ...args], {
        stdio: 'inherit',
      })
    const blend = join(session.work, 'turno.blend')
    if (!existsSync(source)) {
      launch(['--python-exit-code', '1', '-P', join(folder, 'cena.py'), '--', session.work])
      mkdirSync(local, { recursive: true })
      copyFileSync(blend, source, constants.COPYFILE_EXCL)
    }
    const revision = signature()
    if (session.reuse(revision) && !process.argv.includes('--medir'))
      return console.log('Entrega íntegra. Use --medir para renderizar novamente.')
    copyFileSync(source, blend)
    function render(mode: string) {
      const t = performance.now()
      launch([blend, '--python-exit-code', '1', '-P', join(folder, 'render.py'), '--', mode])
      return (performance.now() - t) / 1000
    }
    const cycles = render('cycles')
    const eevee = render('eevee')
    const glb = render('three')
    const t = performance.now()
    await three(session.work)
    await compose(
      session,
      session.work,
      { cycles, eevee, glb, three: (performance.now() - t) / 1000 },
      revision,
    )
  } finally {
    session.close()
  }
}
if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) await compare()
