import { mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { openBrowser } from '../../studio/browser.ts'
import { start } from '../../studio/server.ts'

// O GLB contém a câmera, o cenário e uma única animação já amostrada pelo Blender.
async function prepare() {
  const T = await import('three')
  const { GLTFLoader } = await import('three/addons/loaders/GLTFLoader.js')
  const glb = await new GLTFLoader().loadAsync('/turno.glb')
  const world = new T.Scene()
  world.background = new T.Color(0.021, 0.034, 0.078)
  world.add(glb.scene)
  const box = new T.Box3().setFromObject(glb.scene, true)
  const renderer = new T.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true })
  renderer.setSize(450, 800)
  renderer.toneMapping = T.AgXToneMapping
  renderer.toneMappingExposure = 1.17
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = T.PCFShadowMap
  glb.scene.traverse(o => {
    if (o instanceof T.Mesh) o.castShadow = o.receiveShadow = true
  })
  const camera = glb.cameras[0]
  const [clip] = glb.animations
  const times = clip.tracks[0].times
  if (glb.animations.length !== 1 || times.length !== 360 || !camera) throw Error('Confira o GLB do turno.')
  const mixer = new T.AnimationMixer(glb.scene)
  const action = mixer.clipAction(clip)
  action.setLoop(T.LoopOnce, 1)
  action.clampWhenFinished = true
  action.play()

  // Aproxima as áreas do Blender com luzes de WebGL. Posições convertidas de Z para Y vertical.
  world.add(new T.HemisphereLight(0x9dbbff, 0x82647d, 0.56))
  function light(
    p: number[],
    rgb: [number, number, number],
    intensity: number,
    aim?: number[],
    shadow = 0,
  ) {
    const color = new T.Color(...rgb)
    const l = aim ? new T.SpotLight(color, intensity, 0, 1.36, 0.63) : new T.PointLight(color, intensity)
    l.position.set(p[0], p[2], -p[1])
    if (l instanceof T.SpotLight && aim) {
      l.target.position.set(aim[0], aim[2], -aim[1])
      world.add(l.target)
    }
    if (shadow) {
      l.castShadow = true
      l.shadow.mapSize.set(shadow, shadow)
      l.shadow.bias = -0.00015
      l.shadow.normalBias = 0.001
      l.shadow.camera.near = 0.025
      l.shadow.camera.far = 10
      l.shadow.radius = 2.5
    }
    world.add(l)
    return l
  }
  light([0.81, 1.667, 2.33], [0.135, 0.41, 1], 17, [-0.13, -0.39, 0.815], 1024)
  light([-3.32, -0.347, 1.943], [1, 0.396, 0.123], 13, [-1.988, 0.26, 1.28], 1024)
  light([-0.581, 0.805, 1.308], [1, 0.435, 0.136], 1.35, undefined, 512)
  light([1.731, -1.36, 2.26], [0.231, 0.433, 0.916], 7, [0, 0, 0.87])
  light([-1.738, -0.968, 2.6], [0.327, 0.61, 1], 7, [-0.361, 0.115, 0.715])
  const monitor = light([0, 0.447, 1.088], [0.159, 0.654, 1], 0, [0, -0.22, 1.14])
  window.draw = n => {
    monitor.intensity = n <= 200 ? 0 : n <= 204 ? (1.1 * (n - 200)) / 4 : n < 212 ? 0.77 : 1.04
    mixer.setTime(times[n - 1])
    renderer.render(world, camera)
    return renderer.domElement.toDataURL('image/jpeg', 0.95).split(',')[1]
  }
  const gl = renderer.getContext()
  const ext = gl.getExtension('WEBGL_debug_renderer_info')
  return {
    version: T.REVISION,
    renderer: ext && gl.getParameter(ext.UNMASKED_RENDERER_WEBGL),
    bounds: [box.min.toArray(), box.max.toArray()],
  }
}

declare global {
  interface Window {
    draw: (n: number) => string
  }
}

export async function three(work: string, frames = Array.from({ length: 360 }, (_, i) => i + 1)) {
  const { server, url } = await start(0, ':memory:')
  let browser: Awaited<ReturnType<typeof openBrowser>> | undefined
  try {
    browser = await openBrowser(true)
    const page = await browser.newPage()
    page.on('pageerror', e => console.error(e.message))
    await page.route(url + 'turno.glb', route =>
      route.fulfill({ path: join(work, 'turno.glb'), contentType: 'model/gltf-binary' }),
    )
    await page.route(url + 'comparar', route =>
      route.fulfill({
        contentType: 'text/html',
        body: '<!doctype html><link rel="icon" href="data:,"><script type="importmap">{"imports":{"three":"/node_modules/three/build/three.module.js","three/addons/":"/node_modules/three/examples/jsm/"}}</script>',
      }),
    )
    await page.goto(url + 'comparar')
    console.log(await page.evaluate(prepare))
    const startTime = performance.now()
    mkdirSync(join(work, 'three'), { recursive: true })
    for (const n of frames) {
      const jpg = await page.evaluate(i => window.draw(i), n)
      writeFileSync(
        join(work, 'three', 'f' + String(n).padStart(4, '0') + '.jpg'),
        Buffer.from(jpg, 'base64'),
      )
    }
    console.log('Quadros Three.js', frames.length, (performance.now() - startTime) / 1000, 's')
  } finally {
    await browser?.close()
    server.close()
  }
}
