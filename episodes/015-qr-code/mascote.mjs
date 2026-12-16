// O mesmo instante aparece no detalhe e depois no plano aberto da câmera 02.
import * as T from 'three'
import { V, grupo, s, lim, ru } from './palco.mjs'
const { sin, cos, PI } = Math
const escal = 0.75,
  az = -0.6
export function mascote(scene, { gato, pecas, avulsa, sombra }) {
  const elenco = grupo(scene)
  elenco.position.set(0.46, 0.001, -0.073)
  elenco.rotation.y = az
  elenco.scale.setScalar(escal)
  const felino = gato.scene
  elenco.add(felino)
  const osso = (k) => felino.getObjectByName(k)
  osso('cat_LOD1').visible = false
  const pelo = osso('cat_LOD0')
  pelo.castShadow = pelo.receiveShadow = true
  pelo.material.envMapIntensity = 1.07
  pelo.frustumCulled = false
  // Só o LOD0 da amostra CC0. O mixer é posado pelo tempo absoluto do quadro.
  const mixer = new T.AnimationMixer(felino)
  const clips = Object.fromEntries(gato.animations.map((clip) => [clip.name, mixer.clipAction(clip)]))
  const origem = new Map()
  felino.traverse((o) => {
    if (o.isBone) origem.set(o, [o.position.clone(), o.quaternion.clone(), o.scale.clone()])
  })
  function pose(nome, instante) {
    mixer.stopAllAction()
    for (const [o, [p, q, f]] of origem) {
      o.position.copy(p)
      o.quaternion.copy(q)
      o.scale.copy(f)
    }
    const acao = clips[nome].reset().play()
    mixer.setTime(Math.max(0, instante) % acao.getClip().duration)
    felino.updateMatrixWorld(true)
  }
  const local = (x, y, z) => elenco.localToWorld(V(x, y, z)).toArray()
  function ancorar(o, p) {
    const par = o.parent
    o.position.copy(par.worldToLocal(elenco.localToWorld(p)))
  }
  const pata = osso('FrontUpperLeg_R'),
    cabeca = osso('Head')
  const colar = pecas('Coleira', elenco)
  const guizo = grupo(elenco)
  const metal = pecas('Argola Guizo Emenda Furo Rasgo', guizo)
  metal.position.y = -0.031
  metal.scale.setScalar(1.06)
  sombra(elenco, 0, 0, -0.013, 0.42, 0.5, 0.8)
  sombra(elenco, 0.06, 0.0001, 0.087, 0.136, 0.158, 0.81)
  const solo = sombra(elenco, -0.06, 0.0001, 0.087, 0.135, 0.17, 0.81)
  // 65 módulos na pilha e um ainda ao alcance da pata.
  const tilhas = grupo(elenco)
  const montinho = [
    [0.121, 0.183],
    [-0.151, 0.121],
    [0.054, 0.22],
  ]
  for (let k = 0; k < 65; k++) {
    const p = avulsa(tilhas),
      m = k % 3,
      l = Math.floor(k / 3)
    const [x, z] = montinho[m]
    const layer = l >= 16 ? 1 : 0
    const u = layer ? l - 16 : l
    const i = (u % 4) - 1.5,
      j = Math.floor(u / 4) - (layer ? 0.45 : 1.5)
    p.position.set(
      x + i * 0.015 + (ru(4 * k) - 0.5) * 0.003,
      (0.0035 + layer * 0.007) / escal,
      z + j * 0.0146 + (ru(7 * k) - 0.5) * 0.003,
    )
    if (layer) p.position.x += 0.006
    p.scale.setScalar(1 / escal)
    p.rotation.set((ru(14 * k) - 0.5) * 0.09, ru(43 * k) * 1.43, (ru(84 * k) - 0.5) * 0.07)
    if (l === 0) sombra(tilhas, x, 0.0002, z, 0.117, 0.122, 0.68)
  }
  const pecinha = avulsa(elenco)
  pecinha.scale.setScalar(1 / escal)
  const contato = sombra(elenco, 0, 0.0002, 0, 0.027, 0.026, 0.87)
  function flagra(v) {
    const avanca = s(0.17, 0.47, v),
      puxa = s(0.47, 0.72, v),
      acao = avanca - puxa
    pose('idle', 0.15 + v * 0.86)
    const desloc = s(0.0, 0.26, v)
    const cab = s(0.02, 0.38, v) - s(0.54, 0.92, v)
    cabeca.rotateX(0.27 * cab - 0.08 * s(0.79, 1, v))
    cabeca.rotateY(-0.18 * cab + 0.13 * s(0.65, 0.98, v))
    osso('Ear_R').rotateZ(0.15 * sin(v * PI * 3))
    osso('Tail_1').rotateZ(0.21 * sin(v * PI * 2.2))
    const px = -0.059 - 0.035 * acao
    const pz = 0.076 + 0.096 * acao
    // A patinha descreve um arco até tocar a mesa. O retorno empurra a peça.
    ancorar(pata, V(px, 0.118 + 0.037 * sin(PI * avanca) - 0.006 * acao, pz))
    pata.rotateX(-0.15 * acao - 0.2 * sin(avanca * PI))
    const x = -0.083 - 0.009 * desloc + 0.034 * puxa
    const z = 0.248 - 0.036 * desloc - 0.084 * puxa
    const y = 0.0047 + 0.01 * Math.abs(sin(PI * puxa)) * (1 - puxa)
    pecinha.position.set(x, y, z)
    pecinha.rotation.set(
      0.69 * sin(puxa * PI),
      0.34 + 0.23 * desloc + 1.6 * puxa,
      -0.38 * sin(puxa * PI),
    )
    contato.position.set(x, 0.0003, z)
    solo.position.set(px, 0.0002, pz + 0.006)
    solo.material.opacity = 0.77 - 0.31 * sin(avanca * PI)
    acessorios(v * 2, 0.15 + 0.28 * sin(avanca * PI) - 0.21 * sin(puxa * PI))
    return { x, z }
  }
  function acessorios(seg, giro) {
    felino.updateMatrixWorld(true)
    const pos = elenco.worldToLocal(osso('Neck').getWorldPosition(V()))
    colar.position.copy(pos).add(V(0, -0.022, -0.016))
    colar.rotation.x = -0.08
    colar.scale.set(0.97, 1, 1.1)
    guizo.position.copy(colar.position).add(V(0, -0.001, 0.1))
    guizo.rotation.set(
      -0.31 - 0.088 * cos(4.7 * seg),
      0.13 * sin(seg * 9),
      giro + 0.15 * sin(7.4 * seg),
    )
  }
  function atuar(id, u, t, ver) {
    elenco.visible = pecinha.visible = contato.visible = true
    const e = s(0, 1, u)
    if (id === 'flagra' || id === 'replay') {
      const v = id === 'replay' ? 1 - e : u ** 2.2
      const { x, z } = flagra(v)
      ver(local(-0.07, 0.012, 0.268), 0.123 - 0.026 * s(0, 0.79, v), 0.29, az + 0.13, -0.042, 32, 18)
      return { v, peca: V(...local(x, 0.0094, z)) }
    } else if (id === 'culpado') {
      const v = lim(0.01 + 1.13 * u)
      flagra(v)
      const f = s(0, 0.36, u)
      ver(
        local(-0.07 + 0.07 * f, 0.012 + 0.209 * f, 0.263 - 0.169 * f),
        0.123 + 0.294 * f,
        0.29 + 0.79 * f,
        az + 0.13,
        -0.042 + 0.04 * f,
        32,
        13,
      )
    } else {
      flagra(1)
      const m = id === 'miado'
      const fim = id === 'volta'
      const v = fim ? 1 : u
      pose(m ? 'call' : 'idle_alt', m ? 0.08 + v * 1.46 : 0.12 + v * 1.56 + (fim ? 0.55 * u : 0))
      const balanco = m ? 0 : 0.24 * sin(PI * v)
      cabeca.rotateY(-balanco)
      cabeca.rotateZ(m ? -0.105 * sin(PI * u) : 0.035)
      osso('Ear_L').rotateZ(0.13 * sin(16 * v))
      osso('Tail_1').rotateY(0.21 * sin(t * 4))
      const ataque = fim ? s(0, 0.24, u) : 0
      const prepara = fim ? 1 : s(0.68, 1, u)
      if (prepara > 0) {
        const ret = s(0.33, 0.93, fim ? u : 0)
        const impulso = ataque - ret
        const q = pata.position.clone()
        ancorar(pata, V(-0.058 - 0.039 * impulso, 0.132 + 0.011 * impulso, 0.049 + 0.039 * impulso))
        pata.position.lerp(q, 1 - prepara)
        pata.rotateX(0.18 * prepara - impulso * 1.08)
        cabeca.rotateX(0.077 * prepara - 0.28 * ataque)
        cabeca.rotateY(-0.16 * ataque)
      }
      acessorios(t, -0.19 * cos(t * 6) + 0.34 * ataque)
      solo.position.set(-0.06, 0.0002, 0.089)
      if (fim) {
        ver(
          local(-0.006, 0.21 + 0.024 * e, 0.107),
          0.466 - 0.068 * e,
          0.89 + 0.35 * e,
          az - 0.56 + 0.1 * e,
          0,
          35,
          13,
        )
        pecinha.visible = contato.visible = u < 0.18
        return pecinha.getWorldPosition(V())
      }
      if (m)
        ver(
          local(0, 0.348, 0.144),
          0.355 - 0.057 * e,
          1.415 - 0.14 * e,
          az - 0.18 + 0.19 * e,
          0.04 - 0.08 * e,
          39,
          15,
        )
      else
        ver(
          local(-0.006, 0.21, 0.107),
          0.418 + 0.048 * e,
          1.22 - 0.33 * e,
          az - 0.05 - 0.51 * e,
          0,
          35,
          13,
        )
    }
  }
  return {
    atuar,
    reset() {
      elenco.visible = false
    },
  }
}
