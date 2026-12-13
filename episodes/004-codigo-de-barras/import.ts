// A mesma leitura e deduplicação do Studio. Só muda o manifesto da montagem.
import { readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { openBrowser } from '../../studio/browser.ts'
import { localStore } from '../../studio/local.ts'
import { start } from '../../studio/server.ts'

const names = {
  Suco: 'Suco de laranja · embalagem EAN-13',
  Leitor: 'Leitor a laser · mecanismo',
  Caixa: 'Caixa de mercado · esteira e visor',
  Mercado: 'Gôndola · mercado',
}
const dir = process.argv[2]
if (!dir) throw Error('Informe a pasta dos quatro GLBs exportados pelo Blender.')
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
      origin: 'ThreeDim · EP. 004 · Blender 5.3',
      license: 'Modelagem própria. Demonstração. Identificador de exemplo da GS1.',
    })
    console.log(name, reused ? 'reutilizado' : 'importado')
    assets[key] = item.id
  }
  writeFileSync(join(import.meta.dirname, 'modelos.json'), JSON.stringify(assets, null, 2) + '\n')
} finally {
  library.close()
  site.server.close()
  await browser.close()
}
