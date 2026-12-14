import * as T from 'three'
export const legendas = [
  [0, 1.21, 'Amor, cê me tirou'],
  [1.21, 2.6, 'no amigo secreto?'],
  [2.6, 3.2, 'Tirei.'],
  [3.2, 4.7, 'Ai! Que que eu|ganhei?'],
  [4.7, 5.83, 'Não, amor.'],
  [5.83, 6.9, 'Te tirei do grupo.'],
  [6.9, 8.18, 'É que deu cinco.'],
  [8.18, 9.2, 'Ia sobrar um.'],
  [9.2, 11.1, 'Ué, pra que|fazer par?'],
  [11.1, 12, 'Olha.'],
  [12, 13.04, 'Cada um dá|um presente'],
  [13.04, 14, 'pro próximo.'],
  [14, 15.72, 'O último dá|pro primeiro.'],
  [15.72, 16.9, 'Sobrou quem?'],
  [18, 19.5, 'Faz a da loja|também?'],
  [19.5, 20.72, 'Quer automatizar'],
  [20.72, 21.95, 'os pedidos|da sua loja?'],
  [21.95, 23.39, 'Chama meu amigo|Gabriel,'],
  [23.39, 24.92, 'patrocinador de hoje.'],
  [24.92, 26, 'Insta na tela!'],
  [26, 27.9, 'Pronto, te botei|de volta.'],
  [27.9, 29.4, 'E eu, posso entrar?'],
  [29.4, 30.91, 'No amigo secreto,'],
  [30.91, 31.5, 'pode.'],
  [32.4, 33.65, 'Segue aí…'],
  [33.65, 35.8, 'Só não sei pra onde|a gente vai.'],
]
const { min, max, sin, cos, PI } = Math
const draw = (ctx, txt, x, y, size, color, weight = 800, width = 1000, stroke = 0) => {
  ctx.font = weight + ' ' + size + 'px "Arial Black", "Arial", sans-serif'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.lineJoin = 'round'
  if (stroke) {
    ctx.strokeStyle = '#161123'
    ctx.lineWidth = stroke
    ctx.strokeText(txt, x, y, width)
  }
  ctx.fillStyle = color
  ctx.fillText(txt, x, y, width)
}
function rect(c, x, y, w, h, r, color) {
  c.beginPath()
  c.roundRect(x, y, w, h, r)
  c.fillStyle = color
  c.fill()
}
function dot(c, x, y, r, col) {
  c.beginPath()
  c.arc(x, y, r, 0, 2 * PI)
  c.fillStyle = col
  c.fill()
}
export async function arte(tablet, g, w, h) {
  const img = new Image()
  img.src = '/foto.jpg'
  await img.decode()
  const c = document.createElement('canvas')
  c.width = 900
  c.height = 1364
  const k = c.getContext('2d'),
    tex = new T.CanvasTexture(c)
  tex.colorSpace = T.SRGBColorSpace
  tex.flipY = false
  tex.anisotropy = 4
  const painel = tablet.getObjectByName('Painel')
  painel.material = new T.MeshBasicMaterial({ map: tex, toneMapped: false })
  const creme = '#fff3d9',
    yellow = '#ffcf47',
    ink = '#0b252a',
    green = '#67f7b8'
  function screen(t) {
    k.fillStyle = ink
    k.fillRect(0, 0, 900, 1364)
    if (t < 18) {
      draw(k, 'AMIGO SECRETO', 450, 146, 66, creme)
      draw(k, '5 PESSOAS', 450, 232, 46, green)
      const pos = ['Lia', 'Bia', 'Ivo', 'Caio', 'Rui'].map((n, i) => [
        450 + 322 * sin(i * PI * 0.4),
        660 - 308 * cos(i * PI * 0.4),
        n,
      ])
      for (let i = 0; i < 5; i++) {
        const [x, y] = pos[i],
          [xx, yy] = pos[(i + 1) % 5]
        let start = [11.82, 12.35, 12.85, 13.42, 14.36][i],
          u = T.MathUtils.smoothstep(t, start, start + 0.31)
        if (!u) continue
        const d = Math.hypot(xx - x, yy - y)
        k.save()
        k.translate(x, y)
        k.rotate(Math.atan2(yy - y, xx - x))
        k.strokeStyle = i === 4 ? yellow : green
        k.lineWidth = 14
        k.lineJoin = 'round'
        k.lineCap = 'round'
        const end = 108 + (d - 216) * u
        k.beginPath()
        k.moveTo(98, 0)
        k.lineTo(end, 0)
        k.lineTo(end - 24, 23)
        k.moveTo(end, 0)
        k.lineTo(end - 24, -23)
        k.stroke()
        k.restore()
      }
      for (const [x, y, n] of pos) {
        dot(k, x, y, 87, n === 'Lia' ? yellow : creme)
        draw(k, n, x, y + 2, 55, ink)
      }
      if (t > 14.48) draw(k, '5 de 5', 450, 652, 54, yellow)
    } else {
      draw(k, 'Patrocinador · Demonstração', 450, 145, 47, creme, 800, 805)
      if (t < 21.95) {
        draw(k, 'Pedidos da loja', 450, 348, 83, creme)
        for (let j = 0; j < 3; j++) {
          const u = T.MathUtils.smoothstep(t, 19.68 + 0.49 * j, 20.15 + 0.49 * j)
          const y = 505 + 168 * j
          rect(k, 85, y, 730, 134, 25, '#22464a')
          draw(k, 'Pedido #' + (451 + j), 295, y + 70, 50, creme)
          rect(k, 492, y + 24, 297, 86, 42, u > 0.76 ? green : ink)
          draw(k, u > 0.76 ? 'Enviado' : 'Na fila', 641, y + 69, 49, u > 0.76 ? ink : creme)
          rect(k, 107, y + 121, 690 * u, 6, 3, green)
        }
        tex.needsUpdate = true
        return
      }
      const r = 205 + min(1, (t - 21.95) * 3) * 21
      dot(k, 450, 422, r + 12, green)
      k.save()
      k.beginPath()
      k.arc(450, 422, r, 0, PI * 2)
      k.clip()
      k.drawImage(img, 450 - r, 422 - r, 2 * r, 2 * r)
      k.restore()
      draw(k, 'Gabriel', 450, 729, 96, creme)
      draw(k, 'LSPR  /  Automação de pedidos', 450, 828, 44, green, 700, 786)
      rect(k, 72, 890, 756, 143, 72, yellow)
      draw(k, '@lsprgabriel', 450, 962, 81, ink)
    }
    tex.needsUpdate = true
  }
  function text(t) {
    g.save()
    g.scale(w / 1080, h / 1920)
    const shade = g.createLinearGradient(0, 0, 0, 1920)
    for (const [at, alpha] of [
      [0, 0.46],
      [0.3, 0],
      [0.55, 0],
      [0.84, 0.4],
      [1, 0.6],
    ])
      shade.addColorStop(at, 'rgba(12,7,21,' + alpha + ')')
    g.fillStyle = shade
    g.fillRect(0, 0, 1080, 1920)
    if (t < 18 || t >= 26) {
      if (t >= 32.4) {
        const up = 20 * (1 - T.MathUtils.smoothstep(t, 32.4, 32.55))
        rect(g, 184, 1090 + up, 652, 115, 58, yellow)
        draw(g, '@observeacena', 510, 1151 + up, 69, ink, 900, 590)
      } else {
        draw(g, '@observeacena', 265, 248, 44, '#fff9ee', 800, 395, 7)
      }
    }
    if (t < 31.5 && !((t >= 11.64 && t < 15.35) || (t >= 18 && t < 26))) {
      rect(g, 650, 209, 267, 74, 37, '#08151abe')
      dot(g, 690, 246, 11, green)
      draw(g, 'Em chamada', 795, 247, 32, 'white', 700, 183)
    }
    if (t < 2.12) {
      rect(g, 87, 300, 852, 114, 26, yellow)
      draw(g, 'Esse “tirei” saiu caro.', 513, 361, 68, ink, 900, 778)
    }
    if ((t >= 5.89 && t < 6.9) || (t >= 26 && t < 27.88)) {
      const first = t < 7
      const y = 1092 + 34 * (1 - T.MathUtils.smoothstep(t, first ? 5.89 : 26, first ? 6 : 26.14))
      rect(g, 90, y, 840, 145, 31, '#fefcf7')
      dot(g, 164, y + 72, 38, first ? '#c3374d' : '#028463')
      draw(g, first ? '−' : '+', 164, y + 72, 53, 'white')
      draw(g, 'AMIGO SECRETO', 526, y + 43, 33, '#516767')
      draw(g, first ? 'Caio removeu você' : 'Caio adicionou você', 536, y + 97, 52, ink)
    }
    const line = legendas.find(([a, b]) => t >= a && t < b)
    if (line) {
      const lines = line[2].split('|'),
        pop = 1 + 0.046 * (1 - T.MathUtils.smoothstep(t, line[0], line[0] + 0.14))
      g.save()
      g.translate(510, (t >= 11.64 && t < 15.35) || (t >= 19.5 && t < 26) ? 1426 : 1352)
      g.scale(pop, pop)
      g.shadowColor = 'rgba(0,0,0,.42)'
      g.shadowBlur = 7
      g.shadowOffsetY = 8
      lines.forEach((txt, i) =>
        draw(
          g,
          txt,
          0,
          88 * (i - (lines.length - 1) / 2),
          80,
          i === lines.length - 1 && [1.21, 3.2, 5.83, 8.18, 15.72, 27.9, 30.91, 32.4].includes(line[0])
            ? yellow
            : '#fffaf2',
          900,
          858,
          16,
        ),
      )
      g.restore()
    }
    g.restore()
  }
  return { screen, text }
}
