import { createRequire } from 'node:module'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { hash, type Episode, type Shot, type Vec } from './timeline.ts'

type LegacyRow = [number, number, number, number, Vec, Vec, Vec, Vec, number]
type Draw = (shot: { key: string; id: number }, t: number, u: number) => { plan: number; list: number[][] }
const documentaries = new WeakMap<object, Draw>()
const uint = (n: number) => {
  const b = Buffer.alloc(4)
  b.writeUInt32LE(n)
  return b
}
const floats = (xs: Float32Array) => Buffer.from(xs.buffer, xs.byteOffset, xs.byteLength)

export function rockstar(root: string): Episode {
  const dir = join(root, 'episodes/001-rockstar')
  const src = join(dir, 'producao')
  const read = (f: string) => readFileSync(join(src, f), 'utf8')
  const load = createRequire(join(src, 'mundo.cjs'))
  const T = load('./vendor/three.js')
  const world = load('./mundo.cjs')
  // Inicializar uma única vez, pois documentary registra malhas no módulo legado.
  const doc: Draw = documentaries.get(world) ?? world.documentary()
  documentaries.set(world, doc)
  const rows: LegacyRow[] = JSON.parse(readFileSync(join(dir, 'reels/planos.json'), 'utf8'))
  const ids = ['mascara', 'fachada', 'quarto', 'corredor', 'retorno']
  if (rows.length !== ids.length || Number(T.REVISION) !== 94)
    throw Error('Referência Rockstar incompatível')
  const shots: Shot[] = rows.map(([a, b, t0, t1, e0, e1, p0, p1, fov], i) => ({
    id: ids[i],
    from: a / 30,
    until: b / 30,
    source: [t0, t1],
    scene: ids[i] === 'corredor' ? 'hall' : 'opening',
    seed: ids[i] === 'corredor' ? 37 : 3,
    camera: { eye: [e0, e1], target: [p0, p1], fov },
  }))
  const common = [
    'mundo.cjs',
    'mascara.cjs',
    'vendor/three.js',
    'scene.vert',
    'scene.frag',
    'lens.vert',
    'filme/cenas.cjs',
  ]
  const digest = (extra: string[]) => hash([...common, ...extra].map(f => hash(read(f))).join(''))
  const hall = digest([
    'filme/luz.frag',
    'filme/lente.frag',
    'filme/sequencias.cjs',
    'filme/lugares.cjs',
    'filme/hotel.cjs',
  ])
  const opening = digest(['lens.frag'])
  const original = read('scene.frag')
  const mask = original
    .slice(original.indexOf(' if(k>=17.'), original.indexOf(' rgb+=ice*.038'))
    .replace('k>=17.', 'k>=17.&&k<=20.')
  if (!mask.includes('k<=20.')) throw Error('Máscara ausente do shader da abertura')
  return {
    id: '001-rockstar',
    shots,
    dependencies: s => (s.scene === 'hall' ? hall : opening),
    *packets(s, { width: w, height: h }) {
      const hallway = s.scene === 'hall'
      const light = hallway ? read('filme/luz.frag').replace('// MASK', mask) : original
      const lens = hallway
        ? read('filme/lente.frag').replace('.5625,1.', (h / w).toFixed(4) + ',1.')
        : read('lens.frag').replace('225.-a*64.', w < h ? '105.-a*23.' : '225.-a*64.')
      yield uint(w)
      yield uint(h)
      for (const code of [read('scene.vert'), light, read('lens.vert'), lens]) {
        const packet = Buffer.from(code)
        yield uint(packet.length)
        yield packet
      }
      if (world.meshes.length > 63) throw Error('Limite de 63 malhas do renderizador legado')
      yield uint(world.meshes.length)
      for (const mesh of world.meshes) {
        if (mesh.byteLength > 4000000) throw Error('Malha maior que o buffer nativo')
        yield uint(mesh.byteLength)
        yield floats(mesh)
      }
      for (let i = 0; i < s.frames; i++) {
        const u = s.frames === 1 ? 0.5 : i / (s.frames - 1)
        const smooth = 0.68 * u + 0.32 * u * u * (3 - 2 * u)
        const t = s.source[0] + (s.source[1] - s.source[0]) * u
        const { plan, list } = hallway
          ? doc({ key: 'hall', id: 32 }, t, (t - 170) / (166 / 24))
          : world.frame(t)
        const interpolate = ([a, b]: [Vec, Vec]) => new T.Vector3(...a).lerp(new T.Vector3(...b), smooth)
        const eye = interpolate(s.camera.eye),
          target = interpolate(s.camera.target)
        const cam = world.camera
        cam.aspect = w / h
        cam.fov = s.camera.fov
        cam.position.copy(eye)
        cam.lookAt(target)
        cam.updateProjectionMatrix()
        cam.updateMatrixWorld(true)
        const data = new Float32Array([
          ...cam.matrixWorldInverse.elements,
          ...cam.projectionMatrix.elements,
          ...eye.toArray(),
          t,
          plan,
          w,
          h,
          eye.distanceTo(target),
        ])
        if (data.length !== 40 || !data.every(Number.isFinite) || data[39] === 0)
          throw Error('Câmera degenerada')
        yield uint(1)
        yield floats(data)
        if (list.length !== world.meshes.length) throw Error('Número de malhas inconsistente')
        for (const items of list) {
          const instance = new Float32Array(items)
          if (instance.length > 1000000 || !instance.every(Number.isFinite))
            throw Error('Instâncias inválidas')
          yield uint(instance.byteLength)
          yield floats(instance)
        }
      }
    },
  }
}
