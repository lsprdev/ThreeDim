import type { Item } from './catalog.ts'

// Um exemplo de uso dos avulsos. Os quatro objetos pequenos compartilham o tampo.
const layout = [
  { key: 'poltrona', x: -0.36, z: -0.14, yaw: 17 },
  { key: 'mesa-lateral', x: 0.375, z: 0.08, yaw: 0 },
  { key: 'luminaria-piso', x: 0.055, z: -0.59, yaw: 0 },
  { key: 'mala', x: -0.27, z: 0.505, yaw: 11 },
  { key: 'planta', x: 0.211, z: 0.54, yaw: -10 },
  { key: 'camera', x: 0.294, z: -0.043, yaw: 13, top: true },
  { key: 'despertador', x: 0.477, z: -0.043, yaw: 4, top: true },
  { key: 'caderno', x: 0.375, z: 0.16, yaw: -4, top: true },
  { key: 'caneta', x: 0.38, z: 0.289, yaw: -3, top: true },
]
export function readingRoom(items: Item[]) {
  const byKey = new Map(items.filter(i => i.part?.set === 'avulsos').map(i => [i.part!.key, i]))
  const height = byKey.get('mesa-lateral')?.size?.[1]
  if (!height || !layout.every(p => byKey.has(p.key))) return
  return {
    title: 'Canto de leitura',
    seconds: 6,
    objects: layout.map(({ key, x, z, yaw, top }) => ({
      asset: byKey.get(key)!.id,
      position: [x, top ? height : 0, z],
      rotation: [0, yaw, 0],
      scale: 1,
    })),
    camera: { eye: [0.88, 1.32, 3.04], target: [-0.05, 0.69, 0], fov: 52 },
    endCamera: { eye: [0.516, 1.138, 0.95], target: [0.36, 0.58, 0.068], fov: 42 },
  }
}
