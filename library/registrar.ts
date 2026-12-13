// Importação em lote do conjunto. O manifesto fixa a versão de cada peça.
import { execFileSync } from 'node:child_process'
import { tmpdir } from 'node:os'
import { existsSync, mkdtempSync, readFileSync, rmSync, copyFileSync, mkdirSync, constants } from 'node:fs'
import { join } from 'node:path'
import { createHash } from 'node:crypto'
import { base, localStore } from '../studio/local.ts'
import { inspectModel } from '../studio/glb.ts'
import { openBrowser } from '../studio/browser.ts'
import { start } from '../studio/server.ts'
import { describePart } from './turno.ts'
import pieces from './turno.json' with { type: 'json' }

function exportParts(work: string) {
  const run = (...args: string[]) =>
    execFileSync(
      process.env.BLENDER || 'blender',
      ['-b', '--factory-startup', '--offline-mode', '--disable-autoexec', ...args],
      { stdio: ['ignore', 'ignore', 'inherit'] },
    )
  const local = join(process.env.THREEDIM_LOCAL ?? join(base, 'local'), '005-investigador', 'turno.blend')
  const source = existsSync(local) ? local : join(work, 'turno.blend')
  if (!existsSync(source)) {
    run('--python-exit-code', '1', '-P', join(base, 'episodes', '005-investigador', 'cena.py'), '--', work)
  }
  const folder = join(work, 'partes')
  run(source, '--python-exit-code', '1', '-P', join(base, 'library', 'objects', 'turno.py'), '--', folder)
  return folder
}

const store = localStore(process.env.THREEDIM_LOCAL)
const existing = new Set(store.catalog().map(i => i.id))
async function register(folder: string) {
  const origin = 'ThreeDim · Turno da noite · Blender 5.3.1'
  const license = 'Modelagem e animação originais do ThreeDim.'
  const files = pieces.map(p => {
    const file = join(folder, p.key + '.glb')
    const bytes = readFileSync(file)
    inspectModel(bytes)
    if (createHash('sha256').update(bytes).digest('hex') !== p.sha256)
      throw Error('Versão diferente do manifesto em ' + p.name)
    const item = describePart({
      id: 'glb-' + p.sha256,
      name: p.name,
      sha256: p.sha256,
      origin,
      license,
      model: p.key + '.glb',
      thumbnail: '',
      category: p.category,
      metersPerUnit: 1,
      version: 1,
    })
    return { file, item, bytes }
  })
  const items = files.map(f => f.item)
  const pending = files.filter(f => !existing.has(f.item.id))
  if (!pending.length) return
  const site = await start(0, ':memory:')
  let browser
  try {
    browser = await openBrowser(process.platform === 'darwin')
    const page = await browser.newPage()
    for (const { file, item } of files)
      await page.route(site.url + item.model, r =>
        r.fulfill({ path: file, contentType: 'model/gltf-binary' }),
      )
    await page.goto(site.url)
    const thumbs = await page.evaluate(
      async ({ items, pending }) => {
        // Usa a mesma montagem do editor e mantém a perspectiva interna da sala.
        const path = '/engine/animation/parts.ts'
        const { loadPart } = await import(path)
        const T = await import('three')
        const renderer = new T.WebGLRenderer({ antialias: true })
        renderer.setSize(320, 240)
        renderer.toneMapping = T.ACESFilmicToneMapping
        const result: string[] = []
        for (const item of pending) {
          const { root } = await loadPart(item, items)
          const world = new T.Scene()
          world.background = new T.Color(0x1e212a)
          const camera = new T.PerspectiveCamera(36, 4 / 3, 0.001, 80)
          const key = new T.DirectionalLight(0xffebd7, 3.6)
          key.position.set(2, 4, 4)
          const edge = new T.DirectionalLight(0xa0bcff, 2.5)
          edge.position.set(-2, 2, -3)
          world.add(root, new T.HemisphereLight(0xf8faff, 0xb4a2ae, 1.5), key, edge)
          if (item.part?.expressions) {
            const target = root.getObjectByName('Cabeça').getWorldPosition(new T.Vector3())
            camera.position.copy(target).add(new T.Vector3(0.235, 0.045, -0.684))
            camera.lookAt(target)
          } else if (item.part?.interior) {
            camera.position.set(1.55, 1.47, 1.35)
            camera.lookAt(-0.85, 1.4, -1.7)
            camera.fov = 56
            camera.updateProjectionMatrix()
          } else {
            const bounds = new T.Box3().setFromObject(root, true)
            const size = bounds.getSize(new T.Vector3())
            const [az, el] = item.view!
            const mid = bounds.getCenter(new T.Vector3())
            const d = Math.max(size.y, 0.78 * Math.hypot(size.x, size.z), size.z) * 2.13
            camera.position
              .setFromSphericalCoords(d, T.MathUtils.degToRad(90 - el), T.MathUtils.degToRad(az))
              .add(mid)
            camera.lookAt(mid)
          }
          renderer.render(world, camera)
          result.push(renderer.domElement.toDataURL('image/jpeg', 0.89).split(',')[1])
        }
        renderer.dispose()
        return result
      },
      { items, pending: pending.map(f => f.item) },
    )
    for (const [i, { bytes, item }] of pending.entries()) {
      const { name } = item
      console.log(store.add(bytes, Buffer.from(thumbs[i], 'base64'), { name, origin, license }).item.name)
    }
  } finally {
    await browser?.close()
    site.server.close()
  }
}

let work: string | undefined
try {
  if (process.argv[2]) {
    await register(process.argv[2])
  } else if (!pieces.every(p => existing.has('glb-' + p.sha256))) {
    work = mkdtempSync(join(tmpdir(), 'threedim-partes-'))
    const folder = exportParts(work)
    await register(folder)
    const dir = join(process.env.THREEDIM_LOCAL ?? join(base, 'local'), '005-investigador')
    const editable = join(dir, 'escritorio.blend')
    mkdirSync(dir, { recursive: true })
    if (!existsSync(editable)) copyFileSync(join(folder, 'escritorio.blend'), editable, constants.COPYFILE_EXCL)
  }
  console.log('Conjunto disponível no acervo. ' + pieces.length + ' peças.')
} finally {
  store.close()
  if (work) rmSync(work, { recursive: true, force: true })
}
