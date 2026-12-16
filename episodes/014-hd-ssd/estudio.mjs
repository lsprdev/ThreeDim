// O rascunho do Studio exibe as duas peças abertas. O filme mantém a tampa animada.
import { readFileSync as read } from 'node:fs'
import { createHash } from 'node:crypto'
import { start } from '../../studio/server.ts'
import { openBrowser } from '../../studio/browser.ts'
import { localStore } from '../../studio/local.ts'
const id = '014-hd-ssd',
  local = 'local/' + id
const versions = JSON.parse(read('episodes/' + id + '/modelos.json', 'utf8'))
const folder = process.argv[2]
const site = await start(0, ':memory:'),
  browser = await openBrowser(true),
  db = localStore(folder)
try {
  const p = await browser.newPage()
  await p.goto(site.url)
  for (const key of ['HD', 'SSD']) {
    const file = key + '.glb'
    let data = read(local + '/' + file)
    if (createHash('sha256').update(data).digest('hex') !== versions[file].sha256)
      throw Error('Versão diferente em ' + file)
    if (key === 'HD') {
      const off = 20 + data.readUInt32LE(12)
      const m = JSON.parse(data.subarray(20, off))
      const ativos = m.scenes[m.scene]
      ativos.nodes = ativos.nodes.filter((i) => !['Fixadores', 'Tampa'].includes(m.nodes[i].name))
      if (ativos.nodes.length !== 4) throw Error('Verifique os nós do HD')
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
    await p.route(url, (r) => r.fulfill({ body: data, contentType: 'model/gltf-binary' }), { times: 1 })
    const pix = await p.evaluate(async (url) => {
      const { thumbnail } = await import('/studio/import.ts')
      const bytes = await (await fetch(url)).blob()
      return Array.from(
        new Uint8Array(await (await thumbnail(new File([bytes], 'modelo.glb'))).arrayBuffer()),
      )
    }, url)
    const { item, reused } = db.add(data, Buffer.from(pix), {
      name: key === 'HD' ? 'HD aberto · 1 TB' : 'SSD M.2 · 1 TB',
      origin: 'ThreeDim · 014 · ' + versions[file].origem,
      license: 'Malhas próprias do ThreeDim. Reconstituição didática sem vínculo com os fabricantes.',
    })
    console.log(key, item.id, reused ? 'reutilizado' : 'adicionado')
  }
} finally {
  db.close()
  site.server.close()
  await browser.close()
}
