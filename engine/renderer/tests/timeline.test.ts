import { test } from 'node:test'
import assert from 'node:assert/strict'
import { resolve } from 'node:path'
import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { timeline, format, hash } from '../timeline.ts'
import { rockstar } from '../rockstar.ts'
import { rockstarComposition } from '../composition.ts'
import { request } from '../cli.ts'

const root = resolve(import.meta.dirname, '../../..')
const vertical = format('reels', 180, 30)

test('O mapa vertical original cobre os 300 quadros sem lacunas', () => {
  const ep = rockstar(root)
  const ranges = timeline(ep, vertical, 'dev').map(p => [p.start, p.frames])
  assert.deepEqual(ranges, [
    [0, 54],
    [54, 94],
    [148, 62],
    [210, 45],
    [255, 45],
  ])
})
test('A duração usa cortes cumulativos em fps e proporções diferentes', () => {
  const ep = rockstar(root)
  for (const fps of [24, 25, 30, 60])
    for (const seconds of [1, 9.9, 10, 20]) {
      const plans = timeline(ep, format('16:9', 320, fps), 'dev', seconds)
      let end = 0
      for (const p of plans) {
        assert.equal(p.start, end)
        end += p.frames
      }
      assert.equal(end, Math.round(fps * seconds))
    }
})
test('Metal é experimental e optativo nas prévias da Rockstar', () => {
  assert.equal(request(['preview', 'rockstar'], root).metal, false)
  assert.equal(request(['preview', 'rockstar', '--metal'], root).metal, true)
  assert.equal(request(['render', 'rockstar'], root).metal, false)
  assert.throws(() => request(['render', 'rockstar', '--metal'], root), /preview rockstar/)
})
test('A revisão de câmera invalida apenas o corredor e preserva o original', () => {
  const args = ['preview', 'rockstar']
  const base = request([...args, '--fov', '04=62'], root),
    changed = request([...args, '--fov', '04=58'], root)
  const keys = (r: typeof base) => timeline(r.ep, r.fmt, 'version').map(p => p.key)
  const a = keys(base)
  assert.deepEqual(
    keys(changed).map((k, i) => k === a[i]),
    [true, true, true, false, true],
  )
  assert.equal(base.ep.shots[3].camera.fov, 62)
  assert.deepEqual(keys(request([...args, '--fov', '04=62'], root)), a)
  assert.ok(timeline(base.ep, base.fmt, 'new version').every((s, i) => s.key !== a[i]))
})
test('A edição define a entrega. A troca de legenda preserva as chaves dos planos', t => {
  const args = ['render', 'rockstar']
  const { ep, fmt, style } = request(args, root)
  const edit = JSON.parse(readFileSync(resolve(root, 'episodes/001-rockstar/reels/edicao.json'), 'utf8'))
  assert.equal(style, edit.style)
  for (const [id, angle] of Object.entries(edit.fov)) {
    assert.equal(ep.shots.find(s => s.id === id)?.camera.fov, angle)
  }
  const other = request([...args, '--style', style === 'amarelo' ? 'vermelho' : 'amarelo'], root)
  const plans = timeline(ep, fmt, 'test')
  assert.deepEqual(timeline(other.ep, fmt, 'test'), plans)
  // Testar a assinatura sem exigir a gravação original em um clone público.
  const lab = mkdtempSync(resolve(tmpdir(), 'threedim-'))
  t.after(() => rmSync(lab, { recursive: true, force: true }))
  const dir = 'episodes/001-rockstar/reels'
  mkdirSync(resolve(lab, dir), { recursive: true })
  for (const file of ['finalizar.sh', 'card.swift']) {
    copyFileSync(resolve(root, dir, file), resolve(lab, dir, file))
  }
  const signature = (choice: string) => rockstarComposition(lab, choice, fmt, plans).signature
  assert.throws(() => signature(style), /preview rockstar/)
  writeFileSync(resolve(lab, dir, 'rockstar-vertical.mp4'), 'amostra para cálculo do hash')
  assert.notEqual(signature(style), signature(other.style))
  assert.throws(() => rockstarComposition(root, style, vertical, plans), /preview/)
  assert.throws(() => request([...args, '--scene', '04'], root), /preview/)
  assert.throws(() => request([...args, '--style', 'inválido'], root), /amarelo/)
})
test('O adaptador gera os mesmos pacotes ao reabrir o episódio', () => {
  const draw = () => {
    const ep = rockstar(root)
    const plan = timeline(ep, vertical, 'test', 1)[3]
    return hash(Buffer.concat([...ep.packets(plan, vertical)]))
  }
  assert.equal(draw(), draw())
})
test('Parâmetros inconsistentes são rejeitados antes de abrir uma sessão', () => {
  for (const flags of [
    ['--scene', '00'],
    ['--width', '181'],
    ['--duration', '0.01'],
    ['--fps', '0'],
    ['--format', '4:3'],
    ['--fov', '04=180'],
    ['--fov', '04=62', '--scene', '02'],
    ['--fov', 'NaN'],
  ])
    assert.throws(() => request(['preview', 'rockstar', ...flags], root))
  const ep = rockstar(root)
  ep.shots[1].from += 0.1
  assert.throws(() => timeline(ep, vertical, 'test'), /Intervalo/)
})
