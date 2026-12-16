// Derivados de revisão. As malhas do Blender permanecem intactas.
// Incorpora mapas de cor e deixa ativas as peças visíveis no rascunho.
import { readFileSync as read } from 'node:fs'
import { createHash } from 'node:crypto'
import { start } from '../../studio/server.ts'
import { openBrowser } from '../../studio/browser.ts'
import { localStore } from '../../studio/local.ts'
const id = '016-aproximacao',
  local = 'local/' + id
const versions = JSON.parse(read('episodes/' + id + '/modelos.json', 'utf8'))
const folder = process.argv[2]
const site = await start(0, ':memory:'),
  browser = await openBrowser(true),
  db = localStore(folder)

function ilustrar(dados, texturas, ocultos) {
  const n = dados.readUInt32LE(12)
  const json = JSON.parse(dados.subarray(20, n + 20))
  const inicio = dados.subarray(n + 28, n + 28 + json.buffers[0].byteLength)
  let partes = [inicio],
    tamanho = inicio.length
  const anexar = (buf) => {
    partes.push(buf)
    tamanho += buf.length
  }
  const alinhar = () => {
    if (tamanho % 4) anexar(Buffer.alloc(4 - (tamanho % 4)))
  }
  json.images = []
  json.textures = []
  const cena = json.scenes[json.scene]
  cena.nodes = cena.nodes.filter((i) => !ocultos.includes(json.nodes[i].name))
  for (const [nome, imagem] of Object.entries(texturas)) {
    const no = json.nodes.find((p) => p.name === nome)
    const plano = json.meshes[no.mesh].primitives[0]
    const bytes = Buffer.from(imagem.split(',')[1], 'base64')
    alinhar()
    const bufferView = json.bufferViews.length
    json.bufferViews.push({ buffer: 0, byteLength: bytes.length, byteOffset: tamanho })
    anexar(bytes)
    const index = json.images.length
    json.images.push({ bufferView, mimeType: 'image/png' })
    json.textures.push({ source: index })
    plano.material = json.materials.length
    const material = {
      name: nome,
      doubleSided: true,
      alphaMode: 'MASK',
      alphaCutoff: 0.36,
      pbrMetallicRoughness: {
        baseColorTexture: { index },
        metallicFactor: 0.14,
        roughnessFactor: 0.37,
      },
    }
    if (nome === 'Luminoso') {
      material.emissiveFactor = [1, 1, 1]
      material.emissiveTexture = { index }
      material.alphaMode = 'BLEND'
    }
    json.materials.push(material)
  }
  json.buffers[0].byteLength = tamanho
  alinhar()
  const info = Buffer.from(JSON.stringify(json))
  const pad = Buffer.alloc((4 - (info.length % 4)) % 4, 32)
  const bin = Buffer.alloc(8)
  const cabecalho = Buffer.from(dados.subarray(0, 20))
  const total = 28 + info.length + pad.length + tamanho
  cabecalho.writeUInt32LE(total, 8)
  cabecalho.writeUInt32LE(info.length + pad.length, 12)
  bin.writeUInt32LE(tamanho, 0)
  bin.writeUInt32LE(0x004e4942, 4)
  return Buffer.concat([cabecalho, info, pad, bin, ...partes])
}
try {
  const p = await browser.newPage()
  const path = site.url.replace(/\/$/, '') + '/estampas.mjs'
  await p.route(path, (r) =>
    r.fulfill({ body: read('episodes/' + id + '/estampas.mjs'), contentType: 'text/javascript' }),
  )
  await p.goto(site.url)
  const mapas = await p.evaluate(async () => {
    const m = await import('/estampas.mjs')
    const png = (tex) => tex.image.toDataURL('image/png')
    return {
      Cartao: { Impressao: png(m.trem(false)), Luminoso: png(m.trem(true)), Die: png(m.silicio()) },
      Terminal: {
        Pistas: png(m.pistas()),
        LeitorChip: png(m.integrado()),
        Teclado: png(m.teclado()),
        Tela: png(m.tela(1)),
      },
    }
  })
  for (const key of ['Cartao', 'Terminal']) {
    const file = key + '.glb'
    const src = read(local + '/' + file)
    if (createHash('sha256').update(src).digest('hex') !== versions[file].sha256)
      throw Error('Versão alterada em ' + file)
    const data = ilustrar(
      src,
      mapas[key],
      key === 'Terminal'
        ? ['Moldura', 'Tela', 'Indicador0', 'Indicador1', 'Indicador2', 'Indicador3']
        : ['Die', 'Encapsulamento', 'Antena'],
    )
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
      name: key === 'Cartao' ? 'Trem de luz · cartão' : 'Leitor aberto · NFC',
      origin:
        'ThreeDim · 016 · texturas incorporadas para o Studio · ' +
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
