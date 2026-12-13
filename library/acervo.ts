import type { Item } from './catalog.ts'
import avulsos from './avulsos.json' with { type: 'json' }
import anteriores from './avulsos-anteriores.json' with { type: 'json' }
import { describePart } from './turno.ts'

// Um nome parecido não dá ao GLB importado a escala e o pivô de uma peça verificada.
export function describeModel(item: Item): Item {
  const current = avulsos.find(p => p.sha256 === item.sha256)
  const piece = current ?? anteriores.find(p => p.sha256 === item.sha256)
  if (!piece) return describePart(item)
  const { key, category, meshes, view, size } = piece
  return {
    ...item,
    category: current ? category : 'Anteriores',
    version: piece.version ?? 1,
    ...(current?.textures
      ? {
          origin: 'ThreeDim · Blender 5.3.1 · Poly Haven (' + current.textures.join(', ') + ')',
          license: 'Modelagem original do ThreeDim. Texturas CC0 da Poly Haven.',
        }
      : {}),
    size,
    view: [view[0], view[1]],
    part: {
      set: 'avulsos',
      setSize: avulsos.length,
      key: current ? key : key + '-v' + piece.version,
      meshes,
      position: [0, 0, 0],
    },
  }
}
