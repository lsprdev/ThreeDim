export type Motion = {
  id: string
  label: string
  first: number
  last: number
  fps: number
  loop?: boolean
  inPlace?: string
  follow?: string
}

export type Part = {
  set: string
  setSize: number
  key: string
  position: number[]
  meshes: number
  actions?: Motion[]
  mounts?: { key: string; node: string; embedded?: string }[]
  supportSet?: string
  interior?: boolean
  expressions?: { id: string; label: string }[]
  supports?: string[]
  supportVersions?: Record<string, string>
  closeup?: { label: string; eye: number[]; target: number[]; fov: number }
}

export type Item = {
  id: string
  name: string
  category: string
  environment?: string
  origin: string
  version: number
  metersPerUnit: number
  thumbnail: string
  model: string
  size?: number[]
  view?: [number, number]
  license: string
  sha256?: string
  part?: Part
}

// A versão anterior usa os encaixes da época em que a cena foi salva.
export function companion(part: Part, key: string, items: Item[], set = part.set) {
  const find = (name: string) => items.find(a => a.part?.set === set && a.part.key === name)
  const prior = part.supportVersions?.[key]
  return (prior && find(prior)) || find(key)
}

export function wardrobe(item: Item, items: Item[]) {
  const part = item.part
  if (!part) return []
  return (part.mounts ?? []).map(({ key, embedded }) => ({
    key,
    label: embedded ?? companion(part, key, items)?.name,
  }))
}
