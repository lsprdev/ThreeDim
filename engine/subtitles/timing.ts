import type { Plan } from '../production/plan.ts'

export type Mark = [string, number, number]
export type Word = { text: string; start: number; end: number }
export type Block = { words: Word[]; start: number; end: number }
type Section = { start: number; at: number }
const tokens = (text: string) => text.trim().split(/\s+/)
const ms = (n: number) => Math.round(n * 1000) / 1000

// Os tempos da tomada permanecem imutáveis. Só os deslocamentos da montagem mudam.
export function align(text: string, marks: Mark[], sections: readonly Section[] = [{ start: 0, at: 0 }]) {
  const expected = tokens(text)
  if (!Array.isArray(marks) || marks.length !== expected.length)
    throw Error('Quantidade de palavras diferente da transcrição')
  if (
    sections[0]?.start !== 0 ||
    sections.some(
      ({ at, start }, i) =>
        !Number.isFinite(at) ||
        !Number.isFinite(start) ||
        at < 0 ||
        (i > 0 && (start <= sections[i - 1].start || at < sections[i - 1].at)),
    )
  )
    throw Error('Ordem de montagem inválida')
  let last = 0,
    placed = 0
  return marks.map(([word, start, end], i) => {
    if (
      expected[i] !== word ||
      !Number.isFinite(start) ||
      !Number.isFinite(end) ||
      start < last ||
      end <= start
    )
      throw Error('Palavra ou intervalo divergente na posição ' + (i + 1))
    const k = sections.findLastIndex(s => s.start <= start)
    if (end > (sections[k + 1]?.start ?? Infinity)) throw Error('Corte dentro de palavra')
    const offset = sections[k].at - sections[k].start
    const a = ms(start + offset),
      b = ms(end + offset)
    if (a >= b || a < placed) throw Error('Palavras sobrepostas após montagem')
    last = end
    placed = b
    return { text: word, start: a, end: b }
  })
}

// Uma substituição contínua pode condensar várias palavras faladas em uma única grafia.
function display(words: Word[], caption: string) {
  const copy = tokens(caption)
  if (copy.length === words.length) return words.map((w, i) => ({ ...w, text: copy[i] }))
  let left = 0,
    right = 0
  while (left < copy.length && words[left]?.text === copy[left]) left++
  while (left + right < copy.length && words.at(-right - 1)?.text === copy.at(-right - 1)) right++
  if (left + right >= words.length || left + right >= copy.length)
    throw Error('Reveja a correspondência da legenda')
  const replacement = copy.slice(left, copy.length - right).join(' ')
  return [
    ...words.slice(0, left),
    { text: replacement, start: words[left].start, end: words[words.length - right - 1].end },
    ...words.slice(words.length - right),
  ]
}

export function blocks(plan: Plan, words: Word[]) {
  const list: Block[] = []
  let cursor = 0
  for (const shot of plan.plans) {
    const count = tokens(shot.narration).length
    const raw = words.slice(cursor, cursor + count)
    cursor += count
    if (raw.map(w => w.text).join(' ') !== tokens(shot.narration).join(' '))
      throw Error('Fala divergente em ' + shot.id)
    const printed = display(raw, shot.caption)
    const limit = plan.subtitles.maxLines === 1 ? 18 : 31
    // Busca quebras curtas, favorece pontuação e evita uma última palavra isolada.
    const costs = Array<number>(printed.length + 1).fill(Infinity),
      next: number[] = []
    costs[printed.length] = 0
    for (let i = printed.length - 1; i >= 0; i--) {
      let size = -1
      for (let j = i; j < printed.length; j++) {
        const w = printed[j],
          after = printed[j + 1]
        size += 1 + w.text.length
        if (j > i && (size > limit || w.end - printed[i].start > 3.3)) break
        const boundary = !after || /[.!?,]$/.test(w.text)
        const splitsName = after && /^\p{Lu}/u.test(w.text) && /^\p{Lu}/u.test(after.text) && !boundary
        const weak = /^(de|a|à|o|uma|um|em|e|que|ao|na|no|pelo)$/i.test(w.text)
        const penalty =
          1 +
          (1 - size / limit) ** 2 +
          (boundary ? 0 : 0.5) +
          (j === i ? 1 : 0) +
          (weak || splitsName ? 4 : 0)
        if (penalty + costs[j + 1] < costs[i]) {
          costs[i] = penalty + costs[j + 1]
          next[i] = j + 1
        }
        if (!after || /[.!?]$/.test(w.text) || after.start - w.end > 0.36) break
      }
    }
    for (let i = 0; i < printed.length; i = next[i]) {
      const group = printed.slice(i, next[i])
      list.push({ words: group, start: group[0].start, end: group.at(-1)!.end })
    }
  }
  if (cursor !== words.length || list.at(-1)!.end > plan.frames / plan.fps)
    throw Error('A fala não cabe na montagem')
  return list
}

export function srt(cues: Block[]) {
  const stamp = (time: number) =>
    new Date(Math.round(time * 1000)).toISOString().slice(11, 23).replace('.', ',')
  return cues
    .map(({ start, end, words }, i) =>
      [String(i + 1), stamp(start) + ' --> ' + stamp(end), words.map(w => w.text).join(' '), ''].join('\n'),
    )
    .join('\n')
}
