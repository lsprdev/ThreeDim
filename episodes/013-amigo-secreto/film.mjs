import { lens, documentary } from './lens.js'
import * as T from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { actor, smooth } from './ator.mjs'
import { arte } from './arte.mjs'
const { sin, cos, PI } = Math
export async function film(w, h, voice) {
  const r = new T.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true })
  r.setSize(w, h, false)
  r.shadowMap.enabled = true
  r.shadowMap.type = T.PCFShadowMap
  const glass = lens(r, w, h),
    look = { ...documentary, temporal: false, shutter: 0, shafts: false }
  const sc = new T.Scene(),
    cam = new T.PerspectiveCamera(34, 9 / 16, 0.01, 24),
    loader = new GLTFLoader()
  sc.background = new T.Color(0x213034)
  const hemi = new T.HemisphereLight(0xf0f4ff, 0xedc9ce, 1.01)
  const key = new T.DirectionalLight(0xfff1dd, 1.96)
  key.position.set(-2.1, 3.9, 3.7)
  key.target.position.set(0, 1.25, 0)
  key.castShadow = true
  key.shadow.mapSize.set(1536, 1536)
  Object.assign(key.shadow.camera, { left: -1.64, right: 1.64, bottom: -1.72, top: 1.72, near: 0.1, far: 11 })
  key.shadow.camera.updateProjectionMatrix()
  key.shadow.normalBias = 0.002
  key.shadow.bias = -0.0003
  const rim = new T.DirectionalLight(0xffab65, 2.8)
  rim.position.set(1.8, 2.1, -2.6)
  const spot = new T.PointLight(0xffb05f, 2, 3)
  spot.position.set(0.5, 1.82, -0.55)
  const fill = new T.DirectionalLight(0xb4dbff, 0.72)
  fill.position.set(3, 1, 2)
  sc.add(hemi, key, key.target, rim, spot, fill)
  const [l, c, casa, hall, sacola, tablet] = await Promise.all(
    ['Lia', 'Caio', 'Casa', 'Hall', 'Sacola', 'Tablet'].map(
      async (n) => (await loader.loadAsync('/' + n + '.glb')).scene,
    ),
  )
  sc.add(l, c, casa, hall, sacola, tablet)
  const L = actor(l, true),
    C = actor(c, false)
  for (const o of [casa, hall, sacola, tablet])
    o.traverse((m) => {
      if (m.isMesh) {
        m.receiveShadow = true
        m.castShadow = !m.material.name.endsWith('/l')
      }
    })
  const out = document.createElement('canvas')
  out.width = w
  out.height = h
  const g = out.getContext('2d'),
    ui = await arte(tablet, g, w, h)
  return (n) => {
    const t = n / 30,
      isL =
        t < 2.6 ||
        (t >= 3.2 && t < 4.7) ||
        (t >= 5.92 && t < 6.9) ||
        (t >= 9.2 && t < 16.9) ||
        (t >= 19.5 && t < 26) ||
        (t >= 29.4 && t < 31.5)
    const insert = (t >= 11.64 && t < 15.35) || (t >= 19.5 && t < 26)
    casa.visible = isL
    hall.visible = !isL
    l.visible = isL && !insert
    c.visible = !isL
    sacola.visible = !isL
    tablet.visible = insert
    const speaking = isL ? !(t >= 5.92 && t < 6.9) : !((t >= 16.9 && t < 18) || (t >= 31.5 && t < 32.4))
    let v = speaking ? (voice[n - 1] || 0) * 0.24 + (voice[n] || 0) * 0.47 + (voice[n + 1] || 0) * 0.29 : 0
    const a = isL ? L : C
    a.pose(t, v, sacola)
    let x = isL ? -0.117 : 0.106,
      y = a.eye + 0.03,
      z = 1.27,
      aim = a.eye - 0.085,
      tx = 0
    if (t < 2.6) {
      z = 1.38 - 0.25 * smooth(0, 1.6, t)
      x = -0.11 + (0.11 * t) / 2.6
    } else if (t < 3.2) z = 1.05
    else if (t < 4.7) {
      z = 1.47 - 0.18 * (t - 3.2)
      x = 0.08
    } else if (t < 5.92) {
      x = -0.16
      z = 1.4
    } else if (t < 6.9) {
      z = 1.014
      aim = a.eye - 0.108
    } else if (t < 9.2) {
      z = 1.73 - 0.13 * (t - 6.9)
      x = -0.19
    } else if (t < 11.64) {
      x = 0.18
      z = t < 10.14 ? 1.11 : 1.61
    } else if (t < 16.9) {
      x = -0.2
      z = 1.32 - 0.17 * (t - 15.35)
    } else if (t < 18) {
      x = 0.1
      z = 1.6
    } else if (t < 19.5) {
      x = -0.05
      z = 1.16
    } else if (t < 29.4) {
      z = t < 27.9 ? 1.53 : 1.11
      x = 0.16
    } else if (t < 31.5) {
      z = 1.3 - 0.15 * (t - 29.4)
      x = -0.095
    } else if (t < 32.4) {
      x = -0.38
      aim = 0.93
      tx = 0.08
      y = 1.29
      z = 3.56 + 0.19 * smooth(31.5, 31.95, t)
    } else {
      x = 0.01
      aim = 1.34
      y = 1.55
      z = t < 33.7 ? 1.94 : 2.24 + 0.19 * (t - 33.7)
    }
    if (insert) {
      const sponsor = t > 18
      tablet.position.set(0, 1.159, 0.48)
      tablet.rotation.set(-0.12, 0, 0)
      x = 0.069 * cos(t * 1.71)
      y = 1.3
      aim = 1.128
      tx = 0
      z = 0.48 + (sponsor ? (t < 21.95 ? 0.99 : t < 24.85 ? 0.92 : 0.98) : 0.927) + 0.024 * cos(t * 1.86)
      ui.screen(t)
    }
    const trava = hall.getObjectByName('Macaneta')
    const detalhe = t >= 31.5 && t < 31.77
    if (trava) trava.rotation.z = -0.36 * Math.sin(PI * smooth(31.5, 31.78, t))
    if (detalhe) {
      c.visible = false
      sacola.visible = false
      x = -0.57
      y = 1.116
      z = -1.014
      aim = 1.048
      tx = -0.34
    }
    cam.position.set(x + 0.01 * sin(t * 2), y + 0.007 * cos(t * 2.35), z)
    cam.lookAt(tx, aim, detalhe ? -1.66 : insert ? 0.48 : 0)
    cam.rotateZ(0.008 * sin(t * 3.3))
    hall.rotation.y = t < 31.5 ? -1.14 : 0
    cam.focus = cam.position.distanceTo(new T.Vector3(tx, aim, detalhe ? -1.66 : insert ? 0.49 : 0.026))
    glass.sample(sc, cam, 0, look)
    glass.finish(cam, look, insert ? 0.008 : t >= 31.5 && t < 32.4 ? 0.006 : 0.022)
    g.drawImage(r.domElement, 0, 0)
    ui.text(t)
    return out.toDataURL('image/jpeg', 0.952)
  }
}
