import { atmosphere, type Look } from '../../engine/lighting/atmosphere.ts'
import * as T from 'three'
import { box, drum, egg, group, mesh, paint, type Paint } from '../../engine/shapes.ts'
import { v } from '../../engine/animation/motion.ts'

export type CameraView = {
  label: string
  eye: T.Vector3
  target: T.Vector3
  fov: number
  portrait: number
}
export type Environment = {
  scene: T.Scene
  views: CameraView[]
  cameraBounds: T.Box3
  contacts: Record<string, T.Vector3>
  path: [T.Vector3, T.Vector3]
  lighting: (index: number) => void
  style: (look: Look) => void
  animate: (t: number) => void
  anchor?: T.Object3D
}
export function environment(sky: string, density: number, keyPosition: T.Vector3, span: number) {
  const scene = new T.Scene()
  scene.background = new T.Color(sky)
  scene.fog = new T.FogExp2(sky, density)
  const ambient = new T.HemisphereLight('#adccff', '#806352')
  const key = new T.DirectionalLight()
  key.position.copy(keyPosition)
  key.castShadow = true
  Object.assign(key.shadow.camera, {
    left: -span,
    right: span,
    top: span,
    bottom: -span,
    near: 0.1,
    far: 45,
  })
  key.shadow.camera.updateProjectionMatrix()
  key.shadow.mapSize.set(1024, 1024)
  key.shadow.bias = -0.0003
  key.shadow.normalBias = span * 0.0015
  scene.add(ambient, key, key.target)
  return atmosphere(scene, ambient, key)
}

export const lit = (color: string) => new T.MeshBasicMaterial({ color, toneMapped: false })
export const ink = '#1b2433'
export const walnut = '#794735'
export const brass = '#c18d53'
export function light(
  p: T.Object3D,
  color: string,
  power: number,
  x: number,
  y: number,
  z: number,
  range: number,
) {
  const bulb = new T.PointLight(color, power, range, 2)
  bulb.position.set(x, y, z)
  p.add(bulb)
}
export function random(seed: number) {
  return () => (seed = (seed * 16807) % 2147483647) / 2147483647
}

// Texturas deterministas geradas localmente, inclusive nos testes sem navegador.
export function texture(width: number, height: number, pixel: (x: number, y: number) => number) {
  const rgba = new Uint8Array(width * height * 4)
  for (let y = 0; y < height; y++)
    for (let x = 0; x < width; x++) {
      const c = pixel(x, y)
      const i = 4 * (x + y * width)
      rgba[i] = c >> 16
      rgba[i + 1] = c >> 8
      rgba[i + 2] = c
      rgba[i + 3] = 255
    }
  const map = new T.DataTexture(rgba, width, height)
  map.colorSpace = T.SRGBColorSpace
  map.magFilter = T.LinearFilter
  map.minFilter = T.LinearMipmapLinearFilter
  map.generateMipmaps = true
  map.needsUpdate = true
  return map
}
export function grain(tint: string, wood = false) {
  const mat = paint(tint)
  const rand = random(77)
  mat.map = texture(256, 256, (x, y) => {
    const streak = wood ? 20 * Math.sin(y * 1.7 + Math.sin(x * 0.08) + Math.cos(y * 0.15)) : 0
    return Math.floor(205 + rand() * 29 + streak) * 0x010101
  })
  mat.map.wrapS = mat.map.wrapT = T.RepeatWrapping
  mat.map.repeat.set(3, 3)
  return mat
}
function falloff(power: number) {
  return texture(64, 64, (x, y) => {
    const d = Math.hypot(x - 31.5, y - 31.5) / 32
    return Math.round(255 * Math.max(0, 1 - d) ** power) * 0x010101
  })
}
export function glow(p: T.Object3D, x: number, y: number, z: number, size: number, color: string) {
  const sprite = new T.Sprite(
    new T.SpriteMaterial({
      map: falloff(3),
      fog: false,
      color,
      transparent: true,
      opacity: 0.56,
      depthWrite: false,
      blending: T.AdditiveBlending,
      toneMapped: false,
    }),
  )
  sprite.position.set(x, y, z)
  sprite.scale.setScalar(size)
  p.add(sprite)
}
export function shade(p: T.Object3D, x: number, z: number, w: number, d: number, y = 0.003) {
  const mat = new T.MeshBasicMaterial({
    alphaMap: falloff(0.7),
    color: 0x01020a,
    transparent: true,
    depthWrite: false,
    opacity: 0.86,
  })
  const plane = mesh(p, new T.PlaneGeometry(w, d), mat, x, y, z)
  plane.rotation.x = -Math.PI / 2
  plane.castShadow = false
  plane.userData.contactShade = true
}

// Fileiras de janelas, teclas e ripas compartilham uma única chamada de desenho.
export function repeatBox(
  parent: T.Object3D,
  material: T.Material,
  size: T.Vector3,
  positions: T.Vector3[],
) {
  const batch = new T.InstancedMesh(new T.BoxGeometry(size.x, size.y, size.z), material, positions.length)
  const m = new T.Matrix4()
  positions.forEach((point, i) => batch.setMatrixAt(i, m.makeTranslation(point.x, point.y, point.z)))
  batch.receiveShadow = true
  parent.add(batch)
  return batch
}
export function sky(p: T.Object3D, z: number, top: number, bottom: number) {
  const map = texture(4, 256, (_, y) =>
    new T.Color(bottom).lerp(new T.Color(top), Math.min(1, y / 200)).getHex(),
  )
  const dome = mesh(
    p,
    new T.PlaneGeometry(85, 32),
    new T.MeshBasicMaterial({ map, toneMapped: false }),
    0,
    10,
    z,
  )
  dome.castShadow = false
  return dome.material as T.MeshBasicMaterial
}
export function skyline(p: T.Object3D, z: number) {
  const skyMaterial = sky(p, z - 7, 0x071932, 0xcc879b)
  const rand = random(392)
  const windows = [lit('#f6b586'), lit('#63a5ed'), lit('#366093')]
  const rows: T.Vector3[][] = [[], [], []]
  for (let i = -15; i <= 15; i++) {
    const x = i * 1.56,
      height = 1 + rand() * 6,
      depth = z - rand() * 4
    box(p, ink, x, height - 6, depth, 1.48, 12, 1.4)
    for (let j = 0; j < 16; j++)
      for (let k = -2; k < 3; k++) {
        if (rand() < 0.54) continue
        rows[Math.floor(rand() * 3)].push(v(x + 0.255 * k, height - 0.21 - j * 0.41, depth + 0.71))
      }
  }
  rows.forEach((points, i) => repeatBox(p, windows[i], v(0.174, 0.127, 0.014), points))
  return skyMaterial
}
export function plant(p: T.Object3D, x: number, y: number, z: number, s: number) {
  const pot = group(p, x, y, z)
  pot.scale.setScalar(s)
  drum(pot, '#95725d', 0, 0.115, 0, 0.15, 0.23, 0.11)
  drum(pot, '#301d13', 0, 0.232, 0, 0.137, 0.012)
  for (let i = 0; i < 12; i++) {
    const leaf = group(pot, 0, 0.2, 0)
    leaf.rotation.y = i * 2.4
    leaf.rotation.z = i * 0.102
    egg(leaf, i % 2 ? '#427961' : '#265e4a', 0, 0.245, 0, 0.046, 0.26 + (i % 3) * 0.04, 0.025)
  }
}
export function lamp(p: T.Object3D, x: number, y: number, z: number) {
  drum(p, ink, x, y + 0.019, z, 0.138, 0.038)
  drum(p, brass, x, y + 0.238, z, 0.016, 0.437)
  drum(p, lit('#ffce8a'), x, y + 0.492, z, 0.155, 0.293, 0.216)
  light(p, '#ff873b', 1.55, x, y + 0.39, z + 0.05, 2.65)
  glow(p, x, y + 0.49, z + 0.21, 1.6, '#ff8835')
}
export function legs(p: T.Object3D, c: Paint, w: number, d: number, h: number) {
  for (const i of [-1, 1])
    for (const k of [-1, 1]) box(p, c, i * (w / 2 - 0.064), h / 2, k * (d / 2 - 0.064), 0.058, h, 0.058)
}
