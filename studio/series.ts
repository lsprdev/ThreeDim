import { readFile, readdir, realpath } from 'node:fs/promises'
import { resolve, join } from 'node:path'
import { z } from 'zod'

const slug = /^[a-z0-9]+(?:-[a-z0-9]+)*$/
const text = z.string().trim().min(1)
const positive = z.number().int().positive()
const profile = z.object({ title: text, genre: text, handle: text })
const model = z.string().regex(/^glb-[a-f0-9]{64}$/)
const appearance = z
  .object({
    story: z.string().regex(slug),
    role: text,
    castAs: text.optional(),
    chapters: z.array(positive).min(1).optional(),
  })
  .refine(a => Boolean(a.castAs) !== Boolean(a.chapters))
const world = z
  .object({
    title: text,
    ideas: z.array(text).default([]),
    entries: z
      .array(
        z.object({
          id: z.string().regex(slug),
          kind: z.enum(['lugar', 'midia', 'nucleo', 'morador']),
          name: text,
          note: text,
          model: model.optional(),
          appearances: z.array(appearance),
        }),
      )
      .min(1),
  })
  .refine(w => new Set(w.entries.map(e => e.id)).size === w.entries.length)
const chapter = z.object({
  number: positive,
  title: text,
  seconds: positive,
  setting: text,
  cast: z.array(text).min(1),
  summary: text,
  script: z.array(z.object({ who: text.optional(), text })).min(1),
  post: text,
})
const script = z
  .object({
    title: text,
    chapters: z.array(chapter).min(1),
  })
  .refine(s => s.chapters.every((c, i) => c.number === i + 1 && c.script[0].who))
const asset = z.object({
  kind: z.enum(['personagem', 'cenario', 'objeto']),
  name: text,
  note: text,
  chapters: z.array(positive).optional(),
  model: model.optional(),
})
const continuity = z.object({
  opening: z.string().regex(/^\d+-[a-z0-9-]+$/).optional(),
  assets: z.array(asset).default([]),
  projects: z.record(z.string().regex(/^[1-9]\d*$/), z.string().regex(/^\d+-[a-z0-9-]+$/)).default({}),
})

export type Chapter = z.infer<typeof chapter>
export type Series = z.infer<typeof script> & z.infer<typeof continuity>
export type PageInfo = z.infer<typeof profile> & {
  id: string
  stories: { id: string; title: string }[]
  world?: ReturnType<typeof resolveWorld>
  worldInvalid?: boolean
}

// O mesmo morador pode receber outro crédito em cada história. Nunca juntar homônimos por conta própria.
function resolveWorld(input: unknown, stories: Map<string, unknown>) {
  const data = world.parse(input)
  const sources = new Map(Array.from(stories, ([id, raw]) => [id, script.parse(raw)] as const))
  const credits = new Set<string>()
  const entries = data.entries.map(entry => {
    const appearances = entry.appearances.map(a => {
      const story = sources.get(a.story)
      if (!story) throw Error('Enredo desconhecido no universo.')
      if (a.castAs) {
        const key = a.story + '/' + a.castAs
        if (entry.kind !== 'morador' || credits.has(key)) throw Error('Crédito ambíguo no universo.')
        credits.add(key)
      }
      const chapters =
        a.chapters ??
        story.chapters
          .filter(c => c.cast.some(alias => alias.split(/ (?:por|em) /)[0] === a.castAs))
          .map(c => c.number)
      if (
        !chapters.length ||
        chapters.some(n => n > story.chapters.length) ||
        new Set(chapters).size !== chapters.length
      )
        throw Error('Revise o elenco ou os capítulos do universo.')
      return { ...a, chapters, title: story.title }
    })
    return { ...entry, appearances }
  })
  return { title: data.title, ideas: data.ideas, entries }
}

async function folders(base: string) {
  try {
    const entries = await readdir(base, { withFileTypes: true })
    return entries
      .filter(f => f.isDirectory() && slug.test(f.name))
      .map(f => f.name)
      .sort()
  } catch (e) {
    if ((e as NodeJS.ErrnoException).code === 'ENOENT') return []
    throw e
  }
}
async function localFile(file: string) {
  try {
    if ((await realpath(file)) === file) return await readFile(file)
  } catch (e) {
    if ((e as NodeJS.ErrnoException).code !== 'ENOENT') throw e
  }
}
async function json(dir: string, name: string) {
  const b = await localFile(join(dir, name + '.json'))
  return b && JSON.parse(b.toString())
}
export async function seriesData(
  folder: string,
  uri: string,
): Promise<PageInfo[] | Series | Buffer | undefined> {
  const root = resolve(folder, 'paginas')
  if (uri === '/api/paginas') {
    const pages: PageInfo[] = []
    if (folder === ':memory:') return pages
    for (const id of await folders(root)) {
      const dir = join(root, id)
      const meta = await json(dir, 'pagina')
      if (!meta) continue
      const stories: PageInfo['stories'] = [],
        sources = new Map<string, unknown>()
      for (const key of await folders(dir)) {
        const data = await json(join(dir, key), 'roteiro')
        if (data) {
          stories.push({ id: key, title: text.parse(data.title) })
          sources.set(key, data)
        }
      }
      const page: PageInfo = { id, ...profile.parse(meta), stories }
      try {
        const shared = await json(dir, 'universo')
        if (shared !== undefined) page.world = resolveWorld(shared, sources)
      } catch {
        // Um vínculo desatualizado não deve impedir a leitura dos roteiros.
        page.worldInvalid = true
      }
      pages.push(page)
    }
    return pages
  }
  const match = /^\/api\/paginas\/([^/]+)\/([^/]+)(\/capa)?$/.exec(uri)
  if (folder === ':memory:' || !match || !slug.test(match[1]) || !slug.test(match[2])) return
  const page = join(root, match[1])
  if (!(await localFile(join(page, 'pagina.json')))) return
  const dir = join(page, match[2])
  if (match[3]) return localFile(join(dir, 'capa.png'))
  const raw = await json(dir, 'roteiro')
  if (!raw) return
  const story = script.parse(raw)
  const notes = continuity.parse((await json(dir, 'continuidade')) ?? {})
  const length = story.chapters.length
  if (
    notes.assets.some(a => a.chapters?.some(n => n > length)) ||
    Object.keys(notes.projects).some(n => Number(n) > length)
  )
    throw Error('Capítulo inexistente na continuidade.')
  return { ...story, ...notes }
}
