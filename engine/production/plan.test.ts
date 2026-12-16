import { test } from 'node:test'
import assert from 'node:assert/strict'
import { join, resolve } from 'node:path'
import { readFileSync, mkdtempSync, mkdirSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { hash } from '../renderer/timeline.ts'
import { align, blocks, srt, type Mark } from '../subtitles/timing.ts'
import { captionBox } from '../subtitles/paint.ts'
import { safeArea } from '../cameras/cinematic.ts'
import { shots } from '../../episodes/003-mary-celeste/edit.ts'
import { compile, type Story, type Asset, type Channel } from './plan.ts'
import { readPlan, mary } from './read.ts'

const root = resolve(import.meta.dirname, '../..')
const channel: Channel = JSON.parse(readFileSync(join(root, 'channels/misterios/canal.json'), 'utf8'))
const library: Asset[] = JSON.parse(readFileSync(join(root, 'library/catalog.json'), 'utf8'))
function draft(): Story {
  return {
    id: '004-teste',
    title: 'Ensaio',
    channel: 'misterios',
    duration: 3,
    sources: { livro: { url: 'https://example.org/livro', consulted: '2026-12-13' } },
    resources: { ocean: 1 },
    scenes: ['Um barco.', 'Olhe ali.', 'Só água.'].map((narration, i) => ({
      id: 'barco-' + i,
      duration: 1,
      environment: 'ocean',
      camera: 'orbit',
      action: 'observe',
      review: 'checked',
      sourceIds: ['livro'],
      narration,
    })),
  }
}

test('O formato escolhe a voz do canal e uma direção explícita prevalece', () => {
  const profile: Channel = JSON.parse(readFileSync(join(root, 'channels/hightechinseconds/canal.json'), 'utf8'))
  const story = draft()
  story.channel = profile.id
  const short = compile(story, profile, library)
  assert.equal(short.format, '9:16')
  assert.equal(short.speech.language, 'en-US')
  assert.equal(short.speech.voice, 'liam')
  assert.equal(short.frames, 90)
  assert.equal(short.palette.accent, '#D6FB04')
  const wide = compile({ ...story, format: '16:9' }, profile, library)
  assert.equal(wide.speech.voice, 'chris')
  assert.notEqual(wide.plans[0].imageKey, short.plans[0].imageKey)
  const other = compile({ ...story, format: '16:9', voice: profile.secondaryVoice }, profile, library)
  assert.equal(other.speech.voice, 'bella')
  assert.notEqual(other.speech.key, wide.speech.key)
  assert.equal(other.plans[0].imageKey, wide.plans[0].imageKey)
  assert.throws(() => compile({ ...story, voice: 'desconhecida' }, profile, library), /Voz ausente/)
  profile.speech.settings = { speed: 1.07 }
  assert.notEqual(compile(story, profile, library).speech.key, short.speech.key)
  assert.equal(compile(draft(), channel, library).speech.language, 'pt-BR')
})

test('O exemplo usa referências de acervo e marca apuração pendente', () => {
  const example = readPlan(root, 'exemplo')
  assert.equal(example.frames, 1350)
  assert.equal(example.plans.length, 8)
  assert.equal(example.plans[0].character?.id, 'person')
  assert.equal(example.plans[0].caption, 'Ele tinha apenas 17 anos.')
  assert.equal(example.plans[2].environment.version, 2)
  assert.ok(example.plans.every(s => s.review === 'pending'))
  assert.equal(example.speech.needed, 527)
  assert.equal(example.speech.reusable, false)
  assert.throws(() => readPlan(root, '../exemplo'))
})

test('Valida identificadores, cortes, referências, revisão, versões e parâmetros do canal', () => {
  const cases: ((s: Story) => void)[] = [
    s => (s.id = '.'),
    s => (s.channel = 'tecnologia'),
    s => (s.fps = 0),
    s => (s.fps = 29.5),
    s => (s.format = '4:3'),
    s => (s.scenes[1].id = s.scenes[0].id),
    s => (s.scenes[0].duration = 0.001),
    s => (s.duration = 4),
    s => (s.scenes[1].environment = 'tv'),
    s => (s.scenes[1].character = 'ocean'),
    s => (s.resources!.ocean = 2),
    s => (s.scenes[0].sourceIds = ['outro']),
    s => (s.scenes[0].review = 'erro' as 'checked'),
    s => (s.sources.livro = 'https://example.org'),
    s => (s.sources.livro = { url: 'https://example.org', consulted: '2026-02-30' }),
    s => (s.scenes[0].camera = 'erro'),
    s => (s.scenes[0].action = 'erro'),
    s => (s.scenes[0].avoid = [[0.4, 0.5, 0.1, 0.9]]),
    s => (s.scenes[1].actionWord = 3),
  ]
  for (const alter of cases) {
    const s = draft()
    alter(s)
    assert.throws(() => compile(s, channel, library), String(alter))
  }
  assert.throws(() => compile(draft(), { ...channel, speech: { ...channel.speech, budget: -1 } }, library))
  const s = draft()
  s.scenes.forEach(c => (c.duration = 0.15))
  s.duration = 0.45
  assert.deepEqual(
    compile(s, channel, library).plans.map(p => p.start),
    [0, 5, 9],
  )
  s.fps = 60
  assert.equal(compile(s, channel, library).frames, 27)
})

test('A grafia e a cor preservam imagem e voz. Inserir um plano preserva a identidade dos seguintes', () => {
  const s = draft(),
    original = compile(s, channel, library)
  s.scenes[0].caption = '1 barco.'
  const changed = compile(s, { ...channel, palette: { ...channel.palette, accent: '#22ff00' } }, library)
  assert.equal(changed.speech.key, original.speech.key)
  assert.equal(changed.plans[0].imageKey, original.plans[0].imageKey)
  s.scenes.unshift({ ...s.scenes[0], id: 'novo' })
  s.duration++
  const longer = compile(s, channel, library)
  assert.equal(longer.plans[1].imageKey, original.plans[0].imageKey)
  assert.notEqual(longer.speech.key, original.speech.key)
  s.scenes[1].weather = 'rain'
  const rain = compile(s, channel, library)
  assert.notEqual(longer.plans[1].imageKey, rain.plans[1].imageKey)
  assert.equal(longer.speech.key, rain.speech.key)
})

test('O custo simulado só zera com tomada compatível em disco. Não há serviço externo', t => {
  const dir = mkdtempSync(join(tmpdir(), 'threedim-'))
  t.after(() => rmSync(dir, { recursive: true, force: true }))
  const s = draft(),
    folder = join(dir, 'episodes', s.id)
  for (const d of ['channels/misterios', 'library', 'episodes/' + s.id + '/tomada'])
    mkdirSync(join(dir, d), { recursive: true })
  const config = { ...channel, speech: { ...channel.speech, budget: 1 } }
  writeFileSync(join(dir, 'channels/misterios/canal.json'), JSON.stringify(config))
  writeFileSync(join(dir, 'library/catalog.json'), JSON.stringify(library))
  writeFileSync(join(folder, 'roteiro.json'), JSON.stringify(s))
  const initial = readPlan(dir, s.id)
  assert.equal(initial.speech.withinBudget, false)
  const words = initial.text.split(' ').map((w, i) => [w, i * 0.45, i * 0.45 + 0.35])
  const file = join(folder, 'tomada/voz.mp3')
  writeFileSync(
    join(folder, 'palavras.json'),
    JSON.stringify({
      voiceKey: initial.speech.key,
      credits: 4,
      sha256: hash('amostra'),
      words,
      license: config.speech.license,
    }),
  )
  assert.equal(readPlan(dir, s.id).speech.reusable, false)
  writeFileSync(file, 'amostra')
  const cached = readPlan(dir, s.id)
  assert.equal(cached.speech.needed, 0)
  assert.equal(cached.speech.withinBudget, true)
  assert.equal(cached.previousCredits, 4)
  writeFileSync(file, 'incompleta')
  assert.equal(readPlan(dir, s.id).speech.reusable, false)
  writeFileSync(file, 'amostra')
  for (const key of ['voice', 'language', 'model', 'license']) {
    const c = structuredClone(config)
    if (key === 'voice' || key === 'language') c[key] = 'outro'
    else if (key === 'license') c.speech.license = 'commercial'
    else c.speech.model = 'outro'
    writeFileSync(join(dir, 'channels/misterios/canal.json'), JSON.stringify(c))
    assert.equal(readPlan(dir, s.id).speech.reusable, false, key)
  }
})

test('Uma frase mais longa desloca o corte e a ação na segunda palavra sem cortar o áudio', () => {
  const s = draft()
  s.timing = 'voice'
  s.scenes[1].actionWord = 2
  function schedule(extra: number) {
    const text = compile(s, channel, library).text
    const marks: Mark[] = text
      .split(' ')
      .map((w, i) => [w, i * 0.5 + (i >= 2 ? extra : 0), i * 0.5 + 0.3 + (i >= 1 ? extra : 0)])
    const words = align(text, marks)
    const result = compile(s, channel, library, undefined, words)
    return { result, lines: blocks(result, words) }
  }
  const { result: a, lines: first } = schedule(0),
    { result: b, lines: second } = schedule(0.6)
  assert.equal(b.plans[1].start, a.plans[1].start + 18)
  assert.equal(b.plans[1].actionFrame, a.plans[1].actionFrame + 18)
  assert.equal(b.plans[1].imageKey, a.plans[1].imageKey)
  assert.equal(b.plans[1].start, b.plans[0].end)
  assert.ok(b.frames >= 3.4 * b.fps)
  assert.equal(second[1].start, first[1].start + 0.6)
  assert.ok(second[0].end <= b.plans[0].end / b.fps)
})

test('Marcas inconsistentes e pausas que quebram palavras são rejeitadas', () => {
  const data: Mark[] = [
    ['Um', 0, 0.25],
    ['barco', 0.3, 1],
  ]
  assert.throws(() => align('Um bote', data))
  assert.throws(() => align('Um', data))
  assert.throws(() =>
    align('Um barco', data, [
      { start: 0, at: 0.1 },
      { start: 0.2, at: 0.4 },
    ]),
  )
  assert.throws(() =>
    align('Um barco', data, [
      { start: 0, at: 0.1 },
      { start: 0.3, at: 0.2 },
    ]),
  )
  assert.throws(() => align('Um barco', [['Um', 0, 0.4], data[1]]))
})

test('O Mary Celeste preserva a leitura, os cortes, a hipótese e os tempos do SRT gerado', () => {
  const p = readPlan(root, mary)
  assert.equal(p.frames, 1650)
  assert.equal(p.text, readFileSync(join(root, 'episodes', mary, 'narracao.txt'), 'utf8').trim())
  assert.equal(p.speech.estimate, 711)
  assert.equal(p.wordCount, 125)
  assert.equal(p.captions.length, 30)
  assert.equal(p.plans[12].review, 'hypothesis')
  assert.equal(p.plans[4].review, 'dramatized')
  assert.deepEqual(
    p.plans.map(s => s.start),
    shots.map(s => Math.ceil(s.start * 30)),
  )
  assert.ok(p.plans.every(s => s.refs.every(r => r.consulted === '2026-12-13')))
  const words = p.captions.flatMap(c => c.words)
  assert.deepEqual(
    words.find(w => w.text === '1872,'),
    { text: '1872,', start: 9.06, end: 10.81 },
  )
  assert.equal(words.find(w => w.text === '25')?.end, 30.91)
  assert.equal(p.captions.at(-1)?.end, 52.91)
  assert.equal(
    p.captions.map(c => c.words.map(w => w.text).join(' ')).join(' '),
    p.plans.map(s => s.caption).join(' '),
  )
  const body = srt(p.captions)
  assert.equal(body.match(/-->/g)?.length, 30)
  assert.match(body, /00:00:08,210 --> 00:00:10,810\nEm dezembro de 1872,/)
  assert.ok(!body.includes('undefined'))
})

test('Margens e caixas protegidas afastam o texto de rostos ou objetos marcados', () => {
  const initial = captionBox([]),
    moved = captionBox([[0.2, 0.52, 0.6, 0.86]])
  assert.ok(moved[3] < initial[1])
  for (const [x, y, right, bottom] of Object.values(safeArea))
    for (const [a, b, c, d] of [initial, moved]) assert.ok(a >= x && b >= y && c <= right && d <= bottom)
  assert.throws(() => captionBox([[0, 0, 1, 1]]))
})
