// Uso na raiz. Passe uma pasta temporária e os quadros para obter amostras.
import { openBrowser } from '../../studio/browser.ts'
import { workspace } from '../../engine/renderer/storage.ts'
import { validateVideo } from '../../engine/renderer/vertical.ts'
import { readFileSync as read, writeFileSync as write } from 'node:fs'
import { spawn } from 'node:child_process'
import { once } from 'node:events'
import { createHash } from 'node:crypto'
import { join, basename } from 'node:path'
import { fileURLToPath } from 'node:url'
const dir = fileURLToPath(new URL('.', import.meta.url)),
  episode = basename(dir),
  local = 'local/' + episode
const teste = process.argv[2],
  width = teste ? +(process.env.LARGURA || 432) : 1080,
  height = (width * 16) / 9
const ed = JSON.parse(read(join(dir, 'edicao.json')))
const fps = ed.fps,
  frames = ed.quadros,
  seconds = frames / fps
const arquivos = [
  'Terminal',
  'Campo',
  'Cartao',
  'Balcao',
  'Passe',
  'Fone',
  'Cafe',
  'Trem',
  'Estacao',
  'Catraca',
  'Guiche',
  'Moeda',
].map((n) => n + '.glb')
const hash = createHash('sha256')
const menu = [
  'film.mjs',
  'luz.mjs',
  'arte.mjs',
  'palco.mjs',
  'estampas.mjs',
  'estacao.mjs',
  'inducao.mjs',
  'edicao.json',
  'descricao.txt',
  'render.mjs',
]
let job, b
if (!teste) {
  const versoes = JSON.parse(read(join(dir, 'modelos.json')))
  for (const f of [...arquivos, 'soma.wav']) {
    const bytes = read(join(local, f))
    if (createHash('sha256').update(bytes).digest('hex') !== versoes[f].sha256)
      throw Error('Mudança de versão em ' + f)
    hash.update(bytes)
  }
  for (const f of menu) hash.update(read(join(dir, f)))
  hash.update(read('node_modules/three/package.json'))
}
const signature = hash.digest('hex')
const start = performance.now()
try {
  if (!teste) {
    job = workspace(process.cwd(), episode)
    if (job.reuse(signature)) {
      console.log('Reuso validado', job.output)
      job.close()
      process.exit(0)
    }
  }
  b = await openBrowser(true)
  const page = await b.newPage()
  const erros = []
  page.on('console', (m) => {
    if (m.type() === 'error') erros.push(m.text())
    if (m.type() !== 'debug') console.log(m.text().slice(0, 450))
  })
  page.on('pageerror', (e) => {
    erros.push(e.message)
    console.error(e.message)
  })
  await page.route('**/*', async (r) => {
    const p = new URL(r.request().url()).pathname.slice(1)
    if (!p)
      return r.fulfill({
        contentType: 'text/html',
        body: '<meta charset="utf-8"><link rel="icon" href="data:,"><script type="importmap">{"imports":{"three":"/build/three.module.js","three/addons/":"/examples/jsm/"}}</script>',
      })
    if (arquivos.includes(p)) return r.fulfill({ path: join(local, p) })
    if (menu.includes(p))
      return r.fulfill({
        path: join(dir, p),
        contentType: p.endsWith('.json') ? 'application/json' : 'text/javascript',
      })
    if (!/^(build|examples\/jsm)\/[\w./-]+\.js$/.test(p)) return r.abort()
    return r.fulfill({ path: join('node_modules/three', p), contentType: 'text/javascript' })
  })
  await page.goto('http://localhost/')
  await page.evaluate(
    async ([w, h, analise]) => {
      window.verificarHDR = analise
      window.draw = await (await import('/film.mjs')).film(w, h)
    },
    [width, height, !!process.env.VER_HDR],
  )
  const jpg = async (n) => {
    const uri = await page.evaluate((n) => window.draw(n), n)
    if (erros.length) throw Error(erros.join('\n').slice(0, 1900))
    return Buffer.from(uri.split(',')[1], 'base64')
  }
  const carregado = performance.now()
  if (teste) {
    let lista = process.argv.slice(3)
    if (lista[0] === 'todos') lista = Array.from({ length: frames }, (_, i) => i)
    if (lista[0] === 'amostras')
      lista = ed.planos.flatMap(({ frame: a }, i) => {
        const z = (ed.planos[i + 1]?.frame ?? frames) - 1
        return [a, Math.floor((a + z) / 2), z]
      })
    for (const q of lista) {
      const p = ed.planos.findIndex((a) => a.id === q)
      const n =
        p === -1 ? +q : Math.floor((ed.planos[p].frame + (ed.planos[p + 1]?.frame ?? frames) - 1) / 2)
      write(join(teste, 'p' + q + '.jpg'), await jpg(n))
    }
    console.log(
      'Amostras',
      lista.length,
      'em',
      (performance.now() - carregado) / 1e3,
      process.env.VER_HDR ? 'HDR verificado' : '',
    )
  } else {
    const nome = join(job.work, 'reel.mp4')
    const p = spawn(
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
        '-',
        '-i',
        join(local, 'soma.wav'),
        '-vf',
        'scale=out_color_matrix=bt709:in_range=full:out_range=tv',
        '-c:v',
        'libx264',
        '-crf',
        '15',
        '-preset',
        'slow',
        // Para os 39,63 s desta montagem, reserve espaço para o AAC e o contêiner.
        '-refs',
        '4',
        '-maxrate',
        '19500k',
        '-bufsize',
        '24M',
        '-pix_fmt',
        'yuv420p',
        '-colorspace',
        'bt709',
        '-color_primaries',
        'bt709',
        '-color_trc',
        'bt709',
        '-af',
        'volume=-0.8dB',
        '-ar',
        '48000',
        '-c:a',
        'aac',
        '-b:a',
        '256k',
        '-movflags',
        '+faststart',
        '-metadata',
        'comment=' + read(join(dir, 'descricao.txt'), 'utf8'),
        nome,
      ],
      { stdio: ['pipe', 'ignore', 'inherit'] },
    )
    const closed = once(p, 'close')
    try {
      for (let n = 0; n < frames; n++) {
        const frame = await jpg(n)
        if (n % 300 === 0) console.log(n, Math.round((performance.now() - carregado) / 100) / 10, 's')
        if (n === 45) write(join(job.work, 'poster.jpg'), frame)
        if (!p.stdin.write(frame)) await once(p.stdin, 'drain')
      }
    } finally {
      p.stdin.end()
    }
    if ((await closed)[0]) throw Error('Falhou a codificação.')
    const codificado = performance.now()
    const format = { width, height, fps, seconds, frames }
    const video = read(nome)
    if (video.length >= 100 * 1024 ** 2)
      throw Error('O MP4 precisa ter menos de 100 MiB. A entrega anterior foi preservada.')
    // Uma única prévia local até os testes de integridade passarem.
    job.preview(video, read(join(job.work, 'poster.jpg')), { episode, signature, ...format }, [])
    console.log(
      job.finish(
        signature,
        {
          episode,
          ...format,
          format: { width, height, fps },
          cuts: ed.planos.map(({ frame, id }) => ({ name: id, frame })),
        },
        (f) => {
          // FFprobe representa segundos com precisão de microssegundos.
          // A validação de fps e da quantidade inteira de quadros é independente.
          validateVideo(f, { ...format, seconds: Number(seconds.toFixed(6)) })
        },
      ),
    )
    write(join(dir, 'poster.jpg'), read(join(job.work, 'poster.jpg')))
    if (process.env.VER_HDR) console.log('HDR verificado', frames, 'quadros')
    console.log('Tempos em segundos', [
      (carregado - start) / 1000,
      (codificado - carregado) / 1000,
      (performance.now() - codificado) / 1000,
    ])
  }
} finally {
  await b?.close()
  job?.close()
}
