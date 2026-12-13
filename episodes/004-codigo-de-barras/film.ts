import * as T from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { documentary, exposure, lens } from '../../engine/effects/lens.ts'
import { fps, frames, shots, seconds, captions } from './edit.ts'

type XYZ = [number, number, number]
const clamp = (u: number) => Math.min(1, Math.max(0, u))
const smooth = (u: number) => clamp(u) ** 2 * (3 - 2 * clamp(u))
const lerp = (a: number, b: number, u: number) => a + (b - a) * u
const { sin, cos, PI } = Math
function canvas(w: number, h: number) {
  const el = document.createElement('canvas')
  el.width = w
  el.height = h
  return el.getContext('2d')!
}

// Painel de cliente. As coordenadas da impressão são locais à malha Visor.
function display(mesh: T.Mesh, gtin: string) {
  const ctx = canvas(1024, 504),
    texture = new T.CanvasTexture(ctx.canvas)
  texture.colorSpace = T.SRGBColorSpace
  texture.anisotropy = 4
  const pos = mesh.geometry.getAttribute('position'),
    uv = []
  for (let i = 0; i < pos.count; i++) uv.push(0.5 + pos.getX(i) / 2.644, 0.5 + pos.getY(i) / 1.302)
  mesh.geometry.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  mesh.material = new T.MeshBasicMaterial({ map: texture })
  return (t: number) => {
    const searching = t >= 28.42 && t < 31.52,
      sale = t >= 3.3 && (t < 32.96 || t >= 36)
    const accent = sale ? '#ffae36' : '#76e6ff'
    ctx.fillStyle = '#071127'
    ctx.fillRect(0, 0, 1024, 504)
    ctx.textAlign = 'left'
    ctx.textBaseline = 'middle'
    ctx.fillStyle = accent
    ctx.font = 'bold 45px Menlo,monospace'
    ctx.fillText(searching ? 'CONSULTA' : sale ? 'OFERTA' : t >= 32.96 ? 'ANTES' : 'PREÇO', 55, 73)
    ctx.fillStyle = '#ecf4ff'
    ctx.textAlign = 'right'
    ctx.fillText('SUCO  •  1 L', 969, 73)
    ctx.fillStyle = '#394465'
    ctx.fillRect(55, 124, 914, 3)
    if (searching) {
      ctx.fillStyle = '#c3d9ec'
      ctx.textAlign = 'center'
      ctx.font = 'bold 48px Menlo,monospace'
      ctx.fillText('CADASTRO DA LOJA', 512, 198)
      ctx.font = 'bold 97px Menlo,monospace'
      ctx.fillStyle = accent
      ctx.fillText(gtin.slice(0, Math.ceil((t - 28.42) * 11)), 512, 305)
      ctx.fillRect(75, 405, 874 * smooth((t - 29.4) / 2.1), 13)
    } else {
      ctx.fillStyle = accent
      ctx.font = '900 283px "Helvetica Neue",Arial,sans-serif'
      ctx.fillText(sale ? '5,90' : '8,90', 925, 302)
      ctx.fillStyle = '#f6fafb'
      ctx.font = 'bold 106px "Helvetica Neue",Arial'
      ctx.fillText('R$', 258, 273)
    }
    ctx.fillStyle = 'rgba(0,0,32,.14)'
    for (let y = 0; y < 504; y += 6) ctx.fillRect(0, y, 1024, 1.5)
    texture.needsUpdate = true
  }
}

// Softboxes panorâmicos para os reflexos da carcaça, da lente e dos contatos.
function softboxes() {
  const c = canvas(1024, 512)
  c.fillStyle = '#22273e'
  c.fillRect(0, 0, 1024, 512)
  for (const [i, x] of [38, 216, 404, 700, 880].entries()) {
    c.fillStyle = ['#669ada', '#ffe2bd', '#fff', '#ffd78c', '#83bcff'][i]
    c.fillRect(x, 45, i === 2 ? 162 : 45, 216)
  }
  c.fillStyle = '#535063'
  c.fillRect(0, 315, 1024, 30)
  const tex = new T.CanvasTexture(c.canvas)
  tex.colorSpace = T.SRGBColorSpace
  tex.mapping = T.EquirectangularReflectionMapping
  return tex
}
export async function film(width: number, height: number, models: Record<string, string>) {
  const loader = new GLTFLoader()
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(39, width / height, 0.086, 40)
  const renderer = new T.WebGLRenderer({ preserveDrawingBuffer: true })
  renderer.setSize(width, height, false)
  renderer.toneMapping = T.ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.21
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = T.PCFShadowMap
  const optics = lens(renderer, width, height),
    out = canvas(width, height)
  const [carton, reader, counter, market] = await Promise.all(
    ['Suco', 'Leitor', 'Caixa', 'Mercado'].map(async name => {
      const g = (await loader.loadAsync(models[name])).scene
      g.scale.setScalar(10)
      g.traverse(o => {
        if (o instanceof T.Mesh) {
          o.castShadow = name !== 'Mercado'
          o.receiveShadow = true
        }
      })
      scene.add(g)
      return g
    }),
  )
  function node(name: string) {
    const o = scene.getObjectByName(name)
    if (!o) throw Error('Peça ausente no modelo: ' + name)
    return o
  }
  const code = node('EAN13'),
    bits: string = code.userData.bits,
    gtin: string = code.userData.gtin
  if (bits.length !== 95 || gtin.length !== 13) throw Error('EAN-13 inválido')
  const showPrice = display(node('Visor') as T.Mesh, gtin)
  const backCopy = node('Verso').children.filter(o => /^(AGITE|SEM_AD|L_0129|CONTE.DO)/.test(o.name))
  const shell = node('Carcaca'),
    rotor = node('Rotor'),
    sensor = node('Sensor')
  const key = new T.DirectionalLight(0xffebd7, 3.4),
    edge = new T.DirectionalLight(0x79bdff, 4.1)
  key.position.set(-3.1, 5.4, 3.4)
  edge.position.set(1.6, 3.3, -4.1)
  key.castShadow = true
  key.shadow.mapSize.set(2048, 2048)
  Object.assign(key.shadow.camera, { left: -3.7, right: 3.7, bottom: -3.7, top: 3.7, near: 0.3, far: 16 })
  key.shadow.normalBias = 0.003
  key.shadow.bias = -0.00014
  key.shadow.radius = 3
  const red = new T.PointLight(0xff161d, 0, 2),
    blue = new T.PointLight(0x41bfff, 0, 2)
  // A luz da gôndola fica alguns pontos abaixo do expositor.
  const dimmed = new Map<T.MeshStandardMaterial, T.MeshStandardMaterial>()
  market.traverse(obj => {
    if (obj instanceof T.Mesh) {
      if (dimmed.has(obj.material)) {
        obj.material = dimmed.get(obj.material)
        return
      }
      const mat = obj.material.clone()
      mat.color.multiplyScalar(0.24)
      mat.emissiveIntensity *= 0.71
      dimmed.set(obj.material, mat)
      obj.material = mat
    }
  })
  scene.environment = softboxes()
  scene.environmentIntensity = 1.06
  scene.background = new T.Color('#0c1121')
  scene.fog = new T.FogExp2(0x0e1d37, 0.068)
  scene.add(key, edge, red, blue, new T.HemisphereLight(0xd5e5ff, 0xffc7a8, 1.05))
  const scan = (f: number) => Math.min(94, Math.floor(f * 95))
  const local = (o: T.Object3D, p: XYZ) => o.localToWorld(new T.Vector3(...p))
  function pixel(p: T.Vector3) {
    const v = p.clone().project(camera)
    return [(1 + v.x) * 360, (1 - v.y) * 640] as const
  }
  function beam(a: T.Vector3, b: T.Vector3, color: string, thickness: number, opacity = 1) {
    const [x, y] = pixel(a),
      [xx, yy] = pixel(b)
    out.save()
    out.globalCompositeOperation = 'lighter'
    out.lineCap = 'round'
    for (const [size, weight] of [
      [10, 0.09],
      [5, 0.16],
      [2, 0.46],
      [1, 0.89],
    ]) {
      out.globalAlpha = weight * opacity
      out.strokeStyle = color
      out.lineWidth = thickness * size
      out.beginPath()
      out.moveTo(x, y)
      out.lineTo(xx, yy)
      out.stroke()
    }
    out.restore()
  }
  function dot(p: T.Vector3, r: number, color: string) {
    const [x, y] = pixel(p),
      g = out.createRadialGradient(x, y, 0, x, y, r)
    g.addColorStop(0, '#ffffff')
    g.addColorStop(0.14, color)
    g.addColorStop(1, color + '00')
    out.save()
    out.globalCompositeOperation = 'lighter'
    out.fillStyle = g
    out.fillRect(x - r, y - r, 2 * r, 2 * r)
    out.restore()
  }

  function pose(i: number, t: number, u: number) {
    const e = smooth(u),
      pan = (e + u) * 0.5
    for (const o of backCopy) o.visible = i !== 12
    const inside = i >= 8 && i <= 10
    const isolated = inside || i === 4
    const price = i === 1 || i === 13 || i === 14 || i === 16
    const macro = i === 6 || i === 7
    carton.visible = !isolated
    reader.visible = !macro
    market.visible = !inside
    counter.visible = !inside
    carton.position.set(0.38, 0, 0.28)
    carton.rotation.set(0, -0.31, 0)
    reader.position.set(-1.34, 0, 0.1)
    reader.rotation.y = 0.48
    shell.position.y = i === 8 ? 2.64 * smooth((u - 0.12) / 0.65) : 0
    shell.visible = !inside || i === 8
    rotor.rotation.y = t * 1.13
    red.intensity = blue.intensity = 0
    let eye: XYZ = [0, 2.38, 6.95],
      aim: XYZ = [0, 1.67, 0],
      iris = 0.042
    if (i === 0) {
      carton.position.x = lerp(0.77, 0.36, smooth(u * 3.14))
      carton.rotation.y = -0.51 + 0.34 * pan
      eye = [-0.53 + pan * 0.73, 2.22, 7.24 + pan * 0.26]
      aim = [0.032, 1.764, 0.07]
      iris = 0.018
    }
    if (price) {
      const close = i === 14 || i === 16
      const side = i === 1 ? -1 : 1
      eye = [side * (2.47 - 1.74 * pan), 3.83 - 0.65 * pan, (close ? 8.36 : 8.9) - 0.84 * pan - 1.397]
      aim = [0, 2.591, -1.394]
      carton.position.x = i === 13 || i === 14 ? 1.99 : 1.86
      carton.rotation.y = -0.36
      iris = 0.105
    }
    if (i === 2 || i === 3 || macro || i === 11 || i === 12) {
      carton.position.set(0, 0, 0)
      reader.visible = false
      carton.rotation.y = PI
      if (i === 2) {
        carton.rotation.y = -0.27 + smooth(u * 1.39) * (PI + 0.41)
        eye = [-0.42 + 0.42 * e, 1.5 - 0.44 * e, 5.87 - 2.25 * e]
        aim = [0, 1.39 - 0.43 * e, 0]
      } else if (macro) {
        const x = i === 6 ? 0.11125 : 0.0623
        const dir = i === 6 ? 1 : -1
        eye = [x + dir * (0.106 - 0.049 * pan), 0.98 - 0.084 * pan, 0.747 - 0.078 * pan]
        aim = [x, 0.892, 0.497]
        iris = 0.012
      } else if (i === 11) {
        eye = [-0.318 + pan * 0.653, 0.925, 0.984 + 0.138 * pan]
        aim = [eye[0] * 0.855, 0.86, 0.497]
        iris = 0.012
      } else {
        eye =
          i === 3
            ? [0.32 - 0.59 * pan, 1.18 - 0.28 * pan, 3.68 - 0.31 * pan]
            : [0.073 - 0.101 * pan, 0.88, 3.39 + 0.41 * pan]
        aim = [0, 0.81, 0.496]
        iris = 0.027
      }
    }
    if (i === 4) {
      reader.position.set(0, 0, 0)
      reader.rotation.y = 0
      eye = [-1.76 + pan * 1.84, 1.85 - 0.96 * pan, 5.49 - 2.61 * pan]
      aim = [0, 0.84, 0.39]
      red.position.set(0.03, 0.91, 0.75)
      red.intensity = 0.127
    }
    if (i === 5) {
      reader.position.set(-1.21, 0, 0)
      reader.rotation.y = PI / 2
      carton.position.set(1.215, 0, lerp(-0.43, 0.37, pan))
      carton.rotation.y = PI / 2
      eye = [0.61 - 1.85 * pan, 3.996 - 2.04 * pan, 10.96 - 1.26 * pan]
      aim = [0, 0.985, 0]
      red.position.set(0.561, 0.907, 0)
      red.intensity = 0.34
    }
    if (inside) {
      reader.position.set(0, 0, 0)
      reader.rotation.y = 0
      if (i === 8) {
        eye = [-1.16 + pan * 1.46, 2.13 + pan * 1.714, 5.456 - 2.24 * pan]
        aim = [0, 0.974, 0.034]
      } else {
        eye =
          i === 9
            ? [1.49 - 0.787 * pan, 1.45 - 0.281 * pan, 1.767 - 0.41 * pan]
            : [0.532 - 0.232 * pan, 1.083, 1.24 + 0.22 * pan]
        aim = [0.368, i === 10 ? 0.934 : 0.893, 0.336]
      }
      red.position.set(-0.21, 1.04, -0.032)
      red.intensity = 0.051
      blue.position.set(0.363, 0.931, 0.475)
      blue.intensity = 0.025 + 0.085 * Number(bits[scan(u)] === '0')
      iris = 0.023
    }
    if (i === 15) {
      carton.position.x = 0.215
      carton.rotation.y = -0.63 + 0.56 * pan
      eye = [1.64 - 2.5 * pan, 1.12 + 0.8 * pan, 5.83 - 0.21 * pan]
      aim = [0.221, 1.38, 0.23]
    }
    if (i === 17) {
      carton.rotation.y = PI + smooth(u * 1.15) * (PI - 0.26)
      carton.position.x = 0.314
      eye = [-0.35 + 0.96 * pan, 1.09 + 1.34 * smooth(u * 1.9), 4.22 + 3.34 * pan]
      aim = [0.28 - 0.25 * pan, 1.041 + 0.791 * smooth(u * 1.48), 0.47 - 0.408 * pan]
      iris = 0.019
    }
    if (counter.visible) showPrice(t)
    camera.position.set(...eye)
    camera.lookAt(...aim)
    camera.focus = camera.position.distanceTo(new T.Vector3(...aim))
    camera.updateMatrixWorld()
    return iris
  }

  function text(line: string, x: number, y: number, size: number, color = '#ffce55') {
    out.save()
    out.textAlign = 'center'
    out.textBaseline = 'middle'
    out.font = '900 ' + size + 'px "Helvetica Neue",Arial,sans-serif'
    out.fillStyle = color
    out.shadowColor = '#040916bb'
    out.shadowBlur = (10 * width) / 720
    out.fillText(line, x, y)
    out.restore()
  }
  function tag(line: string, y: number, col = '#ffd268') {
    out.save()
    out.font = 'bold 24px Menlo,monospace'
    out.textAlign = 'center'
    out.textBaseline = 'middle'
    const w = out.measureText(line).width + 45
    out.fillStyle = '#091124ed'
    out.beginPath()
    out.roundRect(360 - w / 2, y - 24, w, 48, 11)
    out.fill()
    out.fillStyle = col
    out.fillText(line, 360, y + 1)
    out.restore()
  }
  function fx(i: number, u: number, t: number) {
    const onLabel = (x: number, y = 0) => local(code, [x, 0.044 + y, 0.006])
    const origin = () => local(node('Leitor'), [0, 0.899, 0.551])
    const cyan = '#4de6ff',
      laser = '#ff121c'
    if (i === 5) {
      const o = origin()
      for (let j = 0; j <= 30; j++) beam(o, onLabel((j / 30 - 0.5) * 0.85), laser, 2, 0.036)
      beam(o, onLabel((((u * 4) % 1) - 0.5) * 0.86), laser, 2)
      beam(onLabel(-0.44), onLabel(0.44), laser, 2)
      dot(o, 28, laser)
    }
    if (i === 6 || i === 7) {
      // O centro passa pelo interior de um espaço largo e depois de uma barra.
      const light = i === 6
      const hit = onLabel((light ? 0.11125 : 0.0623) + (u - 0.5) * 0.004)
      beam(hit, hit.clone().add(new T.Vector3(-0.21, 0.228, 0.048)), laser, 4)
      for (let j = -3; j <= 3; j++) {
        const reflect = hit.clone().add(new T.Vector3(0.094 + j * 0.023, 0.231 - j * 0.019, 0.063))
        beam(hit, reflect, laser, light ? 3 : 1.15, light ? 0.61 : 0.095)
      }
      dot(hit, light ? 53 : 14, laser)
      tag(light ? 'MAIS LUZ' : 'MENOS LUZ', 307, light ? '#ffdb65' : '#ff8266')
    }
    if (i === 8 && u > 0.41) {
      const r = local(node('Leitor'), [-0.153, 0.897, 0.086])
      const a = local(node('Leitor'), [-0.25, 0.899, -0.038])
      const b = local(node('Leitor'), [0.204 * sin(t * 8), 0.899, 0.667])
      beam(a, r, laser, 1.7)
      beam(r, b, laser, 2)
      dot(r, 19, laser)
    }
    if (i === 9 || i === 10) {
      const hit = local(sensor, [0, 0, 0.218])
      const f = bits[scan(u)] === '0' ? 1 : 0.14
      beam(hit, hit.clone().add(new T.Vector3(-0.27, 0.375, 0.315)), laser, 3, f)
      dot(hit, 16 + 37 * f, laser)
      if (i === 10) {
        out.fillStyle = '#07112ade'
        out.beginPath()
        out.roundRect(78, 230, 564, 202, 20)
        out.fill()
        text('SINAL DO SENSOR', 360, 269, 24, cyan)
        out.beginPath()
        out.strokeStyle = cyan
        out.lineWidth = 4
        for (let b = 0; b < 44; b++) {
          const v = bits[(b + scan(u) + 95 - 43) % 95] === '0' ? 309 : 395
          out.lineTo(99 + b * 11.9, v)
          out.lineTo(99 + (b + 1) * 11.9, v)
        }
        out.stroke()
      }
    }
    if (i === 11) {
      const lo = onLabel(-0.42),
        hi = onLabel(0.42)
      beam(lo, hi, laser, 2.2, 0.8)
      dot(onLabel(-0.276 + 0.552 * smooth(u)), 34, laser)
    }
    if (i === 12) {
      const f = clamp(u * 2)
      if (f < 1) {
        const p = onLabel(-0.42 + 0.84 * f)
        beam(
          p.clone().add(new T.Vector3(0, -0.23, 0)),
          p.clone().add(new T.Vector3(0, 0.23, 0)),
          laser,
          2.4,
        )
      }
      tag('EAN-13    ' + gtin.slice(0, Math.ceil(f * 13)).padEnd(13, '·'), 299, cyan)
    }
  }

  function frame(n: number, subtitles = true) {
    if (n < 0 || n >= frames) throw Error('Quadro fora do episódio')
    const t = n / fps,
      i = shots.findLastIndex(s => s.start <= t)
    const start = shots[i].start,
      end = shots[i + 1]?.start ?? seconds
    const look = { ...documentary, shutter: 0.34 }
    let iris = 0
    exposure(n, Math.ceil(start * fps), Math.ceil(end * fps) - 1, look).forEach((f, index) => {
      iris = pose(i, f / fps, clamp((f / fps - start) / (end - start)))
      optics.sample(scene, camera, index, look)
    })
    optics.finish(camera, look, iris)
    out.save()
    out.scale(width / 720, height / 1280)
    out.drawImage(renderer.domElement, 0, 0, 720, 1280)
    fx(i, (t - start) / (end - start), t)
    if (subtitles) {
      const cue = captions.find(c => c.start <= t && t < c.end)
      if (cue) {
        const shade = out.createLinearGradient(0, 779, 0, 1230)
        shade.addColorStop(0, '#05071700')
        shade.addColorStop(0.43, '#050717b2')
        shade.addColorStop(1, '#05071763')
        out.fillStyle = shade
        out.fillRect(0, 779, 720, 501)
        const lines = cue.text.split('|')
        const appears = smooth((t - cue.start + 0.03) * 9)
        out.translate(0, 11 * (1 - appears))
        for (const [j, line] of lines.entries()) {
          let size = 48
          out.font = '900 48px "Helvetica Neue",Arial,sans-serif'
          size = Math.min(size, (48 * 560) / out.measureText(line).width)
          const y = 964 + 53 * (j - (lines.length - 1) * 0.5)
          const accent =
            /(R\$|preço|luz|sinal|barras|igual|noventa|sistema|mesma|produto|menos|promoção|número)/i.test(
              line,
            )
          text(line, 342, y, size, accent ? '#ffdc56' : '#ffffff')
        }
      }
    }
    const dark = smooth((t - 40.38) / 0.59)
    if (dark) {
      out.fillStyle = 'rgba(3,6,15,' + dark + ')'
      out.fillRect(0, 0, 720, 1280)
    }
    out.restore()
    return out.canvas.toDataURL('image/jpeg', 0.95)
  }
  return { frame }
}
