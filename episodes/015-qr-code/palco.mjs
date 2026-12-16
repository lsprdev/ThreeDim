// Tudo o que ocupa volume vem de GLB. Medidas do cenário em metros.
import * as T from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'

export const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z)
export const lim = (x) => Math.min(1, Math.max(0, x))
export const mistura = (a, b, u) => a + (b - a) * u
export const s = (a, b, t) => {
  const f = lim((t - a) / (b - a))
  return f * f * (3 - 2 * f)
}
export const ru = (n) => {
  const a = Math.sin(n * 28.1729 + 72.11) * 18443.927
  return a - Math.floor(a)
}
export const grupo = (pai, ...filhos) => {
  const g = new T.Group()
  if (pai) pai.add(g)
  if (filhos.length) g.add(...filhos)
  return g
}
export function textura(w, h, pintar) {
  const el = document.createElement('canvas')
  el.width = w
  el.height = h
  pintar(el.getContext('2d'), w, h)
  const t = new T.CanvasTexture(el)
  t.colorSpace = T.SRGBColorSpace
  t.flipY = false
  t.anisotropy = 8
  return t
}
const corA = 0xff8034,
  corB = 0x22ebbd
export const passo = 0.009
const t0 = new T.Object3D()
const c = new T.Color()
const tinta = new T.Color(0x06101a)
const tab = [new T.Color(corA), new T.Color(corB)]
const separador = (o) => o.name.replace(/[_\.]{0,1}\d{3}$/, '')
export async function montar(scene) {
  const carregar = new GLTFLoader()
  const [objetos, fone, caixa, mercado, gato, qr] = await Promise.all([
    ...['Bancada', 'Fone', 'Caixa', 'Mercado', 'Gato'].map((k) => carregar.loadAsync(k + '.glb')),
    fetch('matriz.json').then((r) => r.json()),
  ])
  function pecas(nomes, pai = scene) {
    const g = grupo(pai)
    const partes = nomes.split(' ')
    for (const o of objetos.scene.children)
      if (partes.includes(separador(o))) {
        const n = o.clone()
        n.material = o.material.clone()
        n.receiveShadow = true
        n.castShadow = true
        g.add(n)
      }
    return g
  }
  const decal = objetos.scene.getObjectByName('Decalque'),
    mod = objetos.scene.getObjectByName('Modulo')
  const blob = textura(256, 256, (g, w, h) => {
    const a = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2)
    a.addColorStop(0, '#060b10')
    a.addColorStop(0.45, '#03101dbf')
    a.addColorStop(0.79, '#030a1230')
    a.addColorStop(1, '#02060b00')
    g.fillStyle = a
    g.fillRect(0, 0, w, h)
  })
  function imagem(pai, t, x, y, z, d, l, opacity = 1) {
    const plano = decal.clone()
    plano.material = new T.MeshBasicMaterial({
      map: t,
      transparent: true,
      depthWrite: false,
      opacity,
      toneMapped: false,
    })
    plano.scale.set(d, 1, l)
    plano.position.set(x, y, z)
    pai.add(plano)
    return plano
  }
  const sombra = (pai, x, y, z, w, h, v = 0.8) => imagem(pai, blob, x, y, z, w, h, v)
  const shaPlaca = textura(512, 512, (g) => {
    g.fillStyle = '#010d18'
    g.filter = 'blur(14px)'
    g.beginPath()
    g.roundRect(45, 45, 422, 422, 25)
    g.fill()
  })
  const bancada = pecas('Tapete Calha Trilho Friso')
  const apoio = pecas('Pedestal PedestalFriso Encosto Patrocinio')
  apoio.position.set(-0.7, 0.0001, -0.4)
  apoio.rotation.y = 0.49
  sombra(apoio, 0, 0.0002, 0, 0.36, 0.21)
  const tapete = bancada.getObjectByName('Tapete')
  // Grão fino no tapete emborrachado e linhas a cada 5 cm.
  tapete.material.onBeforeCompile = (shader) => {
    shader.vertexShader =
      'varying vec3 posTapete;\n' +
      shader.vertexShader.replace(
        '#include <begin_vertex>',
        '#include <begin_vertex>\nposTapete=position;',
      )
    shader.fragmentShader =
      'varying vec3 posTapete;\n' +
      shader.fragmentShader.replace(
        '#include <color_fragment>',
        `#include <color_fragment>
        vec2 p=posTapete.xz*20.;
        vec2 q=abs(fract(p-.5)-.5);
        vec2 a=fwidth(p)+.001;
        vec2 l=(1.-smoothstep(vec2(.003),.003+a,q))*.005/(a+.005);
        float n=fract(sin(dot(floor(p*58.),vec2(75.2,129.41)))*725.62);
        diffuseColor.rgb*=.76+.20*n+.62*max(l.x,l.y)+.6*min(l.x,l.y);
        diffuseColor.rgb+=.035*exp(-length(p+vec2(4.,-3.))*.16)*vec3(.24,.87,.91);
      `,
      )
  }
  const loja = grupo(scene)
  caixa.scene.scale.setScalar(3.26)
  caixa.scene.position.set(0, -0.024, 0)
  mercado.scene.scale.setScalar(3.83)
  mercado.scene.position.set(0, -0.145, 0)
  loja.add(caixa.scene, mercado.scene)
  loja.traverse((o) => {
    if (/Terminal|Monitor/.test(o.name)) o.visible = false
    if (!o.isMesh) return
    o.receiveShadow = true
    if (/PRISMA|Monitor|Terminal|Coluna|Arte|Visor|Moldura|Filete|Atividade/.test(o.name))
      o.visible = false
    if (/Luz|Led|Lente/.test(o.material.name)) {
      o.material.emissive.set(0xffca85)
      o.material.emissiveIntensity = 1.8
    }
  })
  const fixos = []
  const ordens = new Map(
    Object.entries(qr.bytesAfetadosB).flatMap(([k, v], i) => v.map((p) => [p, i])),
  )
  for (let j = 0; j < 37; j++)
    for (let i = 0; i < 37; i++) {
      if (qr.modulos[j][i] !== '1') continue
      const alvo = i < 7 && j < 7 ? 0 : i > 29 && j < 7 ? 1 : i < 7 && j > 29 ? 2 : -1
      fixos.push({
        i,
        j,
        alvo,
        msg: qr.mensagem[j][i] === '1',
        extra: qr.redundancia[j][i] === '1',
        byte: ordens.get(i + ',' + j) ?? -1,
        x: (i - 18) * passo,
        z: (j - 18) * passo,
      })
    }
  function criarPlaca(b) {
    const caixa = grupo(scene)
    const g = grupo(caixa)
    const base = pecas(
      'Pe Chassi Etiqueta Faixa Filete Borda Reserva Papel Botao Fixador Fenda Letra' +
        (b ? 'B' : 'A'),
      g,
    )
    for (const item of base.children) {
      if (item.material.name === 'Cobre') item.material.color.copy(tab[b])
      if (item.material.name === 'Papel') item.material.color.setHex(0xfffaf0)
    }
    const mat = new T.MeshStandardMaterial({ color: 0xffffff, metalness: 0.08, roughness: 0.63 })
    const pin = new T.InstancedMesh(mod.geometry, mat, fixos.length)
    pin.frustumCulled = false
    pin.castShadow = true
    pin.receiveShadow = true
    pin.instanceMatrix.setUsage(T.DynamicDrawUsage)
    const altura = base.getObjectByName('Papel').position.y + 0.006
    const sombraBranda = imagem(caixa, shaPlaca, 0.006, 0.0003, 0.015, 0.567, 0.567, 0.82)
    const sombraCurta = imagem(caixa, shaPlaca, 0, 0.0004, 0, 0.552, 0.552, 0.89)
    sombra(caixa, -0.271, 0.0003, 0.011, 0.168, 0.183, 0.96)
    g.add(pin)
    let conta = 0
    const tiles = fixos.map((p, k) => {
      const falta = b ? p.byte >= 0 : p.alvo === 0
      const ordem = falta ? conta++ : -1
      return { ...p, falta, ordem, aleat: ru(75 + ordem), k }
    })
    if (conta !== 33) throw Error('A placa precisa de 33 remoções.')
    const azul = new T.Color(0x03d8a7),
      mel = new T.Color(0xffad28),
      alerta = new T.Color(0xfa5233)
    function estado({ retirar = 1, voo = 0, acentos = [], raio = 0, realce = 0, elevar = 0 } = {}) {
      let n = 0
      for (const a of tiles) {
        let { i, j, x, z, alvo, falta, extra, byte, ordem, aleat } = a
        let y = altura,
          rx = 0,
          ry = 0,
          rz = 0,
          escala = 1
        c.copy(tinta)
        if (alvo >= 0 && acentos[alvo]) {
          const f = acentos[alvo]
          y += 0.0068 * Math.abs(f)
          c.lerp(f < 0 ? alerta : azul, Math.min(1, Math.abs(f)))
        }
        if (extra && raio > 0) {
          const f = s(0, 0.23, raio * 1.27 - i / 36 - 0.06 * Math.sin(j * 0.3))
          y += f * elevar
          c.lerp(azul, f * (1 - realce * 0.78))
        }
        if (realce > 0 && a.msg) {
          const f = s(0, 0.21, realce * 1.4 - (36 - i) * 0.026 - Math.abs(j - 18) * 0.019)
          c.lerp(mel, f)
          y += f * 0.015
        }
        if (falta) {
          const f = voo ? s(0, 0.65, retirar - (0.34 * ordem) / 32) : lim(retirar)
          if (f >= 1) continue
          if (!voo && f > 0) {
            escala = 1 - f
            y -= 0.0035 * f
          }
          if (voo) {
            const h = s(0, 0.39, f)
            y += h * (0.027 + aleat * 0.032) + Math.sin(f * 2.69) * (0.06 + aleat * 0.083)
            const viaje = s(0.12, 1, f)
            x += viaje * (0.51 + ru(ordem * 27) * 0.2)
            z += viaje * (0.075 + (ru(53 + ordem) * 0.55 - 0.31))
            rx = (1 + aleat) * 4 * viaje
            ry = (ru(ordem) * 11 - 6) * viaje
            rz = -9 * viaje
            if (f > 0) c.lerp(tab[b], 0.081 * Math.sin(f * Math.PI))
          }
        }
        t0.position.set(x, y, z)
        t0.rotation.set(rx, ry, rz)
        t0.scale.setScalar(Math.max(0.0001, escala))
        t0.updateMatrix()
        pin.setMatrixAt(n, t0.matrix)
        pin.setColorAt(n, c)
        n++
      }
      pin.count = n
      pin.instanceMatrix.needsUpdate = pin.instanceColor.needsUpdate = true
      sombraBranda.material.opacity = 0.79 * (1 - lim(g.position.y * 7))
      sombraCurta.material.opacity = 0.78 * (1 - lim(g.position.y * 17))
    }
    estado()
    function colocar(x, z, ang = 0, y = 0) {
      caixa.visible = true
      caixa.position.set(x, 0, z)
      caixa.rotation.set(0, ang, 0)
      g.position.set(0, y, 0)
      g.rotation.set(0, 0, 0)
      return g
    }
    return { caixa, base, g, estado, colocar, local: (x, y, z) => g.localToWorld(V(x, y, z)) }
  }
  const placas = [criarPlaca(0), criarPlaca(1)]
  const telefone = grupo(scene, fone.scene)
  const visor = fone.scene.getObjectByName('Visor')
  visor.material = new T.MeshBasicMaterial({ color: 0x0c2e39, side: T.DoubleSide })
  const cftv = pecas('Camera Face Bocal Foco Cristal Gravando Vento Haste BaseCamera')
  const led = cftv.getObjectByName('Gravando')
  led.material.emissive.set(0xff1a00)
  const avulsa = (pai = scene) => {
    const p = mod.clone()
    p.material = p.material.clone()
    p.castShadow = p.receiveShadow = true
    pai.add(p)
    return p
  }
  return {
    placas,
    telefone,
    visor,
    cftv,
    led,
    apoio,
    loja,
    bancada,
    imagem,
    sombra,
    pecas,
    avulsa,
    gato,
    qr,
    mod,
    fixos,
  }
}

// Visor do telefone do episódio 013. Textura dinâmica na malha original.
export function visorDoLeitor({ qr, visor, telefone }) {
  const texturaVisor = textura(900, 1868, () => {})
  const ctx = texturaVisor.image.getContext('2d')
  const { width: w, height: h } = ctx.canvas
  visor.material.map = texturaVisor
  visor.material.color.set(0xffffff)
  visor.material.needsUpdate = true
  telefone.traverse((o) => {
    if (o.isMesh && o !== visor) {
      o.castShadow = o.receiveShadow = true
      o.material.metalness = 0.48
      o.material.roughness = 0.29
      if (o.material.name === '143636') o.material.color.setHex(0x679099)
    }
  })
  const box = (x, y, l, h, r, c) => {
    ctx.fillStyle = c
    ctx.beginPath()
    ctx.roundRect(x, y, l, h, r)
    ctx.fill()
  }
  const txt = (str, y, tam, cor, peso = 700) => {
    ctx.fillStyle = cor
    ctx.font = peso + ' ' + tam + 'px "Helvetica Neue",Arial,sans-serif'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText(str, w * 0.5, y, 804)
  }
  return (saida, u) => {
    const fundo = ctx.createLinearGradient(0, 0, w, h)
    fundo.addColorStop(0, '#113747')
    fundo.addColorStop(0.54, '#072338')
    fundo.addColorStop(1, '#010c1e')
    box(0, 0, w, h, 0, '#060b16')
    box(4, 4, w - 8, h - 8, 47, fundo)
    box(326, 30, 248, 53, 31, '#020711')
    box(378, 52, 131, 8, 4, '#12243c')
    box(258, h - 45, 384, 15, 8, '#e4ebf2')
    const p = saida ? 15 : 0
    const f = saida ? 1 - s(0, 0.48, u) : 1
    const cell = 10 + 6 * f
    const y = 603 + 286 * f
    const x = 450
    box(x - cell * 22.5, y - cell * 22.5, cell * 45, cell * 45, cell * 2, '#fffefa')
    for (let j = 0; j < 37; j++)
      for (let i = 0; i < 37; i++) {
        if (qr.modulos[j][i] === '1' && !(i >= p && i < p + 7 && j >= p && j < p + 7)) {
          ctx.fillStyle = '#091426'
          ctx.fillRect(x + (i - 18.5) * cell, y + (j - 18.5) * cell, cell + 0.4, cell + 0.4)
        }
      }
    if (saida) {
      const alpha = s(0.08, 0.38, u)
      ctx.save()
      ctx.globalAlpha = alpha
      txt('LEITURA CONCLUÍDA', 265, 53, '#45ffbb')
      txt(qr.texto, 1058, 107, '#fffaf3', 850)
      const v = s(0.25, 0.73, u)
      box(120, 1145, 660 * v, 8, 4, '#5cfccd')
      ctx.restore()
    } else {
      txt('LER QR CODE', 324, 72, '#fff5e5')
      box(56, 543 + 679 * u, 788, 12, 6, '#f4b132')
    }
    texturaVisor.needsUpdate = true
  }
}
