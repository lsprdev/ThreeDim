import { DatabaseSync } from 'node:sqlite'
import { mkdirSync, readFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { createHash, randomUUID } from 'node:crypto'
import { z } from 'zod'
import { inspectModel } from './glb.ts'
import { projects, type Project } from './projects.ts'
import type { Item } from '../library/catalog.ts'
import { readingRoom } from '../library/leitura.ts'
import { describeModel } from '../library/acervo.ts'
import { assemble } from '../library/turno.ts'

export const base = resolve(import.meta.dirname, '..')
const number = z.number().min(-10000).max(10000)
const xyz = z.array(number).length(3)
const camera = z
  .strictObject({ eye: xyz, target: xyz, fov: z.number().min(12).max(110) })
  .refine(
    c => c.eye.some((n, i) => Math.abs(n - c.target[i]) > 0.0001),
    'A câmera precisa estar afastada do alvo.',
  )
const label = z.string().trim().min(1).max(80)
export const sceneSchema = z.strictObject({
  title: label,
  format: z.enum(['9:16', '16:9']),
  seconds: z.number().int().min(1).max(60),
  environment: z.enum(['studio', 'bedroom', 'ocean', 'office', 'investigation', 'street']),
  time: z.enum(['night', 'dusk', 'day']),
  weather: z.enum(['clear', 'mist', 'rain']),
  light: z.number().int().min(0).max(2),
  camera: camera.nullable(),
  endCamera: camera.nullable(),
  objects: z
    .array(
      z.strictObject({
        asset: z.string().regex(/^[a-z0-9-]+$/),
        action: z.string().min(1).max(64).optional(),
        expression: z.string().min(1).max(32).optional(),
        supports: z.boolean().optional(),
        wear: z.array(z.string().min(1).max(64)).max(16).optional(),
        position: xyz,
        rotation: xyz,
        scale: z.number().min(0.001).max(1000),
      }),
    )
    .max(32),
  note: z.string().max(2000),
})
export type Scene = z.infer<typeof sceneSchema>
export function validateObjects(scene: Scene, items: Item[]) {
  for (const obj of scene.objects) {
    const item = items.find(a => a.id === obj.asset && !a.environment)
    if (!item) throw Error('Modelo ausente no acervo.')
    const part = item.part
    if (obj.expression && !part?.expressions?.some(e => e.id === obj.expression))
      throw Error('Expressão indisponível para este modelo.')
    if (obj.supports && !part?.supports) throw Error('Apoios indisponíveis para este modelo.')
    if (obj.action && !part?.actions?.some(a => a.id === obj.action))
      throw Error('Movimento indisponível para este modelo.')
    if (
      obj.wear &&
      (!part?.mounts ||
        new Set(obj.wear).size !== obj.wear.length ||
        obj.wear.some(key => !part.mounts!.some(m => m.key === key)))
    )
      throw Error('Figurino incompatível com este modelo.')
    for (const mount of part?.mounts ?? []) {
      if (
        (!obj.wear || obj.wear.includes(mount.key)) &&
        !items.some(a => a.part?.set === part?.set && a.part?.key === mount.key)
      )
        throw Error('Acessório ausente no acervo.')
    }
  }
}
export type Document = { id: string; revision: number; updated: number; scene: Scene }
export const sceneId = z.string().regex(/^(?:[0-9]+-[a-z0-9-]+|cena-[a-f0-9-]{36})$/)
export const writeSchema = z.strictObject({
  id: sceneId.optional(),
  revision: z.number().int().nonnegative(),
  scene: sceneSchema,
})
const metadata = z.strictObject({
  name: label,
  origin: z.string().trim().min(1).max(180),
  license: z.string().trim().min(1).max(240),
})
export class Conflict extends Error {}
function initial(id: string, title: string): Scene {
  const scene: Scene = {
    title,
    format: '9:16',
    seconds: 8,
    environment: 'studio',
    time: 'dusk',
    weather: 'clear',
    light: 0,
    camera: null,
    endCamera: null,
    objects: [],
    note: '',
  }
  if (id === '003-mary-celeste') scene.environment = 'ocean'
  if (id === '001-rockstar') {
    scene.environment = 'bedroom'
    scene.time = 'night'
    scene.camera = { eye: [1.78, 1.6, 1.16], target: [-0.58, 0.96, -0.38], fov: 53 }
    scene.endCamera = { eye: [1.32, 1.36, 0.3], target: [-0.34, 1.05, -0.41], fov: 43 }
    scene.objects.push({ asset: 'person', position: [-0.39, 0.075, -0.4], rotation: [0, -8, 0], scale: 1 })
  }
  if (id === '002-mouse') {
    scene.camera = { eye: [1.42, 1.34, 2.56], target: [0, 0.24, 0], fov: 48 }
    scene.endCamera = { eye: [-0.35, 2.1, 2.27], target: [-0.02, 0.26, 0], fov: 52 }
    scene.objects.push({ asset: 'wood', position: [0, 0, 0], rotation: [0, 30, 0], scale: 8 })
  }
  return scene
}
export function localStore(folder = join(base, 'local')) {
  if (folder !== ':memory:') mkdirSync(folder, { recursive: true, mode: 0o700 })
  const db = new DatabaseSync(folder === ':memory:' ? folder : join(folder, 'estudio.sqlite'))
  db.exec(`PRAGMA busy_timeout=3000;
 CREATE TABLE IF NOT EXISTS assets (id TEXT PRIMARY KEY, info TEXT NOT NULL, glb BLOB NOT NULL, thumb BLOB NOT NULL);
 CREATE TABLE IF NOT EXISTS scenes (id TEXT PRIMARY KEY, revision INTEGER NOT NULL, updated INTEGER NOT NULL, data TEXT NOT NULL);`)
  const builtin: Item[] = JSON.parse(readFileSync(join(base, 'library/catalog.json'), 'utf8'))
  function catalog(): Item[] {
    return builtin.concat(
      db
        .prepare('SELECT info FROM assets ORDER BY rowid DESC')
        .all()
        .map(row => describeModel(JSON.parse(String(row.info)))),
    )
  }
  function asset(id: string, type: 'glb' | 'jpg') {
    const row = db
      .prepare(
        type === 'glb'
          ? 'SELECT glb AS file FROM assets WHERE id=?'
          : 'SELECT thumb AS file FROM assets WHERE id=?',
      )
      .get(id)
    return row?.file as Uint8Array | undefined
  }
  function add(model: Buffer, thumb: Buffer, input: unknown) {
    const info = metadata.parse(input)
    inspectModel(model)
    if (!thumb.length || thumb.length > 150000 || thumb.readUInt16BE(0) !== 0xffd8)
      throw Error('Miniatura inválida.')
    const sha256 = createHash('sha256').update(model).digest('hex')
    const id = 'glb-' + sha256
    const original = catalog().find(item => item.sha256 === sha256)
    if (original) return { item: original, reused: true }
    const item: Item = {
      id,
      ...info,
      sha256,
      category: 'Importados',
      version: 1,
      metersPerUnit: 1,
      view: [25, 12],
      model: 'local/' + id + '.glb',
      thumbnail: 'local/' + id + '.jpg',
    }
    const result = db
      .prepare('INSERT OR IGNORE INTO assets VALUES (?,?,?,?)')
      .run(id, JSON.stringify(item), model, thumb)
    return {
      item: result.changes ? describeModel(item) : catalog().find(i => i.id === id)!,
      reused: !result.changes,
    }
  }
  async function list(): Promise<Project[]> {
    const all = await projects(base),
      items = catalog()
    for (const row of db.prepare('SELECT id, updated, revision, data FROM scenes').all()) {
      const scene: Scene = JSON.parse(String(row.data)),
        id = String(row.id)
      const project: Project = all.find(p => p.id === id) ?? {
        id,
        cover: 0,
        title: scene.title,
        clips: [],
        rendering: false,
      }
      const thumb = scene.environment === 'studio' ? scene.objects[0]?.asset : scene.environment
      project.draft = {
        title: scene.title,
        revision: Number(row.revision),
        updated: Number(row.updated),
        thumbnail: items.find(i => i.id === thumb)?.thumbnail,
        seconds: scene.seconds,
        format: scene.format,
      }
      if (!all.includes(project)) all.push(project)
    }
    const recent = (p: Project) => Math.max(p.draft?.updated ?? 0, ...p.clips.map(c => c.updated))
    return all.sort((a, b) => recent(b) - recent(a))
  }
  async function read(id: string, group?: string): Promise<Document> {
    if (id === 'nova') {
      const scene = initial(id, 'Nova cena')
      if (group) {
        const layout = group === 'leitura' ? readingRoom(catalog()) : assemble(catalog(), group)
        if (!layout) throw Error('Faltam avulsos para montar o canto de leitura.')
        Object.assign(scene, layout)
      }
      return { id, revision: 0, updated: 0, scene }
    }
    sceneId.parse(id)
    const row = db.prepare('SELECT * FROM scenes WHERE id=?').get(id)
    if (row)
      return {
        id,
        revision: Number(row.revision),
        updated: Number(row.updated),
        scene: sceneSchema.parse(JSON.parse(String(row.data))),
      }
    const episode = (await projects(base)).find(p => p.id === id)
    if (!episode) throw Error('Cena não encontrada.')
    return { id, revision: 0, updated: 0, scene: initial(id, episode.title) }
  }
  async function save(data: unknown): Promise<Document> {
    const input = writeSchema.parse(data)
    const { scene, revision } = input
    const id = input.id ?? 'cena-' + randomUUID()
    if (input.id) await read(id)
    validateObjects(scene, catalog())
    const updated = Date.now(),
      content = JSON.stringify(scene)
    const result =
      revision === 0
        ? db.prepare('INSERT OR IGNORE INTO scenes VALUES (?,1,?,?)').run(id, updated, content)
        : db
            .prepare('UPDATE scenes SET revision=revision+1,updated=?,data=? WHERE id=? AND revision=?')
            .run(updated, content, id, revision)
    if (!result.changes)
      throw new Conflict('Há uma edição mais recente. Reabra a cena ou salve como cópia.')
    return { id, revision: revision + 1, updated, scene }
  }
  return { catalog, list, add, asset, read, save, close: () => db.close() }
}
export type Store = ReturnType<typeof localStore>
