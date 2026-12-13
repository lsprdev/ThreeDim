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
  mounts?: { key: string; node: string }[]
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
