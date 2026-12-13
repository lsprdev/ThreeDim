import { test } from 'node:test'
import assert from 'node:assert/strict'
import { resolve, join, dirname } from 'node:path'
import { createHash } from 'node:crypto'
import { execFileSync } from 'node:child_process'
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { rockstar } from '../rockstar.ts'
import { hash, format, timeline } from '../timeline.ts'
import { localBackend, workspace } from '../storage.ts'
import { render, assemble, board } from '../render.ts'

const root = resolve(import.meta.dirname, '../../..')
const fmt = format('9:16', 180, 30)

test('Retoma dois planos no SSD, isola execuções e repara somente o clipe corrompido', async t => {
  const ep = rockstar(root)
  const parent = join(root, '.cache', 'threedim')
  mkdirSync(parent, { recursive: true })
  const lab = mkdtempSync(join(parent, 'test-'))
  t.after(() => rmSync(lab, { recursive: true, force: true }))
  const first = workspace(lab, ep.id)
  const backend = localBackend(root, first.work)
  const options = { duration: 2 }
  const interrupted = {
    ...ep,
    *packets(plan, format) {
      if (plan.id === 'quarto') throw Error('Interrupção de teste')
      yield* ep.packets(plan, format)
    },
  } satisfies typeof ep
  await assert.rejects(render(interrupted, fmt, backend, first.cache, options), /Interrupção de teste/)
  first.close()
  assert.ok(!existsSync(first.work))
  assert.ok(!existsSync(join(lab, 'exports')))
  const next = workspace(lab, ep.id)
  const other = workspace(lab, 'outro')
  assert.throws(() => next.cache.put('../foradoepisodio', Buffer.from('teste')), /Chave/)
  const resumed = await render(ep, fmt, backend, next.cache, options)
  assert.deepEqual(resumed.map(x => x.reused), [true, true, false, false, false])
  const key = resumed[0].plan.key
  assert.equal(other.cache.get(key), undefined)
  const video = assemble(resumed, fmt)
  const preview = next.preview(video, board(resumed, fmt), { frames: 60 }, resumed.map(r => r.plan.key))
  next.close()
  assert.ok(existsSync(other.work))
  other.close()
  assert.deepEqual(readFileSync(preview), video)
  assert.ok(!existsSync(join(lab, 'exports')))
  assert.equal(probe(video).nb_read_frames, '60')
  assert.equal(JSON.parse(readFileSync(join(dirname(preview), 'preview.json'), 'utf8')).frames, 60)
  const file = join(lab, '.cache', 'threedim', ep.id, 'clips', key + '.bin')
  const data = readFileSync(file)
  data[70] ^= 255
  writeFileSync(file, data)
  const repair = workspace(lab, ep.id)
  const fixed = await render(ep, fmt, backend, repair.cache, options)
  assert.deepEqual(fixed.map(x => x.reused), [false, true, true, true, true])
  assert.deepEqual(assemble(fixed, fmt), video)
  repair.close()
})

test('Os cinco planos conservam os pacotes de câmera, malhas e luz da referência', () => {
  const ep = rockstar(root)
  const plans = timeline(ep, fmt, 'compare')
  const folder = join(root, 'episodes/001-rockstar')
  for (const [i, p] of plans.entries()) {
    const ref = execFileSync(
      process.execPath,
      [join(folder, 'reels/film.cjs'), String(fmt.width), String(i), '0'],
      { env: { SRC: join(folder, 'producao') }, maxBuffer: 64 * 1024 * 1024 },
    )
    const digest = createHash('sha256')
    for (const packet of ep.packets(p, fmt)) digest.update(packet)
    assert.equal(digest.digest('hex'), hash(ref), p.id)
  }
})

function probe(input: Buffer) {
  return JSON.parse(
    execFileSync(
      'ffprobe',
      [
        '-v',
        'error',
        '-count_frames',
        '-select_streams',
        'v:0',
        '-show_entries',
        'stream=width,height,avg_frame_rate,duration,nb_read_frames',
        '-of',
        'json',
        'pipe:0',
      ],
      { input, encoding: 'utf8' },
    ),
  ).streams[0]
}

function checksums(input: Buffer) {
  return execFileSync('ffmpeg', ['-v', 'error', '-i', 'pipe:0', '-f', 'framemd5', 'pipe:1'], {
    input,
    encoding: 'utf8',
  })
    .trim()
    .split('\n')
    .filter(line => !line.startsWith('#'))
}

test('Reabrir o cache e trocar a câmera altera apenas os quadros 210 a 254', async t => {
  const ep = rockstar(root)
  const parent = join(root, '.cache', 'threedim')
  mkdirSync(parent, { recursive: true })
  const lab = mkdtempSync(join(parent, 'test-'))
  t.after(() => rmSync(lab, { recursive: true, force: true }))
  const session = workspace(lab, ep.id)
  const backend = localBackend(root, session.work)
  const first = await render(ep, fmt, backend, session.cache)
  session.close()
  const other = workspace(lab, ep.id)
  try {
    assert.notEqual(session.work, other.work)
    const base = assemble(first, fmt)
    const info = probe(base)
    assert.deepEqual(
      [info.width, info.height, info.avg_frame_rate, info.nb_read_frames, info.duration],
      [180, 320, '30/1', '300', '10.000000'],
    )
    assert.equal(board(first, fmt).readUInt16BE(0), 0xffd8)
    const warm = await render(ep, fmt, backend, other.cache)
    assert.ok(warm.every(x => x.reused))
    assert.equal(hash(assemble(warm, fmt)), hash(base))
    ep.shots[3].camera.fov = 62
    const second = await render(ep, fmt, backend, other.cache)
    assert.ok(second.filter(s => s.plan.id !== 'corredor').every(x => x.reused))
    const a = checksums(base),
      b = checksums(assemble(second, fmt))
    assert.equal(a.length, 300)
    assert.equal(b.length, 300)
    assert.deepEqual(
      a.flatMap((line, i) => (line === b[i] ? [] : [i])),
      Array.from({ length: 45 }, (_, i) => i + 210),
    )
    const scene = await render(ep, fmt, backend, other.cache, { scene: '04' })
    assert.equal(scene.length, 1)
    assert.ok(scene[0].reused)
    assert.equal(probe(assemble(scene, fmt)).nb_read_frames, '45')
    const wide = format('16:9', 320, 24)
    const horizontal = await render(rockstar(root), wide, backend, other.cache)
    const h = probe(assemble(horizontal, wide))
    assert.deepEqual(
      [h.width, h.height, h.avg_frame_rate, h.nb_read_frames, h.duration],
      [320, 180, '24/1', '240', '10.000000'],
    )
  } finally {
    other.close()
  }
})

test(
  'Uma prévia Metal tem cache próprio e não substitui uma entrega',
  { skip: process.platform !== 'darwin' || !!process.env.THREEDIM_RENDERER },
  async t => {
    const lab = mkdtempSync(join(root, '.cache', 'threedim', 'test-'))
    t.after(() => rmSync(lab, { recursive: true, force: true }))
    const ep = rockstar(root)
    const session = workspace(lab, ep.id)
    try {
      const standard = localBackend(root, session.work)
      const metal = localBackend(root, session.work, true)
      assert.notEqual(standard.signature, metal.signature)
      const options = { scene: 'corredor', duration: 2 }
      const [cpu] = await render(ep, fmt, standard, session.cache, options)
      const [gpu] = await render(ep, fmt, metal, session.cache, options)
      assert.notEqual(cpu.plan.key, gpu.plan.key)
      assert.equal(gpu.reused, false)
      assert.equal(probe(assemble([gpu], fmt)).nb_read_frames, String(cpu.plan.frames))
      for (const backend of [metal, standard]) {
        const [again] = await render(ep, fmt, backend, session.cache, options)
        assert.ok(again.reused)
      }
      assert.ok(!existsSync(session.output))
    } finally {
      session.close()
    }
  },
)
