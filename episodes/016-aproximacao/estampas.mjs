// Arte original das superfícies. Malhas e UVs vêm dos GLBs.
import * as T from 'three'
const { abs, sin, cos, PI } = Math
function rng(x) {
  return () => (x = (Math.imul(1664525, x) + 1013904223) >>> 0) / 4294967296
}
export function mapa(w, h, desenhar) {
  const cnv = document.createElement('canvas')
  cnv.width = w
  cnv.height = h
  const ctx = cnv.getContext('2d')
  desenhar(ctx, w, h)
  const tex = new T.CanvasTexture(cnv)
  tex.colorSpace = T.SRGBColorSpace
  tex.flipY = false
  tex.anisotropy = 8
  return tex
}
function graf(c) {
  const forma = (x, y, w, h, r = 0) => {
    c.beginPath()
    c.roundRect(x, y, w, h, r)
  }
  function ret(x, y, w, h, r, cor) {
    forma(x, y, w, h, r)
    c.fillStyle = cor
    c.fill()
  }
  function aro(x, y, w, h, r, cor, l = 2) {
    forma(x, y, w, h, r)
    c.lineWidth = l
    c.strokeStyle = cor
    c.stroke()
  }
  function txt(
    s,
    x,
    y,
    pt,
    cor,
    peso = 700,
    al = 'center',
    font = '"Helvetica Neue",Arial,sans-serif',
  ) {
    c.textAlign = al
    c.font = peso + ' ' + pt + 'px ' + font
    c.fillStyle = cor
    c.textBaseline = 'middle'
    c.fillText(s, x, y)
  }
  function dot(x, y, r, cor) {
    c.fillStyle = cor
    c.beginPath()
    c.arc(x, y, r, 0, PI * 2)
    c.fill()
  }
  function linha(pts, cor, w = 3) {
    c.beginPath()
    for (const [x, y] of pts) c.lineTo(x, y)
    c.lineWidth = w
    c.strokeStyle = cor
    c.stroke()
  }
  function poly(pts, cor) {
    c.beginPath()
    for (const [x, y] of pts) c.lineTo(x, y)
    c.closePath()
    c.fillStyle = cor
    c.fill()
  }
  function grad(x, y, x2, y2, cores) {
    const g = c.createLinearGradient(x, y, x2, y2)
    cores.forEach((v, i) => g.addColorStop(i / (cores.length - 1), v))
    return g
  }
  function halo(x, y, r, rgba) {
    const g = c.createRadialGradient(x, y, 0, x, y, r)
    for (const [t, k] of [
      [0, 1],
      [0.1, 0.7],
      [0.38, 0.24],
      [1, 0],
    ])
      g.addColorStop(t, 'rgba(' + rgba + ',' + k + ')')
    dot(x, y, r, g)
  }
  return { ret, aro, txt, dot, linha, poly, grad, halo }
}
export const lampada = [(1036 - 142 - 856) / 20, 0, (678 - 540) / 20]
export function trem(acender) {
  return mapa(2396, 1512, (c, w, h) => {
    c.scale(w / 1712, h / 1080)
    const { ret, aro, txt, dot, linha, poly, grad, halo } = graf(c)
    const r = rng(9702),
      x = 1036
    const marfim = '#ffdf9b',
      profundo = '#071930',
      cobre = '#cb8f56'
    const dourado = grad(80, 0, 1500, 970, ['#da8e46', '#f5ddb0', '#aa6c30', '#fff7d4', '#ce813a'])
    const base = grad(0, 130, 1512, 850, ['#101026', '#0b2852', '#054463', '#041532', '#041029'])
    c.beginPath()
    c.roundRect(0, 0, 1712, 1080, 64)
    c.clip()
    if (!acender) {
      ret(0, 0, 1712, 1080, 0, base)
      halo(x, 498, 742, '0,143,165')
      for (let i = 0; i < 2750; i++) {
        const u = r() * 1712,
          v = r() * 932
        c.globalAlpha = 0.13 + r() * 0.18
        linha(
          [
            [u - 7, v + 2],
            [u + 6, v - 2],
          ],
          '#8fd6ec',
          0.9,
        )
      }
      c.globalAlpha = 1
      for (let i = 0; i < 200; i++) dot(50 + r() * 1612, 45 + r() * 485, r() * 2 + 0.8, '#9fcecd96')
      for (let i = 0; i < 5; i++) {
        c.beginPath()
        c.arc(x, 545, 323 + i * 18, Math.PI, 2 * PI)
        c.strokeStyle = i === 0 ? dourado : '#d1a06077'
        c.lineWidth = i ? 1.83 : 4
        c.stroke()
      }
      for (let a = 0; a < PI; a += PI / 48) {
        const u = cos(a),
          v = -sin(a)
        linha(
          [
            [x + u * 398, 545 + v * 398],
            [x + u * 409, 545 + v * 409],
          ],
          marfim,
          2.8,
        )
      }
      for (let i = 0; i < 6; i++)
        poly(
          [
            [86 + i * 25, 154],
            [112 + i * 25, 108],
            [127 + i * 25, 108],
            [101 + i * 25, 154],
          ],
          dourado,
        )
      for (let i = 0; i < 3; i++) {
        c.lineWidth = 2
        c.strokeStyle = cobre
        c.beginPath()
        c.moveTo(0, 860 + i * 14)
        c.bezierCurveTo(235, 881 + i * 14, 271, 652 + i * 17, 516, 454 + i * 18)
        c.bezierCurveTo(820, 153 + i * 28, 900, -39, 941, -42)
        c.stroke()
      }
    }
    // A silhueta da cidade e o desenho que acende partilham o mesmo alinhamento.
    const cidade = rng(1528)
    for (let i = 0; i < 3; i++) {
      for (let px = 458 - i * 20; px < 1732;) {
        const w = 29 + cidade() * 74,
          y = 402 + cidade() * 235 + i * 90 - 178 * abs(sin(px * 0.011))
        const altura = y + Math.max(0, 734 - px) * 0.74
        const tinta = ['#12617c', '#093656', '#071c37'][i]
        if (!acender) {
          ret(px, altura, w, 910 - altura, 0, tinta)
          ret(px + w * 0.4, altura - 31, w * 0.12, 43, 1, tinta)
          linha(
            [
              [px + 1, altura],
              [px + w, altura],
              [px + w, altura + 112],
            ],
            '#6594a6',
            1.6,
          )
          if (w > 67 && i === 1)
            linha(
              [
                [px, altura + 180],
                [px + w, altura + 100],
                [px, altura],
                [px + w, altura + 180],
              ],
              '#458093',
              2.26,
            )
        }
        for (let v = altura + 14; v < 748; v += 21)
          for (let u = px + 7; u < px + w - 6; u += 13)
            if (cidade() > 0.701 && (!acender || Math.abs(u - x) > 235)) {
              ret(u, v, 6, 9, 1, acender ? '#ed8667' : '#e7a5548c')
            }
        px += w + 4
      }
    }
    if (!acender) {
      ret(0, 777, 1712, 303, 0, grad(0, 759, 80, 1046, ['#073354', '#041127']))
      poly(
        [
          [839, 766],
          [1233, 766],
          [1590, 1080],
          [397, 1080],
        ],
        '#0c2b47',
      )
      for (let j = 0; j < 19; j++) {
        const f = (j / 19) ** 1.6
        ret(x - 193 - 445 * f, 775 + f * 346, 386 + 890 * f, 3 + f * 6, 2, '#51878c58')
      }
      for (let i = 0; i < 4; i++) {
        aro(
          14 + i * 4,
          14 + i * 4,
          1684 - i * 8,
          1052 - i * 8,
          56 - i * 4,
          i === 0 ? dourado : '#659db947',
          2.3,
        )
      }
      for (let i = 0; i < 3; i++) dot(99 + 30 * i, 965, 6, dourado)
    }
    for (let s of [-1, 1]) {
      for (let i = 0; i < 4; i++) {
        const a = x + s * (210 + 15 * i)
        linha(
          [
            [a, 716 + 18 * i],
            [x + s * (632 + 310 * i), 1089],
          ],
          acender ? (i === 0 ? '#5be7ff' : '#e59643') : i === 0 ? marfim : cobre,
          i === 0 ? 9 : 3.2,
        )
      }
      for (let i = 0; i < 9; i++) {
        const u = x + s * (236 + 56 * i)
        linha(
          [
            [u, 596 + i * 14],
            [u + s * (98 + i * 21), 586 + i * 12],
          ],
          acender ? '#2bcdee' : '#abc3bb',
          i % 2 ? 2 : 4,
        )
      }
    }

    // Frente branca e faixa vermelha da composição que aparece na estação.
    if (!acender) {
      ret(x - 174, 611, 348, 222, 41, '#031221')
      ret(x - 227, 257, 454, 526, [122, 122, 64, 64], '#02152d')
      ret(
        x - 216,
        268,
        432,
        502,
        [111, 111, 51, 51],
        grad(x - 208, 400, x + 211, 412, ['#7e998f', '#fff1c9', '#fdf5d7', '#c7cfb8', '#88a7a2']),
      )
      ret(x - 214, 563, 428, 65, 3, grad(x - 217, 0, x + 211, 0, ['#9c2223', '#fa4325', '#c3161f']))
      ret(x - 189, 340, 378, 213, [60, 60, 28, 28], profundo)
      ret(x - 89, 282, 178, 49, 12, profundo)
      for (let s of [-1, 1]) {
        const u = x + s * 142
        ret(
          x + 94 * s - 86,
          354,
          170,
          180,
          [41, 41, 20, 20],
          grad(0, 345, 0, 540, ['#177195', '#063955', '#07192e']),
        )
        poly(
          [
            [x + 94 * s - 15, 354],
            [x + 94 * s + 48, 354],
            [x + 94 * s - 28, 532],
            [x + 94 * s - 82, 532],
          ],
          '#3d849b50',
        )
        dot(u, 678, 45, '#1b3240')
        dot(u, 678, 35, '#986b44')
        dot(u, 678, 28, '#4d5365')
        dot(u - 9, 668, 7, '#929796')
        ret(x + 155 * s - 25, 807, 53, 43, 13, profundo)
      }
      ret(x - 58, 659, 116, 91, 13, '#1a3242')
      for (let i = 0; i < 5; i++) ret(x - 48, 671 + i * 15, 96, 5, 2, '#ac956e')
      txt('9 7', x, 310, 37, marfim, 900)
    } else {
      aro(x - 217, 268, 434, 507, [111, 111, 54, 54], '#ffb546', 8)
      aro(x - 186, 344, 372, 209, [60, 60, 27, 27], '#4aeefe', 6)
      linha(
        [
          [x, 344],
          [x, 551],
        ],
        '#54e1ff',
        5,
      )
      ret(x - 210, 571, 420, 48, 6, '#ff3516')
      txt('9 7', x, 310, 37, '#ffde8a', 900)
      for (let s of [-1, 1]) {
        const u = x + 142 * s
        halo(u, 678, 174, '255,113,12')
        dot(u, 678, 30, '#fffcac')
        dot(u, 678, 23, '#ffffff')
        const l = c.createLinearGradient(u - 297, 678, u + 297, 678)
        ;['#ff701000', '#ffc364', '#ff701000'].forEach((v, i) => l.addColorStop(i * 0.5, v))
        ret(u - 294, 676, 588, 3, 2, l)
      }
    }
  })
}

export function bilhete() {
  return mapa(1712, 1080, (c) => {
    const { ret, aro, txt, linha, dot, grad } = graf(c)
    c.beginPath()
    c.roundRect(0, 0, 1712, 1080, 64)
    c.clip()
    ret(0, 0, 1712, 1080, 0, grad(100, 400, 1480, 1130, ['#fd521b', '#f99927', '#ffb124']))
    for (let i = 1; i <= 42; i++) {
      c.strokeStyle = '#ffda9342'
      c.lineWidth = 3
      c.beginPath()
      c.ellipse(1494, 181, 185 + 14 * i, 261 + i * 21, 0.97, 0, 6.29)
      c.stroke()
    }
    for (let i = 0; i < 4; i++) {
      c.save()
      c.translate(850, 715 + i * 45)
      c.rotate(-0.076)
      ret(-1090, 0, 2180, i === 3 ? 680 : 37, 0, ['#f6cf61', '#ec6334', '#fffcdb', '#233758'][i])
      c.restore()
    }
    txt('八 達 通', 108, 189, 95, '#fff6dd', 700, 'left')
    txt('Octopus', 101, 445, 297, '#172642', 900, 'left')
    txt('H O N G   K O N G', 111, 965, 60, '#fffbe0', 600, 'left')
    for (let i = 0; i < 3; i++) {
      dot(1376 + i * 82, 905, 13, '#ffb849')
      if (i < 2)
        linha(
          [
            [1376 + i * 82, 905],
            [1458 + i * 82, 905],
          ],
          '#ffb849',
          8,
        )
    }
    aro(15, 15, 1682, 1050, 54, '#ffffff55', 4)
  })
}
export function teclado() {
  return mapa(800, 800, (c) => {
    const { txt, linha, aro } = graf(c)
    for (let j = 0; j < 4; j++)
      for (let i = 0; i < 3; i++) {
        const x = i * 200 + 100,
          y = j * 200 + 100
        const n = j === 3 ? ['•', '0', '00'][i] : j * 3 + i + 1
        txt(n, x, y - 3, 85, '#ffffff', 600)
        if (n === 5)
          linha(
            [
              [x - 18, y + 58],
              [x + 18, y + 58],
            ],
            '#c4ccdf',
            7,
          )
      }
    txt('×', 700, 100, 135, '#fff', 700)
    txt('‹', 700, 280, 156, '#303343', 700)
    linha(
      [
        [653, 592],
        [686, 627],
        [748, 550],
      ],
      '#fff',
      20,
    )
  })
}
export function tela(estado) {
  return mapa(660, 650, (c) => {
    const { ret, txt, grad, linha, dot } = graf(c)
    const ok = estado === 2
    ret(0, 0, 660, 650, 24, grad(0, 0, 0, 650, ok ? ['#006251', '#0bbd77'] : ['#12304a', '#06212f']))
    for (let i = 1; i < 5; i++) ret(48 + i * 11, 60 - 4 * i, 6, 8 + 4 * i, 2, '#edf9fc')
    ret(538, 45, 60, 26, 4, '#fef9de')
    ret(601, 50, 4, 16, 1, '#fef9de')
    if (ok) {
      dot(330, 253, 101, '#fff9ed')
      linha(
        [
          [270, 246],
          [312, 288],
          [392, 209],
        ],
        '#067861',
        25,
      )
      txt('Aprovado', 330, 453, 98, '#fff9eb', 800)
    } else {
      txt('R$ 8,00', 330, 285, 120, '#fff9e4', 800)
      txt(estado === 1 ? 'Lendo cartão…' : 'Aproxime o cartão', 330, 493, 52, '#66ffe4', 600)
    }
  })
}
export function madeira() {
  const r = rng(315)
  return mapa(2048, 2048, (c, w, h) => {
    const { ret, linha, grad } = graf(c)
    ret(0, 0, w, h, 0, grad(0, 0, w, 1000, ['#5b2515', '#7c3723', '#843919', '#452318']))
    for (let j = 0; j < h * 3; j++) {
      const y = r() * h,
        x = r() * w - 640
      c.globalAlpha = 0.038 + r() * 0.144
      c.strokeStyle = r() < 0.53 ? '#f9b157' : '#150d09'
      c.lineWidth = r() * 2 + 0.2
      c.beginPath()
      c.moveTo(x, y)
      c.bezierCurveTo(x + 240, y + 4 * sin(0.04 * y), x + 380, y + 9 * cos(0.02 * y), x + 1040, y - 2)
      c.stroke()
    }
    c.globalAlpha = 0.72
    for (let j = 0; j < h; j += 192) {
      linha(
        [
          [0, j],
          [w, j],
        ],
        '#13080c',
        2,
      )
      linha(
        [
          [0, j + 1.8],
          [w, j + 1.8],
        ],
        '#c9723c',
        1,
      )
    }
  })
}
export function noite() {
  const r = rng(718)
  return mapa(2880, 1240, (c, w, h) => {
    const { ret, grad, halo, dot } = graf(c)
    ret(0, 0, w, h, 0, grad(0, 0, 0, h, ['#09102a', '#102853', '#09617e', '#ff8740']))
    for (let x = 0; x < w; x += 42 + r() * 124) {
      const y = 80 + r() * 721,
        l = 73 + r() * 94
      ret(x, y, l, h - y, 2, '#112438')
      ret(x + l * 0.2, y - 44, 60, 51, 2, '#123049')
      for (let i = x + 8; i < x + l - 12; i += 19)
        for (let j = y + 8; j < h; j += 26)
          if (r() > 0.43)
            ret(i, j, 11, 17, 1, ['#fac57e', '#80eed9', '#cb4031', '#2b5878'][~~(r() * 4)])
    }
    for (let i = 0; i < 144; i++) {
      const x = r() * w,
        y = r() * h
      halo(x, y, 16 + 95 * r(), r() < 0.5 ? '247,95,30' : '0,152,243')
      dot(x, y, 5 + r() * 7, '#fff1bd')
    }
  })
}

export function destino(s, pt = 177, cor = '#ffcf7a', fundo = '#100f16') {
  return mapa(1056, 450, (c) => {
    const { ret, txt } = graf(c)
    ret(0, 0, 1056, 450, 8, fundo)
    txt(s, 528, 239, pt, cor, 700)
    for (let j = 0; j < 450; j += 6) ret(0, j, 1056, 2, 0, '#08132155')
  })
}
export function piso(parede) {
  const r = rng(1686)
  const t = mapa(1024, 1024, (c, w) => {
    const { ret, linha } = graf(c)
    const a = parede ? 64 : 256
    ret(0, 0, 1024, 1024, 0, '#28343d')
    for (let j = 0; j < w; j += a)
      for (let i = 0; i < w; i += a) {
        const d = 26 * r() - 13
        const cor = parede ? [34, 83, 108] : [94, 113, 112]
        ret(i + 1, j + 1, a - 3, a - 3, 1, 'rgb(' + cor.map((i) => (i + d) | 0).join(',') + ')')
        linha(
          [
            [i + 1, j + a - 2],
            [i + 1, j + 1],
            [i + a - 2, j + 1],
          ],
          '#ffffff38',
          0.87,
        )
      }
    if (!parede)
      for (let i = 0; i < 132000; i++) {
        ret(w * r(), w * r(), 2 * r() + 1, 2 * r() + 1, 0, r() > 0.42 ? '#eeeeee33' : '#16394446')
      }
  })
  t.wrapS = t.wrapT = T.RepeatWrapping
  if (parede) t.repeat.set(31, 3)
  else t.repeat.set(5, 25)
  return t
}
export function anuncio() {
  return mapa(1000, 600, (c) => {
    const { ret, txt, linha, dot } = graf(c)
    ret(0, 0, 1000, 600, 0, '#18304c')
    txt('旺 角', 500, 169, 163, '#fff3dd')
    txt('Mong Kok', 500, 332, 102, '#fff3dd', 500)
    linha(
      [
        [0, 470],
        [1000, 470],
      ],
      '#f23328',
      42,
    )
    dot(500, 470, 55, '#10171d')
    dot(500, 470, 40, '#fff')
  })
}
export function setinha(liberou) {
  return mapa(450, 450, (c) => {
    const { ret, linha, poly } = graf(c)
    ret(0, 0, 450, 450, 0, '#03161e')
    if (liberou)
      poly(
        [
          [195, 401],
          [195, 183],
          [56, 183],
          [225, 45],
          [394, 183],
          [255, 183],
          [255, 401],
        ],
        '#10ff8b',
      )
    else {
      linha(
        [
          [78, 225],
          [371, 225],
        ],
        '#fe9e18',
        58,
      )
    }
    for (let i = 0; i < 450; i += 9) {
      ret(0, i, 450, 2, 0, '#070912aa')
      ret(i, 0, 2, 450, 0, '#070912aa')
    }
  })
}
export function sinal() {
  return mapa(616, 421, (c) => {
    const { aro, linha } = graf(c)
    aro(79, 70, 459, 282, 44, '#452516', 18)
    linha(
      [
        [85, 148],
        [527, 148],
      ],
      '#452516',
      46,
    )
    linha(
      [
        [116, 275],
        [252, 275],
      ],
      '#452516',
      19,
    )
  })
}

export function fumaca() {
  return mapa(512, 768, (c) => {
    const { halo } = graf(c)
    const r = rng(143)
    c.globalAlpha = 0.036
    for (let x = 0; x < 3; x++) {
      for (let i = 0; i < 336; i++) {
        let a = i / 340
        const v = (x - 1) * (65 - 14 * a) + 245 + 56 * sin(8 * a + 2 * x) + r() * 24
        halo(v, 671 - 589 * a, 22 + 44 * a + r() * 46, '255,241,216')
      }
    }
  })
}
export function recibo() {
  return mapa(660, 650, (c) => {
    const { txt, ret, linha } = graf(c)
    ret(0, 0, 660, 650, 14, '#091d24')
    txt('八 達 通', 330, 101, 74, '#ffc25b')
    linha(
      [
        [84, 194],
        [574, 194],
      ],
      '#e6ceab',
      4,
    )
    txt('HK$ 12', 330, 304, 117, '#f4fcdd')
    txt('咖 啡', 330, 508, 75, '#94edac')
  })
}
// Painel no celular. O ano se refere à cooperação para desenvolver o NFC.
export function historia(c, t) {
  const { ret, aro, linha, txt, grad, halo, dot } = graf(c)
  const anim = (a, b) => {
    const v = Math.max(0, Math.min(1, (t - a) / (b - a)))
    return v * v * (3 - 2 * v)
  }
  const k = anim(492, 526),
    q = anim(521, 543)
  const luz = '#81fff6'
  ret(0, 0, 880, 1815, 0, grad(0, 185, 880, 1750, ['#102f46', '#04596f', '#09172d']))
  halo(440, 757, 482, '12,107,134')
  for (let i = 0; i < 10; i++) {
    const a = (i + t / 54) % 10
    c.globalAlpha = 0.32 * (1 - a / 10)
    aro(101 - a * 60, 441 - a * 57, 678 + a * 120, 776 + a * 114, 135 + a * 13, luz, 3)
  }
  c.globalAlpha = 1
  c.save()
  c.translate(440, 843 - 194 * k)
  c.lineCap = 'round'
  for (let i = 0; i < 4; i++) {
    c.strokeStyle = i / 4 < (t % 25) / 25 ? luz : '#99b7af'
    c.lineWidth = 28
    c.beginPath()
    c.arc(-192, 0, 82 + i * 74, -0.71, 0.71)
    c.stroke()
  }
  c.restore()
  c.globalAlpha = 1 - k
  dot(105, 142, 13, luz)
  dot(149, 142, 13, luz)
  aro(681, 122, 100, 39, 10, luz, 5)
  ret(686, 127, 79, 29, 7, luz)
  txt('Aproximar', 440, 1201, 107, '#fdf3da', 600)
  c.globalAlpha = k
  txt('2 0 0 2', 440, 326, 102, '#ffd391', 700)
  c.globalAlpha = q
  txt('NFC', 440, 1024 - 72 * q, 242, '#ffdf96', 900)
  c.globalAlpha = anim(540, 551)
  txt('Comunicação', 440, 1120, 63, '#fff6eb', 600)
  txt('por proximidade', 440, 1202, 63, '#fff6eb', 600)
  c.globalAlpha = 1
}
export function silicio() {
  // Micrografia estilizada. Os retângulos apenas sugerem blocos funcionais.
  const r = rng(12345)
  return mapa(1152, 1080, (c, w, h) => {
    const { ret, aro, linha, dot, grad } = graf(c)
    ret(0, 0, w, h, 0, grad(0, 0, w, h, ['#141234', '#124962', '#440e38', '#15455b', '#1d163b']))
    for (let y = 100; y < 980; y += 148) {
      for (let x = 115; x < 1023; x += 157) {
        const m = ['#1abfb4', '#1284a2', '#df994d', '#9960c5', '#5a9aa1'][Math.floor(r() * 5)]
        const tipo = r()
        aro(x, y, 133, 123, 3, m, 5)
        ret(x + 6, y + 6, 121, 111, 0, '#090f25')
        if (tipo < 0.4) {
          for (let k = 0; k < 17; k++) ret(x + 12 + k * 6.4, y + 12, 3.1, 99, 0, m)
        } else if (tipo < 0.72) {
          for (let j = 0; j < 9; j++)
            for (let i = 0; i < 8; i++) {
              ret(x + 10 + j * 12.7, y + 11 + i * 12.7, 10, 10, 0, r() > 0.95 ? '#ffdf99' : m)
            }
        } else {
          for (let a = 1; a < 10; a++) {
            const z = a * 5.71
            aro(x + z, y + z, 133 - 2 * z, 123 - 2 * z, 3, a % 3 === 0 ? '#ecb358' : m, 2.73)
          }
        }
      }
    }
    for (let i = 0; i < 38; i++) {
      let y = i * 23 + 99
      for (let x of [50, 1102]) {
        const k = x < 500 ? 1 : -1
        ret(x - 8, y - 8, 16, 16, 1, '#f6de88')
        dot(x, y, 4.31, '#e39653')
        linha(
          [
            [x, y],
            [x + 16 * k, y],
            [x + 31 * k, y + 11],
            [x + 50 * k, y + 11],
          ],
          '#ffb665',
          2.9,
        )
      }
    }
    for (let i = 0; i < 6; i++)
      aro(12 + i * 6, 12 + i * 6, w - 24 - i * 12, h - 24 - i * 12, 8, '#ffbf7a', 2.6)
    for (let i = 0; i < 7; i++)
      for (let j = 0; j < 5; j++) {
        const y = i * 148 + j * 4 + 83
        linha(
          [
            [71, y],
            [112 + i * 6, y],
            [126 + i * 6, y + 9],
            [986, y + 9],
            [1000, y],
            [1079, y],
          ],
          '#f7a23b',
          1.8,
        )
      }
    for (let i = 0; i < 76; i++) {
      for (let y of [48, 999]) ret(112 + i * 12.2, y, 6.55, 34, 0, '#74ffe3')
    }
  })
}

export function pistas() {
  const r = rng(242)
  return mapa(1320, 1290, (c, w, h) => {
    const { linha, ret, aro, dot } = graf(c)
    ret(0, 0, w, h, 48, '#063b43')
    for (const [x, y, d] of [
      [206, 339, 425],
      [823, 241, 271],
      [766, 724, 378],
      [158, 953, 225],
      [126, 97, 228],
    ]) {
      aro(x - 20, y - 14, d + 40, d + 23, 12, '#bee1cf83', 3.6)
      for (let i = 0; i < d / 17; i++) {
        const a = x + i * 17
        const L = Math.floor(r() * 11) * 12
        for (const [b, s] of [
          [y, -1],
          [y + d, 1],
        ]) {
          const X = a + 27 * s,
            Y = b + s * (43 + L)
          linha(
            [
              [a, b],
              [a, b + s * 16],
              [X, b + 43 * s],
              [X, Y],
            ],
            r() > 0.91 ? '#cf9747' : '#12766d',
            5,
          )
          if (i % 2 === 0) {
            dot(X, Y, 7, '#dbab62')
            dot(X, Y, 3.4, '#212720')
          }
        }
      }
    }
    for (const [i, j] of [
      [31, 582],
      [640, 849],
      [812, 1123],
      [520, 187],
    ]) {
      for (let n = 0; n < 17; n++)
        linha(
          [
            [i + n * 11, j - 152],
            [i + n * 11, j - 79],
            [i + 43 + n * 11, j - 36],
            [i + 43 + n * 11, j + 40],
          ],
          '#4e967e',
          3.8,
        )
    }
    for (let i = 0; i < 180; i++) {
      const u = r() * w,
        v = r() * h
      dot(u, v, 4.3, '#599692')
      dot(u, v, 2.5, '#07232d')
    }
  })
}
export function integrado() {
  return mapa(648, 552, (c) => {
    const { ret, txt, linha } = graf(c)
    const prata = '#858c8b'
    txt('NFC', 324, 222, 150, prata, 700)
    for (let i = 0; i < 28; i++) ret(175 + 11 * i, 349, 4, 65, 0, prata)
    linha(
      [
        [170, 299],
        [481, 299],
      ],
      prata,
      9,
    )
  })
}
