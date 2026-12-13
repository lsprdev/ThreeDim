import assert from 'node:assert/strict'
import { test } from 'node:test'
import { readFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { resolve } from 'node:path'
import { createActor } from '../characters/actor.ts'
import { dispose } from '../shapes.ts'
import {
  button,
  duration,
  keyTravel,
  keyY,
  palmOffset,
  rotate,
  sample,
  solveIK,
  v,
  type Action,
} from './motion.ts'
import { shotAt, shots } from '../../episodes/002-mouse/shots.ts'
import type { Item } from '../../library/catalog.ts'

const near = (n: number, want: number) =>
  assert.ok(Math.abs(n - want) < 1e-5, `${n} fora da tolerância para ${want}`)
const root = resolve(import.meta.dirname, '../..')
test('O catálogo referencia 12 GLBs íntegros, dois modelos procedurais e quatro ambientes', () => {
  const items: Item[] = JSON.parse(readFileSync(resolve(root, 'library/catalog.json'), 'utf8'))
  assert.equal(new Set(items.map(a => a.id)).size, items.length)
  assert.equal(items.filter(a => !a.model && !a.environment).length, 2)
  assert.equal(items.filter(a => a.environment).length, 4)
  assert.equal(items.filter(a => a.model).length, 12)
  for (const item of items) {
    assert.equal(item.metersPerUnit, 1)
    assert.ok(item.version >= 1 && item.license && item.origin && item.name)
    assert.equal(readFileSync(resolve(root, item.thumbnail)).readUInt16BE(), 0xffd8)
    if (!item.model) {
      assert.ok(readFileSync(resolve(root, item.origin)).length)
      continue
    }
    assert.ok(item.size?.length === 3 && item.size.every(d => d > 0) && item.view?.length === 2)
    const glb = readFileSync(resolve(root, item.model))
    assert.equal(glb.toString('ascii', 0, 4), 'glTF')
    assert.equal(glb.readUInt32LE(8), glb.length)
    assert.equal(createHash('sha256').update(glb).digest('hex'), item.sha256)
  }
})

test('A cinemática mantém o comprimento dos ossos com polos paralelos e alvos extremos', () => {
  for (const end of [v(), v(0, -0.1), v(0, -0.35), v(0, -2)]) {
    const result = solveIK(v(), end, v(0, -1), 0.32, 0.28)
    near(result.joint.length(), 0.32)
    near(result.joint.distanceTo(result.tip), 0.28)
    assert.equal(result.error < 0.00001, [0.1, 0.35].includes(end.length()))
  }
})

test('Os pés permanecem fixos no apoio e voltam à pose de repouso', () => {
  for (const a of ['walk', 'run'] as const) {
    const speed = a === 'run' ? 4 : 2
    for (const i of [0, 1]) {
      const footAt = (p: number) => {
        const s = sample(a, (p + i) / speed)
        return s.position.clone().add(s.feet[i])
      }
      const start = footAt(1.45)
      near(start.y, 0.083)
      near(start.distanceTo(footAt(1.93)), 0)
    }
    for (const t of [0, duration[a]]) {
      const s = sample(a, t)
      near(s.gait, 0)
      near(s.feet[0].distanceTo(sample('idle', t).feet[0]), 0)
    }
  }
})

test('Oito movimentos, três corpos e dois assentos mantêm o alcance e os contatos a 30 fps', () => {
  for (const body of ['slim', 'regular', 'broad'] as const) {
    const rig = createActor({ body })
    const [right, left] = rig.sides
    for (const seat of [0.42, 0.46])
      for (const action of Object.keys(duration) as Action[]) {
        for (let f = 0; f < duration[action] * 30; f++) {
          const s = sample(action, f / 30, seat)
          const result = rig.apply(s)
          for (const { arm, leg } of result) {
            near(arm.error, 0)
            near(leg.error, 0)
          }
          if (s.desk)
            for (const limb of rig.sides) {
              for (const joint of [limb.calf, limb.elbow, limb.wrist, limb.hand.index]) {
                const p = joint.getWorldPosition(v())
                const inTable =
                  Math.abs(p.x) < 1.025 && p.z > 0.338 && p.z < 1.22 && p.y > 0.645 && p.y < 0.754
                assert.ok(!inTable, action + ' · quadro ' + f + ' · ' + joint.name + ' no tampo')
              }
            }
          if (s.sit === 1) near(rig.hips.getWorldPosition(v()).y - 0.098, seat)
          if (s.reach === 1) {
            const contact = right.wrist.getWorldPosition(v()).add(rotate(v(0, 0, 0.079), s.yaw))
            near(contact.distanceTo(s.knob), 0)
          }
          if (s.grip === 1) {
            const palm = right.wrist
              .getWorldPosition(v())
              .sub(palmOffset.clone().applyAxisAngle(v(1), s.phonePitch))
            near(palm.distanceTo(s.phone), 0)
          }
          if (s.using === 1) {
            const target = s.mouse
              .clone()
              .add(button)
              .add(v(0, 0.008 - 0.002 * s.press + 0.009 * (1 - s.press), 0))
            near(right.hand.index.getWorldPosition(v()).distanceTo(target), 0)
          }
          if (s.typing === 1)
            for (const { side, hand } of [right, left]) {
              const { gap, depth } = keyTravel(s.t, side)
              const target = v(side === -1 ? -0.058 : 0.046, keyY + 0.008 - depth + gap, 0.52)
              near(hand.index.getWorldPosition(v()).distanceTo(target), 0)
            }
        }
      }
    rig.skeleton.dispose()
    dispose(rig.root)
  }
})

test('A sequência reúne os gestos e permite voltar ao mesmo quadro com figurinos diferentes', () => {
  const seq = (t: number) => sample('sequence', t)
  assert.ok(seq(0.72).gait > 0 && seq(1.85).headYaw < 0 && seq(2).reach === 1)
  assert.ok(seq(3.6).door > 1.4 && seq(7.1).sit === 1 && seq(8.4).typing === 1)
  assert.ok(seq(13).grip === 1 && seq(13).lift === 1)
  assert.equal(sample('mouse', 2.26).press, 1)
  for (const outfit of ['shirt', 'hoodie', 'sweater'] as const) {
    const rig = createActor({
      outfit,
      mask: outfit === 'shirt' ? 'none' : outfit === 'hoodie' ? 'visor' : 'fabric',
      watch: outfit !== 'hoodie',
    })
    function matrices(t: number) {
      rig.apply(seq(t))
      rig.root.updateMatrixWorld(true)
      return rig.skeleton.bones.map(b => b.matrixWorld.toArray())
    }
    const target = matrices(12.5)
    matrices(2)
    assert.deepEqual(matrices(12.5), target)
    rig.skeleton.dispose()
    dispose(rig.root)
  }
})

test('Nove planos cobrem o piloto de 45 segundos sem saltos', () => {
  assert.equal(shots.length, 9)
  assert.equal(shots.at(-1)!.end, 45)
  let start = 0
  for (const [index, shot] of shots.entries()) {
    const end = shot.end * 30
    assert.ok(end > start && shot.sentence)
    for (let frame = start; frame < end; frame++) {
      const shotFrame = shotAt(frame / 30)
      assert.equal(shotFrame.index, index)
      assert.ok(shotFrame.u >= 0 && shotFrame.u < 1)
    }
    start = end
  }
})
