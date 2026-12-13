import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { v } from './animation/motion.ts'

export type Paint = string | T.Material
export const paint = (color: string, roughness = 0.62, metalness = 0) =>
  new T.MeshStandardMaterial({ color, roughness, metalness })
export function group(parent: T.Object3D, x = 0, y = 0, z = 0, name = '') {
  const g = new T.Group()
  parent.add(g)
  g.position.set(x, y, z)
  g.name = name
  return g
}
export function mesh(parent: T.Object3D, shape: T.BufferGeometry, c: Paint, x = 0, y = 0, z = 0) {
  const m = new T.Mesh(shape, typeof c === 'string' ? paint(c) : c)
  m.castShadow = m.receiveShadow = true
  parent.add(m)
  m.position.set(x, y, z)
  return m
}
export function box(
  p: T.Object3D,
  c: Paint,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  d: number,
  r = 0,
) {
  return mesh(p, r ? new RoundedBoxGeometry(w, h, d, 2, r) : new T.BoxGeometry(w, h, d), c, x, y, z)
}
export function egg(
  p: T.Object3D,
  c: Paint,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  d: number,
) {
  const a = mesh(p, new T.SphereGeometry(1, 20, 14), c, x, y, z)
  a.scale.set(w, h, d)
  return a
}
export const drum = (
  p: T.Object3D,
  c: Paint,
  x: number,
  y: number,
  z: number,
  r: number,
  h: number,
  r2 = r,
) => mesh(p, new T.CylinderGeometry(r, r2, h, 32), c, x, y, z)
export function rod(p: T.Object3D, c: Paint, a: T.Vector3, b: T.Vector3, r: number, top = r) {
  const mid = a.clone().lerp(b, 0.5)
  const m = drum(p, c, mid.x, mid.y, mid.z, top, a.distanceTo(b), r)
  point(m, a, b)
  return m
}
export function point(m: T.Object3D, a: T.Vector3, b: T.Vector3) {
  m.position.copy(a).lerp(b, 0.5)
  m.quaternion.setFromUnitVectors(v(0, 1), b.clone().sub(a).normalize())
}
export function wire(p: T.Object3D, c: Paint, points: T.Vector3[], r: number) {
  return mesh(
    p,
    new T.TubeGeometry(new T.CatmullRomCurve3(points), Math.max(18, points.length * 3), r, 8),
    c,
  )
}
// Anéis elípticos com inclinação e dobras suaves.
export function form(p: T.Object3D, c: Paint, rows: [number, number, number, number?][], fold = 0) {
  const pos: number[] = [],
    idx: number[] = [],
    uv: number[] = []
  const N = 36
  for (const [j, [y, w, d, z = 0]] of rows.entries()) {
    for (let i = 0; i <= N; i++) {
      const a = (i * 2 * Math.PI) / N
      const f = fold * Math.sin(5 * a + j * 1.37) * Math.sin((j * Math.PI) / (rows.length - 1))
      pos.push(Math.sin(a) * (w + f), y + f, Math.cos(a) * (d + f) + z)
      uv.push(i / N, j / (rows.length - 1))
      const k = j * (N + 1) + i
      if (j && i < N) idx.push(k - N - 1, k - N, k, k - N, k + 1, k)
    }
  }
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  geo.setIndex(idx)
  geo.computeVertexNormals()
  const normals = geo.getAttribute('normal')
  rows.forEach((_, j) => {
    const k = j * (N + 1)
    const n = v()
      .fromBufferAttribute(normals, k)
      .add(v().fromBufferAttribute(normals, k + N))
      .normalize()
    normals.setXYZ(k, n.x, n.y, n.z)
    normals.setXYZ(k + N, n.x, n.y, n.z)
  })
  return mesh(p, geo, c)
}
export function dispose(root: T.Object3D) {
  const objects = new Set<T.BufferGeometry | T.Material | T.Texture>()
  root.traverse(o => {
    if (o instanceof T.Light) o.dispose()
    if (o instanceof T.InstancedMesh) o.dispose()
    if (!(o instanceof T.Mesh || o instanceof T.Line || o instanceof T.Points || o instanceof T.Sprite)) return
    // Sprites compartilham a geometria interna do Three.js entre cenas.
    if (!(o instanceof T.Sprite)) objects.add(o.geometry)
    for (const m of Array.isArray(o.material) ? o.material : [o.material]) {
      objects.add(m)
      for (const val of Object.values(m)) if (val instanceof T.Texture) objects.add(val)
    }
  })
  objects.forEach(x => x.dispose())
}
