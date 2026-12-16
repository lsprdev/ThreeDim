import * as T from 'three'
import { montar, visorDoLeitor, V, s, lim, mistura } from './palco.mjs'
import { luz } from './luz.mjs'
import { arte } from './arte.mjs'
import { mascote } from './mascote.mjs'
const { sin, cos, PI } = Math
const mix = mistura
const ed = await (await fetch('edicao.json')).json()
export async function film(w, h) {
  const scene = new T.Scene()
  scene.background = new T.Color(0x0c2634)
  const cam = new T.PerspectiveCamera(36, w / h, 0.001, 12)
  const render = luz(scene, cam, w, h)
  const palco = await montar(scene)
  const {
    placas: [a, b],
    telefone,
    cftv,
    led,
  } = palco
  const mostrar = visorDoLeitor(palco)
  const telaPreta = palco.avulsa()
  const bichano = mascote(scene, palco)
  const compor = arte(w, h, ed, palco, cam)
  let foco, iris, quente
  // Abertura medida pela largura horizontal no plano de foco da câmera.
  function ver(alvo, larg, incl = 0, az = 0, roll = 0, graus = 36, diaf = 12) {
    cam.fov = graus
    const d = larg / (2 * cam.aspect * Math.tan((graus * PI) / 360))
    const p = V(...alvo)
    cam.position.copy(p).addScaledVector(V(sin(az) * sin(incl), cos(incl), cos(az) * sin(incl)), d)
    cam.up.set(-sin(az) * cos(incl), sin(incl), -cos(az) * cos(incl))
    cam.lookAt(p)
    cam.rotateZ(roll)
    cam.near = Math.max(0.003, d * 0.046)
    cam.far = 10
    cam.updateProjectionMatrix()
    cam.updateMatrixWorld()
    foco = d
    iris = diaf
  }
  function normal() {
    a.colocar(0.024, -0.245, 0.048)
    b.colocar(0.018, 0.245, -0.058)
    a.estado()
    b.estado()
  }
  return (frame) => {
    const i = ed.planos.findLastIndex((p) => p.frame <= frame)
    const { id, frame: ini } = ed.planos[i],
      fim = ed.planos[i + 1]?.frame ?? ed.quadros
    const u = (frame - ini) / Math.max(1, fim - ini - 1),
      t = frame / ed.fps
    const e = s(0, 1, u)
    a.caixa.visible = b.caixa.visible = telefone.visible = cftv.visible = false
    telaPreta.visible = false
    quente = false
    bichano.reset()
    const d = { id, t, u, e, frame, ini, fim }
    switch (id) {
      case 'aposta':
      case 'escolha': {
        normal()
        const z = id === 'aposta' ? -0.044 : -0.029
        const mov = 1 - (1 - u) ** 3
        ver(
          [-0.022, 0.034, z],
          mix(0.888, 0.815, mov) - 0.016 * u,
          0.34 - 0.158 * mov,
          -0.051 + 0.101 * e,
          -0.019 + 0.036 * e,
          35,
          9,
        )
        break
      }
      case 'leituraA':
      case 'leituraB': {
        const placa = id === 'leituraA' ? a : b
        placa.colocar(0, 0)
        placa.estado()
        ver([-0.034, 0.039, 0.019], 0.611, 0, 0, 0, 30, 0)
        break
      }
      case 'copias': {
        const f = s(0.02, 0.73, u)
        const g1 = a.colocar(
          0.024,
          -0.03 - 0.215 * f,
          0.12 - 0.072 * f,
          0.046 * (1 - s(0.71, 0.96, u)),
        )
        const g2 = b.colocar(0.018, 0.245 * f, -0.058 * f, 0)
        g1.rotation.z = 0.066 * sin(f * PI)
        g2.rotation.x = 0.044 * sin(f * PI)
        a.estado({ retirar: 0 })
        b.estado({ retirar: 0 })
        ver(
          [-0.021, 0.048, 0.037],
          0.701 + 0.084 * e,
          0.59 - 0.204 * e,
          -0.32 + 0.56 * e,
          0.021,
          36,
          14,
        )
        break
      }
      case 'canto':
      case 'meio': {
        const pl = id === 'canto' ? a : b
        const f = lim((u - 0.055) / 0.81)
        const x = id === 'canto' ? -0.135 : 0
        pl.colocar(0, 0)
        pl.estado({ retirar: f, voo: 1 })
        d.conta = Math.max(0, Math.min(33, 1 + Math.floor(((f - 0.056) * 32) / 0.34)))
        const ang = id === 'canto' ? 0.25 : -0.47
        ver(
          [x + 0.008 * e, 0.059, x + 0.017],
          0.191 + 0.087 * e,
          0.96 - 0.52 * e,
          ang + 0.41 * e,
          -0.055 + 0.045 * e,
          41,
          24,
        )
        break
      }
      case 'celular':
      case 'texto': {
        normal()
        telefone.visible = true
        const saida = id === 'texto'
        mostrar(saida, u)
        const v = 1 - (1 - u) ** 3
        telefone.position.set((saida ? 0.087 : -0.182) * (1 - v) - 0.007, 0.22 - 0.045 * v, 0.015)
        telefone.rotation.order = 'YXZ'
        telefone.rotation.set(-PI / 2 + 0.31 - 0.13 * e, 0.43 * (1 - v) + 0.048, -0.25 + 0.25 * v)
        telefone.scale.setScalar(saida ? 2.76 : 2.2)
        ver(
          [0, 0.18, 0.025],
          saida ? 0.388 - 0.062 * v : 0.64 - 0.264 * e,
          0.37 - 0.117 * v,
          saida ? -0.14 + 0.21 * e : 0.4 - 0.3 * e,
          0.033,
          39,
          22,
        )
        break
      }
      case 'alvo': {
        a.colocar(0, 0)
        const pulso = s(0.13, 0.53, u)
        a.estado({ retirar: 0, acentos: [pulso] })
        ver(
          [-0.134, 0.042, -0.135 + 0.013 * (1 - u)],
          0.137 + 0.066 * u,
          1.34 - 0.77 * e,
          -0.52 + 0.73 * e,
          0.025,
          44,
          24,
        )
        break
      }
      case 'tres': {
        a.colocar(0, 0)
        const alvos = [1, s(0.08, 0.29, u), s(0.34, 0.57, u)]
        a.estado({ retirar: 0, acentos: alvos })
        d.alvos = alvos
        const f = 1 - (1 - u) ** 3
        ver(
          [-0.066 + 0.047 * f, 0.04, -0.059 + 0.093 * f],
          0.433 + 0.173 * f,
          0.63 - 0.389 * f,
          0.17 - 0.31 * u,
          -0.024,
          38,
          10,
        )
        break
      }
      case 'perda': {
        a.colocar(0, 0)
        const f = s(0.185, 0.897, u)
        a.estado({ retirar: f, voo: 1, acentos: [-0.94, 0, 0] })
        d.f = f
        ver(
          [-0.138, 0.047, -0.11],
          0.23 + 0.041 * e,
          0.414 + 0.501 * e,
          0.18 - 0.61 * u,
          -0.053,
          40,
          19,
        )
        break
      }
      case 'registrar': {
        b.colocar(0, 0)
        d.alvos = [s(0, 0.16, u), s(0.11, 0.27, u), s(0.22, 0.38, u)]
        b.estado({ acentos: d.alvos })
        ver(
          [-0.025, 0.044, 0.049],
          0.607 - 0.035 * u,
          0.46 - 0.25 * e,
          -0.19 + 0.45 * e,
          0.027,
          35,
          12,
        )
        break
      }
      case 'mergulho': {
        b.colocar(0, 0)
        b.estado({ acentos: [1, 1, 1] })
        const f = s(0, 0.91, u)
        ver(
          [-0.025 + 0.025 * f, 0.044, 0.049 - 0.033 * f],
          0.572 - 0.418 * f,
          0.21 + 0.76 * f,
          0.26 - 0.51 * f,
          0.027 - 0.124 * f,
          35,
          20,
        )
        break
      }
      case 'lacuna': {
        b.colocar(0, 0)
        b.estado()
        ver(
          [0, 0.04, 0.014],
          0.155 + 0.029 * e,
          0.97 - 0.65 * e,
          -0.25 + 0.55 * e,
          -0.09 + 0.083 * e,
          34,
          26,
        )
        break
      }
      case 'correcao': {
        b.colocar(0, 0)
        d.r = s(0, 0.63, u)
        const f = 1 - (1 - u) ** 3
        b.estado({ raio: d.r, elevar: 0.034 })
        ver(
          [-0.002 + 0.009 * e, 0.052, 0.034],
          0.239 + 0.269 * f,
          0.47 + 0.42 * e,
          0.39 - 0.45 * u,
          0.018,
          37,
          13,
        )
        break
      }
      case 'dados': {
        b.colocar(0, 0)
        d.r = 1
        d.aceso = s(0.02, 0.51, u)
        b.estado({ raio: 1, realce: d.aceso, elevar: 0.034 * (1 - d.aceso) })
        ver(
          [0.033 + 0.089 * e, 0.052, 0.034 - 0.026 * e],
          0.463 - 0.218 * e,
          0.834 - 0.43 * e,
          -0.16 + 0.54 * e,
          -0.003,
          38,
          19,
        )
        break
      }
      case 'camera': {
        normal()
        cftv.visible = true
        cftv.position.set(0, 0.519, -0.519)
        cftv.rotation.set(1.86, 0.36, -0.29, 'YXZ')
        led.material.emissiveIntensity = sin(18 * t) > -0.12 ? 3 : 0.1
        ver(
          [0.043, 0.466, -0.385],
          0.413 - 0.297 * u ** 2,
          0.971 + 0.89 * e,
          -0.41 + 0.71 * e,
          -0.105,
          34,
          21,
        )
        break
      }
      case 'volta': {
        normal()
        quente = true
        const p = bichano.atuar(id, u, t, ver)
        if (u < 0.18) break
        // No contato, seguir a última peça em câmera lenta até cobrir a lente.
        const v = lim((u - 0.18) / 0.8)
        const f = 1 - (1 - v) ** 2.7
        telaPreta.visible = true
        telaPreta.castShadow = false
        telaPreta.quaternion.copy(cam.quaternion)
        const dir = cam.getWorldDirection(V())
        const alto = V(0, 1, 0).applyQuaternion(cam.quaternion)
        const direita = V(1, 0, 0).applyQuaternion(cam.quaternion)
        const d = mix(foco, 0.0144, f)
        telaPreta.position
          .copy(p)
          .lerp(cam.position.clone().addScaledVector(dir, 0.0144), f)
          .addScaledVector(alto, 0.07 * d * sin(PI * v))
          .addScaledVector(direita, 0.037 * d * sin(2 * PI * v))
        telaPreta.rotateX(-PI / 2 + (1 - v) * 4.6)
        telaPreta.rotateZ((1 - v) * 4.1)
        foco = d
        iris = 18
        cam.near = 0.0012
        cam.updateProjectionMatrix()
        break
      }

      case 'flagra':
      case 'replay':
      case 'culpado':
      case 'miado':
      case 'seguir': {
        normal()
        quente = true
        d.fl = bichano.atuar(id, u, t, ver)
        break
      }
      default: {
        normal()
        ver([0, 0.03, 0], 0.84, 0.31, 0)
      }
    }
    const tela = render(t, foco, iris, quente)
    return compor(tela, d)
  }
}
