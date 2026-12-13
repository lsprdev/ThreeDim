import test from 'node:test'
import assert from 'node:assert/strict'
import {
  fps,
  presses,
  slot,
  span,
  subtitles,
  timeline,
} from '../../../episodes/006-ar-condicionado/edit.ts'
import info from '../../../episodes/006-ar-condicionado/campanha.json' with { type: 'json' }

test('O lote recebe uma única inserção que pode sair sem desalinhar o quarto', () => {
  const cut = timeline(info),
    clean = timeline(null)
  assert.equal(presses.length, 24 - 17)
  assert.ok(span >= 5 && span <= 8)
  assert.equal(Math.round(span * fps), 189)
  assert.equal(cut.shots.length, 25)
  assert.equal(clean.shots.length, 23)
  assert.equal(clean.seconds, 44.7)
  for (const version of [cut, clean]) {
    let prev = 0
    for (const cue of version.cues) {
      assert.ok(cue.start >= prev && cue.end > cue.start && cue.end <= version.seconds)
      prev = cue.end
    }
    assert.equal(version.shots.at(-1)?.end, version.seconds)
    version.shots.forEach((shot, i) => assert.equal(shot.start, version.shots[i - 1]?.end ?? 0))
  }
  const inside = cut.cues.filter(c => c.start >= slot.start && c.end <= slot.end)
  assert.match(subtitles(inside), /patrocinador/)
  assert.match(subtitles(inside), /ATC China Brasil/)
  assert.doesNotMatch(subtitles(clean.cues), /patrocinador|ATC China|Link na descrição/)
  const first = clean.shots.find(s => s.name === 'Volta ao quarto')
  assert.equal(first?.start, slot.start)
  const other = timeline({ ...info, cues: [{ start: 0.1, end: 6, text: 'Outro patrocinador.' }] })
  assert.doesNotMatch(subtitles(other.cues), /ATC China/)
  assert.deepEqual(cut.shots, other.shots)
  assert.equal(
    other.cues.find(c => c.text === 'De volta ao quarto.')?.start,
    cut.cues.find(c => c.text === 'De volta ao quarto.')?.start,
  )
})
