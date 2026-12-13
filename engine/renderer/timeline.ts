import { createHash } from 'node:crypto'

export type Vec = [number, number, number]
export type Camera = { eye: [Vec, Vec]; target: [Vec, Vec]; fov: number }
export type Shot = {
  id: string
  from: number
  until: number
  source: [number, number]
  camera: Camera
  scene: string
  seed: number
}
export type Format = { width: number; height: number; fps: number }
export type Plan = Shot & { start: number; frames: number; key: string }
export type Episode = {
  id: string
  shots: Shot[]
  dependencies: (shot: Shot) => string
  packets: (plan: Plan, fmt: Format) => Iterable<Buffer>
}

export const hash = (data: string | Buffer) => createHash('sha256').update(data).digest('hex')

export function format(aspect: string, width: number, fps: number): Format {
  if (!['9:16', '16:9', 'reels'].includes(aspect)) throw Error('Use 9:16, reels ou 16:9')
  const height = aspect === '16:9' ? (width * 9) / 16 : (width * 16) / 9
  if (![width, height].every(x => Number.isInteger(x) && x >= 16 && x <= 4096 && x % 2 === 0))
    throw Error('Use dimensões pares entre 16 e 4096 pixels. Exemplo: 720 em 9:16 ou 1280 em 16:9.')
  if (!Number.isInteger(fps) || fps < 1 || fps > 120) throw Error('FPS inválido')
  return { width, height, fps }
}

// Cortes cumulativos evitam que frações de quadro se acumulem ao longo do vídeo.
export function timeline(ep: Episode, fmt: Format, runtime: string, duration?: number): Plan[] {
  const base = ep.shots.at(-1)?.until
  if (!base || !Number.isFinite(base)) throw Error('Sequência vazia ou inválida')
  const length = duration ?? base
  if (!Number.isFinite(length) || length <= 0 || length > 3600) throw Error('Duração inválida')
  let cursor = 0
  const ids = new Set<string>()
  return ep.shots.map(s => {
    const { from, until, ...content } = s
    if (!/^[a-z0-9_-]+$/i.test(s.id) || ids.has(s.id)) throw Error('Identificador inválido ou duplicado')
    ids.add(s.id)
    const projection = [...s.camera.eye, ...s.camera.target]
    if (
      projection.length !== 4 ||
      projection.some(v => v.length !== 3 || !v.every(Number.isFinite)) ||
      !(s.camera.fov > 0 && s.camera.fov < 180) ||
      !Number.isFinite(s.camera.fov)
    )
      throw Error('Câmera inválida em ' + s.id)
    if (
      from !== cursor ||
      !(until > from) ||
      !Number.isFinite(until) ||
      s.source.length !== 2 ||
      !s.source.every(Number.isFinite)
    )
      throw Error('Intervalo inválido em ' + s.id)
    cursor = until
    const edge = (time: number) => Math.round((time / base) * length * fmt.fps)
    const start = edge(from),
      frames = edge(until) - start
    if (frames < 1) throw Error('Plano sem quadros: ' + s.id)
    // O início absoluto fica fora da chave. O adaptador recebe tempo local.
    const key = hash(JSON.stringify([ep.id, content, frames, fmt, ep.dependencies(s), runtime]))
    return { ...s, start, frames, key }
  })
}
