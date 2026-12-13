// Cada manifesto fixa a versão dos GLBs que podem ser registrados em lote.
import { execFileSync } from 'node:child_process'
import { tmpdir } from 'node:os'
import { existsSync, mkdtempSync, readFileSync, rmSync, copyFileSync, mkdirSync, constants } from 'node:fs'
import { join } from 'node:path'
import { createHash } from 'node:crypto'
import { base, localStore } from '../studio/local.ts'
import { inspectModel } from '../studio/glb.ts'
import { openBrowser } from '../studio/browser.ts'
import { start } from '../studio/server.ts'
import { describeModel } from './acervo.ts'
import objects from './avulsos.json' with { type: 'json' }
import cast from './elenco.json' with { type: 'json' }
import pieces from './turno.json' with { type: 'json' }

const localDir = process.env.THREEDIM_LOCAL ?? join(base, 'local')
const run = (...args: string[]) =>
  execFileSync(
    process.env.BLENDER || 'blender',
    ['-b', '--factory-startup', '--offline-mode', '--disable-autoexec', ...args],
    { stdio: ['ignore', 'ignore', 'inherit'] },
  )
function studioSource(work: string) {
  const local = join(localDir, '005-investigador', 'turno.blend')
  const source = existsSync(local) ? local : join(work, 'turno.blend')
  if (!existsSync(source)) {
    run('--python-exit-code', '1', '-P', join(base, 'episodes', '005-investigador', 'cena.py'), '--', work)
  }
  return source
}
function exportParts(work: string) {
  const source = studioSource(work)
  const folder = join(work, 'partes')
  run(source, '--python-exit-code', '1', '-P', join(base, 'library', 'objects', 'turno.py'), '--', folder)
  return folder
}

const store = localStore(process.env.THREEDIM_LOCAL)
const existing = new Set(store.catalog().map(i => i.id))
type Entry = Pick<(typeof pieces)[number], 'key' | 'category' | 'name' | 'sha256'>
async function register(folder: string, batch: Entry[], standalone = false, actors = false) {
  const origin = actors
    ? 'ThreeDim · Elenco · Blender 5.3.1'
    : standalone
      ? 'ThreeDim · Avulsos · Blender 5.3.1'
      : 'ThreeDim · Turno da noite · Blender 5.3.1'
  const license = standalone
    ? 'Modelagem original do ThreeDim.'
    : 'Modelagem e animação originais do ThreeDim.'
  const files = batch.map(p => {
    const file = join(folder, p.key + '.glb')
    const bytes = readFileSync(file)
    inspectModel(bytes)
    if (createHash('sha256').update(bytes).digest('hex') !== p.sha256)
      throw Error('Versão diferente do manifesto em ' + p.name)
    const item = describeModel({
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
        const { loadPart, frameObject } = await import(path)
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
          } else if (item.part?.set === 'avulsos') {
            const { eye, target } = frameObject(root, item.view!, camera.aspect, camera.fov)
            camera.position.copy(eye)
            camera.lookAt(target)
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
      const { name, origin, license } = item
      console.log(store.add(bytes, Buffer.from(thumbs[i], 'base64'), { name, origin, license }).item.name)
    }
  } finally {
    await browser?.close()
    site.server.close()
  }
}

const missing = (piece: Entry) => !existing.has('glb-' + piece.sha256)
const sources = join(localDir, 'biblioteca')
// A primeira edição mantém o nome original, inclusive se tiver edições manuais.
const sourceName = (piece: (typeof objects)[number]) =>
  piece.key + (piece.version ? '-v' + piece.version : '') + '.blend'
function copySource(folder: string, destination: string, name: string, filename = name + '.blend') {
  const path = join(destination, filename)
  mkdirSync(destination, { recursive: true })
  if (!existsSync(path)) copyFileSync(join(folder, name + '.blend'), path, constants.COPYFILE_EXCL)
}

const work = mkdtempSync(join(tmpdir(), 'threedim-partes-'))
try {
  const directory = process.argv[2]
  if (directory) {
    const standalone = existsSync(join(directory, 'avulsos.json'))
    const actors = existsSync(join(directory, 'elenco.json'))
    await register(directory, actors ? cast : standalone ? objects : pieces, standalone, actors)
  } else {
    const study = join(localDir, '005-investigador')
    const filename = 'escritorio-v4.blend'
    if (pieces.some(missing) || !existsSync(join(study, filename))) {
      const folder = exportParts(work)
      await register(folder, pieces)
      copySource(folder, study, 'escritorio', filename)
    }
    const actors = cast.filter(p => missing(p) || !existsSync(join(sources, p.key + '.blend')))
    if (actors.length) {
      const folder = join(work, 'elenco')
      run(
        studioSource(work),
        '--python-exit-code',
        '1',
        '-P',
        join(base, 'library', 'characters', 'elenco.py'),
        '--',
        folder,
        ...actors.map(p => p.key),
      )
      await register(folder, actors, false, true)
      for (const p of actors) copySource(folder, sources, p.key)
    }
    const pending = objects.filter(p => missing(p) || !existsSync(join(sources, sourceName(p))))
    if (pending.length) {
      const folder = join(work, 'avulsos')
      run(
        '--python-exit-code',
        '1',
        '-P',
        join(base, 'library', 'objects', 'avulsos.py'),
        '--',
        folder,
        ...pending.map(p => p.key),
      )
      await register(folder, pending, true)
      for (const p of pending) copySource(folder, sources, p.key, sourceName(p))
    }
    console.log(
      `Acervo disponível com ${pieces.length} peças do escritório, ${cast.length} personagens adicionais e ${objects.length} avulsos.`,
    )
  }
} finally {
  store.close()
  rmSync(work, { recursive: true, force: true })
}
