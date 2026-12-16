// Interface vertical. As legendas da abertura ocupam a posição do título.
import { s } from './palco.mjs'
export function arte(w, h, ed) {
  const el = document.createElement('canvas')
  el.width = w
  el.height = h
  const c = el.getContext('2d', { alpha: false })
  const fonte = '"Helvetica Neue", Arial, sans-serif'
  const marfim = '#fff9ef',
    ambar = '#ffcd6f'
  function texto(t, x, y, tam, cor, weight = 700, esp = -0.025, lim = 856) {
    c.save()
    c.textBaseline = 'middle'
    c.textAlign = 'center'
    c.font = weight + ' ' + tam + 'px ' + fonte
    c.letterSpacing = esp * tam + 'px'
    c.fillStyle = cor
    c.shadowColor = '#060d19ca'
    c.shadowOffsetY = (3 * w) / 1080
    c.shadowBlur = (18 * w) / 1080
    c.fillText(t, x, y, lim)
    c.restore()
  }
  function sombra(y, z, a, b) {
    let g = c.createLinearGradient(0, y, 0, z)
    g.addColorStop(0, 'rgba(3,8,18,' + a + ')')
    g.addColorStop(1, 'rgba(3,8,18,' + b + ')')
    c.fillStyle = g
    c.fillRect(0, y, 1080, z - y)
  }
  return (img, f, p) => {
    const { flash = 0 } = p
    c.setTransform(w / 1080, 0, 0, h / 1920, 0, 0)
    c.drawImage(img, 0, 0, 1080, 1920)
    if (flash > 0) {
      const g = c.createRadialGradient(540, 960, 143, 540, 960, 1059)
      for (const [t, a] of [
        [0, 0.978],
        [0.5, 0.77],
        [1, 0.27],
      ])
        g.addColorStop(t, 'rgba(255,246,222,' + flash * a + ')')
      c.fillStyle = g
      c.fillRect(0, 0, 1080, 1920)
    }
    sombra(0, 660, f < 75 ? 0.88 : 0.55, 0)
    sombra(1140, 1470, 0, f < 78 ? 0.06 : 0.68)
    sombra(1470, 1920, f < 78 ? 0.06 : 0.68, 0.41)
    if (f < 78) {
      c.save()
      c.globalAlpha = 1 - s(63, 78, f)
      let y = 310 - 9 * s(0, 24, f)
      texto('Como esse cartão', 535, y, 90, marfim, 800, -0.042)
      texto('acende sem bateria?', 535, y + 109, 97, ambar, 900, -0.042, 930)
      c.restore()
    } else {
      const leg = ed.legendas.find(([a, b]) => f >= a && f < b)
      if (leg) {
        const linhas = leg[2].split('|')
        c.save()
        const inc = 1 - s(leg[0], leg[0] + 4, f)
        c.globalAlpha = 1 - 0.32 * inc
        linhas.forEach((t, i) =>
          texto(
            t,
            502,
            1401 + 76 * (i - (linhas.length - 1) / 2) + inc * 9,
            66,
            i === 0 && linhas.length === 2 ? marfim : ambar,
            750,
            -0.028,
            860,
          ),
        )
        c.restore()
      }
    }
    if (f >= 96 && f < 170) {
      c.save()
      c.globalAlpha = s(96, 107, f) * (1 - s(152, 170, f))
      texto('HONG KONG', 534, 311, 47, marfim, 700, 0.18)
      texto('1997', 525, 419, 158, ambar, 800, -0.055)
      c.restore()
    }
    if (f >= 1139) {
      c.save()
      c.globalAlpha = s(1139, 1146, f)
      texto('Curtiu? Segue pra ver mais.', 530, 244, 46, marfim, 600, -0.01)
      c.restore()
    }
    c.save()
    c.globalAlpha = f >= 1139 ? 0.98 : 0.77
    texto('@observeacena', 530, 169, 36 + 7 * s(1139, 1146, f), f >= 1139 ? ambar : marfim, 600, 0.03)
    c.restore()

    return el.toDataURL('image/jpeg', 0.977)
  }
}
