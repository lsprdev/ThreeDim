import { original } from '../engine/lighting/atmosphere.ts'
import * as T from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import { createActor, defaultCostume, type Costume } from '../engine/characters/actor.ts'
import { dispose, drum, paint } from '../engine/shapes.ts'
import { fade, sample, v, type Action } from '../engine/animation/motion.ts'
import { buttonDiagram, woodenMouse } from '../library/objects/mouse.ts'
import { lab } from '../library/environments/lab.ts'
import { createEnvironment, type EnvironmentId } from '../library/environments/index.ts'
import type { Environment } from '../library/environments/kit.ts'
import { shotAt } from '../episodes/002-mouse/shots.ts'
import type { Item } from '../library/catalog.ts'
import { bodyFraming, frameObject, loadPart } from '../engine/animation/parts.ts'

export function viewport(canvas: HTMLCanvasElement) {
  const renderer = new T.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: false,
    preserveDrawingBuffer: true,
  })
  renderer.toneMapping = T.ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.015
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = T.PCFShadowMap
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(38, 1, 0.003, 55)
  const orbit = new OrbitControls(camera, canvas)
  orbit.enableDamping = false
  orbit.minPolarAngle = 0.03
  orbit.maxPolarAngle = Math.PI - 0.04
  orbit.zoomSpeed = 0.68
  const stage = new T.Group(),
    plate = new T.Group()
  scene.add(stage, plate)
  const plane = drum(plate, paint('#19282f', 0.82), 0, -0.017, 0, 18, 0.03)
  plane.castShadow = false
  const hemi = new T.HemisphereLight('#daefff', '#bd9284', 1.37)
  const key = new T.DirectionalLight('#ffd5a1', 3.15)
  const rim = new T.DirectionalLight('#85e0fe', 3.1)
  const edge = new T.DirectionalLight('#ff9d51', 1.25)
  const fill = new T.DirectionalLight('#fff5e8', 4.5)
  fill.position.set(1, 0.75, 0.6)
  key.position.set(-2.4, 3.2, 1.8)
  key.castShadow = true
  key.shadow.mapSize.set(1024, 1024)
  key.shadow.normalBias = 0.001
  key.shadow.bias = -0.00012
  rim.position.set(2, 1.6, -2.4)
  edge.position.set(-1, 1, -2.1)
  scene.add(hemi, key, key.target, rim, edge, fill)
  const set = lab(),
    mouse = woodenMouse(),
    diagram = buttonDiagram()
  let actor = createActor()
  stage.add(set.room, actor.root)
  scene.add(mouse.root, diagram.root)
  const state = {
    action: 'mouse' as Action,
    costume: { ...defaultCostume },
    id: 'actor',
    seat: 0.46,
    light: 0,
    pilot: false,
    detail: false,
    viewIndex: 0,
    look: { ...original },
    partAction: '',
    expression: 'auto',
    wear: undefined as string[] | undefined,
    faceDetail: false,
    closeup: false,
  }
  let imported: T.Object3D | undefined,
    request = 0
  let frame = 0
  let environment: Environment | undefined
  let piece: Awaited<ReturnType<typeof loadPart>> | undefined
  let closeup: NonNullable<Item['part']>['closeup']
  let objectView: Item['view']
  let interior = false
  const shadows = (s: number) => {
    Object.assign(key.shadow.camera, { top: s, bottom: -s, left: -s, right: s, near: 0.05, far: 12 })
    key.shadow.camera.updateProjectionMatrix()
    key.shadow.normalBias = s * 0.0013
  }
  function lighting(index: number) {
    state.light = index
    environment?.lighting(index)
    const [a, b, c, d] = [
      ['#ffdda9', '#66cfe9', '#0c1b25', 1.08],
      ['#d4e5ff', '#6487ff', '#10152b', 0.78],
      ['#fff2dc', '#fbe1b2', '#454b51', 1.55],
    ][index] as [string, string, string, number]
    key.color.set(a)
    rim.color.set(b)
    scene.background = new T.Color(c)
    scene.fog = new T.FogExp2(c, 0.14)
    hemi.intensity = d
    set.glow.intensity = [0.68, 0.18, 0.94][index]
  }
  lighting(0)
  function clothes(change: Partial<Costume>) {
    Object.assign(state.costume, change)
    stage.remove(actor.root)
    dispose(actor.root)
    actor.skeleton.dispose()
    actor = createActor(state.costume)
    stage.add(actor.root)
  }
  // A revisão do episódio sempre começa com o figurino e a luz aprovados para a cena.
  let saved: { costume: Costume; light: number } | undefined
  function pilot(active: boolean) {
    if (active === state.pilot) return
    state.pilot = active
    if (active) saved = { costume: { ...state.costume }, light: state.light }
    const costume = active ? defaultCostume : saved!.costume
    if ((Object.keys(costume) as (keyof Costume)[]).some(k => costume[k] !== state.costume[k]))
      clothes(costume)
    lighting(active ? 0 : saved!.light)
  }
  function place(eye: T.Vector3, target: T.Vector3, fov: number) {
    camera.position.copy(eye)
    orbit.target.copy(target)
    camera.fov = fov
    camera.updateProjectionMatrix()
    camera.lookAt(target)
  }
  function reset() {
    if (state.pilot) return
    const narrow = camera.aspect < 0.85
    orbit.minPolarAngle = 0.03
    orbit.maxPolarAngle = Math.PI - 0.04
    orbit.minAzimuthAngle = -Infinity
    orbit.maxAzimuthAngle = Infinity
    orbit.enablePan = !environment
    if (environment) {
      const { eye, target, fov, portrait } = environment.views[state.viewIndex]
      place(eye, target, narrow ? portrait : fov)
      const axis = new T.Spherical().setFromVector3(eye.clone().sub(target))
      orbit.minAzimuthAngle = axis.theta - 0.52
      orbit.maxAzimuthAngle = axis.theta + 0.52
      orbit.minPolarAngle = Math.max(0.1, axis.phi - 0.26)
      orbit.maxPolarAngle = axis.phi + 0.21
      if (state.id === 'ocean' && state.viewIndex === 0) {
        orbit.minAzimuthAngle = -Infinity
        orbit.maxAzimuthAngle = Infinity
        orbit.minPolarAngle = 0.05
      }
    } else if (closeup && state.closeup && imported) {
      const local = (xyz: number[]) => imported!.localToWorld(v().fromArray(xyz))
      place(local(closeup.eye), local(closeup.target), closeup.fov + (narrow ? 8 : 0))
    } else if (piece?.face && state.faceDetail && imported) {
      const target = piece.face.getWorldPosition(v())
      const working = ['ligar', 'digitar', 'sequencia'].includes(state.partAction)
      const offset = (working ? v(-0.47, 0.005, -0.325) : v(-0.275, 0.032, -0.713)).multiplyScalar(
        imported.scale.x * (narrow ? 1.48 : 1),
      )
      place(target.clone().add(offset), target, 36)
    } else if (piece?.face && imported && state.partAction === 'escrever') {
      const local = (x: number, y: number, z: number) => imported!.localToWorld(v(x, y, z))
      place(local(-0.32, 1.43, -0.27), local(0, 0.797, -0.514), narrow ? 56 : 40)
    } else if (piece?.face && imported && ['ligar', 'digitar', 'sequencia'].includes(state.partAction)) {
      const scale = imported.scale.x
      const target = v(0, 0.91, -0.26).multiplyScalar(scale).add(imported.position)
      place(target.clone().add(v(2.63, 0.48, 0.46).multiplyScalar(scale)), target, narrow ? 50 : 39)
    } else if (piece?.face && imported) {
      const { height, radius } = bodyFraming(state.partAction)
      const target = imported.localToWorld(v(0, height, 0))
      const axis = new T.Vector3().setFromSpherical(
        new T.Spherical(radius * imported.scale.x, Math.PI / 2 - elevation, yaw),
      )
      place(axis.add(target), target, narrow ? 46 : 43)
    } else if (objectView && imported) {
      const { eye, target, fov } = frameObject(imported, objectView, camera.aspect)
      place(eye, target, fov)
    } else if (interior) {
      place(v(1.55, 1.47, 1.35), v(-0.85, 1.4, -1.7), narrow ? 64 : 51)
    } else if (state.id === 'actor') {
      const a = state.action
      if (state.detail && ['mouse', 'phone', 'type'].includes(a)) {
        const x = a === 'type' ? 0 : -0.305
        if (a === 'phone') place(v(-0.84, 1.162, 1.02), v(-0.185, 1.026, 0.36), narrow ? 57 : 44)
        else place(v(x - 0.29, 1.064, 0.765), v(x, 0.812, 0.46), narrow ? 62 : 39)
      } else if (['idle', 'walk', 'run', 'sit'].includes(a)) {
        place(v(-1.41, 1.23, 2.47), v(0, 0.92, 0), narrow ? 52 : 44)
      } else if (a === 'sequence') {
        place(v(-0.48, 1.46, 3.26), v(0, 0.91, 0), narrow ? 46 : 42)
      } else {
        place(v(-0.72, 1.345, 1.579), v(-0.117, 1.018, 0.182), narrow ? 57 : 42)
      }
    } else if (state.id === 'wood') place(v(-0.183, 0.148, 0.216), v(0, 0.023, 0), narrow ? 56 : 33)
    else {
      const axis = new T.Vector3().setFromSpherical(
        new T.Spherical(narrow ? 2.7 : 1.8, Math.PI / 2 - elevation, yaw),
      )
      place(axis.add(v(0, center, 0)), v(0, center, 0), 42)
    }
    const dist = camera.position.distanceTo(orbit.target)
    orbit.minDistance = dist * 0.18
    orbit.maxDistance = dist * (environment ? 1 : 3.4)
    orbit.update()
  }
  let yaw = 0,
    elevation = 0,
    center = 0.5
  const loader = new GLTFLoader()
  async function select(item: Item, items: Item[]) {
    const token = ++request
    if (environment) {
      dispose(environment.scene)
      environment = undefined
    }
    if (imported) {
      scene.remove(imported)
      dispose(imported)
      imported = undefined
    }
    state.id = item.id
    piece = undefined
    state.expression = 'auto'
    state.wear = undefined
    state.faceDetail = !!item.part?.expressions
    closeup = item.part?.closeup
    state.closeup = false
    interior = !!item.part?.interior
    objectView = item.part?.set === 'avulsos' ? item.view : undefined
    state.partAction = item.part?.actions?.[0]?.id ?? ''
    state.detail = false
    state.viewIndex = 0
    camera.far = item.id === 'ocean' ? 500 : 55
    // A galeria normaliza a diagonal para uma unidade. Um plano próximo maior
    // preserva a profundidade entre as telas e as inscrições em relevo.
    camera.near = item.id === 'ocean' ? 0.08 : objectView ? 0.05 : 0.003
    if (item.environment) {
      environment = createEnvironment(item.id as EnvironmentId)
      environment.lighting(state.light)
      environment.style(state.look)
    } else if (item.model) {
      if (!item.view) throw Error('Falta o ângulo de exibição do GLB')
      const loaded = item.part ? await loadPart(item, items, true) : undefined
      const asset = loaded?.root ?? (await loader.loadAsync('/' + item.model)).scene
      if (token !== request) {
        dispose(asset)
        return false
      }
      piece = loaded
      const bounds = new T.Box3().setFromObject(asset, true),
        scale = 1 / bounds.getSize(v()).length()
      center = ((bounds.max.y - bounds.min.y) * scale) / 2
      if (!interior) {
        asset.position.copy(bounds.getCenter(v())).multiplyScalar(-scale)
        asset.position.y += center
        asset.scale.setScalar(scale)
      }
      asset.traverse(o => {
        if (o instanceof T.Mesh) o.castShadow = o.receiveShadow = true
      })
      yaw = T.MathUtils.degToRad(item.view[0])
      elevation = T.MathUtils.degToRad(item.view[1])
      imported = asset
      scene.add(asset)
    }
    reset()
    return true
  }
  function resize() {
    const w = canvas.clientWidth,
      h = canvas.clientHeight
    if (!w || !h) return
    const ratio = Math.min(devicePixelRatio, 1.65, 1450 / Math.max(w, h))
    renderer.setSize(Math.round(w * ratio), Math.round(h * ratio), false)
    camera.aspect = w / h
    if (environment) {
      const view = environment.views[state.viewIndex]
      camera.fov = camera.aspect < 0.85 ? view.portrait : view.fov
    }
    camera.updateProjectionMatrix()
  }
  function draw(t = frame) {
    frame = t
    if (environment && !state.pilot) {
      // Evita que a órbita manual atravesse piso, paredes ou teto.
      environment.cameraBounds.clampPoint(camera.position, camera.position)
      camera.lookAt(orbit.target)
      environment.animate(t)
      renderer.render(environment.scene, camera)
      return
    }
    const shot = shotAt(t)
    fill.visible = state.pilot && shot.scene === 'wheels'
    const object = state.pilot ? ['object', 'wheels', 'diagram'].includes(shot.scene) : state.id === 'wood'
    stage.visible = state.pilot ? !object : state.id === 'actor'
    diagram.root.visible = state.pilot && shot.scene === 'diagram'
    if (diagram.root.visible) {
      diagram.root.rotation.y = 0.19 * shot.u
      diagram.caps.forEach(
        (cap, i) => (cap.position.y = 0.061 - 0.002 * Math.max(0, Math.sin(shot.local * 4 - i * 1.7)) ** 4),
      )
    }
    mouse.root.visible = object && !diagram.root.visible
    plate.visible = !interior && !stage.visible && !(state.pilot && shot.scene === 'wheels')
    if (piece && !state.pilot) {
      piece.apply({ action: state.partAction, expression: state.expression, wear: state.wear }, t)
      if (piece.face && state.faceDetail) {
        const target = piece.face.getWorldPosition(v())
        camera.position.add(target.clone().sub(orbit.target))
        orbit.target.copy(target)
      }
    }
    if (imported) imported.visible = !state.pilot
    if (state.pilot) place(shot.position, shot.target, shot.fov)
    if (stage.visible) {
      const a = state.pilot ? 'mouse' : state.action
      const local = state.pilot
        ? [0, 1.63, 0, 0, 0, 0.6, 2.1, 1.48, 0][shot.index] + shot.local * (shot.index === 7 ? 0.26 : 1)
        : t
      const s = sample(a, local, state.pilot ? 0.46 : state.seat)
      // Deslocar o conjunto mantém o ator no enquadramento sem bloquear a órbita manual.
      const approach = a === 'sequence' ? fade(t, 3.86, 7.4) : 0
      stage.rotation.y = 0.52 * approach
      stage.position
        .set(a === 'sequence' ? -0.91 * s.position.x : 0, 0, 0)
        .applyQuaternion(stage.quaternion)
      stage.position.add(v(0, 0.13, 0.72).multiplyScalar(approach))
      actor.apply(s)
      set.update(s, a)
      const moving = a === 'walk' || a === 'run'
      if (moving) actor.root.position.z = 0
      set.room.position.z = moving ? -(s.position.z % 0.69) : 0
      set.backdrop.visible = !moving
      const close = state.pilot ? [5, 7].includes(shot.index) : state.detail
      shadows(a === 'sequence' ? 2.8 : close ? 0.64 : 1.25)
      key.target.position.set(0, 0.74, 0.155)
      key.position.copy(key.target.position).add(v(-2.4, 3.2, 1.8))
    } else {
      shadows(object ? 0.157 : 0.84)
      key.target.position.set(0, object ? 0.03 : center, 0)
      if (piece?.face) key.position.set(2.5, 2.7, -3.2)
      else if (objectView) key.position.set(-2.5, 3.5, 0.65)
      else key.position.set(-2.3, 3.26, 1.74)
      plane.position.y = piece ? -0.015 : -0.017
      mouse.root.rotation.set(
        state.pilot && shot.scene === 'wheels' ? Math.PI : 0,
        state.pilot ? shot.u * 0.43 - 0.17 : t * 0.29,
        0,
      )
      mouse.root.position.y = state.pilot && shot.scene === 'wheels' ? 0.06 : 0
      mouse.separate(state.pilot && shot.scene === 'wheels' ? Math.min(1, (t - 14) * 1.4) : 0)
      mouse.roll(t * 0.013, t * 0.023, 0.5 + 0.5 * Math.sin(t * 3))
    }
    renderer.render(scene, camera)
  }
  resize()
  reset()
  function markers() {
    return Object.entries(environment?.contacts ?? {}).map(([name, pos]) => ({
      name,
      screen: (environment?.anchor?.localToWorld(pos.clone()) ?? pos.clone()).project(camera),
    }))
  }
  return {
    state,
    draw,
    clothes,
    reset,
    lighting,
    resize,
    select,
    orbit,
    pilot,
    markers,
    restyle() {
      environment?.style(state.look)
    },
    get views() {
      return environment?.views ?? []
    },
  }
}
