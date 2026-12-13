import * as T from 'three'
import { v } from '../../engine/animation/motion.ts'
import { box, drum, group, mesh, paint, rod, wire } from '../../engine/shapes.ts'
import { grain, glow, light, lit, shade, texture } from '../environments/kit.ts'

export const railZ = (x: number) =>
  3.37 * Math.sqrt(Math.max(0.001, 1 - Math.pow(Math.abs(x) / 14, x > 0 ? 2.28 : 3.7)))
export const deckY = 2.16
const rise = (x: number) => 0.44 * (x / 14) ** 4
const rope = '#392d27',
  iron = '#334043',
  oak = '#794731',
  gold = '#d3914b'
export function barrel(parent: T.Object3D, x: number, y: number, z: number) {
  const p = group(parent, x, y, z)
  const body = mesh(
    p,
    new T.LatheGeometry(
      [
        [-0.47, 0.297],
        [-0.22, 0.348],
        [0, 0.36],
        [0.22, 0.348],
        [0.47, 0.297],
      ].map(([a, b]) => new T.Vector2(b, a)),
      32,
    ),
    grain('#946044', true),
    0,
    0.47,
  )
  body.material.side = T.DoubleSide
  for (const a of [-0.39, -0.23, 0.23, 0.39])
    drum(p, iron, 0, 0.47 + a, 0, Math.abs(a) > 0.3 ? 0.329 : 0.36, 0.048)
  drum(p, oak, 0, 0.94, 0, 0.298, 0.024)
  return p
}
export function lantern(p: T.Object3D, x: number, y: number, z: number) {
  const frame = group(p, x, y, z)
  for (const i of [0, 0.36]) drum(frame, iron, 0, i + 0.026, 0, 0.15, 0.05)
  drum(frame, lit('#ffeab1'), 0, 0.21, 0, 0.117, 0.316)
  for (const s of [-1, 1])
    for (const k of [-1, 1]) drum(frame, iron, 0.092 * s, 0.21, 0.092 * k, 0.013, 0.32)
  drum(frame, gold, 0, 0.445, 0, 0.057, 0.081, 0.143)
  mesh(frame, new T.TorusGeometry(0.066, 0.011, 7, 21), iron, 0, 0.538)
  glow(frame, 0, 0.21, 0.1, 2.5, '#ff8f27')
  light(frame, '#ff913c', 2.5, 0.25, 0.24, 0.14, 3.2)
}
function cloth(corners: T.Vector3[], bow: T.Vector3, cream: T.MeshStandardMaterial) {
  const [a, b, c, d] = corners,
    plane = new T.PlaneGeometry(1, 1, 32, 22),
    pos = plane.attributes.position
  for (let i = 0; i < pos.count; i++) {
    const u = (i % 33) / 32,
      t = Math.floor(i / 33) / 22
    const point = a.clone().lerp(b, u).lerp(c.clone().lerp(d, u), t)
    point.addScaledVector(bow, Math.sin(t * Math.PI) * Math.sin(u * Math.PI) + 0.024 * Math.sin(33 * u) * t)
    point.y += t * (0.36 * Math.abs(2 * u - 1) ** 2 - 0.18)
    pos.setXYZ(i, ...point.toArray())
  }
  plane.computeVertexNormals()
  return new T.Mesh(plane, cream)
}
function helm(ship: T.Group) {
  const p = group(ship, -9.4, deckY, 0)
  const wheel = group(p, 0, 1.04, 0)
  wheel.rotation.y = Math.PI / 2
  box(p, oak, 0.25, 0.541, 0, 0.32, 1.082, 0.33, 0.032)
  rod(p, iron, v(-0.14, 1.04), v(0.46, 1.04), 0.123)
  for (const [r, t] of [
    [0.56, 0.061],
    [0.16, 0.037],
    [0.63, 0.009],
  ]) {
    mesh(wheel, new T.TorusGeometry(r, t, 12, 72), t < 0.04 ? gold : oak)
  }
  for (let j = 0; j < 10; j++) {
    const a = (j * Math.PI) / 5,
      pos = (s: number) => v(s * Math.cos(a), s * Math.sin(a))
    rod(wheel, oak, pos(0.136), pos(0.81), 0.035, 0.028)
    rod(wheel, gold, pos(0.48), pos(0.52), 0.047)
    rod(wheel, oak, pos(0.68), pos(0.85), 0.047, 0.033)
  }
  rod(p, gold, v(-0.168, 1.04), v(-0.118, 1.04), 0.145)
  lantern(p, 0.25, 1.1, 0)
  return wheel
}
// O eixo X aponta para a proa. Convés e casco usam as mesmas seções transversais.
export function brigantine(trim: T.MeshStandardMaterial) {
  const ship = new T.Group()
  const plank = grain('#75432d', true)
  const hull = grain('#352b2b', true)
  const stripe = paint('#ead3a0')
  const levels = [
    [-2.1, 0.22],
    [-1, 0.66],
    [0.12, 0.88],
    [0.19, 0.89],
    [1.64, 0.99],
    [1.88, 1],
    [deckY, 1],
    [deckY + 0.6, 1],
    [deckY + 0.68, 1],
  ]
  const parts = [hull, hull, trim, hull, stripe, hull, trim, paint(gold, 0.31, 0.62)]
  for (const side of [-1, 1]) {
    for (let k = 0; k < parts.length; k++) {
      const strip = new T.PlaneGeometry(1, 1, 72, 1)
      for (let j = 0; j < 2; j++)
        for (let i = 0; i <= 72; i++) {
          const x = (i / 72) * 28 - 14,
            [y, f] = levels[k + j]
          strip.attributes.position.setXYZ(
            i + j * 73,
            x * (1 - 0.044 * Math.max(0, 1.72 - y)),
            y + rise(x),
            side * f * railZ(x),
          )
        }
      strip.computeVertexNormals()
      parts[k].side = T.DoubleSide
      mesh(ship, strip, parts[k])
    }
    for (const x of [-11, -9.5, -8, -6.5, -5, -3.5, -2, -0.5, 1, 2.5, 4, 5.5, 7, 8.5, 10, 11.5]) {
      const hole = group(ship, x, 1.33 + rise(x), railZ(x) * 0.991 * side)
      hole.rotation.y = side * (railZ(x - 0.1) - railZ(x + 0.1)) * 5
      mesh(hole, new T.TorusGeometry(0.125, 0.028, 8, 16), gold)
      drum(hole, iron, 0, 0, 0, 0.113, 0.042).rotation.x = Math.PI / 2
    }
    const rail = (x: number, h: number) => v(x, deckY + rise(x) + h, railZ(x) * side)
    wire(
      ship,
      oak,
      Array.from({ length: 41 }, (_, i) => rail(-14 + 0.7 * i, 0.96)),
      0.079,
    )
    for (let i = -13; i <= 13; i++) rod(ship, oak, rail(i, 0.63), rail(i, 0.96), 0.041)
  }
  const deck = new T.PlaneGeometry(1, 1, 72, 1)
  for (let j = 0; j < 2; j++)
    for (let i = 0; i <= 72; i++) {
      const x = (i / 72) * 28 - 14
      deck.attributes.position.setXYZ(i + 73 * j, x, deckY, (j * 2 - 1) * railZ(x))
    }
  deck.computeVertexNormals()
  plank.side = T.DoubleSide
  plank.map!.repeat.set(6, 2)
  mesh(ship, deck, plank)
  for (let z = -3.2; z <= 3.2; z += 0.185) {
    const end = (a: number) => 14 * Math.pow(1 - (z / 3.37) ** 2, 1 / a)
    const l = end(3.7),
      r = end(2.28)
    box(ship, rope, (r - l) / 2, deckY + 0.002, z, l + r, 0.005, 0.012)
  }
  const sails: T.Mesh[] = []
  const hoist = (corners: T.Vector3[], bow: T.Vector3) => {
    const sail = cloth(corners, bow, cream)
    ship.add(sail)
    sails.push(sail)
  }
  const cream = paint('#ddc9a2')
  cream.side = T.DoubleSide
  cream.map = texture(
    256,
    256,
    (x, y) =>
      Math.floor(
        (x % 32 < 2 || y < 4 || y > 251 ? 154 : 224) +
          Math.sin(x * 2 + y * 0.2) * 8 +
          18 * Math.sin(x * 0.16),
      ) * 0x010101,
  )
  const rig = (a: T.Vector3, b: T.Vector3, r = 0.025) => rod(ship, rope, a, b, r)
  for (const x of [-5, 5]) {
    const mast = (h: number) => v(x, h, 0)
    rod(ship, oak, mast(deckY), mast(19), 0.27, 0.104)
    for (const h of [2.4, 3.3, 6, 9.6, 12, 15, 18.5]) drum(ship, iron, x, h, 0, 0.31 - h * 0.009, 0.17)
    drum(ship, oak, x, 12.1, 0, 0.78, 0.21, 0.47)
    for (const s of [-1, 1]) {
      const a = v(x - 1.61, 2.8, s * railZ(x - 1.61)),
        b = v(x + 0.36, 2.8, s * railZ(x + 0.36))
      for (let i = 0; i <= 4; i++) rig(a.clone().lerp(b, i / 4), mast(12.1), 0.029)
      for (let h = 0.035; h <= 0.86; h += 0.045) {
        const left = a.clone().lerp(mast(12.1), h),
          right = b.clone().lerp(mast(12.1), h)
        wire(ship, rope, [left, left.clone().lerp(right, 0.5).add(v(0, -0.035)), right], 0.014)
      }
      rig(a, mast(17.94))
    }
    shade(ship, x, 0, 2.8, 2.8, deckY + 0.01)
  }
  for (const [y, w, bottom] of [
    [17.5, 4.26, 13.6],
    [13.3, 5.63, 8.4],
    [8.2, 6, 7.45],
  ]) {
    const corner = (s: number, h: number) => v(5 + s * w * 0.42, h, s * w)
    rod(ship, oak, corner(-1.15, y), corner(1.15, y), 0.088)
    hoist([corner(-1, y), corner(1, y), corner(-1.08, bottom), corner(1.08, bottom)], v(1.25, 0, -0.52))
    for (const s of [-1, 1]) {
      rig(corner(s * 1.15, y), v(5, y + 1.42), 0.025)
      rig(corner(s * 1.08, bottom), v(2, 2.78, s * 3.1), 0.018)
    }
  }
  const a = v(-5.16, 13.68),
    b = v(-11.1, 15.32, 0.72),
    c = v(-5.16, 5.1),
    d = v(-13, 4.8, 1.15)
  hoist([a, b, c, d], v(0.31, 0, 1.28))
  rod(ship, oak, a, b, 0.106)
  rod(ship, oak, c, d, 0.128)
  rig(b, v(-5, 18.7))
  rig(d, v(-5, 16.2))
  rig(v(-5, 18.3), v(5, 17.9))
  rig(v(-5, 18.3), v(5, 10.4))
  const tip = v(19, 4.38)
  rod(ship, oak, v(11, 2.5), tip, 0.24, 0.096)
  rig(tip, v(13.7, 0.95))
  rig(tip, v(5, 18.6))
  hoist([v(5.35, 17.6), v(5.6, 17.6), v(9.1, 5.63), v(17.9, 5.06)], v(0.1, 0, 1.55))
  for (const s of [-1, 1]) rig(v(-5, 17.8), v(-11, 2.94, s * 2.1))
  const wheel = helm(ship)
  box(ship, trim, 0, 2.39, 0, 4.4, 0.46, 2.28, 0.03)
  for (let j = -5; j <= 5; j++) box(ship, plank, 0, 2.654, j * 0.204, 4.46, 0.1, 0.198, 0.01)
  for (const s of [-1, 1]) {
    box(ship, iron, s * 1.35, 2.72, 0, 0.144, 0.062, 2.28)
    for (let j = 0; j < 2; j++) barrel(ship, -7.16 + j * 0.74, deckY, s * 2.33)
  }
  lantern(ship, 1.79, 2.71, 0.726)
  box(ship, oak, 12.22, deckY + 0.35, 0, 0.28, 0.7, 0.28)
  lantern(ship, 12.22, deckY + 0.7, 0)
  const original = sails.map(s => s.geometry.attributes.position.array.slice())
  function wind(t: number) {
    sails.forEach((s, i) => {
      const p = s.geometry.attributes.position
      for (let k = 0; k < p.count; k++) {
        const u = (k % 33) / 32,
          h = Math.floor(k / 33) / 22
        const billow =
          (0.146 * Math.sin(t * 2.54 + i * 2 + h * 3) + 0.042 * Math.sin(t * 4 + u * 13 + h * 4)) *
          Math.sin(Math.PI * u) *
          h
        const axis = i < 3 ? 0 : 2
        p.setComponent(k, axis, original[i][3 * k + axis] + billow)
      }
      p.needsUpdate = true
      s.geometry.computeVertexNormals()
    })
  }
  return { ship, wheel, wind }
}
