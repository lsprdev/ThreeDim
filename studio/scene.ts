import * as T from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { createEnvironment } from '../library/environments/index.ts'
import { dispose } from '../engine/shapes.ts'
import { woodenMouse } from '../library/objects/mouse.ts'
import { createActor } from '../engine/characters/actor.ts'
import { sample } from '../engine/animation/motion.ts'
import { loadPart } from '../engine/animation/parts.ts'
import type { Scene } from './local.ts'
import type { Item } from '../library/catalog.ts'

export type View = NonNullable<Scene['camera']>
type ObjectSpec = Scene['objects'][number]
export function clipPlayer(model: T.Object3D, clip: T.AnimationClip) {
  const mixer = new T.AnimationMixer(model)
  mixer.clipAction(clip).play()
  return (t: number, end: boolean) => {
    // No fim da cena, amostrar logo antes da volta do ciclo. A câmera mantém o tempo exato.
    mixer.setTime(end && t > 0 && t % clip.duration === 0 ? t - 1e-6 : t)
  }
}
export function transform(root: T.Group, item: ObjectSpec) {
  root.position.fromArray(item.position)
  root.rotation.set(...(item.rotation.map(T.MathUtils.degToRad) as [number, number, number]))
  root.scale.setScalar(item.scale)
}
async function load(item: Item, items: Item[], spec: ObjectSpec) {
  const root = new T.Group()
  let tick = (t: number, end: boolean) => {}
  if (item.part) {
    const piece = await loadPart(item, items, false, spec.supports !== undefined)
    root.add(piece.root)
    tick = (t, end) => piece.apply(spec, t, end)
  } else if (item.id === 'wood') {
    const m = woodenMouse()
    root.add(m.root)
  } else if (item.id === 'actor') {
    const a = createActor()
    root.add(a.root)
    tick = t => a.apply(sample('idle', t, 0.46))
    tick(0, false)
  } else {
    const glb = await new GLTFLoader().loadAsync('/' + item.model)
    const normalized = new T.Group()
    normalized.add(glb.scene)
    const bounds = new T.Box3().setFromObject(glb.scene, true)
    bounds.getCenter(normalized.position).negate()
    normalized.position.y = -bounds.min.y
    root.add(normalized)
    if (glb.animations.length) tick = clipPlayer(glb.scene, glb.animations[0])
  }
  root.traverse(node => {
    if (node instanceof T.Mesh) node.castShadow = node.receiveShadow = true
  })
  return { root, tick, interior: item.part?.interior }
}
export function createRenderer(canvas: HTMLCanvasElement) {
  const renderer = new T.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true })
  renderer.toneMapping = T.ACESFilmicToneMapping
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = T.PCFShadowMap
  return renderer
}
export async function stage(data: Scene, assets: Item[]) {
  const set = data.environment === 'studio' ? null : createEnvironment(data.environment)
  const world = set?.scene ?? new T.Scene(),
    camera = new T.PerspectiveCamera(43, 1, 0.01, 650)
  const target = new T.Vector3()
  const key = new T.DirectionalLight(0xffebca, 3.6)
  const guides = new T.Group()
  if (!set) {
    world.background = new T.Color('#1f2229')
    world.fog = new T.FogExp2('#1f2229', 0.087)
    const floor = new T.Mesh(
      new T.PlaneGeometry(120, 120),
      new T.MeshStandardMaterial({ color: 0x292932, roughness: 0.84 }),
    )
    floor.rotation.x = -Math.PI / 2
    floor.receiveShadow = true
    const grid = new T.GridHelper(40, 80, 0x747986, 0x45474f)
    grid.position.y = 0.002
    key.castShadow = true
    key.position.set(4, 6, 4)
    key.shadow.mapSize.set(1024, 1024)
    key.shadow.bias = -0.0001
    const rim = new T.DirectionalLight(0x87bdff, 2.7)
    rim.position.set(-4, 2, -3)
    guides.add(floor, grid)
    world.add(guides, new T.HemisphereLight(0xdce7ff, 0x9d91ab, 1.5), key, rim)
  }
  const objects: Awaited<ReturnType<typeof load>>[] = []
  async function add(spec: ObjectSpec) {
    const item = assets.find(a => a.id === spec.asset)
    if (!item) throw Error('Modelo não encontrado. Reabra a cena.')
    const object = await load(item, assets, spec)
    if (item.part?.interior) guides.visible = false
    transform(object.root, spec)
    objects.push(object)
    world.add(object.root)
    return object.root
  }
  function remove(index: number) {
    const [{ root }] = objects.splice(index, 1)
    guides.visible = !objects.some(o => o.interior)
    world.remove(root)
    dispose(root)
  }
  function style() {
    if (set) {
      set.style({ time: data.time, weather: data.weather, decor: 'original' })
      set.lighting(data.light)
    } else key.color.set([0xffebca, 0x9abaff, 0xffffff][data.light])
  }
  function read(): View {
    return { eye: camera.position.toArray(), target: target.toArray(), fov: camera.fov }
  }
  function apply(view: View) {
    camera.position.fromArray(view.eye)
    target.fromArray(view.target)
    camera.lookAt(target)
    camera.fov = view.fov
    camera.updateProjectionMatrix()
  }
  function preset(index = 0): View {
    const p = set?.views[index]
    if (p)
      return {
        eye: p.eye.toArray(),
        target: p.target.toArray(),
        fov: data.format === '9:16' ? p.portrait : p.fov,
      }
    return { eye: [1.9, 1.65, 3.4], target: [0, 0.75, 0], fov: data.format === '9:16' ? 56 : 40 }
  }
  function seek(t: number) {
    const a = data.camera ?? preset(),
      b = data.endCamera ?? a
    const u = T.MathUtils.smoothstep(t, 0, data.seconds)
    const blend = (one: View['eye'], two: View['eye']) =>
      new T.Vector3(...one).lerp(new T.Vector3(...two), u).toArray()
    apply({
      eye: blend(a.eye, b.eye),
      target: blend(a.target, b.target),
      fov: T.MathUtils.lerp(a.fov, b.fov, u),
    })
    animate(t)
  }
  function animate(t: number) {
    set?.animate(t)
    for (const object of objects) object.tick(t, t === data.seconds)
  }
  style()
  try {
    for (const obj of data.objects) await add(obj)
  } catch (error) {
    dispose(world)
    throw error
  }
  seek(0)
  return {
    world,
    camera,
    target,
    objects,
    style,
    add,
    remove,
    read,
    apply,
    seek,
    animate,
    preset,
    views: set?.views.map(p => p.label) ?? ['Estúdio'],
  }
}
