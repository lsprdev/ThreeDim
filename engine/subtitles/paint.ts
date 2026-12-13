import { safeArea } from '../cameras/cinematic.ts'
import type { Box, Plan } from '../production/plan.ts'
import type { Block, Word } from './timing.ts'

type Context = CanvasRenderingContext2D
export type Variant = 'ouro' | 'gelo'
type Captions = Pick<Plan, 'palette' | 'subtitles' | 'plans' | 'fps' | 'frames'> & { captions: Block[] }
const fit = (x: number) => Math.max(0, Math.min(x, 1))

// Coordenadas normalizadas, na interseção das três guias da câmera.
const guides = Object.values(safeArea)
const left = Math.max(...guides.map(a => a[0])),
  right = Math.min(...guides.map(a => a[2]))
const bottom = Math.min(...guides.map(a => a[3]))
export function captionBox(avoid: Box[]): Box {
  for (const y of [bottom - 0.065, 0.335, 0.49]) {
    const box: Box = [left, y - 0.061, right, y + 0.061]
    if (!avoid.some(([x1, y1, x2, y2]) => x1 < box[2] && x2 > box[0] && y1 < box[3] && y2 > box[1]))
      return box
  }
  throw Error('A legenda cobre uma área protegida. Reveja o enquadramento.')
}
function emphasis(w: Word, i: number) {
  return (
    /^\d|^(?:dez|nove|janeiro|fevereiro|março|abril|maio|junho|julho|agosto|setembro|outubro|novembro|dezembro)\b/i.test(
      w.text,
    ) ||
    (i > 0 && /^\p{Lu}/u.test(w.text))
  )
}
function caption(c: Context, cue: Block, t: number, box: Box, style: Variant, plan: Captions) {
  const ice = style === 'gelo',
    ink = plan.palette.background,
    accent = ice ? '#91ebff' : plan.palette.accent
  const appear = fit((t - cue.start) / 0.085),
    leave = fit((cue.end - t) / 0.09)
  c.save()
  c.textAlign = 'center'
  c.textBaseline = 'middle'
  c.translate((720 * (box[0] + box[2])) / 2, (1280 * (box[1] + box[3])) / 2 + 9 * (leave - appear))
  c.globalAlpha = 0.52 + 0.48 * Math.min(appear, leave)
  c.font = ice
    ? '800 44px "Avenir Next Condensed",sans-serif'
    : '800 43px "' + plan.subtitles.font + '",Arial,sans-serif'
  c.lineJoin = 'round'
  const labels = cue.words.map((w, i) => {
    const label = ice ? w.text.toLocaleUpperCase('pt-BR') : w.text
    return {
      label,
      w: c.measureText(label).width,
      active: w.start <= t && t < w.end,
      special: emphasis(w, i),
    }
  })
  const gap = ice ? 18 : 13
  const length = (line: typeof labels) => line.reduce((s, w) => s + w.w + gap, -gap)
  let rows = [labels],
    width = length(labels)
  if (width > 488 && plan.subtitles.maxLines === 2) {
    for (let i = 1; i < labels.length; i++) {
      const pair = [labels.slice(0, i), labels.slice(i)],
        measure = Math.max(...pair.map(length))
      if (measure < width) {
        rows = pair
        width = measure
      }
    }
  }
  const scale = Math.min(1, (720 * (right - left) - 46) / width)
  c.scale(scale, scale)
  for (const [index, row] of rows.entries()) {
    const y = (index - (rows.length - 1) / 2) * 62
    let x = -length(row) / 2
    for (const item of row) {
      const focused = ice && item.active
      const cx = x + item.w / 2
      c.shadowColor = '#010810'
      c.shadowBlur = 5
      if (focused) {
        c.fillStyle = accent
        c.beginPath()
        c.roundRect(x - 8, y - 27, item.w + 16, 54, 8)
        c.fill()
      } else {
        c.lineWidth = 7
        c.strokeStyle = '#020a13e8'
        c.strokeText(item.label, cx, y)
      }
      c.shadowBlur = 0
      c.fillStyle = focused
        ? ink
        : item.active
          ? accent
          : !ice && item.special
            ? '#ffe6b6'
            : plan.palette.primary
      c.fillText(item.label, cx, y)
      x += item.w + gap
    }
  }
  c.restore()
}

export function paint(c: Context, plan: Captions, n: number, variant: Variant) {
  const t = n / plan.fps,
    shot = plan.plans.find(p => n >= p.start && n < p.end)
  if (!shot) throw Error('Quadro fora do roteiro')
  c.save()
  try {
    c.scale(c.canvas.width / 720, c.canvas.height / 1280)
    const gradient = c.createLinearGradient(0, 685, 0, 1180)
    gradient.addColorStop(0, '#01061000')
    gradient.addColorStop(1, '#010610bd')
    c.fillStyle = gradient
    c.fillRect(0, 685, 720, 595)
    const stamp =
      shot.review === 'hypothesis'
        ? 'HIPÓTESE'
        : shot.review === 'dramatized'
          ? 'DRAMATIZAÇÃO'
          : shot.depiction === 'illustration'
            ? 'ILUSTRAÇÃO'
            : 'RECONSTRUÇÃO 3D'
    c.font = 'bold 18px Menlo,monospace'
    c.letterSpacing = '1.4px'
    c.fillStyle = '#01101ac9'
    c.fillRect(55, 170, c.measureText(stamp).width + 30, 38)
    c.fillStyle = variant === 'ouro' ? plan.palette.accent : '#91ebff'
    c.fillRect(55, 170, 4, 38)
    c.fillStyle = plan.palette.primary
    c.fillText(stamp, 71, 196)
    c.letterSpacing = '0px'
    if (shot.heading) {
      c.save()
      c.globalAlpha = fit((n - shot.start) / (plan.fps * 0.42)) * fit((shot.end - n) / (plan.fps * 0.56))
      c.textAlign = 'center'
      c.shadowColor = '#000d'
      c.shadowBlur = 10
      c.font = 'bold 50px Georgia,serif'
      c.letterSpacing = '2px'
      c.fillText(shot.heading[0], 320, 300, 516)
      c.font = 'bold 21px Menlo,monospace'
      c.letterSpacing = '4px'
      c.fillText(shot.heading[1], 320, 347, 516)
      c.restore()
    }
    const cue = plan.captions.find(b => b.start <= t && t < b.end)
    const avoid: Box[] = shot.heading ? [...shot.avoid, [0.07, 0.18, 0.81, 0.29]] : shot.avoid
    if (cue) caption(c, cue, t, captionBox(avoid), variant, plan)
    const remaining = (plan.frames - n) / plan.fps
    if (remaining < 2.1) {
      c.fillStyle = 'rgba(2,9,17,' + fit((2.1 - remaining) / 1.95) + ')'
      c.fillRect(0, 0, 720, 1280)
      c.globalAlpha = fit((2.1 - remaining) * 3) * fit((remaining - 0.05) * 2)
      c.font = 'bold 22px Menlo,monospace'
      c.textAlign = 'center'
      c.fillStyle = plan.palette.primary
      c.fillText('VOZ  /  ELEVENLABS', 320, 842)
    }
  } finally {
    c.restore()
  }
}
