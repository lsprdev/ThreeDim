import * as T from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { companion, type Item, type Motion } from '../../library/catalog.ts'

export type Choices = { action?: string; wear?: string[]; expression?: string; supports?: boolean }

// Nunca acumular gestos ao voltar pela régua ou alternar expressões.
export function expressionWeights(choice: string | undefined, action: string, t: number, extended = false) {
  const fade = T.MathUtils.smoothstep
  const weights: Record<string, number> = {
    foco: 0,
    surpresa: 0,
    sorriso: 0,
    duvida: 0,
    tristeza: 0,
    raiva: 0,
    medo: 0,
    alegria: 0,
    choro: 0,
    cansaco: 0,
  }
  const sequence = action === 'sequencia'
  const f = t * 24
  const blinks = sequence ? [16, 74, 138, 190, 232, 302, 352] : [43, 118, 163]
  const clock = sequence ? f : f % 192
  const blink = Math.max(0, ...blinks.map(b => fade(clock, b - 2, b) - fade(clock, b + 1, b + 4)))
  if (choice && choice !== 'auto') {
    if (Object.hasOwn(weights, choice)) weights[choice] = 1
  } else if (sequence) {
    weights.duvida = 0.9 * (fade(f, 1, 31) - fade(f, 59, 84))
    weights.foco = 0.78 * (fade(f, 68, 98) - fade(f, 176, 198) + fade(f, 237, 258) - fade(f, 303, 325))
    weights.surpresa = fade(f, 199, 211) - fade(f, 223, 239)
    weights.sorriso = 0.78 * fade(f, 307, 337)
  } else if (action === 'em-pe') {
    const states = extended
      ? [
          'duvida',
          'foco',
          'surpresa',
          'sorriso',
          'alegria',
          'tristeza',
          'raiva',
          'medo',
          'cansaco',
          'choro',
        ]
      : ['duvida', 'foco', 'surpresa', 'sorriso']
    const u = t % (states.length * 2)
    for (const [i, k] of states.entries())
      weights[k] = fade(u, 2 * i, 2 * i + 0.46) - fade(u, 2 * i + 1.55, 2 * i + 2)
  } else if (action === 'ligar') weights.surpresa = fade(t, 1.84, 2.35) - fade(t, 2.88, 3.54)
  else if (action === 'digitar') weights.foco = 0.74
  else if (action === 'escrever') weights.foco = 0.69
  else if (action === 'chorar') weights.choro = 1
  else if (action === 'assustar') weights.medo = fade(f, 0, 12) - fade(f, 25, 60)
  else if (action === 'comemorar') weights.alegria = fade(f, 0, 16) - fade(f, 52, 72)
  else if (action === 'acenar') weights.sorriso = 0.87 * (fade(f, 0, 15) - fade(f, 58, 72))
  else if (action === 'pular') weights.foco = 0.76 * (fade(f, 0, 9) - fade(f, 27, 47))
  else if (action === 'correr') weights.foco = 0.75
  else weights.duvida = 0.5
  weights.piscar = blink
  return weights
}

// Altura do alvo e distância em metros para incluir as mãos e o ápice do salto.
export function bodyFraming(action: string | undefined) {
  if (action === 'pular') return { height: 1.37, radius: 3.94 }
  if (action && ['comemorar', 'acenar', 'assustar'].includes(action)) return { height: 1.16, radius: 3.47 }
  return { height: 0.96, radius: 2.92 }
}

export function frameTime(action: Motion, seconds: number, end = false) {
  const span = action.last - action.first
  if (!span) return action.first / action.fps
  const frame = Math.max(0, seconds * action.fps)
  if (!action.loop) return Math.min(action.last, action.first + frame) / action.fps
  const phase = frame % span
  return (end && frame > 0 && phase === 0 ? action.last : action.first + phase) / action.fps
}

// Distância mínima que inclui os vértices da peça estática no quadro, com margem.
// Calcular no espaço da câmera evita cortar uma peça comprida ou afastar demais a câmera.
export function frameObject(root: T.Object3D, [az, el]: [number, number], aspect: number, fov = 36) {
  const target = new T.Box3().setFromObject(root, true).getCenter(new T.Vector3())
  const direction = new T.Vector3().setFromSphericalCoords(
    1,
    T.MathUtils.degToRad(90 - el),
    T.MathUtils.degToRad(az),
  )
  const view = new T.Matrix4()
    .lookAt(direction, new T.Vector3(), new T.Vector3(0, 1, 0))
    .setPosition(target)
    .invert()
  const half = Math.tan(T.MathUtils.degToRad(fov / 2)) * 0.82
  const p = new T.Vector3()
  let distance = 0
  root.traverseVisible(node => {
    if (!(node instanceof T.Mesh)) return
    const pos = node.geometry.attributes.position
    const mv = new T.Matrix4().multiplyMatrices(view, node.matrixWorld)
    for (let i = 0; i < pos.count; i++) {
      p.fromBufferAttribute(pos, i).applyMatrix4(mv)
      distance = Math.max(
        distance,
        p.z + Math.max(0.012, Math.abs(p.x) / (aspect * half), Math.abs(p.y) / half),
      )
    }
  })
  return { eye: direction.multiplyScalar(distance).add(target), target, fov }
}

// Cada instância mantém seus próprios movimentos e acessórios, mesmo com o mesmo GLB.
export async function loadPart(item: Item, items: Item[], gallery = false, allowSupports = gallery) {
  const part = item.part!
  const loader = new GLTFLoader()
  const model = await loader.loadAsync('/' + item.model)
  const root = new T.Group()
  const rig = model.scene
  root.add(rig)
  const clothes = new Map<string, T.Object3D>()
  for (const { key, node, embedded } of part.mounts ?? []) {
    if (embedded) {
      const prop = rig.getObjectByName(node)
      if (!prop) throw Error('Acessório ausente em ' + item.name + ' · ' + node)
      clothes.set(key, prop)
      continue
    }
    const accessory = companion(part, key, items)
    if (!accessory) continue
    const socket = rig.getObjectByName(node)
    if (!socket) throw Error('Encaixe ausente no GLB.')
    const layer = (await loader.loadAsync('/' + accessory.model)).scene
    layer.position.fromArray(accessory.part!.position)
    socket.add(layer)
    clothes.set(key, layer)
  }
  const clip = model.animations[0]
  const face = part.expressions ? rig.getObjectByName('Cabeça') : undefined
  const writing = rig.getObjectByName('Escrita')
  const shirt = face && rig.getObjectByName('Camisa')
  const morphs: { name: string; index: number; values: number[]; lid: boolean }[] = []
  face?.traverse(node => {
    if (node instanceof T.Mesh && node.morphTargetDictionary && node.morphTargetInfluences)
      for (const [name, index] of Object.entries(node.morphTargetDictionary))
        morphs.push({
          name,
          index,
          values: node.morphTargetInfluences,
          lid: 'piscar' in node.morphTargetDictionary,
        })
  })
  const supports: { key: string; root: T.Group; apply: (o: Choices, t: number, end: boolean) => void }[] =
    []
  if (allowSupports)
    for (const key of part.supports ?? []) {
      const p = companion(part, key, items, part.supportSet)
      if (!p || p.part?.supports) continue
      const prop = await loadPart(p, items)
      prop.root.position.fromArray(p.part!.position)
      supports.push({ key, ...prop })
    }
  const mixer = new T.AnimationMixer(rig)
  if (clip) mixer.clipAction(clip).play()
  if (part.actions && !clip) throw Error('Animação ausente no GLB.')
  let rest: T.Quaternion | undefined
  function apply(options: Choices, t: number, end = false) {
    for (const [key, layer] of clothes)
      layer.visible = options.wear === undefined || options.wear.includes(key)
    const action = part.actions?.find(a => a.id === options.action) ?? part.actions?.[0]
    if (!action) return
    const seconds = frameTime(action, t, end)
    if (writing) writing.visible = action.id === 'escrever'
    if (shirt) shirt.visible = !clothes.get('lenco')?.visible
    if (morphs.length) {
      const w = expressionWeights(options.expression, action.id, t, !!writing)
      for (const m of morphs)
        m.values[m.index] = (w[m.name] ?? 0) * (m.lid && m.name !== 'piscar' ? 1 - w.piscar : 1)
    }
    // Uma tomada que chega ao fim conserva a última pose até a próxima ação.
    mixer.setTime(Math.min(seconds, clip.duration - 1e-6))
    if (face && !writing && action.id === 'em-pe') {
      const phase = (t * Math.PI) / 4
      rest ??= face.quaternion.clone()
      face.quaternion.copy(rest)
      face.rotateY(0.14 * Math.sin(phase))
      face.rotateX(0.044 * Math.sin(3 * phase))
      face.rotateZ(0.023 * Math.sin(2 * phase))
    }
    rig.position.set(0, 0, 0)
    const anchor = action.inPlace ?? (gallery ? action.follow : undefined)
    if (anchor) {
      const hip = rig.getObjectByName(anchor)!
      rig.position.set(-hip.position.x, 0, -hip.position.z)
    }
    for (const prop of supports) {
      const seated = ['ligar', 'digitar', 'sequencia'].includes(action.id)
      const active =
        (gallery || options.supports) &&
        (seated ||
          (action.id === 'sentar' && prop.key === 'cadeira') ||
          (action.id === 'escrever' && ['cadeira', 'mesa'].includes(prop.key)))
      prop.root.visible = !!active
      if (!active) continue
      if (!prop.root.parent) rig.add(prop.root)
      const pose =
        action.id === 'digitar' && prop.key === 'terminal'
          ? 'ligado'
          : action.id === 'ligar' && prop.key === 'teclado'
            ? 'sequencia'
            : action.id
      prop.apply({ action: pose }, t, end)
    }
  }
  apply({}, 0)
  return { root, apply, face }
}
