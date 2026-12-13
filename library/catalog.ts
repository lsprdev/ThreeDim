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
}
