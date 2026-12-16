// A viagem começa no farol esquerdo. Geometria medida em milímetros.
import * as T from 'three'
import { V, filho, arte, basico, s, lim, mix, pi } from './palco.mjs'
import * as imp from './estampas.mjs'
const { sin, cos, abs } = Math
export function estacao(scene, palco, ver) {
  const {
    Trem: trem,
    Estacao: via,
    Catraca: porta,
    Guiche: pedra,
    Moeda: moeda,
    Passe: passe,
  } = palco.pecas
  const letreiro = imp.anuncio()
  const p = arte(via, 'Piso', imp.piso(false), 0.38, 0.28)
  const q = arte(via, 'ParedeEsquerda', imp.piso(true), 0.09, 0.22)
  for (let o of [p, q]) {
    o.material.bumpMap = o.material.map
    o.material.bumpScale = 1.43
    o.castShadow = false
  }
  const inf = imp.destino('旺角', 259, '#fff6e1', '#bb301c')
  for (let i = 0; i < 10; i++) {
    basico(via, 'Plataforma' + i, inf, 1.34)
    basico(via, 'Linha' + i, letreiro, 1.14)
  }
  basico(trem, 'DestinoTrem', imp.destino('中 環', 251), 2.12)
  basico(trem, 'AvisoCabine', imp.destino('Central', 216, '#151c23', '#fff4dc'), 1.06)
  basico(trem, 'NumeroTrem', imp.destino('097', 297), 2.24)
  for (const x of [-769, 769]) {
    const l = new T.PointLight(0xffba6a, 235000, 2470, 1.94)
    l.position.set(x, 895, 338)
    trem.add(l)
  }
  const chave = new T.PointLight(0x9ae9ff, 7930000, 7615, 2)
  scene.add(chave)
  const nevoa = new T.FogExp2(0x113448, 0.000034)
  const ponte = filho(porta, 'Tripode')
  const seta = basico(porta, 'SetaLivre', imp.setinha(false), 1.5)
  const monitor = basico(porta, 'VisorCatraca', imp.destino('—'), 1.2)
  const apontar = [false, true].map(imp.setinha)
  const led = [imp.destino('• • •', 240), imp.destino('OK', 296, '#27ef91')]
  basico(porta, 'FaixaLeitura', imp.sinal(), 0.72, true)
  const eixo = V(1, -1, 0).normalize()
  const vizinha = porta.clone()
  scene.add(vizinha)
  const extras = [
    [-26, 0, -14, 1, 0.48],
    [20, 0, -27, 0.74, 1],
    [-15, 0, -37, 0.83, 0.37],
    [31, 0, 16, 0.87, -0.25],
    [-39, 0, 18, 0.7, 0.1],
  ].map(([x, y, z, k, a], j) => {
    const n = moeda.clone()
    n.scale.setScalar(k)
    n.position.set(x, k * 1.22, z)
    n.rotation.y = a
    if (j === 2 || j === 1) n.rotation.x = pi
    if (j === 1 || j === 4)
      n.traverse((o) => {
        if (o.isMesh) {
          const m = (o.material = o.material.clone())
          m.color.lerp(new T.Color(0xbdd5db), 0.85)
          m.metalness = 0.72
        }
      })
    scene.add(n)
    return n
  })
  function limpar() {
    chave.visible = vizinha.visible = false
    scene.fog = null
    for (let n of extras) n.visible = false
  }
  function filmar(f, id, u) {
    palco.cafe.visible = palco.pos.visible = palco.bar.visible = false
    scene.background = new T.Color(0x081521)
    const urb = { estacao: true, loja: false, ev: 0.98, bloom: 0.77 }
    const e = s(0, 1, u)
    let flash = 0
    via.visible = true
    via.position.set(0, 0, 0)
    scene.fog = nevoa
    if (id === 'plataforma') {
      trem.visible = chave.visible = true
      const zoom = 1 - (1 - lim(u / 0.43)) ** 2.32
      const z = -13530 + u * 19800 - 4580 * u * u
      trem.position.set(0, 0, z)
      chave.position.set(1250, 3750, z + 2416)
      const incl = 1.545 + 0.017 * zoom + 0.028 * e
      const centro = [mix(-769, 317, zoom) - e * 175, mix(895, 2112, zoom), z + mix(218, -165, zoom)]
      const largura = 115 + zoom * 5100 - u * u * 1850
      ver(
        centro,
        largura,
        incl,
        0.364 * zoom - 0.193 * e,
        mix(0.22, -0.095, zoom) + 0.062 * e,
        44 + 13 * zoom + u * 4,
        14,
        { ...urb, raio: 6742, ev: 1.14, bloom: 1.15 },
      )
      flash = 1 - s(0.01, 0.118, u)
    } else if (id === 'troco') {
      via.position.set(-3200, -2180, -2600)
      moeda.visible = pedra.visible = true
      const fim = s(0.61, 0.92, u)
      const a = 1.52 * (1 - s(0.22, 0.932, u)) + 0.07 * (1 - fim)
      const rot = 2 * pi * (2.3 * u + 1.8 * u * u * u)
      moeda.position.set(
        -7 + 14 * e + 1.8 * sin(rot),
        12.48 * abs(sin(a)) + 1.23 * abs(cos(a)),
        0.9 * cos(rot),
      )
      // Precessão em Y. Girar depois em torno da normal da própria moeda
      // conserva a inclinação que determina a altura de contato com a bancada.
      moeda.rotation.set(a, rot, 0, 'YXZ')
      moeda.rotateY(-rot * 0.984)
      for (let n of extras) n.visible = true
      ver(
        [-0.7 + 5 * e, 10 - 7 * e, -1],
        44 + 17 * e,
        1.39 - 0.954 * e,
        -0.48 + 0.76 * u,
        0.106 - 0.157 * e,
        34,
        62,
        { ...urb, estacao: false, raio: 70, ev: 1.13 },
      )
    } else {
      via.position.set(-6380, -1080, -6215)
      porta.visible = vizinha.visible = passe.visible = true
      vizinha.position.set(899, 0, 0)
      const reveal = s(211, 254, f),
        desce = s(288, 311, f),
        erguer = s(315, 350, f)

      ponte.quaternion.setFromAxisAngle(eixo, ((-2 * pi) / 3) * s(318, 348, f))
      const l = f >= 312 ? 1 : 0
      seta.material.map = apontar[l]
      monitor.material.map = led[l]
      passe.position.set(
        -58 * (1 - reveal) + 112 * erguer,
        1078 - 58 * desce + 162 * erguer,
        50 * (1 - reveal) - 253 * erguer,
      )
      passe.rotation.set(
        0.14 - 0.39 * reveal + 0.247 * desce + 0.26 * erguer,
        0.4 - 0.21 * reveal + 0.18 * desce + erguer * 0.34,
        0.29 * (1 - reveal) + 0.08 * erguer,
        'YXZ',
      )
      if (id === 'octopus') {
        ver(
          [passe.position.x + 17 * (1 - reveal), 1069, passe.position.z],
          151 - 49 * reveal + 5 * e,
          0.46 + 0.18 * e,
          -0.21 + 0.33 * e,
          -0.17 + 0.183 * e,
          33,
          77,
          { ...urb, estacao: false, raio: 176, ev: 0.86 },
        )
      } else {
        const avanco = s(312, 351, f)
        ver(
          [261 * avanco, 1048 - 29 * desce - 165 * avanco, -5 - 195 * avanco],
          144 + 38 * s(290, 312, f) + 964 * avanco,
          0.76 + 0.414 * avanco,
          -0.027 + 0.345 * avanco,
          -0.06 + 0.019 * avanco,
          41 + 14 * avanco,
          26,
          { ...urb, estacao: false, raio: 320 + 1450 * avanco, ev: 0.89 },
        )
      }
    }
    return flash
  }
  return { limpar, filmar }
}
