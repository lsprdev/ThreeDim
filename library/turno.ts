import type { Item, Motion, Part } from './catalog.ts'
import pieces from './turno.json' with { type: 'json' }

// Somente os arquivos exatos exportados no Blender recebem encaixes e ações.
const take: Motion = { id: 'sequencia', label: 'Sequência completa', first: 0, last: 360, fps: 24 }
const typing: Motion = { id: 'digitar', label: 'Digitar', first: 240, last: 360, fps: 24, loop: true }
const power: Motion = { id: 'ligar', label: 'Ligar computador', first: 154, last: 239, fps: 24 }
const profiles: Record<string, Pick<Part, 'actions' | 'mounts' | 'interior'>> = {
  investigador: {
    mounts: [
      { key: 'chapeu', node: 'Cabeça' },
      { key: 'lenco', node: 'Paletó' },
    ],
    actions: [
      { id: 'em-pe', label: 'Em pé', first: 119, last: 119, fps: 24 },
      {
        id: 'caminhar',
        label: 'Caminhar no lugar',
        first: 1,
        last: 25,
        fps: 24,
        loop: true,
        inPlace: 'Investigador',
      },
      { id: 'sentar', label: 'Sentar', first: 119, last: 154, fps: 24 },
      power,
      typing,
      { ...take, follow: 'Investigador' },
    ],
  },
  terminal: { actions: [power, { id: 'ligado', label: 'Ligado', first: 360, last: 360, fps: 24 }, take] },
  teclado: { actions: [typing, take] },
  sala: { interior: true, actions: [{ ...take, id: 'chuva', label: 'Chuva', loop: true }] },
}
const angles: Record<string, [number, number]> = {
  investigador: [142, 9],
  quadros: [-73, 10],
  cadeira: [141, 17],
  teclado: [19, 37],
  caneca: [-22, 29],
  chapeu: [36, 25],
}
export function describePart(item: Item): Item {
  const piece = pieces.find(p => p.sha256 === item.sha256)
  if (!piece) return item
  const { key, category, position, meshes } = piece
  return {
    ...item,
    category,
    view: angles[key] ?? [25, 16],
    part: { set: 'turno', setSize: pieces.length, key, position, meshes, ...profiles[key] },
  }
}

export function assemble(items: Item[], set: string) {
  const byKey = new Map(items.filter(item => item.part?.set === set).map(item => [item.part!.key, item]))
  if (set !== 'turno' || !pieces.every(p => byKey.has(p.key)))
    throw Error('Conjunto incompleto. Importe as peças do escritório.')
  // A ordem no editor independe da ordem de importação dos GLBs.
  const ordered = pieces.map(p => byKey.get(p.key)!)
  const attached = new Set(ordered.flatMap(p => p.part!.mounts?.map(m => m.key) ?? []))
  const objects = ordered
    .filter(item => !attached.has(item.part!.key))
    .map(item => ({
      asset: item.id,
      position: [...item.part!.position],
      rotation: [0, 0, 0],
      scale: 1,
      action: item.part!.actions?.find(m => m.id === 'sequencia')?.id,
    }))

  return {
    objects,
    seconds: 15,
    title: 'Turno da noite · Montagem',
    time: 'night' as const,
    camera: { eye: [1.62, 1.3, 0.46], target: [-1.66, 1.05, -0.28], fov: 48 },
    endCamera: { eye: [1.37, 1.33, 0.553], target: [0, 1.01, -0.25], fov: 54 },
  }
}
