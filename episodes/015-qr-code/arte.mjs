// Camada editorial do episódio. Todos os pontos sobre a grade partem da câmera 3D.
import { s, lim, ru, passo } from './palco.mjs'
const amarelo = '#ffce52',
  branco = '#fffaf0',
  menta = '#54ffd1',
  laranja = '#ff974e',
  rosa = '#ff6350',
  escuro = '#051826'
const sans = '"Helvetica Neue", Arial, sans-serif',
  mono = 'Menlo,monospace'
const { sin } = Math
function canvas(w, h) {
  const el = document.createElement('canvas')
  el.width = w
  el.height = h
  return el
}
export function arte(w, h, ed, palco, cam) {
  const el = canvas(w, h)
  const ctx = el.getContext('2d')
  const W = 1080,
    H = 1920
  const [a, b] = palco.placas
  const linhas = (coords, cor, esp = 3, preencher = null, fechar = false) => {
    ctx.beginPath()
    for (let i = 0; i < coords.length; i++) ctx[i ? 'lineTo' : 'moveTo'](...coords[i])
    if (fechar) ctx.closePath()
    if (preencher) {
      ctx.fillStyle = preencher
      ctx.fill()
    }
    ctx.lineWidth = esp
    ctx.lineCap = ctx.lineJoin = 'round'
    ctx.strokeStyle = cor
    ctx.stroke()
  }
  const ret = (x, y, l, h, r, cor) => {
    ctx.fillStyle = cor
    ctx.beginPath()
    ctx.roundRect(x, y, l, h, r)
    ctx.fill()
  }
  const texto = (
    str,
    x,
    y,
    tam,
    cor = branco,
    peso = 800,
    align = 'center',
    larg = 900,
    font = sans,
    sombra = true,
  ) => {
    ctx.save()
    ctx.fillStyle = cor
    ctx.textAlign = align
    ctx.textBaseline = 'middle'
    ctx.font = peso + ' ' + tam + 'px ' + font
    if (sombra) {
      ctx.shadowColor = '#020e1fc9'
      ctx.shadowBlur = (12 * w) / W
      ctx.shadowOffsetY = (3 * w) / W
    }
    const escala = Math.min(larg / ctx.measureText(str).width, 1)
    ctx.translate(x, y)
    ctx.scale(escala, escala)
    ctx.fillText(str, 0, 0)
    ctx.restore()
  }
  function cab(tema, cor = amarelo) {
    texto('@observeacena', 73, 158, 33, branco, 800, 'left', 416, mono)
    texto(tema, 965, 158, 29, cor, 800, 'right', 480, mono)
    linhas(
      [
        [74, 194],
        [965, 194],
      ],
      '#fff8e64f',
      2.5,
    )
  }
  const proj = (p) => {
    p.project(cam)
    return [(1 + p.x) * 540, (1 - p.y) * 960]
  }
  const canto = (pl, x, z, h = 0.041) => proj(pl.local(x * passo, h, z * passo))
  function moldura(pl, x, z, tam, cor, opacity = 1, preenche = false, y = 0.041, esp = 7) {
    if (opacity <= 0) return
    const p = [
      [-1, -1],
      [1, -1],
      [1, 1],
      [-1, 1],
    ].map(([i, j]) => canto(pl, x + (i * tam) / 2, z + (j * tam) / 2, y))
    ctx.save()
    ctx.globalAlpha = lim(opacity)
    linhas(p, '#04112296', esp + 4, null, true)
    ctx.shadowBlur = (14 * w) / W
    ctx.shadowColor = cor + 'aa'
    linhas(p, cor, esp, preenche ? cor + '3c' : null, true)
    ctx.restore()
  }
  function vinheta(abertura) {
    const fundo = ctx.createLinearGradient(0, 0, 0, H)
    fundo.addColorStop(0, '#011225fa')
    fundo.addColorStop(0.128, abertura ? '#011327df' : '#0115258c')
    fundo.addColorStop(0.225, '#02132500')
    fundo.addColorStop(abertura ? 0.77 : 0.646, '#01152400')
    fundo.addColorStop(0.895, '#011521c2')
    fundo.addColorStop(1, '#011326f7')
    ctx.fillStyle = fundo
    ctx.fillRect(0, 0, W, H)
    const lente = ctx.createRadialGradient(525, 918, 320, 540, 938, 1080)
    lente.addColorStop(0, '#00152300')
    lente.addColorStop(1, '#00091e6a')
    ctx.fillStyle = lente
    ctx.fillRect(0, 0, W, H)
  }
  function legenda(frame, id) {
    const leg = ed.legendas.find(([a, b]) => frame >= a && frame < b)
    if (!leg || ['aposta', 'texto', 'escolha'].includes(id)) return
    const rows = leg[2].split('|')
    const y0 = (id === 'culpado' || id === 'miado' ? 314 : 1420) + (1 - s(0, 3, frame - leg[0])) * 9
    const tam = id === 'miado' || id === 'culpado' ? 73 : 62
    ctx.font = '800 ' + tam + 'px ' + sans
    const l = Math.min(861, Math.max(...rows.map((st) => ctx.measureText(st).width))) + 69
    const h = rows.length * 73 + 38
    ret(521 - l / 2, y0 - h / 2 - 3, l, h, 24, '#021626ea')
    rows.forEach((l, i) =>
      texto(
        l,
        521,
        y0 + 73 * (i - (rows.length - 1) / 2),
        tam,
        /ainda|sumiu|trinta|volt|de novo|corrigir|intacta/.test(l) ? amarelo : branco,
        800,
        'center',
        861,
      ),
    )
  }
  const centros = [
    [-15, -15],
    [15, -15],
    [-15, 15],
  ]
  // Monitor de caixa. A repetição usa o tempo da mesma ação, inclusive ao voltar.
  const pel = canvas(320, 512)
  const cp = pel.getContext('2d')
  const px = cp.createImageData(320, 512)
  for (let j = 0; j < px.data.length; j += 4) {
    px.data[j] = px.data[j + 1] = px.data[j + 2] = ru(j) > 0.5 ? 0 : 255
    px.data[j + 3] = 12
  }
  cp.putImageData(px, 0, 0)
  function cftv(d) {
    const { id, u, frame, t, fl } = d
    const rev = id === 'replay'
    const abre = id === 'culpado'
    const tempo = fl?.v ?? lim(0.01 + 1.13 * u)
    const tick = String(Math.round(tempo * 29)).padStart(2, '0')
    ctx.save()
    ctx.globalAlpha = abre ? 1 - s(0.21, 0.33, u) : 1
    ctx.fillStyle = rev ? '#2d59b531' : '#02d3c318'
    ctx.fillRect(0, 0, W, H)
    ctx.fillStyle = '#01182829'
    for (let i = frame % 6; i < H; i += 6) ctx.fillRect(0, i, W, 1.25)
    const salto = rev ? 62 : 11
    ctx.drawImage(pel, -ru(frame) * 67, -ru(frame + 1) * 125, W + 95, H + 145)
    if (!abre) {
      const faixa = (frame * salto) % (H + 110)
      ctx.fillStyle = '#a9ffff11'
      ctx.fillRect(0, faixa, W, 24)
      ctx.fillStyle = '#e4efff1c'
      ctx.fillRect(0, faixa + 47, W, 3)
    }
    ret(78, 237, 357, 71, 11, '#041622df')
    if (frame % 20 < 13 || rev || abre) ret(99, 258, 29, 29, 15, rev ? amarelo : rosa)
    texto('CÂM. 02', 160, 277, 45, branco, 700, 'left', 284, mono, false)
    if (!abre) {
      texto('19:08:14.' + tick, 950, 277, 39, branco, 700, 'right', 470, mono)
      for (const [x, y] of [
        [79, 375],
        [963, 375],
        [79, 1545],
        [963, 1545],
      ]) {
        linhas(
          [
            [x, y + (y > 945 ? -82 : 82)],
            [x, y],
            [x + (x > 540 ? -82 : 82), y],
          ],
          '#f4ffebc4',
          5,
        )
      }
      if (rev) {
        ret(366, 407, 308, 79, 14, '#03131ee6')
        texto('◀◀  VOLTAR', 520, 449, 37, amarelo, 800)
      }
      if (tempo < 0.4) {
        ctx.globalAlpha = 1 - s(0.31, 0.398, tempo)
        const [x, y] = proj(fl.peca)
        const pulse = 1 + 0.12 * sin(t * 10)
        ctx.strokeStyle = amarelo
        ctx.lineWidth = 6
        ctx.beginPath()
        ctx.arc(x, y, 85 * pulse, 0, 2 * Math.PI)
        ctx.stroke()
        linhas(
          [
            [x + 64, y - 64],
            [x + 156, y - 149],
            [x + 192, y - 149],
          ],
          amarelo,
          6,
        )
        ret(x + 178, y - 205, 112, 112, 56, amarelo)
        texto('?', x + 234, y - 143, 89, escuro, 900, 'center', 89, sans, false)
      } else if (!rev && tempo > 0.61) {
        const f = s(0.61, 0.78, tempo)
        ctx.globalAlpha = f
        texto('Cadê?!', 516, 863, 112, amarelo)
      }
    }
    ctx.restore()
  }
  function tag(str, tom = amarelo, y = 324, x = 521) {
    const tam = 52
    ctx.font = '850 ' + tam + 'px ' + sans
    const l = Math.min(794, ctx.measureText(str).width) + 64
    ret(x - l / 2, y - 54, l, 97, 20, tom)
    texto(str, x, y, tam, escuro, 850, 'center', l - 54, sans, false)
  }
  function mostrarAlvos(d) {
    const pl = d.id === 'tres' ? a : b
    const ps = centros.map(([x, z]) => canto(pl, x, z, 0.049))
    const f = s(0.71, 0.91, d.u)
    for (const [i, v] of d.alvos.entries()) {
      if (v < 0.05) continue
      const [x, z] = centros[i]
      const [u, t] = ps[i]
      moldura(pl, x, z, 8.55, menta, v * (1 - 0.5 * f), false, 0.046, 6)
      ctx.save()
      ctx.globalAlpha = lim(v)
      const dx = i === 1 ? -99 : 99
      const y = t + (i === 2 ? -93 : 93)
      ret(u + dx - 39, y - 39, 78, 78, 39, escuro)
      texto(String(i + 1), u + dx, y + 3, 54, menta, 900)
      ctx.restore()
    }
  }
  function mapa(d) {
    const { id, u, r } = d
    if (id === 'lacuna') {
      const alpha = s(0.07, 0.36, u)
      moldura(b, 0, 0, 7.06, amarelo, alpha, true, 0.034)
      for (const { i, j, byte } of palco.fixos) {
        if (byte < 0) continue
        const f = s(0.11, 0.37, u - byte * 0.047)
        if (f < 0.02) continue
        moldura(b, i - 18, j - 18, 0.84, laranja, 0.96 * f, true, 0.034, 3)
      }
    }
    if (id === 'correcao') {
      const h = 0.035 + 0.034 * s(0, 0.23, r * 1.27 - 0.5)
      moldura(b, 0, 0, 7.15, amarelo, 1 - 0.3 * u, false, h, 6)
      if (u > 0.21) tag('Correção de erros', menta, 317)
    }
    if (id === 'dados') {
      tag('Mensagem', amarelo, 317)
      const f = s(0.18, 0.66, u)
      // Corredores da mensagem: tanto os bits brancos quanto os pretos.
      for (let j = 0; j < 37; j++) {
        for (let i = 0; i < 37; i++) {
          if (palco.qr.mensagem[j][i] === '0' || palco.qr.modulos[j][i] === '1') continue
          const p = [
            [-0.48, -0.48],
            [0.48, -0.48],
            [0.48, 0.48],
            [-0.48, 0.48],
          ].map(([x, y]) => canto(b, i - 18 + x, j - 18 + y, 0.033))
          ctx.save()
          ctx.globalAlpha = 0.68 * f
          linhas(p, '#be6c00a1', 1.6, '#ffdb60a1', true)
          ctx.restore()
        }
      }
    }
  }
  function marcas(d) {
    const { id, u, frame } = d
    if (['flagra', 'replay', 'culpado'].includes(id)) cftv(d)
    if (id === 'canto' || id === 'meio') {
      const A = id === 'canto',
        tom = A ? laranja : menta
      const pl = A ? a : b,
        x = A ? -15 : 0
      moldura(pl, x, x, 7.16, amarelo, s(0.55, 0.88, u), false, 0.034)
      const f = 1 + 0.064 * sin(Math.PI * s(0.31, 0.67, u))
      ret(293, 255, 454, 131, 29, '#041628ed')
      ret(304, 266, 107, 108, 20, tom)
      texto(A ? 'A' : 'B', 358, 326, 80, escuro, 900, 'center', 95, sans, false)
      texto(d.conta ? '−' + d.conta : '0', 565, 324, 91 * f, branco, 850)
    }
    if (id === 'perda') {
      moldura(a, -15, -15, 7.27, rosa, s(0.36, 0.79, u), true, 0.034)
    }
    if (id === 'tres' || id === 'registrar') mostrarAlvos(d)
    if (id === 'lacuna' || id === 'correcao' || id === 'dados') mapa(d)
    if (id === 'miado' && frame >= 1073) {
      const f = s(0.195, 0.32, u) * (1 - s(0.83, 0.99, u))
      ctx.save()
      ctx.globalAlpha = f
      tag('66 peças!', amarelo, 304, 523)
      ctx.restore()
    }
  }

  return (tela, d) => {
    const { frame, id, u } = d
    ctx.setTransform(1, 0, 0, 1, 0, 0)
    ctx.globalAlpha = 1
    ctx.drawImage(tela, 0, 0)
    ctx.scale(w / W, h / H)
    vinheta(id === 'aposta')
    const teste = id.startsWith('leitura'),
      abre = id === 'aposta'
    const temas = {
      flagra: 'CAIXA DO MERCADO',
      replay: 'REPETIÇÃO',
      culpado: 'FLAGRANTE',
      miado: 'FLAGRANTE',
      seguir: 'QR CODE',
      copias: 'DUAS CÓPIAS',
      canto: 'NO CANTO',
      meio: 'NO MEIO',
      perda: 'FALTOU UM ALVO',
      tres: 'LOCALIZAÇÃO',
      alvo: 'LOCALIZAÇÃO',
      registrar: 'TRÊS ALVOS',
      texto: 'A MENSAGEM',
      camera: 'UM MOMENTO…',
    }
    if (id !== 'volta') cab(teste ? 'TESTE DE LEITURA' : (temas[id] ?? 'QR CODE'))
    marcas(d)
    if (abre) {
      texto('Qual desses dois', 523, 278, 88, branco, 800)
      texto('o celular ainda lê?', 523, 365, 90, amarelo, 800)
      for (const [i, pl] of [a, b].entries()) {
        const v = s(0.01, 0.13, u - 0.18 * i),
          p = i ? 0 : -15
        const tam = 7.45 + 1.2 * (1 - v) + 0.23 * sin(13 * u - i * 2)
        moldura(pl, p, p, tam, amarelo, v * 0.92, true, 0.041, 6)
      }
    }
    if (id === 'escolha') {
      texto('A ou B?', 525, 303, 112, amarelo)
      moldura(a, -15, -15, 7.45, amarelo, 1 - s(0.24, 0.49, u) * 0.27, true)
      moldura(b, 0, 0, 7.45, amarelo, 0.73 + s(0.24, 0.49, u) * 0.27, true)
    }
    if (teste) {
      const ativo = id === 'leituraB'
      const itens = ['ZXing', 'OpenCV']
      for (const [i, titulo] of itens.entries()) {
        const x = i ? 738 : 320,
          f = s(0.16 + i * 0.16, 0.28 + i * 0.16, u)
        const cor = ativo ? menta : rosa
        ret(x - 194, 273, 388, 101, 25, '#081a29e6')
        texto(titulo, x - 30, 326, 53, branco)
        ctx.save()
        ctx.globalAlpha = f
        const k = x + 115
        if (ativo)
          linhas(
            [
              [k - 16, 324],
              [k - 5, 337],
              [k + 19, 309],
            ],
            cor,
            10,
          )
        else {
          linhas(
            [
              [k - 13, 310],
              [k + 13, 336],
            ],
            cor,
            10,
          )
          linhas(
            [
              [k - 13, 336],
              [k + 13, 310],
            ],
            cor,
            10,
          )
        }
        ctx.restore()
      }
    }
    legenda(frame, id)
    return el.toDataURL('image/jpeg', 0.97)
  }
}
