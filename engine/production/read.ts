import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { hash } from '../renderer/timeline.ts'
import { align, blocks, type Mark } from '../subtitles/timing.ts'
import { checkId, compile, type Story, type Channel, type Asset, type Take } from './plan.ts'
import { sections, shots, voiceHash, frames, fps } from '../../episodes/003-mary-celeste/edit.ts'

function json<T>(file: string): T {
  return JSON.parse(readFileSync(file, 'utf8'))
}

// O exemplo é um storyboard. As maquetes apenas ilustram o cenário pretendido.
const references = new Map(
  Object.entries({
    'hotel-night': 'hotel',
    'hotel-hall': 'hotel',
    'hotel-room': 'room',
    'evidence-room': 'investigation',
    'fan-room': 'bedroom',
    'monitor-wall': 'office',
  }),
)
function reference(story: Story) {
  for (const scene of story.scenes) {
    scene.name = scene.environment
    scene.environment = references.get(scene.environment) ?? scene.environment
    if (scene.character === 'masked-teen') scene.character = 'person'
  }
}
export const mary = '003-mary-celeste'
function checkEdit(plan: ReturnType<typeof compile>) {
  function movement(shot: (typeof shots)[number]) {
    const move = shot.move
    return move.dollyZoom
      ? 'dolly-zoom'
      : move.orbit
        ? 'orbit'
        : move.follow
          ? 'tracking'
          : move.focus
            ? 'rack-focus'
            : 'slow-push'
  }
  if (
    plan.frames !== frames ||
    plan.fps !== fps ||
    plan.format !== '9:16' ||
    plan.plans.length !== shots.length ||
    plan.plans.some(
      (p, i) =>
        p.start !== Math.ceil(shots[i].start * fps) ||
        p.name !== shots[i].name ||
        p.camera !== movement(shots[i]) ||
        p.action !== (i === 5 ? 'outline' : 'observe') ||
        p.character ||
        p.environment.id !== (shots[i].set === 'sea' ? 'ocean' : shots[i].set) ||
        p.time !== (shots[i].time ?? 'night') ||
        p.weather !== (shots[i].weather ?? 'clear'),
    )
  )
    throw Error('O roteiro diverge da direção de câmera do Mary Celeste. Revise os planos.')
}
export function readPlan(root: string, name: string) {
  const id = checkId(name === 'mary-celeste' ? mary : name),
    sample = id === 'exemplo'
  const dir = sample ? join(root, 'docs/exemplos') : join(root, 'episodes', id)
  const story = json<Story>(join(dir, sample ? 'episodio.json' : 'roteiro.json'))
  if (!sample && story.id !== id) throw Error('Pasta e identificador do episódio divergem')
  const channel = json<Channel>(
    join(sample ? dir : join(root, 'channels', checkId(story.channel)), 'canal.json'),
  )
  const assets = json<Asset[]>(join(root, 'library/catalog.json'))
  if (sample) reference(story)
  if (id === mary) {
    for (const [key, title] of [
      ['hold', 'Porão'],
      ['chart', 'Carta náutica'],
    ])
      assets.push({ id: key, name: title, category: 'Ambientes', version: 1, thumbnail: '' })
  }
  const marksPath = join(dir, 'palavras.json')
  const take = !sample && existsSync(marksPath) ? json<Take & { words: Mark[] }>(marksPath) : undefined
  if (
    take &&
    (!Number.isSafeInteger(take.credits) || take.credits < 0 || !/^[a-f0-9]{64}$/.test(take.sha256))
  )
    throw Error('Metadados da tomada inválidos')
  const voice = join(dir, 'tomada/voz.mp3')
  const available =
    take && existsSync(voice) && hash(readFileSync(voice)) === take.sha256 ? take : undefined
  const draft = compile(story, channel, assets, available)
  const synced = take && take.voiceKey === draft.speech.key && (id !== mary || take.sha256 === voiceHash)
  const words = synced ? align(draft.text, take.words, id === mary ? sections : undefined) : []
  const plan =
    words.length && story.timing === 'voice' ? compile(story, channel, assets, available, words) : draft
  if (id === mary) checkEdit(plan)
  const captions = words.length ? blocks(plan, words) : []
  return { ...plan, captions, wordCount: words.length, previousCredits: synced ? take.credits : undefined }
}
export type Production = ReturnType<typeof readPlan>

export function report(root: string, name: string, asJson: boolean) {
  const plan = readPlan(root, name)
  if (asJson) {
    console.log(JSON.stringify(plan, null, 2))
    return
  }
  const { speech } = plan
  console.log(plan.title + ' · ' + plan.format + ' · ' + plan.fps + ' fps · ' + plan.frames + ' quadros')
  console.table(
    plan.plans.map(p => ({
      plano: p.id,
      início: p.start,
      fim: p.end,
      recurso: p.environment.id + ' v' + p.environment.version,
      revisão: p.review,
    })),
  )
  console.log(plan.wordCount + ' palavras marcadas · ' + plan.captions.length + ' blocos de legenda')
  console.log('Simulação local · ' + speech.voice + ' · ' + speech.model + ' · ' + speech.license)
  console.log(
    'Estimativa de uma nova tomada: ' + speech.estimate + ' créditos. Orçamento: ' + speech.budget + '.',
  )
  console.log(
    speech.reusable
      ? 'Voz conferida. Reutilização sem custo.'
      : speech.withinBudget
        ? 'Sem tomada local compatível.'
        : 'Orçamento excedido.',
  )
  if (plan.plans.some(p => p.review === 'pending')) console.log('Há fontes pendentes de revisão.')
}
