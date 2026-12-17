import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
import { stripTypeScriptTypes } from 'node:module'
import { extname, join, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { execFile } from 'node:child_process'
import { media } from './projects.ts'
import { seriesData } from './series.ts'
import { localStore, Conflict } from './local.ts'
import { maxModelBytes } from './glb.ts'
import { ZodError } from 'zod'
import { mary, readPlan } from '../engine/production/read.ts'

const root = resolve(import.meta.dirname, '..')
const painelHTIS = () => import(new URL('../channels/hightechinseconds/pautas/montar.mjs', import.meta.url).href)
const routes = new Set([
  'studio/pages.html',
  'studio/pages.ts',
  'studio/pages.css',
  'studio/projects.html',
  'studio/mark.svg',
  'studio/import.ts',
  'studio/glb.ts',
  'studio/editor.html',
  'studio/editor.css',
  'studio/editor.ts',
  'studio/scene.ts',
  'studio/projects.css',
  'studio/board.html',
  'studio/board.css',
  'studio/board.ts',
  'engine/subtitles/paint.ts',
  'engine/subtitles/timing.ts',
  'studio/selector.ts',
  'studio/index.html',
  'studio/style.css',
  'studio/app.ts',
  'studio/wardrobe.ts',
  'studio/viewport.ts',
  'engine/animation/motion.ts',
  'engine/animation/parts.ts',
  'engine/characters/actor.ts',
  'engine/shapes.ts',
  'engine/cameras/cinematic.ts',
  'engine/effects/lens.ts',
  'episodes/006-ar-condicionado/film.ts',
  'episodes/006-ar-condicionado/edit.ts',
  'episodes/006-ar-condicionado/graphics.ts',
  'episodes/004-codigo-de-barras/film.ts',
  'episodes/004-codigo-de-barras/edit.ts',
  'episodes/003-mary-celeste/film.ts',
  'episodes/003-mary-celeste/descricao.txt',
  'episodes/003-mary-celeste/edit.ts',
  'episodes/003-mary-celeste/interiors.ts',
  'engine/lighting/atmosphere.ts',
  'library/catalog.json',
  'library/catalog.ts',
  'library/leitura.ts',
  'library/objects/mouse.ts',
  'library/environments/lab.ts',
  'library/environments/index.ts',
  'library/environments/kit.ts',
  'library/environments/sea.ts',
  'library/objects/brigantine.ts',
  'library/environments/ocean.ts',
  'library/environments/bedroom.ts',
  'library/environments/office.ts',
  'library/environments/street.ts',
  'library/environments/investigation.ts',
  'episodes/002-mouse/shots.ts',
  'node_modules/three/build/three.module.js',
  'node_modules/three/build/three.core.js',
  ...[
    'loaders/GLTFLoader',
    'controls/OrbitControls',
    'controls/TransformControls',
    'geometries/RoundedBoxGeometry',
    'utils/BufferGeometryUtils',
    'utils/SkeletonUtils',
  ].map(s => 'node_modules/three/examples/jsm/' + s + '.js'),
])
const types: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css',
  '.ts': 'text/javascript',
  '.js': 'text/javascript',
  '.json': 'application/json',
  '.txt': 'text/plain; charset=utf-8',
  '.glb': 'model/gltf-binary',
  '.svg': 'image/svg+xml',
  '.jpg': 'image/jpeg',
}
export async function start(port = 4317, folder?: string) {
  const store = localStore(folder)
  const list = JSON.parse(await readFile(join(root, 'library/catalog.json'), 'utf8'))
  for (const item of list) {
    for (const path of [item.model, item.thumbnail]) {
      if (
        /^episodes\/001-rockstar\/assets\/(glb\/[a-z]+\.glb|modelo\/\d\d\.jpg)$/.test(path) ||
        /^library\/thumbs\/(wood|actor|bedroom|office|street|investigation|ocean)\.jpg$/.test(path)
      )
        routes.add(path)
    }
  }
  const server = createServer(async (req, res) => {
    const uri = req.url?.split('?')[0] ?? ''
    const isMedia = uri.startsWith('/media/')
    const isPanel = uri === '/painel' || uri === '/painel/'
    const pautas = uri === '/api/pautas'
    const write = req.method === 'POST' && (uri === '/api/cenas' || uri === '/api/modelos' || pautas)
    const origin = 'http://' + req.headers.host
    if (
      (write && (req.headers.origin !== origin || req.headers['x-threedim'] !== 'studio')) ||
      !/^127\.0\.0\.1:\d+$/.test(req.headers.host ?? '') ||
      (!write && req.method !== 'GET' && !((isMedia || isPanel) && req.method === 'HEAD'))
    ) {
      res.writeHead(403).end()
      return
    }
    res.setHeader('Cross-Origin-Resource-Policy', 'same-origin')
    res.setHeader('X-Content-Type-Options', 'nosniff')
    res.setHeader('X-Frame-Options', 'DENY')
    res.setHeader(
      'Content-Security-Policy',
      "connect-src 'self' blob: data:; img-src 'self' blob: data:; object-src 'none'; base-uri 'none'; frame-ancestors 'none'",
    )

    if (isPanel) {
      res.setHeader('Cache-Control', 'private, no-store')
      res.setHeader('X-ThreeDim', 'studio')
      res.setHeader('X-ThreeDim-Pautas', '1')
      try {
        const { painelAtual, resumoAtual } = await painelHTIS()
        const consulta = new URL(req.url!,origin).searchParams
        if (consulta.get('resumo') === '1') {
          res.writeHead(200, { 'Content-Type': types['.json'] }).end(JSON.stringify(resumoAtual()))
          return
        }
        const html: string = painelAtual(consulta.get('edicao'), store.pautas.listar())
        res.writeHead(200, { 'Content-Type': types['.html'] }).end(html)
      } catch {
        res.writeHead(422, { 'Content-Type': 'text/plain; charset=utf-8' })
          .end('Não foi possível montar a tier list. Confira a edição mais recente em channels/hightechinseconds/pautas e o kit Volt.')
      }
      return
    }
    const file = /^\/local\/(glb-[a-f0-9]{64})\.(glb|jpg)$/.exec(uri)
    if (file) {
      const bytes = store.asset(file[1], file[2] === 'jpg' ? 'jpg' : 'glb')
      if (bytes)
        res
          .writeHead(200, { 'Content-Type': types['.' + file[2]], 'Cache-Control': 'private, no-store' })
          .end(bytes)
      else res.writeHead(404).end()
      return
    }
    const scene = /^\/api\/cenas\/([a-z0-9-]+)$/.exec(uri)
    if (write || scene || uri === '/api/acervo' || pautas) {
      const respond = (code: number, value: unknown) =>
        res
          .writeHead(code, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' })
          .end(JSON.stringify(value))
      try {
        if (pautas && !write) {
          const catalogo = (await painelHTIS()).catalogoPautas()
          respond(200, catalogo.colecao(store.pautas.listar()))
        }
        else if (scene)
          respond(
            200,
            await store.read(
              scene[1],
              new URLSearchParams(req.url?.split('?')[1]).get('conjunto') ?? undefined,
            ),
          )
        else if (!write) respond(200, store.catalog())
        else {
          const limit = uri === '/api/modelos' ? maxModelBytes + 200000 : 64000
          const chunks: Buffer[] = []
          let size = 0
          for await (const chunk of req) {
            size += chunk.length
            if (size > limit) {
              respond(413, { error: 'Arquivo grande demais.' })
              return
            }
            chunks.push(chunk)
          }
          const data = Buffer.concat(chunks)
          if (pautas) {
            const catalogo = (await painelHTIS()).catalogoPautas()
            store.pautas.alterar(JSON.parse(data.toString('utf8')), catalogo.resolver)
            respond(200, catalogo.colecao(store.pautas.listar()))
          }
          else if (uri === '/api/cenas') respond(200, await store.save(JSON.parse(data.toString('utf8'))))
          else {
            const form = await new Response(data, {
              headers: { 'Content-Type': req.headers['content-type'] ?? '' },
            }).formData()
            const file = form.get('model'),
              thumb = form.get('thumb')
            if (!(file instanceof File) || !(thumb instanceof File)) throw Error('Dados incompletos.')
            respond(
              200,
              store.add(Buffer.from(await file.arrayBuffer()), Buffer.from(await thumb.arrayBuffer()), {
                name: form.get('name'),
                origin: form.get('origin'),
                license: form.get('license'),
              }),
            )
          }
        }
      } catch (error) {
        respond(error instanceof Conflict ? 409 : scene ? 404 : 400, {
          error:
            error instanceof Conflict
              ? error.message
              : pautas ? 'Não foi possível atualizar as pautas selecionadas.'
              : error instanceof ZodError
                ? 'Confira os campos da cena e do modelo.'
                : 'Não foi possível processar a cena ou o modelo.',
        })
      }
      return
    }
    if (uri === '/api/paginas' || uri.startsWith('/api/paginas/')) {
      try {
        const data = await seriesData(folder ?? join(root, 'local'), uri)
        if (!data) res.writeHead(404).end()
        else
          res
            .writeHead(200, {
              'Content-Type': Buffer.isBuffer(data) ? 'image/png' : types['.json'],
              'Cache-Control': 'private, no-store',
            })
            .end(Buffer.isBuffer(data) ? data : JSON.stringify(data))
      } catch {
        res.writeHead(422).end()
      }
      return
    }
    const story = [mary, 'exemplo'].find(id => uri === '/api/roteiro/' + id)
    if (story) {
      try {
        const plan = readPlan(root, story)
        res
          .writeHead(200, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' })
          .end(JSON.stringify(plan))
      } catch {
        res.writeHead(422).end()
      }
      return
    }
    if (isMedia || uri === '/api/projetos') {
      try {
        if (isMedia) await media(root, uri, req, res)
        else
          res
            .writeHead(200, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' })
            .end(JSON.stringify(await store.list()))
      } catch {
        if (!res.headersSent) res.writeHead(isMedia ? 404 : 500).end()
        else res.destroy()
      }
      return
    }
    const path =
      uri === '/paginas'
        ? 'studio/pages.html'
        : /^\/cena\/[a-z0-9-]+$/.test(uri)
          ? 'studio/editor.html'
          : uri === '/'
            ? 'studio/index.html'
            : uri === '/projetos'
              ? 'studio/projects.html'
              : uri === '/roteiro/' + mary || uri === '/roteiro/exemplo'
                ? 'studio/board.html'
                : uri.slice(1)
    if (!path || !routes.has(path)) {
      res.writeHead(404).end()
      return
    }
    try {
      const content = await readFile(join(root, path))
      const body = path.endsWith('.ts') ? stripTypeScriptTypes(content.toString('utf8')) : content
      res
        .writeHead(200, {
          'Content-Type': types[extname(path)],
          'Cache-Control': 'no-cache',
          'X-ThreeDim': 'studio',
        })
        .end(body)
    } catch {
      res.writeHead(404).end()
    }
  })
  server.once('close', () => store.close())
  await new Promise<void>((ok, fail) => {
    const onError = (error: Error) => {
      store.close()
      fail(error)
    }
    server.once('error', onError)
    server.listen(port, '127.0.0.1', () => {
      server.off('error', onError)
      ok()
    })
  })
  const address = server.address()
  if (!address || typeof address === 'string') throw Error('Não foi possível abrir a galeria')
  return { server, url: 'http://127.0.0.1:' + address.port + '/' }
}
if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  const port = Number(process.argv[2] || 4317)
  const panel = process.argv.includes('--painel')
  const page = panel ? 'painel' : 'projetos'
  async function abrir(alvo: number): Promise<string> {
    try {
      return (await start(alvo)).url
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code !== 'EADDRINUSE') throw error
      const url = 'http://127.0.0.1:' + alvo + '/'
      const previous = await fetch(url + page, {
        method: panel ? 'HEAD' : 'GET',
        redirect: 'error',
        signal: AbortSignal.timeout(1500),
      }).catch(() => null)
      if (previous?.headers.get('x-threedim') === 'studio') {
        if (!panel || previous.headers.get('x-threedim-pautas') === '1') {
          console.log('O ThreeDim Studio já está em execução.')
          return url
        }
        if (alvo === port && port < 65535) {
          console.log('O Studio na porta ' + port + ' ainda salva as estrelas no navegador. Abrindo a versão atual na porta ' + (port + 1) + '.')
          return abrir(port + 1)
        }
      }
      console.error('Porta ocupada. Experimente outra com make ' + (panel ? 'painel' : 'web') + ' PORT=' + (alvo + 1))
      process.exit(1)
    }
  }
  const url = await abrir(port)
  const home = url + page
  console.log('ThreeDim Studio  ' + home)
  console.log('ThreeDim Library ' + url)
  if (process.argv.includes('--open') && process.platform === 'darwin') {
    execFile('open', [home], error => {
      if (error) console.log('Abra o endereço do Studio no navegador.')
    })
  }
}
