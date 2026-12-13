import { test } from 'node:test'
import assert from 'node:assert/strict'
import pieces from '../library/turno.json' with { type: 'json' }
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

test('O escritório usa as peças uma vez, com dois acessórios fixados ao investigador', () => {
  const doc = scene()
  validateObjects(doc, items)
  assert.equal(doc.seconds, 15)
  assert.equal(doc.objects.length, 12)
  assert.equal(doc.objects[0].asset, actor.id)
  assert.deepEqual(assemble([...items].reverse(), 'turno'), assemble(items, 'turno'))
  const roots = doc.objects.map(o => items.find(i => i.id === o.asset)!.part!.key)
  const accessories = actor.part!.mounts!.map(m => m.key)
  assert.deepEqual([...roots, ...accessories].sort(), pieces.map(p => p.key).sort())
  assert.equal(new Set(items.map(i => i.id)).size, 14)
  assert.equal(
    pieces.reduce((n, p) => n + p.meshes, 0),
    790,
  )
  assert.equal(doc.objects.filter(o => o.action === 'sequencia').length, 3)
  assert.throws(() => assemble(items.slice(1), 'turno'), /incompleto/)
  assert.throws(() => assemble(items, 'outro'), /incompleto/)
  const { part, ...sameName } = actor
  assert.equal(describePart({ ...sameName, sha256: '0'.repeat(64) }).part, undefined)
})

test('Expressões, piscada e apoio são específicos da versão com rosto', () => {
  const doc = scene()
  const target = doc.objects[0]
  const sha256 = '2d0af11f13924011289dd08500998e9fc8c1763d2189eb9fa5b008a195ecd19e'
  const old = describePart({ ...actor, id: 'glb-' + sha256, sha256, version: 1 })
  assert.equal(old.part?.key, 'investigador-v1')
  assert.equal(assemble([...items, old], 'turno').objects[0].asset, actor.id)
  assert.equal(actor.version, 2)
  target.expression = 'surpresa'
  validateObjects(doc, items)
  target.asset = old.id
  assert.throws(() => validateObjects(doc, [...items, old]), /Expressão/)
  delete target.expression
  validateObjects(doc, [...items, old])
  target.supports = true
  assert.throws(() => validateObjects(doc, [...items, old]), /Apoios/)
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
  assert.equal(frameTime(action('em-pe'), 7), 119 / 24)
  assert.equal(frameTime(action('sentar'), 0), 119 / 24)
  assert.equal(frameTime(action('sentar'), 12), 154 / 24)
  assert.equal(frameTime(action('ligar'), 0), 154 / 24)
  assert.equal(frameTime(action('caminhar'), 1.5), 13 / 24)
  assert.equal(frameTime(action('digitar'), 5), 10)
  assert.equal(frameTime(action('digitar'), 5, true), 15)
  assert.equal(frameTime(action('sequencia'), 20), 15)
})
