import * as T from 'three'
import { slot, type Campaign, type Cue } from './edit.ts'
type C = CanvasRenderingContext2D
export function canvas(w: number, h: number) {
  const e = document.createElement('canvas')
  e.width = w
  e.height = h
  return e.getContext('2d')!
}
export function lettering(
  c: C,
  value: string,
  x: number,
  y: number,
  size: number,
  color: string,
  max = 1080,
  bold = 800,
) {
  c.textAlign = 'center'
  c.textBaseline = 'middle'
  c.font = bold + ' ' + size + 'px "Helvetica Neue",Arial,sans-serif'
  c.fillStyle = color
  c.fillText(value, x, y, max)
}
const ink = '#102736',
  ice = '#7deeff',
  white = '#fff8e8',
  hot = '#ff9552'
export function panel(node: T.Mesh, w: number, h: number, print = false) {
  const c = canvas(w, h),
    tex = new T.CanvasTexture(c.canvas)
  tex.flipY = false
  tex.colorSpace = T.SRGBColorSpace
  tex.anisotropy = 8
  node.material = print
    ? new T.MeshStandardMaterial({ map: tex, roughness: 0.62 })
    : new T.MeshBasicMaterial({ map: tex, toneMapped: false })
  let prev = ''
  return (stamp: string, bg: string, draw: (c: C) => void) => {
    if (stamp === prev) return
    c.fillStyle = bg
    c.fillRect(0, 0, w, h)
    draw(c)
    tex.needsUpdate = true
    prev = stamp
  }
}
export async function label(node: T.Mesh, brand: Campaign | null) {
  node.visible = false
  if (!brand) return
  const im = new Image()
  im.src = brand.logo
  await im.decode()
  panel(
    node,
    1600,
    720,
    true,
  )('marca', brand.color, c => {
    c.strokeStyle = '#d5eeff'
    c.lineWidth = 3
    c.strokeRect(23, 23, 1554, 674)
    c.fillStyle = '#f57e3d'
    c.fillRect(55, 68, 20, 582)
    const w = Math.min(1140, (240 * im.naturalWidth) / im.naturalHeight),
      h = (w * im.naturalHeight) / im.naturalWidth
    c.drawImage(im, 800 - w / 2, 222 - h / 2, w, h)
    lettering(c, brand.name.toUpperCase(), 800, 414, 80, '#fff', 1400, 700)
    c.fillStyle = 'white'
    c.fillRect(128, 493, 1350, 3)
    lettering(c, brand.site, 800, 588, 90, '#ffffff', 1350, 600)
  })
}
export function readouts(find: (s: string) => T.Mesh) {
  const remote = panel(find('Visor'), 624, 840),
    split = panel(find('PainelAr'), 747, 336),
    thermo = panel(find('Termometro'), 915, 306),
    meter = panel(find('Leitura'), 780, 664)
  return (setting: number, temp: number, t: number) => {
    remote(String(setting), ink, c => {
      lettering(c, '❄   REFRIGERAR', 312, 116, 54, ice, 580)
      c.fillStyle = '#39627b'
      c.fillRect(50, 211, 524, 4)
      lettering(c, String(setting), 250, 438, 337, white, 409)
      lettering(c, '°C', 526, 367, 87, white)
      c.fillStyle = ice
      for (let j = 0; j < 5; j++) c.fillRect(66 + j * 35, 753 - j * 16, 24, 25 + j * 16)
      lettering(c, 'AUTO', 437, 732, 62, ice)
    })
    split(String(setting), '#e7f2ff', c => {
      lettering(c, setting + '°', 378, 169, 300, '#0e394c', 700, 500)
    })
    thermo(String(temp), ink, c => {
      lettering(c, 'QUARTO', 225, 149, 78, '#ffffff')
      lettering(c, temp + '°C', 657, 159, 184, temp > 25 ? hot : ice)
    })
    const n = Math.round(Math.max(0, t - 41.1) * 100)
    if (t > 41 && t < 44.4)
      meter(String(n), '#102736', c => {
        lettering(c, 'CONSUMO', 390, 110, 83, white)
        lettering(c, 'kWh', 387, 307, 190, ice)
        for (let j = 0; j < 14; j++) {
          const h = 43 + 13 * j
          c.fillStyle = j < Math.min(14, 1 + n / 16) ? (j < 8 ? ice : hot) : '#2d414d'
          c.fillRect(46 + j * 50, 599 - h, 35, h)
        }
      })
  }
}
export function pill(c: C, txt: string, x: number, y: number, size: number, fg = white, bg = ink) {
  c.font = 'bold ' + size + 'px "Helvetica Neue",Arial'
  const w = c.measureText(txt).width + size * 1.41
  c.fillStyle = bg
  c.beginPath()
  c.roundRect(x - w / 2, y - size * 0.91, w, size * 1.82, size * 0.54)
  c.fill()
  lettering(c, txt, x, y + 1, size, fg)
}
export function title(c: C, small: string, big: string, highlight = ice) {
  c.save()
  c.shadowColor = '#000b'
  c.shadowBlur = 22
  c.shadowOffsetY = 4
  lettering(c, small, 527, 251, 54, white, 855)
  lettering(c, big, 527, 350, 107, highlight, 863, 900)
  c.restore()
}
export function overlay(c: C, t: number, cue: Cue | undefined, ad: boolean) {
  const grad = c.createLinearGradient(0, 1190, 0, 1920)
  grad.addColorStop(0, '#01061700')
  grad.addColorStop(1, '#010617b8')
  c.fillStyle = grad
  c.fillRect(0, 1190, 1080, 730)
  if (t < 1.91) title(c, 'AR NO 17 °C', 'GELA MAIS RÁPIDO?', '#ffbf60')
  if (t >= 16.4 && t < slot.end && ad)
    pill(c, 'PATROCINADOR   /   DEMONSTRAÇÃO', 518, 250, 34, '#101e2b', '#fff2dc')
  if (t >= 26.38 && t < 30.52) title(c, 'VELOCIDADE FIXA', t < 28.01 ? 'LIGA / DESLIGA' : 'POTÊNCIA MÁXIMA')
  if (t >= 41.16 && t < 43.18) title(c, 'MAIS TEMPO LIGADO', 'MAIS CONSUMO', hot)
  if (t >= 44.32 && t < 46.25) title(c, 'INVERTER', 'POTÊNCIA VARIÁVEL')
  if (t >= 48.21) title(c, 'QUER 24 °C?', 'AJUSTE EM 24 °C')
  if (!cue) return
  const u = Math.min(1, (t - cue.start) * 10)
  const y = 1433 + 17 * (1 - u) ** 2
  const text = cue.text
  c.save()
  c.font = '800 78px "Helvetica Neue",Arial,sans-serif'
  const w = Math.min(850, c.measureText(text).width)
  c.translate(515, y)
  c.scale(0.968 + 0.032 * u, 0.968 + 0.032 * u)
  c.beginPath()
  c.roundRect(-w / 2 - 28, -64, w + 56, 126, 22)
  c.fillStyle = 'rgba(4,12,24,.89)'
  c.fill()
  lettering(
    c,
    text,
    0,
    0,
    78,
    /17 °C|30 °C|sete|extra|ligado|luz|potência\./.test(text)
      ? '#ffb05d'
      : /24 °C|juntos|desliga|ATC|importação|termômetros/.test(text)
        ? ice
        : white,
    850,
  )
  c.restore()
}
