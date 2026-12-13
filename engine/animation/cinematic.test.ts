import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import * as T from 'three'
import { v } from './motion.ts'
import { frameCamera, safeArea, type Move } from '../cameras/cinematic.ts'
import { exposure, documentary } from '../effects/lens.ts'
import {
  fps,
  frames,
  seconds,
  cues,
  shotAt,
  shots,
  sections,
  subtitles,
} from '../../episodes/003-mary-celeste/edit.ts'

test('O dolly zoom mantém a altura do sujeito, o foco muda e o acompanhamento respeita o eixo local', () => {
  const camera = new T.PerspectiveCamera(55, 9 / 16, 0.01, 200)
  const move: Move = {
    eye: [0, 0, 6],
    end: [0, 0, 2],
    at: [0, 0, 0],
    fov: 40,
    dollyZoom: true,
    focus: [6, 1],
  }
  const size: number[] = []
  for (const u of [0, 0.5, 1]) {
    frameCamera(camera, move, u, u)
    size.push(v(0, 1, 0).project(camera).y)
    assert.ok(u === 0.5 ? camera.focus > 3.5 && camera.focus < 3.75 : camera.focus === 6 - 5 * u)
  }
  assert.ok(Math.max(...size) - Math.min(...size) < 1e-6)
  const subject = new T.Group()
  subject.position.set(1, 0, -1)
  subject.rotation.y = Math.PI / 2
  frameCamera(camera, { ...move, follow: true }, 1, 1, subject)
  assert.ok(camera.position.distanceTo(v(3, 0, -1)) < 1e-6)
  frameCamera(camera, { ...move, orbit: Math.PI / 2 }, 1, 1)
  assert.ok(camera.position.distanceTo(v(2, 0, 0)) < 1e-6)
})
test('Reenquadramento 9:16 limita os pontos às três guias após correções manuais e remove o deslocamento no corte', () => {
  const camera = new T.PerspectiveCamera(55, 9 / 16, 0.01, 200)
  const move: Move = { eye: [0, 0, 6], end: [0.5, 2, 4], at: [0, 0, 0], fov: 40 }
  const points = [v(-2, -1, 1), v(3, 1.6, -0.6), v(0.5, 3, 0.3)]
  for (const platform of Object.keys(safeArea) as (keyof typeof safeArea)[]) {
    const [left, top, right, bottom] = safeArea[platform]
    for (const u of [0, 0.5, 1]) {
      frameCamera(camera, move, u, u, undefined, { platform, points, offset: [0.03, -0.04] })
      for (const pt of points) {
        const q = pt.clone().project(camera)
        assert.ok(0.5 + q.x * 0.5 >= left - 1e-6 && 0.5 + q.x * 0.5 <= right + 1e-6)
        assert.ok(0.5 - q.y * 0.5 >= top - 1e-6 && 0.5 - q.y * 0.5 <= bottom + 1e-6)
      }
    }
  }
  frameCamera(camera, move, 0, 0)
  assert.equal(camera.zoom, 1)
  assert.ok(!camera.view?.enabled)
})
test('Mary Celeste cobre 1650 quadros, sem amostras de exposição de um plano vizinho', () => {
  const seen = new Set<number>()
  for (let i = 0; i < frames; i++) {
    const { shot, index, end } = shotAt(i / fps)
    seen.add(index)
    assert.ok(shot.start <= i / fps && i / fps < end)
    const times = exposure(i, Math.ceil(shot.start * fps), Math.ceil(end * fps) - 1, documentary)
    for (const time of times) assert.equal(shotAt(time / fps).index, index)
  }
  assert.equal(frames, 1650)
  assert.equal(seen.size, shots.length)
  assert.equal(shots.length, 15)
})
test('A fala cabe na montagem e as 25 legendas reproduzem o SRT e o texto da tomada', () => {
  const file = (name: string) =>
    readFileSync(new URL('../../episodes/003-mary-celeste/' + name, import.meta.url), 'utf8')
  for (const [i, section] of sections.entries()) {
    const next = sections[i + 1]
    const length = (next?.start ?? 47.52) - section.start
    assert.ok(section.at + length <= (next?.at ?? seconds))
    for (const [a, b] of section.lines)
      assert.ok(a >= section.start && b > a && b <= section.start + length)
  }
  assert.equal(cues.length, 25)
  assert.ok(cues.every((c, i) => !i || c.start >= cues[i - 1].end))
  assert.equal(file('legendas.srt'), subtitles())
  const lines = cues
    .map(c => c.text)
    .join(' ')
    .replace('1872', 'mil oitocentos e setenta e dois')
    .replace('25 de', 'vinte e cinco de')
  assert.equal(lines, file('narracao.txt').trim().replaceAll(/\s+/g, ' '))
})
