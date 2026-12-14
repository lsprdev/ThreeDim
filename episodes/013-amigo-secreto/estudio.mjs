// Rascunho de câmera do Studio. Guarda as poses em nós do GLB, sem transformar malhas.
import { readFileSync as read } from 'node:fs'
import { start } from '../../studio/server.ts'
import { openBrowser } from '../../studio/browser.ts'
import { localStore } from '../../studio/local.ts'
const id = '013-amigo-secreto',
  local = 'local/' + id
const info = JSON.parse(read('episodes/' + id + '/modelos.json', 'utf8'))
const site = await start(0, ':memory:'),
  browser = await openBrowser(true),
  db = localStore()
try {
  const p = await browser.newPage()
  await p.goto(site.url)
  const url = site.url + 'modelo.glb'
  await p.route(site.url + 'ator.mjs', (r) =>
    r.fulfill({ body: read('episodes/' + id + '/ator.mjs'), contentType: 'text/javascript' }),
  )
  for (const name of ['Casa', 'Hall', 'Lia', 'Caio', 'Sacola', 'Tablet']) {
    let data = read(local + '/' + name + '.glb')
    const papel = ['Lia', 'Caio'].includes(name)
    if (papel) {
      await p.route(url, (r) => r.fulfill({ body: data, contentType: 'model/gltf-binary' }), { times: 1 })
      const pose = await p.evaluate(
        async ([url, lia]) => {
          const { GLTFLoader } = await import('three/addons/loaders/GLTFLoader.js')
          const { actor } = await import('/ator.mjs')
          const gl = await new GLTFLoader().loadAsync(url)
          const a = actor(gl.scene, lia)
          a.pose(lia ? 1.74 : 32.71, 0)
          const output = {}
          gl.scene.traverse((o) => {
            if (o.isBone && o.name.startsWith('CC_Base_')) output[o.name] = o.quaternion.toArray()
          })
          return output
        },
        [url, name === 'Lia'],
      )
      const offset = data.readUInt32LE(12) + 20
      const m = JSON.parse(data.subarray(20, offset))
      for (const n of m.nodes) if (pose[n.name] && !n.matrix) n.rotation = pose[n.name]
      const json = Buffer.from(JSON.stringify(m)),
        size = Math.ceil(json.length / 4) * 4
      const result = Buffer.concat([
        data.subarray(0, 20),
        json,
        Buffer.alloc(size - json.length, 32),
        data.subarray(offset),
      ])
      result.writeUInt32LE(result.length, 8)
      result.writeUInt32LE(size, 12)
      data = result
    }
    await p.route(url, (r) => r.fulfill({ body: data, contentType: 'model/gltf-binary' }), { times: 1 })
    const pix = await p.evaluate(async (url) => {
      const { thumbnail } = await import('/studio/import.ts')
      return Array.from(
        new Uint8Array(
          await (await thumbnail(new File([await (await fetch(url)).blob()], 'modelo.glb'))).arrayBuffer(),
        ),
      )
    }, url)
    const { item } = db.add(data, Buffer.from(pix), {
      name: 'Natal · ' + name,
      origin: papel ? 'Canino3d · ' + info[name].origem : 'ThreeDim · 013 · Blender 5.3.1',
      license: papel
        ? 'CC BY 4.0 · adaptação de expressão e pose · https://creativecommons.org/licenses/by/4.0/'
        : 'Cenário e objetos do ThreeDim, sem marca.',
    })
    console.log(name, item.id)
  }
} finally {
  db.close()
  site.server.close()
  await browser.close()
}
