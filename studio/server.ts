import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
import { stripTypeScriptTypes } from 'node:module'
import { extname, join, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'

const root = resolve(import.meta.dirname, '..')
const routes = new Set([
  'studio/index.html',
  'studio/style.css',
  'studio/app.ts',
  'studio/viewport.ts',
  'engine/animation/motion.ts',
  'engine/characters/actor.ts',
  'engine/shapes.ts',
  'library/catalog.json',
  'library/catalog.ts',
  'library/objects/mouse.ts',
  'library/environments/lab.ts',
  'episodes/002-mouse/shots.ts',
  'node_modules/three/build/three.module.js',
  'node_modules/three/build/three.core.js',
  ...[
    'loaders/GLTFLoader',
    'controls/OrbitControls',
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
  '.glb': 'model/gltf-binary',
  '.jpg': 'image/jpeg',
}
export async function start(port = 4317) {
  const list = JSON.parse(await readFile(join(root, 'library/catalog.json'), 'utf8'))
  for (const item of list) {
    for (const path of [item.model, item.thumbnail]) {
      if (
        /^episodes\/001-rockstar\/assets\/(glb\/[a-z]+\.glb|modelo\/\d\d\.jpg)$/.test(path) ||
        /^library\/thumbs\/(wood|actor)\.jpg$/.test(path)
      )
        routes.add(path)
    }
  }
  const server = createServer(async (req, res) => {
    if (!/^127\.0\.0\.1:\d+$/.test(req.headers.host ?? '') || req.method !== 'GET') {
      res.writeHead(403).end()
      return
    }
    const uri = req.url?.split('?')[0]
    const path = uri === '/' ? 'studio/index.html' : uri?.slice(1)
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
          'X-Content-Type-Options': 'nosniff',
          'Cross-Origin-Resource-Policy': 'same-origin',
        })
        .end(body)
    } catch {
      res.writeHead(404).end()
    }
  })
  await new Promise<void>((ok, fail) => {
    server.once('error', fail)
    server.listen(port, '127.0.0.1', ok)
  })
  const address = server.address()
  if (!address || typeof address === 'string') throw Error('Não foi possível abrir a galeria')
  return { server, url: 'http://127.0.0.1:' + address.port + '/' }
}
if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  const { url } = await start(Number(process.argv[2] || 4317))
  console.log('ThreeDim Library  ' + url)
}
