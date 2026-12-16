// Importa o mostruário montado e a versão detalhada da amostra CC0.
import { readFileSync as read } from 'node:fs'
import { createHash } from 'node:crypto'
import { start } from '../../studio/server.ts'
import { openBrowser } from '../../studio/browser.ts'
import { localStore } from '../../studio/local.ts'
const id = '015-qr-code',
  local = 'local/' + id
const versions = JSON.parse(read('episodes/' + id + '/modelos.json', 'utf8'))
const folder = process.argv[2]
const site = await start(0, ':memory:'),
  browser = await openBrowser(true),
  db = localStore(folder)
try {
  const p = await browser.newPage()
  await p.goto(site.url)
  for (const key of ['Mostruario', 'Gato']) {
    const file = key + '.glb'
    let data = read(local + '/' + file)
    if (createHash('sha256').update(data).digest('hex') !== versions[file].sha256)
      throw Error('Versão diferente em ' + file)
    if (key === 'Gato') {
      const off = 20 + data.readUInt32LE(12)
      const m = JSON.parse(data.subarray(20, off))
      const ativos = m.scenes[m.scene]
      ativos.nodes = ativos.nodes.filter((i) => m.nodes[i].name !== 'cat_LOD1')
      if (ativos.nodes.length !== 2) throw Error('Verifique os nós do gato')
      const json = Buffer.from(JSON.stringify(m)),
        size = Math.ceil(json.length / 4) * 4
      data = Buffer.concat([
        data.subarray(0, 20),
        json,
        Buffer.alloc(size - json.length, 32),
        data.subarray(off),
      ])
      data.writeUInt32LE(data.length, 8)
      data.writeUInt32LE(size, 12)
    }
    const url = site.url.replace(/\/$/, '') + '/' + file
    await p.route(url, (r) => r.fulfill({ body: data, contentType: 'model/gltf-binary' }), {
      times: 1,
    })
    const pix = await p.evaluate(async (url) => {
      const { thumbnail } = await import('/studio/import.ts')
      const bytes = await (await fetch(url)).blob()
      return Array.from(
        new Uint8Array(await (await thumbnail(new File([bytes], 'modelo.glb'))).arrayBuffer()),
      )
    }, url)
    const { item, reused } = db.add(data, Buffer.from(pix), {
      name: key === 'Mostruario' ? 'QR Code · desafio A e B' : 'Gato laranja · Vuena',
      origin:
        'ThreeDim · 015 · ' +
        versions[file].origem +
        (versions[file].fonte ? ' · ' + versions[file].fonte : ''),
      license: versions[file].licenca,
    })
    console.log(key, item.id, reused ? 'reutilizado' : 'adicionado')
  }
} finally {
  db.close()
  site.server.close()
  await browser.close()
}
