import * as T from 'three'
import { montar, V, pi, s } from './palco.mjs'
import { luz } from './luz.mjs'
import { arte } from './arte.mjs'
import { inducao } from './inducao.mjs'
import { estacao } from './estacao.mjs'
import { lampada } from './estampas.mjs'
const { sin, cos, exp } = Math
const ed = await (await fetch('edicao.json')).json()

export async function film(w, h) {
  const scene = new T.Scene()
  const cam = new T.PerspectiveCamera(36, w / h, 0.1, 8000)
  const render = luz(scene, cam, w, h)
  const palco = await montar(scene)
  const { cafe, cartao, passe, fone, acender } = palco
  const compor = arte(w, h, ed)
  let opt
  // A largura horizontal no alvo facilita igualar o tamanho aparente em dois planos.
  function ver(alvo, larg, ang = 0.7, az = 0, roll = 0, graus = 36, iris = 22, extra = {}) {
    cam.fov = graus
    const d = larg / (2 * cam.aspect * Math.tan((graus * pi) / 360))
    const p = V(...alvo)
    cam.position.copy(p).addScaledVector(V(sin(az) * sin(ang), cos(ang), cos(az) * sin(ang)), d)
    cam.up.set(-sin(az) * cos(ang), sin(ang), -cos(az) * cos(ang))
    cam.lookAt(p)
    cam.rotateZ(roll)
    cam.near = Math.max(0.025, d * 0.068)
    cam.far = Math.max(d * 6, 5000)
    cam.updateProjectionMatrix()
    cam.updateMatrixWorld()
    opt = { foco: d, alvo: p, iris, ...extra }
  }
  const metro = estacao(scene, palco, ver)
  const interior = inducao(scene, palco, ver)
  function inicio(f) {
    const a = s(0, 31, f),
      e = s(0, 85, f)
    cartao.visible = true
    cartao.position.set(11 - 12 * a, 44 - 20 * a, 2 + 3 * a)
    cartao.rotation.set(0.12 - 0.2 * a, 0.2 + 0.12 * e, 0.087 - 0.11 * a, 'YXZ')
    acender(s(19, 24, f), f >= 20 ? 1 : 0)
    ver([0, 21, 9], 134 - 29 * e, 0.66 - 0.126 * e, -0.14 + 0.28 * e, -0.071 + 0.13 * e, 39, 47)
  }
  return (frame) => {
    const i = ed.planos.findLastIndex((p) => p.frame <= frame)
    const { id, frame: ini } = ed.planos[i],
      fim = ed.planos[i + 1]?.frame ?? ed.quadros,
      u = (frame - ini) / (fim - ini - 1),
      t = frame / ed.fps,
      e = s(0, 1, u)
    let flash = 0
    scene.background = new T.Color(0x102331)
    palco.reset()
    metro.limpar()
    interior.estado(frame)
    switch (id) {
      case 'plataforma':
      case 'troco':
      case 'octopus':
      case 'catraca':
        flash = metro.filmar(frame, id, u)
        break
      case 'toque':
        inicio(frame)
        break
      case 'farol': {
        inicio(frame)
        const alvo = cartao.localToWorld(V(...lampada))
        const p = V(0, 21, 9).lerp(alvo, s(0.04, 0.82, u))
        ver(
          p.toArray(),
          (134 - 29 * s(0, 85, frame)) * exp(-u * u * 4.3),
          0.544 - 0.384 * e,
          0.09 + 0.23 * e,
          0.036 + 0.264 * e,
          39 - 12 * e,
          33,
          { raio: 100 },
        )
        flash = s(0.81, 0.99, u)
        break
      }
      case 'cafe': {
        passe.visible = true
        const tap = s(351, 377, frame),
          out = s(390, 433, frame)
        cafe.position.set(-96, 9 - 41 * s(364, 398, frame), -21)
        passe.position.set(
          12 - 14 * tap + 84 * out,
          70 - 53 * tap + 56 * out,
          -62 + 70 * tap + 39 * out,
        )
        passe.rotation.set(
          0.04 - 0.19 * tap,
          0.36 - 0.085 * tap - 0.42 * out,
          0.186 * (1 - tap),
          'YXZ',
        )
        acender(0, frame < 376 ? 0 : 1)
        palco.cafeteria(frame)
        const alvo = [-24 - 58 * out, 32 + 10 * s(0.22, 0.85, u), 4 - 18 * out]
        ver(
          alvo,
          188 - 28 * e - 36 * out,
          0.713 + 0.12 * e,
          -0.28 + 0.54 * e,
          -0.074 + 0.18 * u,
          36,
          35,
        )
        break
      }
      case 'aparelhos':
      case 'nfc': {
        fone.visible = true
        const a = s(430, 470, frame),
          l = s(475, 554, frame),
          r = s(557, 608, frame)
        cafe.position.set(-96, -32, -21)
        palco.cafeteria(frame)
        acender(0, frame > 461 ? 1 : 0)
        const x = 115 * (1 - a),
          y = 70 - 38 * a + 74 * l,
          z = 96 + 67 * (1 - a) - 69 * l
        fone.position.set(x, y, z)
        fone.rotation.set(
          -pi / 2 + 0.15 - 0.12 * a + 0.63 * l,
          0.24 - 0.39 * a - 0.07 * l + 0.24 * r,
          0.22 - 0.3 * a + 0.16 * l,
          'YXZ',
        )
        if (id === 'aparelhos') {
          ver(
            [-30 + 51 * s(430, 463, frame), 34, 29 + 25 * e],
            210 - 31 * e,
            0.78 + 0.247 * e,
            0.18 + 0.39 * e,
            0.081 - 0.199 * e,
            43,
            41,
          )
        } else {
          ver(
            [x, y + 4, z - 6],
            143 - 35 * l + 4 * r,
            1.09 + 0.137 * l - 0.084 * r,
            0.51 - 0.85 * l + 0.317 * r,
            -0.115 + 0.207 * l - 0.128 * r,
            36,
            56,
          )
        }
        break
      }
      default:
        interior.filmar(frame, id, u)
    }
    return compor(render(t, opt), frame, { id, u, flash })
  }
}
