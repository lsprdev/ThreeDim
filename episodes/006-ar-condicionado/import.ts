// A mesma leitura e deduplicação do Studio. Só muda o manifesto da montagem.
import { readFileSync, writeFileSync, copyFileSync, mkdirSync, existsSync } from 'node:fs'
import { join } from 'node:path'
import { Box3, Vector3 } from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { openBrowser } from '../../studio/browser.ts'
import { localStore } from '../../studio/local.ts'
import { start } from '../../studio/server.ts'

const names = {
  Quarto: 'Quarto · Estúdio de Davi',
  Split: 'Ar-condicionado · Evaporadora',
  Lote: 'Lote · Importação para revenda',
  Fone: 'Fones de ouvido e suporte',
  Controle: 'Controle do ar',
  Indicador: 'Indicador · Close do controle',
  Condensadora: 'Condensadora em corte',
  Medidor: 'Medidor de energia',
}
const dir = process.argv[2]
if (!dir) throw Error('Informe a pasta dos oito GLBs exportados pelo Blender.')
const files = Object.keys(names).map(key => readFileSync(join(dir, key + '.glb')))
const browser = await openBrowser(process.platform === 'darwin')
const site = await start(0, ':memory:')
const library = localStore()
try {
  const p = await browser.newPage()
  await p.goto(site.url)
  const assets: Record<string, string> = {}
  for (const [i, [key, name]] of Object.entries(names).entries()) {
    const model = files[i],
      url = site.url + 'modelo.glb'
    await p.route(url, r => r.fulfill({ body: model, contentType: 'model/gltf-binary' }), { times: 1 })
    const pixels = await p.evaluate(async url => {
      const path = '/studio/import.ts'
      const { thumbnail } = await import(path)
      const file = new File([await (await fetch(url)).blob()], 'modelo.glb')
      return Array.from(new Uint8Array(await (await thumbnail(file)).arrayBuffer()))
    }, url)
    const { item, reused } = library.add(model, Buffer.from(pixels), {
      name,
      origin: 'ThreeDim · EP. 006 · Blender 5.3.1',
      license: 'Modelagem própria. O GLB não inclui marcas.',
    })
    console.log(name, reused ? 'reutilizado' : 'importado')
    assets[key] = item.id
  }
  const actor = library.catalog().find(i => i.part?.key === 'davi')
  if (!actor) throw Error('Rode make acervo para instalar o elenco.')
  assets.Davi = actor.id
  const episode = '006-ar-condicionado'
  const source = join('local', episode)
  mkdirSync(source, { recursive: true })
  if (!existsSync(join(source, 'quarto.blend')))
    copyFileSync(join(dir, 'quarto.blend'), join(source, 'quarto.blend'))
  const doc = await library.read(episode)
  if (!doc.revision) {
    const draft = doc.scene
    // O editor centraliza os GLBs importados sobre o piso. Compensar o centro de cada conjunto.
    const placements: Record<string, number[]> = {
      Quarto: [0, 0, 0],
      Split: [-0.89, 2.328, -1.866],
      Lote: [1.133, 0.811, -1.414],
      Fone: [1.332, 1.151, -1.419],
      Controle: [0.781, 0.811, -1.022],
    }
    for (const [k, p] of Object.entries(placements)) {
      const data = readFileSync(join(dir, k + '.glb'))
      const model = await new GLTFLoader().parseAsync(Uint8Array.from(data).buffer, '')
      const bounds = new Box3().setFromObject(model.scene, true),
        center = bounds.getCenter(new Vector3())
      center.y = bounds.min.y
      draft.objects.push({
        asset: assets[k],
        position: center.add(new Vector3().fromArray(p)).toArray(),
        rotation: [0, 0, 0],
        scale: 1,
      })
    }
    draft.objects.push({
      asset: assets.Davi,
      action: 'em-pe',
      expression: 'duvida',
      scale: 1,
      position: [0.19, 0, 0.579],
      rotation: [0, 150, 0],
    })
    draft.camera = { eye: [-0.75, 1.39, 4.32], target: [0.08, 1.264, -0.68], fov: 56 }
    draft.endCamera = { eye: [0.055, 1.52, 3.35], target: [0.224, 1.344, -0.72], fov: 56 }
    draft.note =
      'Estudo do quarto. A etiqueta, os visores, as câmeras e a mixagem do Reel vêm da montagem do episódio 006.'
    await library.save({ id: doc.id, scene: draft, revision: 0 })
  }
  writeFileSync(join(import.meta.dirname, 'modelos.json'), JSON.stringify(assets, null, 2) + '\n')
} finally {
  library.close()
  site.server.close()
  await browser.close()
}
