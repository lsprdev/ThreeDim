import { open, readFile, readdir, realpath, stat } from 'node:fs/promises'
import { join } from 'node:path'
import type { IncomingMessage, ServerResponse } from 'node:http'
import { pipeline } from 'node:stream/promises'

// A ordem dos botões é estável mesmo depois de gerar uma prévia nova.
const kinds = ['filme', 'reel', 'preview'] as const
type Kind = (typeof kinds)[number]
export type Clip = {
  kind: Kind
  updated: number
  seconds?: number
  width?: number
  height?: number
  silent?: boolean
}
export type Project = {
  id: string
  title: string
  cover: number
  model?: string
  clips: Clip[]
  rendering: boolean
  draft?: {
    title: string
    revision: number
    updated: number
    thumbnail?: string
    seconds: number
    format: string
  }
}

// Só arquivos em posições predefinidas. Os dados do episódio não fornecem caminhos.
function files(root: string, id: string) {
  const episode = join(root, 'episodes', id)
  const cache = join(root, '.cache', 'threedim', id)
  return {
    project: join(episode, 'projeto.json'),
    poster: join(episode, 'poster.jpg'),
    preview: join(cache, 'preview.mp4'),
    reel: join(root, 'exports', id, 'reel.mp4'),
    filme: id === '001-rockstar' ? join(episode, 'rockstar.mp4') : undefined,
    cache,
  }
}
async function info(path: string | undefined) {
  if (!path) return
  try {
    if ((await realpath(path)) !== path) return
    const file = await stat(path)
    if (file.isFile() && file.size) return file
  } catch {
    /* A mídia pode existir apenas na máquina de produção. */
  }
}
async function metadata(path: string) {
  if (!(await info(path))) return
  let meta
  try {
    meta = JSON.parse(await readFile(path, 'utf8'))
  } catch {
    return
  }
  if (typeof meta?.title !== 'string' || !meta.title.trim()) return
  const model = typeof meta.model === 'string' && /^[a-z0-9-]+$/.test(meta.model) ? meta.model : undefined
  return { title: String(meta.title.trim()), model }
}
async function getProject(root: string, id: string): Promise<Project | undefined> {
  if (!/^[0-9]+-[a-z0-9-]+$/.test(id)) return
  const src = files(root, id)
  const meta = await metadata(src.project)
  if (!meta) return
  // A pasta de trabalho é criada por workspace() e pode sobrar após uma interrupção.
  const jobs = await readdir(src.cache, { withFileTypes: true }).catch(() => [])
  const rendering = jobs.some(job => {
    const match = /^work-([1-9]\d*)-[a-zA-Z0-9]{6}$/.exec(job.name)
    if (!job.isDirectory() || !match) return false
    try {
      process.kill(Number(match[1]), 0)
      return true
    } catch {
      return false
    }
  })
  const clips: Clip[] = []
  for (const kind of kinds) {
    const file = await info(src[kind])
    if (!file) continue
    const clip: Clip = { kind, updated: Math.floor(file.mtimeMs) }
    if (kind === 'filme') Object.assign(clip, { seconds: 300, width: 1920, height: 1080 })
    else {
      const path = join(src.cache, kind === 'preview' ? 'preview.json' : 'final.json')
      if (await info(path)) {
        try {
          const data = JSON.parse(await readFile(path, 'utf8'))
          const { width, height } = data.format ?? data
          if (
            data.episode === id &&
            [data.seconds, width, height].every(n => Number.isFinite(n) && n > 0)
          ) {
            Object.assign(clip, { width, height, seconds: data.seconds, silent: data.audio === false })
          }
        } catch {
          /* O vídeo também funciona sem o registro técnico. */
        }
      }
    }
    clips.push(clip)
  }
  return { id, ...meta, cover: Math.floor((await info(src.poster))?.mtimeMs ?? 0), clips, rendering }
}
export async function projects(root: string) {
  const latest = (project: Project) => Math.max(0, ...project.clips.map(c => c.updated))
  const entries = await readdir(join(root, 'episodes'), { withFileTypes: true })
  const items = await Promise.all(entries.filter(e => e.isDirectory()).map(e => getProject(root, e.name)))
  return items
    .filter((p): p is Project => !!p)
    .sort((a, b) => latest(b) - latest(a) || b.id.localeCompare(a.id))
}

// O player solicita trechos do MP4 ao avançar ou voltar. Não carregar o filme inteiro na memória.
function interval(header: string, size: number) {
  const m = /^bytes=(\d*)-(\d*)$/.exec(header)
  if (!m || (!m[1] && !m[2])) return
  const start = m[1] ? Number(m[1]) : Math.max(0, size - Number(m[2]))
  const end = m[1] && m[2] ? Math.min(Number(m[2]), size - 1) : size - 1
  if (start <= end && start < size) return { start, end }
}
export async function media(root: string, uri: string, req: IncomingMessage, res: ServerResponse) {
  const match = /^\/media\/([0-9]+-[a-z0-9-]+)\/(poster|preview|reel|filme)$/.exec(uri)
  if (!match) return res.writeHead(404).end()
  const [, id, kind] = match
  const src = files(root, id)
  const path = src[kind as Kind | 'poster']
  if (!path || !(await metadata(src.project)) || !(await info(path))) return res.writeHead(404).end()
  const file = await open(path, 'r')
  try {
    const { size } = await file.stat()
    const range = req.headers.range ? interval(req.headers.range, size) : undefined
    if (req.headers.range && !range) return res.writeHead(416, { 'Content-Range': 'bytes */' + size }).end()
    const { start, end } = range ?? { start: 0, end: size - 1 }
    if (range) res.setHeader('Content-Range', `bytes ${start}-${end}/${size}`)
    res.writeHead(range ? 206 : 200, {
      'Accept-Ranges': 'bytes',
      'Content-Length': end - start + 1,
      'Content-Type': kind === 'poster' ? 'image/jpeg' : 'video/mp4',
      'Cache-Control': 'no-store',
    })
    if (req.method === 'HEAD') return res.end()
    await pipeline(file.createReadStream({ start, end, autoClose: false }), res)
  } finally {
    await file.close()
  }
}
