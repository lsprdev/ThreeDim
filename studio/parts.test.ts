import { test } from 'node:test'
import assert from 'node:assert/strict'
import { describeModel } from '../library/acervo.ts'
import { readingRoom } from '../library/leitura.ts'
import singles from '../library/avulsos.json' with { type: 'json' }
import oldSingles from '../library/avulsos-anteriores.json' with { type: 'json' }
import pieces from '../library/turno.json' with { type: 'json' }
import previous from '../library/turno-anteriores.json' with { type: 'json' }
import { assemble, describePart } from '../library/turno.ts'
import { frameTime, expressionWeights } from '../engine/animation/parts.ts'
import { sceneSchema, validateObjects } from './local.ts'

const items = pieces.map(p =>
  describePart({
    id: 'glb-' + p.sha256,
    sha256: p.sha256,
    name: p.name,
    origin: 'ThreeDim',
    category: 'Importados',
    version: 1,
    metersPerUnit: 1,
    license: 'Original',
    thumbnail: '',
    model: p.key + '.glb',
  }),
)
const actor = items.find(i => i.part?.key === 'investigador')!
function scene() {
  return sceneSchema.parse({
    format: '9:16',
    environment: 'studio',
    light: 0,
    weather: 'clear',
    note: '',
    ...assemble(items, 'turno'),
  })
}

test('O canto de leitura usa apenas os avulsos necessários, em escala real e com quatro objetos na mesa', () => {
  const assets = singles.map(p =>
    describeModel({
      id: 'glb-' + p.sha256,
      sha256: p.sha256,
      name: p.name,
      origin: 'ThreeDim',
      category: 'Importados',
      version: 1,
      metersPerUnit: 1,
      license: 'Original',
      thumbnail: '',
      model: p.key + '.glb',
    }),
  )
  const old = oldSingles.map(p => {
    const current = assets.find(a => a.part?.key === p.key)!
    const prior = describeModel({
      ...current,
      id: 'glb-' + p.sha256,
      sha256: p.sha256,
      origin: 'ThreeDim',
      license: 'Original',
    })
    assert.equal(prior.category, 'Anteriores')
    assert.equal(prior.version, 1)
    assert.equal(prior.part?.key, p.key + '-v1')
    assert.deepEqual(prior.size, p.size)
    assert.equal(current.version, 2)
    assert.match(current.origin, /Poly Haven/)
    assert.match(current.license, /CC0/)
    return prior
  })
  assert.equal(old.length, 5)
  assert.deepEqual(readingRoom([...assets, ...old]), readingRoom(assets))
  assert.equal(readingRoom([...assets.filter(i => i.version === 1), ...old]), undefined)
  const subset = assets.filter(i => i.part!.key !== 'notebook')
  const layout = readingRoom(subset)!
  assert.deepEqual(layout, readingRoom([...assets, ...items].reverse()))
  assert.equal(readingRoom(subset.filter(i => i.part!.key !== 'mesa-lateral')), undefined)
  const doc = sceneSchema.parse({ ...scene(), ...layout })
  validateObjects(doc, subset)
  assert.equal(new Set(doc.objects.map(o => o.asset)).size, 9)
  for (const { position, asset, scale } of doc.objects) {
    const key = assets.find(i => i.id === asset)!.part!.key
    const top = ['camera', 'despertador', 'caderno', 'caneta'].includes(key)
    assert.equal(position[1], top ? 0.54 : 0)
    assert.equal(scale, 1)
  }
})

test('O escritório usa as peças uma vez, com dois acessórios fixados ao investigador', () => {
  const doc = scene()
  validateObjects(doc, items)
  assert.equal(doc.seconds, 15)
  assert.equal(doc.objects.length, 12)
  assert.equal(doc.objects[0].asset, actor.id)
  assert.deepEqual(assemble([...items].reverse(), 'turno'), assemble(items, 'turno'))
  const roots = doc.objects.map(o => items.find(i => i.id === o.asset)!.part!.key)
  const accessories = actor.part!.mounts!.filter(m => !m.embedded).map(m => m.key)
  assert.deepEqual([...roots, ...accessories].sort(), pieces.map(p => p.key).sort())
  assert.equal(new Set(items.map(i => i.id)).size, 14)
  assert.equal(
    pieces.reduce((n, p) => n + p.meshes, 0),
    574,
  )
  assert.equal(doc.objects.filter(o => o.action === 'sequencia').length, 3)
  assert.throws(() => assemble(items.slice(1), 'turno'), /incompleto/)
  assert.throws(() => assemble(items, 'outro'), /incompleto/)
  const { part, ...sameName } = actor
  assert.equal(describePart({ ...sameName, sha256: '0'.repeat(64) }).part, undefined)
})

test('O plano de digitação usa as versões atuais e preserva as peças dos rascunhos', () => {
  const old = previous.map(p => {
    const { part, ...item } = items.find(i => i.part?.key === p.key)!
    const before = describePart({ ...item, id: 'glb-' + p.sha256, sha256: p.sha256 })
    assert.equal(before.category, 'Anteriores')
    assert.deepEqual(before.part?.position, p.position)
    assert.equal(before.part?.key, p.key + '-v' + p.version)
    assert.equal(before.part?.meshes, p.meshes)
    assert.equal(before.version, p.version)
    return before
  })
  const legacy = old.find(i => i.part?.key === 'investigador-v3')!.part!
  assert.equal(legacy.supportVersions?.lenco, 'lenco-v1')
  assert.ok(!legacy.actions!.some(a => a.id === 'escrever'))
  assert.equal(actor.part!.actions!.length, 13)
  assert.equal(actor.part!.expressions!.length, 12)
  const all = items.concat(old)
  const supports = old.find(i => i.part?.key === 'investigador-v2')!.part!.supportVersions!
  assert.equal(supports.teclado, 'teclado-v1')
  assert.ok(Object.values(supports).every(key => old.some(i => i.part?.key === key)))
  const plan = sceneSchema.parse({ ...scene(), ...assemble(all, 'turno-digitacao') })
  assert.equal(plan.seconds, 5)
  validateObjects(plan, items)
  const lookup = (key: string) =>
    plan.objects.find(o => o.asset === items.find(i => i.part?.key === key)!.id)!
  assert.equal(lookup('teclado').action, 'digitar')
  assert.equal(lookup('terminal').action, 'ligado')
  assert.equal(lookup('investigador').action, 'digitar')
  assert.throws(
    () =>
      assemble(
        all.filter(i => i.part?.key !== 'teclado'),
        'turno-digitacao',
      ),
    /incompleto/,
  )
  for (const obj of plan.objects) {
    const key = items.find(i => i.id === obj.asset)!.part!.key
    obj.asset =
      old.find(i => i.part?.key === key + (key === 'investigador' ? '-v2' : '-v1'))?.id ?? obj.asset
  }
  plan.objects[0].expression = 'surpresa'
  validateObjects(plan, all)
})

test('Expressões, piscada e apoio são específicos da versão com rosto', () => {
  const doc = scene()
  const target = doc.objects[0]
  const sha256 = '2d0af11f13924011289dd08500998e9fc8c1763d2189eb9fa5b008a195ecd19e'
  const old = describePart({ ...actor, id: 'glb-' + sha256, sha256, version: 1 })
  assert.equal(old.part?.key, 'investigador-v1')
  assert.equal(assemble([...items, old], 'turno').objects[0].asset, actor.id)
  assert.equal(actor.version, 4)
  target.expression = 'surpresa'
  validateObjects(doc, items)
  target.asset = old.id
  assert.throws(() => validateObjects(doc, [...items, old]), /Expressão/)
  delete target.expression
  validateObjects(doc, [...items, old])
  target.supports = true
  assert.throws(() => validateObjects(doc, [...items, old]), /Apoios/)
  assert.equal(expressionWeights('auto', 'assustar', 0.5).medo, 1)
  assert.equal(expressionWeights('auto', 'comemorar', 1).alegria, 1)
  assert.equal(expressionWeights('auto', 'chorar', 1).choro, 1)
  assert.equal(expressionWeights('alegria', 'chorar', 1).choro, 0)
  assert.equal(expressionWeights('auto', 'em-pe', 19, true).choro, 1)
  assert.equal(expressionWeights('duvida', 'em-pe', 1).duvida, 1)
  assert.equal(expressionWeights('neutro', 'sequencia', 217 / 24).surpresa, 0)
  assert.equal(expressionWeights('auto', 'sequencia', 217 / 24).surpresa, 1)
  assert.equal(expressionWeights('foco', 'em-pe', 43 / 24).piscar, 1)
  assert.deepEqual(expressionWeights('auto', 'em-pe', 0), expressionWeights('auto', 'em-pe', 8))
})

test('Editor e MCP rejeitam movimentos e figurinos incompatíveis com o modelo', () => {
  const doc = scene()
  const spec = doc.objects.find(o => o.asset === actor.id)!
  spec.action = 'digitar'
  spec.wear = ['chapeu']
  validateObjects(
    doc,
    items.filter(i => i.part?.key !== 'lenco'),
  )
  assert.throws(
    () =>
      validateObjects(
        doc,
        items.filter(i => i.part?.key !== 'chapeu'),
      ),
    /ausente/,
  )
  spec.wear = ['chapeu', 'chapeu']
  assert.throws(() => validateObjects(doc, items), /Figurino/)
  spec.wear = ['mesa']
  assert.throws(() => validateObjects(doc, items), /Figurino/)
  spec.wear = []
  spec.action = 'chuva'
  assert.throws(() => validateObjects(doc, items), /Movimento/)
  delete spec.action
  validateObjects(
    doc,
    items.filter(i => i.category !== 'Figurino'),
  )
  const desk = doc.objects.find(o => o.asset === items.find(i => i.part?.key === 'mesa')!.id)!
  desk.action = 'digitar'
  assert.throws(() => validateObjects(doc, items), /Movimento/)
})

test('As ações usam os quadros originais a 24 fps, com pausa final ou repetição', () => {
  const action = (key: string) => actor.part!.actions!.find(a => a.id === key)!
  assert.equal(frameTime(action('em-pe'), 7), 864 / 24)
  assert.equal(frameTime(action('sentar'), 0), 119 / 24)
  assert.equal(frameTime(action('sentar'), 12), 154 / 24)
  assert.equal(frameTime(action('ligar'), 0), 154 / 24)
  assert.equal(frameTime(action('caminhar'), 1.5), 373 / 24)
  assert.equal(frameTime(action('digitar'), 5), 10)
  assert.equal(frameTime(action('digitar'), 5, true), 15)
  assert.equal(frameTime(action('sequencia'), 20), 15)
})
