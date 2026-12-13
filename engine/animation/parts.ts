import * as T from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import type { Item, Motion } from '../../library/catalog.ts'

export type Choices = { action?: string; wear?: string[] }

export function frameTime(action: Motion, seconds: number, end = false) {
  const span = action.last - action.first
  if (!span) return action.first / action.fps
  const frame = Math.max(0, seconds * action.fps)
  if (!action.loop) return Math.min(action.last, action.first + frame) / action.fps
  const phase = frame % span
  return (end && frame > 0 && phase === 0 ? action.last : action.first + phase) / action.fps
}

// Cada instância mantém seus próprios movimentos e acessórios, mesmo com o mesmo GLB.
export async function loadPart(item: Item, items: Item[], gallery = false) {
  const part = item.part!
  const loader = new GLTFLoader()
  const model = await loader.loadAsync('/' + item.model)
  const root = new T.Group()
  const rig = model.scene
  root.add(rig)
  const clothes = new Map<string, T.Object3D>()
  for (const { key, node } of part.mounts ?? []) {
    const accessory = items.find(a => a.part?.set === part.set && a.part?.key === key)
    if (!accessory) continue
    const socket = rig.getObjectByName(node)
    if (!socket) throw Error('Encaixe ausente no GLB.')
    const layer = (await loader.loadAsync('/' + accessory.model)).scene
    layer.position.fromArray(accessory.part!.position)
    socket.add(layer)
    clothes.set(key, layer)
  }
  const clip = model.animations[0]
  const mixer = new T.AnimationMixer(rig)
  if (clip) mixer.clipAction(clip).play()
  if (part.actions && !clip) throw Error('Animação ausente no GLB.')
  function apply(options: Choices, t: number, end = false) {
    for (const [key, layer] of clothes)
      layer.visible = options.wear === undefined || options.wear.includes(key)
    const action = part.actions?.find(a => a.id === options.action) ?? part.actions?.[0]
    if (!action) return
    const seconds = frameTime(action, t, end)
    // Uma tomada que chega ao fim conserva a última pose até a próxima ação.
    mixer.setTime(Math.min(seconds, clip.duration - 1e-6))
    rig.position.set(0, 0, 0)
    const anchor = action.inPlace ?? (gallery ? action.follow : undefined)
    if (anchor) {
      const hip = rig.getObjectByName(anchor)!
      rig.position.set(-hip.position.x, 0, -hip.position.z)
    }
  }
  apply({}, 0)
  return { root, apply }
}
