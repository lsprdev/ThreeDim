import * as T from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { loadPart } from '../../engine/animation/parts.ts'
import { documentary, lens } from '../../engine/effects/lens.ts'
import type { Item } from '../../library/catalog.ts'
import { fps, presses, shots, slot, span, timeline, type Campaign } from './edit.ts'
import { canvas, label, lettering, overlay, pill, readouts } from './graphics.ts'
type XYZ = [number, number, number]
const vec = (...p: XYZ) => new T.Vector3(...p)
const lerp = T.MathUtils.lerp
const clamp = (u: number) => Math.min(1, Math.max(0, u))
const smooth = (u: number) => clamp(u) ** 2 * (3 - 2 * clamp(u))
const { sin, cos, PI } = Math
function lightbox() {
  const c = canvas(1024, 512)
  c.fillStyle = '#363c53'
  c.fillRect(0, 0, 1024, 512)
  for (const [x, color] of [
    [100, '#7fceff'],
    [180, '#68bdff'],
    [416, '#ffe4c2'],
    [741, '#a7c6ff'],
    [894, '#ffd094'],
  ] as const) {
    c.fillStyle = color
    c.fillRect(x, 76, 60, 201)
  }
  const tx = new T.CanvasTexture(c.canvas)
  tx.colorSpace = T.SRGBColorSpace
  tx.mapping = T.EquirectangularReflectionMapping
  return tx
}
// Cruzamento de fibras no papel e no tecido. Coordenadas locais seguem as peças.
function surfaces(mesh: T.Mesh) {
  const material = mesh.material as T.MeshStandardMaterial
  const paper = /^(B37D50|CD9864|D1A571)/.test(material.name)
  const textile = /^(327487|377C89|408794|496579|C6653C)/.test(material.name)
  const wall = /^(385465|293E52|20333F)/.test(material.name)
  if (!paper && !textile && !wall) return
  material.customProgramCacheKey = () => (paper ? 'papel' : textile ? 'tecido' : 'parede')
  material.onBeforeCompile = shader => {
    shader.vertexShader =
      'varying vec3 ponto;\n' +
      shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n ponto=position;')
    shader.fragmentShader =
      'varying vec3 ponto;\n' +
      shader.fragmentShader.replace(
        '#include <color_fragment>',
        `
    #include <color_fragment>
    vec2 uvp=ponto.xy+vec2(.34,1.)*ponto.z;
    vec2 u=floor(uvp*${paper ? '1120.' : '612.'});
    float grain=fract(52.982*fract(dot(u,vec2(.06711,.005834))))-.5;
    diffuseColor.rgb*=1.+grain*${paper ? '.15' : '.087'}+${paper ? '.014*sin(ponto.x*1410.)' : textile ? '.035*cos(uvp.x*718.)*sin(uvp.y*817.)' : '0.'};
  `,
      )
  }
}
export async function film(width: number, height: number, models: Record<string, string>) {
  const brand = JSON.parse(models.campanha) as Campaign | null
  const edit = timeline(brand)
  const out = canvas(width, height),
    renderer = new T.WebGLRenderer({ preserveDrawingBuffer: true })
  renderer.setSize(width, height, false)
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = T.PCFShadowMap
  renderer.toneMapping = T.ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.16
  const optics = lens(renderer, width, height),
    look = { ...documentary, shafts: false }
  const camera = new T.PerspectiveCamera(42, width / height, 0.005, 24)
  const scene = new T.Scene()
  scene.background = new T.Color(0x0c2134)
  scene.environment = lightbox()
  scene.environmentIntensity = 0.4
  const loader = new GLTFLoader()
  const names = ['Quarto', 'Split', 'Lote', 'Fone', 'Controle', 'Indicador', 'Condensadora', 'Medidor']
  const loads = await Promise.all(names.map(n => loader.loadAsync(models[n])))
  const [room, ac, boxes, phones, remote, finger, unit, meter] = loads.map(b => b.scene)
  const inventory: Item[] = await (await fetch('/api/acervo')).json()
  const davi = inventory.find(a => a.id === models.Davi)!
  const actor = await loadPart(davi, [davi])
  for (const o of [...loads.map(b => b.scene), actor.root]) {
    o.traverse(n => {
      if (n instanceof T.Mesh) {
        n.receiveShadow = true
        n.castShadow = true
        if (o !== actor.root) surfaces(n)
      }
    })
    scene.add(o)
  }
  const find = (s: string) => {
    const n = scene.getObjectByName(s)
    if (!n) throw Error('Falta ' + s)
    return n as T.Mesh
  }
  const sticker = find('Etiqueta'),
    shutter = find('Aleta'),
    cover = find('Tampa'),
    button = find('Menos'),
    pulse = find('Pulso')
  const displays = readouts(find)
  await label(sticker, brand)
  ac.position.set(-0.89, 2.328, -1.866)
  boxes.position.set(1.133, 0.811, -1.414)
  phones.position.set(1.332, 1.151, -1.419)
  phones.rotation.y = -0.59
  remote.position.set(0.781, 0.811, -1.022)
  const blades = Array.from({ length: 7 }, (_, i) => find('Pa' + i))
  const attitudes = blades.map(o => o.quaternion.clone())
  const head = actor.face!
  function shrug(weight: number) {
    // Rotação no espaço da bacia. O braço leva cotovelo, punho e dedos juntos.
    for (const s of ['', '001']) {
      const arm = find('Manga' + s),
        elbow = find('Antebraço' + s),
        hand = find('Mão' + s)
      const side = Math.sign(arm.position.x)
      function rotate(pivot: T.Object3D, chain: T.Object3D[], angle: number, z: number) {
        const q = new T.Quaternion().setFromEuler(new T.Euler(angle * weight, 0, z * side * weight))
        for (const bone of chain) {
          if (pivot !== bone) bone.position.sub(pivot.position).applyQuaternion(q).add(pivot.position)
          bone.quaternion.premultiply(q)
        }
      }
      rotate(arm, [arm, elbow, hand], 0.16, 0.32)
      rotate(elbow, [elbow, hand], 1.59, 0.06)
    }
  }
  const hemi = new T.HemisphereLight('#a1c5f4', '#d79177', 0.84)
  const key = new T.DirectionalLight('#ffdbac', 2.18)
  key.castShadow = true
  key.shadow.mapSize.set(2048, 2048)
  key.shadow.bias = -0.00014
  key.shadow.normalBias = 0.0012
  const rim = new T.DirectionalLight('#79c7ff', 1.79)
  rim.position.set(-3, 2, -1)
  scene.add(hemi, key, key.target, rim)
  function lamp(p: XYZ, color: string, power: number, radius: number) {
    const light = new T.PointLight(color, power, radius, 2)
    light.position.set(...p)
    scene.add(light)
    return light
  }
  const night = lamp([-1.9, 0.976, -1.354], '#ff883e', 3.1, 2.8),
    shelf = lamp([1.32, 1.49, -1.367], '#ff9e4b', 0.58, 1.73),
    blue = lamp([-0.85, 1.965, -1.54], '#5fd8ff', 0.39, 1.38),
    edge = lamp([0.97, 1.91, -0.064], '#ff813d', 3.1, 2.1),
    glow = lamp([0.24, 0.09, 0.307], '#ff640e', 0.23, 0.7)
  const skin = lamp([-0.39, 2.05, 1.44], '#ffe1b5', 1.09, 2.7)
  const faceHome = vec(0.18, 1.64, 0.57)
  let focus = 0
  function view(p: XYZ, q: XYZ, angle = 42, offset = 0) {
    camera.position.set(...p)
    camera.lookAt(...q)
    camera.fov = angle
    camera.focus = focus = camera.position.distanceTo(vec(...q)) + offset
    camera.near = Math.max(0.0015, Math.min(0.08, focus * 0.095))
    camera.updateProjectionMatrix()
    camera.updateMatrixWorld()
  }
  // Cada plano parte do tempo absoluto. Voltar na régua preserva os contatos e a direção do olhar.
  function stage(i: number, t: number, u: number, alt = false) {
    const ease = smooth(u),
      a = 0.46 * u + 0.54 * ease
    const machinery = [13, 14, 17, 18, 22].includes(i),
      power = i === 20
    const macro = i === 0 || i === 6
    const gap = presses.map(s => Math.abs(t - s)).reduce((a, b) => Math.min(a, b))
    const click = i === 6 ? 1 - smooth(gap / 0.112) : 0
    const setting =
      i === 6
        ? 24 - presses.filter(s => s <= t).length
        : i === 5 || i >= 23 || ((i === 12 || i === 15 || i === 16 || i === 19) && !alt)
          ? 24
          : 17
    const temp =
      t > 46
        ? 24
        : t < 30.52
          ? 30
          : Math.round(30 - 6 * clamp((t - 30.52) / 2.67) - (alt ? 2 * clamp((t - 37.5) / 3.42) : 0))
    displays(setting, temp, t)
    for (const obj of [room, ac, boxes, remote, phones, night, shelf, blue, edge, skin])
      obj.visible = !machinery && !power
    sticker.visible = !!brand && t >= slot.start && t < slot.end
    unit.visible = machinery
    meter.visible = power
    glow.visible = machinery
    cover.position.x = 0.299 + 1.29 * (i === 13 ? smooth((u - 0.47) * 2.3) : 1)
    const stopped = i === 17 ? smooth(3 * u) : 0
    const speed = 8.4 - 3.47 * u
    const phase = i === 17 ? 1.8 * (1 - (1 - clamp(3 * u)) ** 3) : t * 6.3
    glow.intensity = (1 - stopped) * (0.056 + 0.035 * sin(t * 11))
    for (const [j, part] of blades.entries()) {
      const spin = i === 22 ? u * speed * 2 : phase
      const v = (j * PI * 2) / 7 + spin
      part.position.x = -0.162 + 0.153 * cos(v)
      part.position.y = 0.153 * sin(v)
      part.quaternion.copy(attitudes[j])
      part.rotateOnWorldAxis(vec(0, 0, 1), spin)
    }
    pulse.visible = sin(23 * t) > -0.15
    shutter.rotation.x = 0.37 + 0.19 * sin(t * 2.4)
    finger.visible = i === 6
    finger.position.set(0.798 + 0.006 * (1 - click), 0.8369 + 0.0034 * (1 - click) - 0.0011 * click, -1.006)
    button.position.y = 0.0244 - 0.0011 * click
    find('Traco').position.y = 0.02587 - 0.0011 * click
    const portrait = i === 2 || i === 5 || i === 21 || i === 23
    actor.root.visible = portrait || i === 3 || i === 11
    if (actor.root.visible) {
      actor.root.position.set(0.19, 0, 0.579)
      actor.root.rotation.y = PI + (i === 3 ? -0.66 : i === 11 ? -1.86 : i === 21 ? -0.24 : 0.15)
      actor.apply(
        {
          action: i === 21 ? 'assustar' : 'em-pe',
          expression: i === 21 ? 'auto' : i === 23 ? 'sorriso' : i === 5 || i === 3 ? 'duvida' : 'neutro',
        },
        i === 21 ? 0.1 + u * 0.78 : t,
      )
      if (i === 3) shrug(0.26 + 0.74 * sin(u * 2.6))
      if (i === 11) head.rotateX(-0.42 * smooth(u * 1.7))
      head.rotateX((i === 2 || i === 5 || i === 21 ? -0.08 : 0.06) + 0.031 * sin(t * 4.6))
      head.rotateY((a - 0.5) * 0.48)
      head.getWorldPosition(faceHome)
    }
    const bench = machinery || power
    key.color.set(bench ? '#ebf8ff' : t > 23 && i !== 21 ? '#cbeaff' : '#ffdbac')
    key.intensity = bench ? 2.7 : macro ? 1.54 : portrait ? 1.22 : 1.98
    key.target.position.copy(
      bench ? vec(0, 0, 0) : macro ? remote.position : portrait ? faceHome : vec(0, 1.22, -1.0),
    )
    key.position.copy(key.target.position).add(bench ? vec(-2.5, 2.6, 2.5) : vec(-1.6, 2.4, 2.9))
    const r = bench ? 0.87 : macro ? 0.2 : portrait ? 1.1 : 3.3
    Object.assign(key.shadow.camera, { left: -r, right: r, top: r, bottom: -r, near: 0.1, far: 9 })
    key.shadow.camera.updateProjectionMatrix()
    key.shadow.normalBias = macro ? 0.00013 : r * 0.00069
    key.shadow.bias = macro ? -0.000006 : -0.00012
    rim.intensity = portrait ? 2.5 : 1.21
    skin.intensity = portrait ? 1.3 : 1
    blue.intensity = t > 22.6 ? 0.67 : 0.22
    edge.intensity = portrait ? 2.38 : 1.24
    let iris = 0.008
    switch (i) {
      case 0:
        view([0.85 - 0.046 * a, 1.112 - 0.05 * a, -0.944], [0.781, 0.829, -1.067], 38)
        iris = 0.018
        break
      case 1:
      case 24:
        view([-0.34 - 0.54 * a, 1.811 + 0.164 * a, 0.934 - 0.53 * a], [-0.89, 2.158, -1.711], 44)
        break
      case 2:
      case 5:
      case 21:
      case 23: {
        const { x, y, z } = faceHome,
          dist = i === 2 ? 0.79 : i === 21 ? 1.24 - 0.28 * a : 1.05
        view(
          [x + (i === 5 ? 0.34 : -0.34) + 0.21 * a, y + 0.052 + 0.069 * a, z + dist - 0.124 * a],
          [x, y - 0.049, z],
          42,
          -0.068,
        )
        iris = 0.024
        break
      }
      case 3:
      case 11:
        view([-0.754 + 0.56 * a, 1.409 + 0.19 * a, 3.43 - 0.318 * a], [0.177, 1.24, 0.038], 57)
        break
      case 4:
        view([-0.51 - 0.2 * a, 1.68, -0.894 - 0.22 * a], [-0.89, 1.6, -1.914], 47)
        iris = 0.027
        break
      case 6:
        view([0.712 + 0.042 * a, 1.068 - 0.029 * a, -0.928], [0.785, 0.826, -1.041], 42)
        iris = 0.012
        break
      case 7:
        view([0.346 + 0.283 * a, 1.68 - 0.152 * a, 1.774 - 0.481 * a], [1.71, 0.73, -0.205 - a * 0.291], 45)
        break
      case 8:
        view(
          [1.012 + 0.478 * a, 1.383 + 0.045 * sin(PI * a), -0.833 - 0.125 * a],
          [1.332, 1.271, -1.419],
          48,
        )
        iris = 0.024
        break
      case 9:
        view([1.094 + 0.242 * a, 1.112 - 0.091 * a, -0.049 - 0.255 * a], [1.337, 1.023, -1.233], 46)
        iris = 0.009
        break
      case 10:
        view([1.181 - 0.31 * a, 1.088 + 0.159 * a, 0.157 - 0.094 * a], [1.337, 1.097, -1.257], 44)
        iris = 0.017
        break
      case 12:
      case 15:
      case 16:
      case 19:
        view([-0.42 - 0.51 * a, 1.73 + 0.11 * a, 2.316 - 0.191 * a], [-0.89, 2.05, -1.7], 45)
        break
      case 13:
        view([-0.779 + 0.92 * a, 0.43 - 0.27 * a, 2.648 - 0.42 * a], [0, 0.02, 0], 46)
        break
      case 14:
      case 17:
      case 18:
      case 22: {
        const z = i === 14 ? 1.52 : i === 22 ? 2.15 : 1.78
        view(
          [0.56 - 0.67 * a, 0.221 - 0.192 * a, z - 0.14 * a],
          [i === 14 ? 0.228 : i === 22 ? 0 : 0.126, 0.005, 0],
          45,
        )
        iris = 0.011
        break
      }
      case 20:
        view([-0.341 + 0.49 * a, 0.179 - 0.13 * a, 1.075 - 0.08 * a], [0, 0.012, 0.066], 45)
        break
    }
    return { iris, temp, setting }
  }
  const c = out
  out.scale(width / 1080, height / 1920)
  function breeze(t: number, base: number, amount = 1) {
    c.save()
    c.globalCompositeOperation = 'screen'
    for (let i = 0; i < 28; i++) {
      const x = 540 + (i - 13.5) * 21,
        drift = (i - 13.5) * 7
      const k = (t * 1.19 + i * 0.137) % 1
      c.lineWidth = 1.5 + (i % 5)
      c.lineCap = 'round'
      const g = c.createLinearGradient(0, base, 0, base + 440)
      g.addColorStop(0, '#4bc5ff00')
      g.addColorStop(0.42, '#6fdfff')
      g.addColorStop(1, '#439aff00')
      c.strokeStyle = g
      c.globalAlpha = 0.36 * amount * sin(k * PI)
      c.beginPath()
      for (let j = 0; j < 22; j++) {
        const u = k * 0.55 + j * 0.024
        c.lineTo(x + u * drift + sin(t * 4 + i * 0.4 + u * 8) * 8, base + 420 * u)
      }
      c.stroke()
    }
    c.restore()
  }
  function frame(n: number, show = true) {
    const raw = n / fps,
      t = raw + (!brand && raw >= slot.start ? span : 0)
    const i = shots.findLastIndex(s => t >= s.start),
      shot = shots[i],
      u = (t - shot.start) / (shot.end - shot.start)
    const split = [12, 15, 16, 19].includes(i)
    for (let row = 0; row <= (split ? 1 : 0); row++) {
      const state = stage(i, t, u, row === 1)
      for (let sample = 0; sample < 2; sample++) optics.sample(scene, camera, sample, look)
      optics.finish(camera, look, state.iris)
      if (!split) {
        out.drawImage(renderer.domElement, 0, 0, 1080, 1920)
        if (i === 1 || i === 24) {
          const p = vec(-0.89, 2.169, -1.692).project(camera)
          breeze(t, 960 * (1 - p.y), i === 24 ? 0.73 : 1)
        }
        if (i === 14 || i === 17 || i === 18 || i === 22) {
          const p = vec(0.298, -0.03, 0.167).project(camera)
          const x = (1 + p.x) * 540,
            y = (1 - p.y) * 960
          const color = i === 17 ? '#8afde9' : '#ff9654'
          for (let j = 0; j < 3; j++) {
            const u0 =
              i === 17
                ? Math.min(1, (t - shot.start) * 2 + j / 3)
                : (t * (i === 22 ? 1.24 - 0.084 * (t - 44.32) : 1.1) + j / 3) % 1
            c.beginPath()
            c.arc(x, y, 36 + u0 * 128, 0, 2 * PI)
            c.strokeStyle = color
            c.globalAlpha = 0.87 * (1 - u0)
            c.lineWidth = 6 - 4 * u0
            c.stroke()
          }
          c.globalAlpha = 1
          pill(c, 'COMPRESSOR', Math.min(767, x), y + 169, 29, '#111926', color)
        }
        if (i === 17 || i === 18)
          pill(
            c,
            i === 17 ? '24 °C    •    DESLIGOU' : '17 °C    •    LIGADO',
            514,
            319,
            56,
            i === 17 ? '#83f2ff' : '#ffb458',
          )
        continue
      }
      const y = row * 856
      if (!row) {
        c.fillStyle = '#081726'
        c.fillRect(0, 0, 1080, 1920)
      }
      c.save()
      c.beginPath()
      c.rect(0, y, 1080, 846)
      c.clip()
      c.drawImage(renderer.domElement, 0, y - 512, 1080, 1920)
      const stopped = !row && t >= 34
      if (!stopped) breeze(t, y + 354, 1.4)
      const color = row ? '#ffae65' : '#7ceaff'
      pill(c, 'AJUSTE   ' + state.setting + ' °C', 267, y + 134, 43, color)
      if (i !== 12) {
        pill(c, 'QUARTO   ' + state.temp + ' °C', 720, y + 134, 43, '#fff')
        const progress = (30 - state.temp) / 8
        c.fillStyle = '#102739'
        c.fillRect(100, y + 204, 780, 12)
        c.fillStyle = color
        c.fillRect(100, y + 204, Math.max(10, 780 * progress), 12)
        if (i >= 16)
          pill(c, stopped ? 'ATINGIU A META' : 'AINDA LIGADO', 519, y + 436, 46, '#112431', color)
      }
      c.restore()
      if (row) pill(c, 'SIMULAÇÃO  /  VELOCIDADE FIXA', 507, 850, 31, '#d7e5e9', '#122535')
    }
    if (show)
      overlay(
        out,
        t,
        edit.cues.find(x => x.start <= raw && x.end > raw),
        !!brand,
      )
    return out.canvas.toDataURL('image/jpeg', 0.957)
  }
  return { frame }
}
