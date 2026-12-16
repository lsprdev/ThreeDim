import { hash } from '../renderer/timeline.ts'
import type { Item } from '../../library/catalog.ts'
import type { Word } from '../subtitles/timing.ts'

export type Box = [number, number, number, number]
type Review = 'checked' | 'pending' | 'hypothesis' | 'dramatized'
type Reference = { url: string; consulted?: string }
type Scene = {
  id: string
  name?: string
  heading?: [string, string]
  duration: number
  environment: string
  character?: string
  camera: string
  action: string
  actionWord?: number
  weather?: string
  time?: string
  narration: string
  caption?: string
  paragraph?: boolean
  sourceIds: string[]
  review?: Review
  depiction?: 'reconstruction' | 'illustration'
  avoid?: Box[]
}
type Look = { format?: string; fps?: number; style?: string; voice?: string; language?: string }
export type Story = Look & {
  id: string
  title: string
  channel: string
  duration: number
  timing?: 'fixed' | 'voice'
  scenes: Scene[]
  resources?: Record<string, number>
  sources: Record<string, string | Reference>
}
export type Channel = Look & {
  id: string
  voiceByFormat?: Record<string, string>
  secondaryVoice?: string
  voices?: Record<string, { id: string }>
  palette: { background: string; primary: string; accent: string }
  subtitles: { font: string; maxLines: number; highlight: string }
  speech: {
    model: string
    creditsPerCharacter: number
    budget: number
    license: string
    settings?: Record<string, number | boolean>
    outputFormat?: string
  }
}
export type Asset = Pick<Item, 'id' | 'version' | 'category' | 'name' | 'thumbnail'>
export type Take = { voiceKey: string; sha256: string; credits: number; license: string }
const idPattern = /^[a-z0-9]+(?:[-_][a-z0-9]+)*$/
export function checkId(value: string) {
  if (typeof value !== 'string' || !idPattern.test(value)) throw Error('Identificador inválido')
  return value
}
function required(value: string, field: string) {
  if (typeof value !== 'string' || !value.trim()) throw Error('Preencha ' + field)
  return value.trim()
}
function resolveSources(input: Story['sources']) {
  const sources = new Map<string, Reference>()
  for (const [key, value] of Object.entries(input)) {
    const ref = typeof value === 'string' ? { url: value } : value
    const url = URL.parse(ref.url)
    if (!url || url.protocol !== 'https:' || url.username || url.password || url.search)
      throw Error('Fonte inválida ou com parâmetros privados em ' + key)
    if (ref.consulted !== undefined) {
      const date = new Date(ref.consulted)
      if (!Number.isFinite(date.getTime()) || date.toISOString().slice(0, 10) !== ref.consulted)
        throw Error('Data de consulta inválida em ' + key)
    }
    sources.set(checkId(key), { url: url.href, consulted: ref.consulted })
  }
  return sources
}
export function compile(story: Story, channel: Channel, assets: Asset[], take?: Take, words?: Word[]) {
  const id = checkId(story.id)
  if (checkId(story.channel) !== checkId(channel.id)) throw Error('Canal diferente do roteiro')
  const title = required(story.title, 'o título')
  const fps = story.fps ?? channel.fps ?? 30
  const format = story.format ?? channel.format ?? '9:16'
  if (!Number.isInteger(fps) || fps < 1 || fps > 120) throw Error('FPS inválido')
  if (!['9:16', '16:9'].includes(format)) throw Error('Proporção inválida')
  const style = checkId(story.style ?? channel.style ?? 'documentary')
  const voice = checkId(story.voice ?? channel.voiceByFormat?.[format] ?? channel.voice ?? '')
  const voiceId = channel.voices?.[voice]?.id
  if (channel.voices && !voiceId) throw Error('Voz ausente no perfil do canal: ' + voice)
  const language = required(story.language ?? channel.language ?? 'pt-BR', 'o idioma')
  const { model, budget, license, creditsPerCharacter } = channel.speech
  checkId(model)
  if (
    !Number.isSafeInteger(budget) ||
    budget < 0 ||
    !Number.isFinite(creditsPerCharacter) ||
    creditsPerCharacter <= 0
  )
    throw Error('Orçamento ou custo inválido')
  if (!['noncommercial-attribution', 'commercial', 'review'].includes(license))
    throw Error('Licença de voz desconhecida')
  const { palette, subtitles } = channel
  if (
    ![palette.background, palette.primary, palette.accent].every(s => /^#[a-f\d]{6}$/i.test(s)) ||
    ![1, 2].includes(subtitles.maxLines) ||
    subtitles.highlight !== 'active-word' ||
    !/^[\p{L}\d -]+$/u.test(subtitles.font)
  )
    throw Error('Estilo de legenda inválido')
  if (
    !Number.isFinite(story.duration) ||
    story.duration <= 0 ||
    story.duration > 3600 ||
    !Array.isArray(story.scenes) ||
    !story.scenes.length
  )
    throw Error('Duração ou sequência inválida')
  const catalog = new Map(assets.map(a => [a.id, a]))
  function asset(name: string, category?: string) {
    const item = catalog.get(checkId(name))
    if (
      !item ||
      (category ? item.category !== category : !['Ambientes', 'Maquetes'].includes(item.category))
    )
      throw Error('Recurso desconhecido ou incompatível: ' + name)
    if (story.resources && story.resources[name] !== item.version)
      throw Error('Versão incompatível em ' + name)
    const { id, version, thumbnail } = item
    return { id, version, thumbnail, name: item.name }
  }
  for (const [key, v] of Object.entries(story.resources ?? {}))
    if (!catalog.has(checkId(key)) || catalog.get(key)?.version !== v)
      throw Error('Versão de recurso inválida em ' + key)
  const sources = resolveSources(story.sources)
  const ids = new Set<string>()
  let cursor = 0,
    text = ''
  let wordIndex = 0,
    frame = 0
  if (story.timing !== undefined && !['fixed', 'voice'].includes(story.timing))
    throw Error('Modo de sincronização inválido')
  const plans = story.scenes.map((scene, i) => {
    const { id: label, camera, action, weather = 'clear', time = 'night', duration } = scene
    if (ids.has(checkId(label))) throw Error('Plano duplicado: ' + label)
    ids.add(label)
    const start = frame
    cursor += duration
    let end = Math.round(cursor * fps)
    if (!Number.isFinite(duration) || duration <= 0) throw Error('Plano sem duração válida: ' + label)
    const environment = asset(scene.environment)
    const character = scene.character === undefined ? undefined : asset(scene.character, 'Personagens')
    if (!['night', 'day', 'dusk'].includes(time) || !['mist', 'rain', 'clear'].includes(weather))
      throw Error('Atmosfera inválida em ' + label)
    if (
      !['orbit', 'slow-push', 'tracking', 'rack-focus', 'close', 'over-shoulder', 'dolly-zoom'].includes(
        camera,
      )
    )
      throw Error('Câmera desconhecida em ' + label)
    if (
      ![
        'typing',
        'walking',
        'reveal-laptop',
        'look-at-tv',
        'reveal-screen',
        'reveal-post',
        'abstract-grid',
        'tv-off',
        'observe',
        'outline',
      ].includes(action)
    )
      throw Error('Ação desconhecida em ' + label)
    const review = scene.review ?? 'pending',
      depiction = scene.depiction ?? 'reconstruction'
    if (
      !['pending', 'checked', 'hypothesis', 'dramatized'].includes(review) ||
      !['illustration', 'reconstruction'].includes(depiction)
    )
      throw Error('Revisão ou representação inválida em ' + label)
    if (!Array.isArray(scene.sourceIds) || !scene.sourceIds.length) throw Error('Faltam fontes em ' + label)
    const refs = scene.sourceIds.map(key => {
      const ref = sources.get(key)
      if (!ref || (review !== 'pending' && !ref.consulted))
        throw Error('Fonte ausente ou sem data em ' + label + ': ' + key)
      return ref
    })
    const narration = required(scene.narration, 'a fala de ' + label)
    const tokens = narration.split(/\s+/)
    if (scene.paragraph !== undefined && typeof scene.paragraph !== 'boolean')
      throw Error('Parágrafo inválido em ' + label)
    const trigger = scene.actionWord ?? 1
    if (!Number.isInteger(trigger) || trigger < 1 || trigger > tokens.length)
      throw Error('Palavra de ação inválida em ' + label)
    let actionFrame = start
    if (words && story.timing === 'voice') {
      const actionTime = words[wordIndex + trigger - 1]?.start
      wordIndex += tokens.length
      const last = words[wordIndex - 1]?.end,
        after = words[wordIndex]?.start
      if (!Number.isFinite(actionTime) || !Number.isFinite(last))
        throw Error('Marcas incompletas em ' + label)
      // Posicione o corte na pausa mais próxima, respeitando o fim da fala.
      const finish = Math.ceil(last * fps)
      end =
        after === undefined
          ? Math.max(end, finish)
          : Math.max(finish, Math.round(((last + after) * fps) / 2))
      actionFrame = Math.max(start, Math.ceil(actionTime * fps))
    }
    if (end <= start || actionFrame >= end) throw Error('Plano sem quadros suficientes: ' + label)
    frame = end
    const caption =
      scene.caption === undefined ? narration : required(scene.caption, 'a legenda de ' + label)
    text += (i ? (scene.paragraph ? '\n\n' : ' ') : '') + narration
    const avoid = scene.avoid ?? []
    if (
      !Array.isArray(avoid) ||
      avoid.some(
        box =>
          !Array.isArray(box) ||
          box.length !== 4 ||
          box.some(n => !Number.isFinite(n) || n < 0 || n > 1) ||
          box[0] >= box[2] ||
          box[1] >= box[3],
      )
    )
      throw Error('Área protegida inválida em ' + label)
    const visual = { environment, character, camera, action, weather, time }
    const heading = scene.heading
    if (
      heading !== undefined &&
      (!Array.isArray(heading) ||
        heading.length !== 2 ||
        heading.some(part => typeof part !== 'string' || !part.trim()))
    )
      throw Error('Cartela inválida em ' + label)
    const imageKey = hash(
      JSON.stringify([id, label, format, fps, style, end - start, actionFrame - start, visual]),
    )
    return {
      id: label,
      name: required(scene.name ?? environment.name, 'o nome do plano'),
      heading,
      start,
      end,
      actionFrame,
      ...visual,
      review,
      depiction,
      refs,
      narration,
      caption,
      avoid,
      imageKey,
    }
  })
  if (Math.abs(story.duration - cursor) > 1e-7)
    throw Error('A soma dos planos difere da duração do episódio')
  if (words && (words.map(w => w.text).join(' ') !== text.split(/\s+/).join(' ') || frame > 3600 * fps))
    throw Error('Tempos incompatíveis com o roteiro')
  // Preserve a chave dos canais que ainda usam apenas o nome da voz.
  const { settings, outputFormat } = channel.speech
  const identity: unknown[] = [voice, language, model, text]
  if (voiceId || settings || outputFormat)
    identity.push(voiceId, outputFormat, Object.entries(settings ?? {}).sort())
  const key = hash(JSON.stringify(identity))
  const reusable =
    !!take && take.voiceKey === key && take.license === license && /^[a-f0-9]{64}$/.test(take.sha256)
  const estimate = Math.ceil(Array.from(text).length * creditsPerCharacter)
  const needed = reusable ? 0 : estimate
  const speech = {
    voice,
    language,
    model,
    key,
    license,
    budget,
    estimate,
    needed,
    reusable,
    withinBudget: needed <= budget,
  }
  return {
    id,
    title,
    channel: channel.id,
    style,
    palette,
    subtitles,
    fps,
    format,
    frames: frame,
    plans,
    speech,
    text,
  }
}
export type Plan = ReturnType<typeof compile>
