import * as T from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import * as imp from './estampas.mjs'
export const V = (...v) => new T.Vector3(...v)
export const lim = (x) => Math.min(1, Math.max(0, x))
export const s = (a, b, x) => {
  let p = lim((x - a) / (b - a))
  return p * p * (3 - 2 * p)
}
export const mix = (a, b, x) => a + (b - a) * x
export const pi = Math.PI
export const filho = (o, n) => {
  const v = o.getObjectByName(n)
  if (!v) throw new Error('Malha ausente ' + n)
  return v
}
export function arte(obj, n, map, m = 0, r = 0.43, alfa = false) {
  const o = filho(obj, n)
  const mat = new T.MeshStandardMaterial({
    color: 0xffffff,
    map,
    metalness: m,
    roughness: r,
    side: T.DoubleSide,
  })
  if (alfa) mat.alphaTest = 0.36
  o.material = mat
  return o
}
export function basico(obj, n, map, brilho = 1, flex = false) {
  const o = filho(obj, n)
  o.material = new T.MeshBasicMaterial({
    map,
    side: T.DoubleSide,
    color: new T.Color().setScalar(brilho),
    transparent: flex,
    depthWrite: !flex,
  })
  o.castShadow = o.receiveShadow = false
  return o
}
export function materiais(obj, fn) {
  obj.traverse((o) => {
    if (o.isMesh) fn(o.material, o)
  })
}
export function conjunto(pai, nomes) {
  let g = new T.Group()
  pai.add(g)
  for (let n of nomes.split(' ')) {
    let m = filho(pai, n)
    m.parent.remove(m)
    g.add(m)
  }
  return g
}

export async function montar(scene) {
  const load = new GLTFLoader()
  const lista = [
    'Cartao',
    'Terminal',
    'Balcao',
    'Passe',
    'Cafe',
    'Fone',
    'Campo',
    'Trem',
    'Estacao',
    'Catraca',
    'Guiche',
    'Moeda',
  ]
  const pecas = Object.fromEntries(
    await Promise.all(
      lista.map(async (n) => {
        const grupo = new T.Group()
        scene.add(grupo)
        const g = (await load.loadAsync(n + '.glb')).scene
        g.scale.multiplyScalar(1000)
        grupo.name = n
        grupo.add(g)
        materiais(g, (m, o) => {
          o.castShadow = o.receiveShadow = true
          if (m.name === 'LuzQuente') {
            m.emissive.set(0xff9338)
            m.emissiveIntensity = 6
          }
          if (m.name === 'LuzFria') {
            m.emissive.set(0xb9f2ff)
            m.emissiveIntensity = 3.4
          }
          if (m.name === 'Farol') {
            m.emissive.set(0xffddb0)
            m.emissiveIntensity = 14
          }
        })
        return [n, grupo]
      }),
    ),
  )
  const {
    Cartao: cartao,
    Terminal: pos,
    Balcao: bar,
    Passe: passe,
    Cafe: cafe,
    Fone: fone,
    Campo: campo,
  } = pecas
  arte(cartao, 'Impressao', imp.trem(false), 0.21, 0.41, true)
  const brilho = basico(cartao, 'Luminoso', imp.trem(true), 1, true)
  brilho.material.blending = T.AdditiveBlending
  const face = conjunto(cartao.children[0], 'Impressao Acabamento MetalFace Luminoso')
  const miolo = conjunto(cartao.children[0], 'Antena Encapsulamento Die')
  miolo.visible = false
  const display = conjunto(
    pos.children[0],
    'Moldura Indicador0 Indicador1 Indicador2 Indicador3 Tela',
  )
  const telas = [0, 1, 2].map(imp.tela)
  const tela = basico(pos, 'Tela', telas[0], 0.98, true)
  basico(pos, 'Teclado', imp.teclado(), 0.68, true)
  const leds = [0, 1, 2, 3].map((i) => filho(pos, 'Indicador' + i))
  for (const led of leds) led.material = new T.MeshBasicMaterial()
  const madeira = arte(bar, 'Madeira', imp.madeira(), 0.08, 0.35)
  madeira.material.bumpMap = madeira.material.map
  madeira.material.bumpScale = 0.064
  madeira.castShadow = false
  madeira.material.color.set(0xb0a1a2)
  madeira.material.bumpScale = 0.025
  basico(bar, 'Vitral', imp.noite(), 0.87)
  arte(passe, 'Bilhete', imp.bilhete(), 0.07, 0.44, true)
  const neutro = filho(bar, 'Patrocinio')
  neutro.material = new T.MeshStandardMaterial({ color: 0x203843, metalness: 0.23, roughness: 0.48 })
  const vapor = basico(bar, 'Vapor', imp.fumaca(), 0.5, true)
  vapor.material.blending = T.AdditiveBlending
  vapor.visible = false
  const cafeTela = imp.recibo()
  const celular = imp.mapa(880, 1815, (c) => imp.historia(c, 0))
  const visit = celular.image.getContext('2d')
  function cafeteria(f) {
    vapor.visible = true
    vapor.position.set(
      0.001 * cafe.position.x,
      0.001 * (cafe.position.y + 135),
      0.001 * cafe.position.z,
    )
    vapor.rotation.z = -0.24 + Math.sin(f * 0.041) * 0.13
    vapor.material.opacity = 0.22 + 0.07 * Math.sin(f * 0.19)
    if (f < 431) tela.material.map = cafeTela
    else {
      imp.historia(visit, f)
      celular.needsUpdate = true
    }
  }
  cafe.scale.setScalar(0.654)
  cafe.rotation.y = -2.55
  cafe.position.set(-96, -32, -60)
  const tv = filho(fone, 'Visor')
  tv.material = new T.MeshBasicMaterial({ map: celular, side: T.DoubleSide })
  const acender = (k, estado = 0) => {
    brilho.visible = k > 0.001
    brilho.material.opacity = k
    brilho.material.color.setScalar(2.2)
    tela.material.map = telas[estado]
    leds.forEach((o, i) =>
      o.material.color.set(i <= [0, 2, 3][estado] ? 0x18ffbf : 0x102c2b).multiplyScalar(1.65),
    )
  }
  const reset = () => {
    for (let o of Object.values(pecas)) o.visible = false
    vapor.visible = false
    bar.visible = pos.visible = cafe.visible = true
    cartao.rotation.set(0, 0, 0)
    cartao.position.set(0, 20, 0)
    display.position.set(0, 0, 0)
    display.rotation.set(0, 0, 0)
    face.position.set(0, 0, 0)
    face.rotation.set(0, 0, 0)
    face.visible = display.visible = true
    miolo.visible = false
    cafe.position.set(-96, -32, -60)
    acender(0)
  }
  return {
    pecas,
    cafeteria,
    bar,
    cartao,
    pos,
    cafe,
    passe,
    fone,
    campo,
    acender,
    reset,
    display,
    face,
    miolo,
  }
}
