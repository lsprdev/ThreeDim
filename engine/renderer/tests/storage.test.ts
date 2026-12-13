import { test, type TestContext } from 'node:test'
import assert from 'node:assert/strict'
import { dirname, join, resolve } from 'node:path'
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { workspace } from '../storage.ts'
import { hash } from '../timeline.ts'

function sandbox(t: TestContext) {
  const parent = resolve(import.meta.dirname, '../../../.cache/threedim')
  mkdirSync(parent, { recursive: true })
  const lab = mkdtempSync(join(parent, 'test-'))
  t.after(() => rmSync(lab, { recursive: true, force: true }))
  return lab
}

test('Prévias compartilham um endereço e descartam somente os planos antigos do episódio', t => {
  const root = sandbox(t)
  const session = workspace(root, 'teste')
  const other = workspace(root, 'outro')
  assert.throws(() => workspace(root, 'teste'), /ativa/)
  const a = hash('a'), b = hash('b')
  const clip = Buffer.from('plano')
  other.cache.put(a, clip)
  session.cache.put(a, clip)
  const file = session.preview(clip, clip, {}, [a])
  session.cache.put(b, clip)
  const updated = session.preview(Buffer.from('novo'), clip, {}, [b])
  assert.equal(file, updated)
  assert.equal(readFileSync(file, 'utf8'), 'novo')
  assert.equal(session.cache.get(a), undefined)
  assert.deepEqual(session.cache.get(b), clip)
  assert.deepEqual(other.cache.get(a), clip)
  assert.ok(!existsSync(join(root, 'exports')))
  session.close()
  other.close()
})

test('Falha preserva a entrega e a retomada. O sucesso deixa só um MP4, sem apagar arquivos alheios', t => {
  const root = sandbox(t)
  const session = workspace(root, 'teste')
  const dir = dirname(session.output)
  mkdirSync(dir, { recursive: true })
  writeFileSync(session.output, 'original')
  writeFileSync(join(dir, 'anotacao.txt'), 'do usuário')
  const key = hash('plano')
  const clip = Buffer.from('temporário')
  session.cache.put(key, clip)
  const preview = session.preview(clip, clip, {}, [key])
  const area = dirname(preview)
  writeFileSync(join(area, 'clips', 'outro.bin'), 'manual')
  const candidate = join(session.work, 'reel.mp4')
  writeFileSync(candidate, 'incompleto')
  assert.throws(() => session.finish('a', {}, () => { throw Error('sem áudio') }), /sem áudio/)
  assert.equal(readFileSync(session.output, 'utf8'), 'original')
  assert.ok(existsSync(preview))
  assert.deepEqual(session.cache.get(key), clip)
  writeFileSync(candidate, 'validado')
  session.finish('b', {}, path => assert.equal(readFileSync(path, 'utf8'), 'validado'))
  session.close()
  assert.deepEqual(readdirSync(dir).sort(), ['anotacao.txt', 'reel.mp4'])
  assert.equal(readFileSync(session.output, 'utf8'), 'validado')
  assert.deepEqual(readdirSync(area).sort(), ['clips', 'final.json'])
  assert.deepEqual(readdirSync(join(area, 'clips')), ['outro.bin'])
  const again = workspace(root, 'teste')
  again.preview(clip, clip, {}, [])
  assert.ok(!again.reuse('a'))
  assert.ok(existsSync(preview))
  assert.ok(again.reuse('b'))
  assert.ok(!existsSync(preview))
  writeFileSync(session.output, 'alterado')
  assert.ok(!again.reuse('b'))
  again.close()
})
