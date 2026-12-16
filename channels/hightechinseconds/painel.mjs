// Empacota o estudo para abrir via file://, inclusive sem um servidor ou CDN.
import { createHash } from 'node:crypto'
import { existsSync, readFileSync, writeFileSync, renameSync } from 'node:fs'
import { join, resolve } from 'node:path'

const raiz = resolve(import.meta.dirname, '../..')
const ler = path => readFileSync(path, 'utf8')
const perfil = JSON.parse(ler(join(import.meta.dirname, 'canal.json')))
const ref = '014-hd-ssd'
const hd = join(raiz, 'local', ref, 'HD.glb')
const anterior = join(raiz, 'episodes', ref)
const dados = (tipo, bytes) => 'data:' + tipo + ';base64,' + Buffer.from(bytes).toString('base64')

function modulos() {
  // Resolver os imports relativos antes de transformar os módulos locais em URLs de dados.
  const files = {
    'three/core':'build/three.core.js',
    three:'build/three.module.js',
    buffer:'examples/jsm/utils/BufferGeometryUtils.js',
    skeleton:'examples/jsm/utils/SkeletonUtils.js',
    gltf:'examples/jsm/loaders/GLTFLoader.js',
  }
  return Object.fromEntries(Object.entries(files).map(([nome, arquivo]) => {
    const src = ler(join(raiz, 'node_modules/three', arquivo))
      .replaceAll("'./three.core.js'", "'three/core'")
      .replaceAll("'../utils/BufferGeometryUtils.js'", "'buffer'")
      .replaceAll("'../utils/SkeletonUtils.js'", "'skeleton'")
    return [nome, dados('text/javascript', src)]
  }))
}

export function criarPainel(pasta, marca) {
  const base = join(pasta, 'index.html')
  const cores = JSON.parse(ler(join(marca, '05-Cores/HTIS.json')))
  for (const [papel, cor] of Object.entries({primary:'Ice',accent:'Volt',background:'Graphite',steel:'Steel',black:'Black'})) {
    if (perfil.palette[papel] !== cores[cor].hex) throw Error('A paleta diverge do kit em ' + papel)
  }
  let modelo = ''
  if (existsSync(hd)) {
    const glb = readFileSync(hd)
    const manifesto = JSON.parse(ler(join(anterior,'modelos.json')))
    if (createHash('sha256').update(glb).digest('hex') !== manifesto['HD.glb'].sha256)
      throw Error('O HD diverge do modelo articulado do episódio 014.')
    modelo = glb.toString('base64')
  }
  const papeis = [
    [perfil.voiceByFormat['9:16'], 'Shorts / Reels'],
    [perfil.voiceByFormat['16:9'], 'YouTube'],
    [perfil.secondaryVoice, 'Segunda voz'],
  ]
  const vozes = papeis.map(([key, papel]) => {
    const v = perfil.voices[key]
    const demo = 'amostras/' + key + '.mp3'
    return {key, papel, name:v.name, demo:existsSync(join(pasta, demo)) ? demo : v.preview}
  })
  const opcoes = {
    vozes, formatos:perfil.formats, fps:perfil.fps, padrao:perfil.voice, porFormato:perfil.voiceByFormat,
    som:['giro','busca'].map(id => {
      const file = join(anterior,'tomada',id+'.mp3')
      return existsSync(file) ? dados('audio/mpeg', readFileSync(file)) : null
    }),
  }
  const saida = ler(join(import.meta.dirname, 'painel.html'))
    .replaceAll('{{kit}}', JSON.parse(ler(join(import.meta.dirname,'kit.json'))).id)
    .replace('{{config}}', () => JSON.stringify(opcoes).replaceAll('<','\\u003c'))
    .replace('{{imports}}', () => JSON.stringify({imports:modelo ? modulos() : {}}))
    .replace('{{modelo}}', () => modelo)
    .replace('{{codigo}}', () => ler(join(import.meta.dirname,'ensaio.mjs')))
  const temp = base + '.' + process.pid
  writeFileSync(temp, saida, {flag:'wx'})
  renameSync(temp, base)
  return base
}
