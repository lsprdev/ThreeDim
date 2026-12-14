import { stripTypeScriptTypes } from 'node:module'
import { legendas } from './arte.mjs'
import { openBrowser } from '../../studio/browser.ts'
import { workspace } from '../../engine/renderer/storage.ts'
import { validateVideo } from '../../engine/renderer/vertical.ts'
import { readFileSync as read, writeFileSync as write } from 'node:fs'
import { execFileSync, spawn } from 'node:child_process'
import { once } from 'node:events'
import { createHash } from 'node:crypto'
import { join, basename } from 'node:path'
import { fileURLToPath } from 'node:url'
const dir = fileURLToPath(new URL('.', import.meta.url)),
  episode = basename(dir),
  local = 'local/' + episode
const test = process.argv[2],
  w = test ? 432 : 1080,
  h = (w * 16) / 9
const base = 'local/pautas/amigo-secreto/',
  audio = base + 'dialogo.mp3',
  foto = 'local/biblioteca/lspr/gabriel.jpg'
const dados = JSON.parse(read(join(dir, 'modelos.json'), 'utf8'))
for (const [nome, info] of Object.entries(dados)) {
  const arquivo = nome === 'dialogo' ? audio : nome === 'foto' ? foto : join(local, nome + '.glb')
  if (createHash('sha256').update(read(arquivo)).digest('hex') !== info.sha256)
    throw Error('Confira a versão de ' + nome)
}
const frames = 1074,
  fps = 30,
  seconds = frames / fps
const amplitudes = execFileSync(
  'ffmpeg',
  ['-v', 'error', '-i', audio, '-f', 'f32le', '-ac', '1', '-ar', '12000', '-'],
  { maxBuffer: 5e6 },
)
const y = new Float32Array(amplitudes.buffer, amplitudes.byteOffset, amplitudes.length / 4)
const boca = Array.from({ length: frames }, (_, n) => {
  let amp = 0,
    hf = 0
  for (let i = n * 400; i < (n + 1) * 400; i++) {
    amp += y[i] ** 2
    hf += (y[i] - (y[i - 1] || 0)) ** 2
  }
  return Math.min(1, Math.max(0, (Math.sqrt(amp / 400) - 0.003) * 5.7 - Math.sqrt(hf / 400) * 1.4) ** 0.69)
})
const b = await openBrowser(true)
let job
try {
  const page = await b.newPage()
  page.on('console', (m) => {
    if (!m.text().startsWith('THREE.') || m.type() === 'error') console.log(m.text().slice(0, 450))
  })
  page.on('pageerror', (e) => console.error(e))
  await page.route('**/*', async (r) => {
    const p = new URL(r.request().url()).pathname.slice(1)
    if (!p)
      return r.fulfill({
        contentType: 'text/html',
        body: '<link rel="icon" href="data:,"><script type="importmap">{"imports":{"three":"/build/three.module.js","three/addons/":"/examples/jsm/"}}</script>',
      })
    if (p === 'lens.js')
      return r.fulfill({
        contentType: 'text/javascript',
        body: stripTypeScriptTypes(read('engine/effects/lens.ts', 'utf8')),
      })
    if (p === 'foto.jpg') return r.fulfill({ path: foto })
    if (/^(Lia|Caio|Casa|Hall|Fone|Sacola|Tablet|Trinco)(-fonte)?\.glb$/.test(p))
      return r.fulfill({ path: join(local, p) })
    if (!/^(film|ator|arte)\.mjs$|^(build|examples\/jsm)\/[\w./-]+\.js$/.test(p)) return r.abort()
    return r.fulfill({
      path: join(p.endsWith('mjs') ? dir : 'node_modules/three', p),
      contentType: 'text/javascript',
    })
  })
  await page.goto('http://localhost/')
  await page.evaluate(
    async ([w, h, boca]) => {
      window.draw = await (await import('/film.mjs')).film(w, h, boca)
    },
    [w, h, boca],
  )
  const jpg = async (n) =>
    Buffer.from((await page.evaluate((f) => window.draw(f), n)).split(',')[1], 'base64')
  if (test) {
    for (const n of process.argv.slice(3).map(Number)) write(join(test, 'p' + n + '.jpg'), await jpg(n))
  } else {
    const format = { width: w, height: h, fps, seconds, frames }
    job = workspace(process.cwd(), episode)
    const hash = createHash('sha256')
    for (const f of ['film.mjs', 'ator.mjs', 'arte.mjs', 'render.mjs', 'modelos.json'])
      hash.update(read(join(dir, f)))
    hash.update(read('engine/effects/lens.ts')).update(read(audio)).update(read(foto))
    const signature = hash.digest('hex')
    const proc = spawn(
      'ffmpeg',
      [
        '-v',
        'error',
        '-f',
        'image2pipe',
        '-framerate',
        '30',
        '-vcodec',
        'mjpeg',
        '-i',
        '-',
        '-i',
        audio,
        '-c:v',
        'libx264',
        '-crf',
        '16',
        '-preset',
        'fast',
        '-pix_fmt',
        'yuv420p',
        '-colorspace',
        'bt709',
        '-vf',
        'scale=out_color_matrix=bt709:in_range=full:out_range=tv',
        '-c:a',
        'aac',
        '-b:a',
        '224k',
        '-movflags',
        '+faststart',
        '-metadata',
        'comment=' + read(join(dir, 'descricao.txt'), 'utf8'),
        join(job.work, 'reel.mp4'),
      ],
      { stdio: ['pipe', 'ignore', 'inherit'] },
    )
    const closed = once(proc, 'close')
    try {
      for (let n = 0; n < frames; n++) {
        const frame = await jpg(n)
        if (n % 120 === 0) console.log(n)
        if (n === 12) write(join(job.work, 'poster.jpg'), frame)
        if (!proc.stdin.write(frame)) await once(proc.stdin, 'drain')
      }
    } finally {
      proc.stdin.end()
    }
    if ((await closed)[0]) throw Error('Falhou a codificação')
    console.log(
      job.finish(
        signature,
        {
          episode,
          ...format,
          format: { width: w, height: h, fps },
          cuts: [
            { name: 'A pergunta', frame: 0 },
            { name: 'Tirei', frame: 78 },
            { name: 'O presente', frame: 96 },
            { name: 'Correção', frame: 141 },
            { name: 'Removida', frame: 178 },
            { name: 'Cinco', frame: 207 },
            { name: 'Ué', frame: 276 },
            { name: 'Fazer par', frame: 305 },
            { name: 'A roda', frame: 350 },
            { name: 'A resposta', frame: 461 },
            { name: 'Conta nos dedos', frame: 507 },
            { name: 'A loja', frame: 540 },
            { name: 'Pedidos', frame: 585 },
            { name: 'Gabriel', frame: 659 },
            { name: 'Instagram', frame: 746 },
            { name: 'De volta', frame: 780 },
            { name: 'Posso entrar', frame: 837 },
            { name: 'Pode', frame: 882 },
            { name: 'Fechadura', frame: 945 },
            { name: 'Corredor', frame: 954 },
            { name: 'Segue', frame: 972 },
            { name: 'Sem rumo', frame: 1011 },
          ],
        },
        (f) => validateVideo(f, format),
      ),
    )
    const hora = (t) => new Date(t * 1000).toISOString().slice(11, 23).replace('.', ',')
    write(
      join(dir, 'legendas.srt'),
      legendas
        .map(([a, b, s], i) => [i + 1, hora(a) + ' --> ' + hora(b), s.replaceAll('|', '\n')].join('\n'))
        .join('\n\n') + '\n',
    )
    write(join(dir, 'poster.jpg'), read(join(job.work, 'poster.jpg')))
  }
} finally {
  await b.close()
  job?.close()
}
