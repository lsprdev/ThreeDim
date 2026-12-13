import type { Item } from './catalog.ts'
import avulsos from './avulsos.json' with { type: 'json' }
import { describePart } from './turno.ts'

// Um nome parecido não dá ao GLB importado a escala e o pivô de uma peça verificada.
export function describeModel(item: Item): Item {
  const piece = avulsos.find(p => p.sha256 === item.sha256)
  if (!piece) return describePart(item)
  const { key, category, meshes, view, size } = piece
  return {
    ...item,
    category,
    size,
    view: [view[0], view[1]],
    part: { set: 'avulsos', setSize: avulsos.length, key, meshes, position: [0, 0, 0] },
  }
}
