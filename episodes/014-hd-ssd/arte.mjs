// Composição em coordenadas 1080 × 1920. Identificações e pulsos são diagramas sobre as peças do Blender.
const { sin, cos, PI, max, min, pow } = Math,
  tau = PI * 2
const lim = (x) => min(1, max(0, x)),
  ease = (x) => lim(x) ** 2 * (3 - 2 * lim(x))
const amarelo = '#ffbd52',
  azul = '#68f3ff',
  dados = '#fff191',
  papel = '#f6f8fb',
  fundo = '#070e17'
const px = 252,
  py = 207,
  valor = 214,
  palavra = valor.toString(2).padStart(8, '0')
const tela = (w, h) => {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  return c
}
export function grafismo(w, h, pgm, ed) {
  const c = tela(w, h),
    ctx = c.getContext('2d', { alpha: false }),
    foto = tela(1200, 800),
    fc = foto.getContext('2d')
  const pic = fc.createImageData(1200, 800)
  for (let k = 0; k < pgm.length; k++) {
    const i = k * 4
    pic.data[i] = pic.data[i + 1] = pic.data[i + 2] = pgm[k]
    pic.data[i + 3] = 255
  }
  fc.putImageData(pic, 0, 0)
  const texto = (
    s,
    x,
    y,
    sz,
    cor = papel,
    peso = 700,
    align = 'center',
    fam = '"Helvetica Neue",Arial,sans-serif',
    mw = 930,
  ) => {
    ctx.fillStyle = cor
    ctx.textBaseline = 'middle'
    ctx.textAlign = align
    ctx.font = peso + ' ' + sz + 'px ' + fam
    ctx.fillText(s, x, y, mw)
  }
  const mono = (s, x, y, sz, cor = papel, align = 'center', mw = 930) =>
    texto(s, x, y, sz, cor, 600, align, 'Menlo,monospace', mw)
  function box(x, y, W, H, r, cor) {
    ctx.fillStyle = cor
    ctx.beginPath()
    ctx.roundRect(x, y, W, H, r)
    ctx.fill()
  }
  function linha(pts, cor, lw = 3) {
    ctx.beginPath()
    pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)))
    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'
    ctx.strokeStyle = cor
    ctx.lineWidth = lw
    ctx.stroke()
  }
  function brilho(x, y, cor, r, amount) {
    ctx.save()
    ctx.globalCompositeOperation = 'screen'
    ctx.globalAlpha *= amount
    const g = ctx.createRadialGradient(x, y, 0, x, y, r)
    g.addColorStop(0, cor)
    g.addColorStop(1, cor + '00')
    ctx.fillStyle = g
    ctx.fillRect(x - r, y - r, 2 * r, 2 * r)
    ctx.restore()
  }
  function ponto(x, y, color, r = 9) {
    brilho(x, y, color, r * 5, 0.74)
    ctx.fillStyle = color
    ctx.beginPath()
    ctx.arc(x, y, r, 0, tau)
    ctx.fill()
  }
  function tag(s, x, y, cor = azul, sz = 32) {
    const W = sz * 0.615 * s.length + 43
    box(x - W / 2, y - sz * 0.92, W, sz * 1.82, 9, '#060c13ee')
    mono(s, x, y + 1, sz, cor)
  }
  function info(pos, tx, ty, s, cor = amarelo) {
    if (!pos || pos[0] < -10 || pos[0] > 1070 || pos[1] < 30 || pos[1] > 1790) return
    const [x, y] = pos
    linha(
      [
        [x, y],
        [x + (tx - x) * 0.46, ty],
        [tx, ty],
      ],
      '#031325a0',
      8,
    )
    linha(
      [
        [x, y],
        [x + (tx - x) * 0.46, ty],
        [tx, ty],
      ],
      cor,
      2.4,
    )
    ponto(x, y, cor, 7.1)
    tag(s, tx, ty, cor, 31)
  }
  function bordas(x, y, raio, cor, l = 19) {
    for (const a of [-1, 1])
      for (const b of [-1, 1]) {
        const X = x + a * raio,
          Y = y + b * raio
        linha(
          [
            [X - l * a, Y],
            [X, Y],
            [X, Y - b * l],
          ],
          cor,
          4,
        )
      }
  }
  function traco(t, pares) {
    for (const { path, fase, color, kind, index } of pares) {
      linha(path, '#00132492', 7)
      linha(path, color + '74', 2)
      const j = Math.min(47, Math.floor(fase * 48))
      const p = path[j],
        q = path[j + 1],
        k = fase * 48 - j
      const x = p[0] * (1 - k) + q[0] * k,
        y = p[1] * (1 - k) + q[1] * k
      ctx.save()
      ctx.shadowBlur = w * 0.012
      ctx.shadowColor = color
      linha([...path.slice(max(0, j - 6), j + 1), [x, y]], color, 6.4)
      ponto(x, y, '#ffffff', 6.5)
      ctx.restore()
      if (['retorno', 'canal', 'resposta'].includes(kind)) {
        if ((index % 3 === 0 || kind === 'resposta') && y > 360 && y < 1300 && x > 99 && x < 910) {
          tag(
            kind === 'resposta' ? palavra : palavra.slice(index % 2 ? 4 : 0, index % 2 ? 8 : 4),
            x,
            y,
            color,
            26,
          )
        }
      }
    }
  }
  function binario(x, y, k, cor = dados, tamanho = 1, somente = false) {
    ctx.save()
    ctx.translate(x, y)
    ctx.scale(tamanho, tamanho)
    for (let i = 0; i < 8; i++) {
      const pos = (i - 3.5) * 88,
        ativo = k >= i
      if (!somente) box(pos - 38, -50, 76, 100, 12, ativo ? '#0a1424f5' : '#030b13ab')
      if (ativo) {
        mono(palavra[i], pos, 0, 65, cor)
        if (!somente) box(pos - 20, 34, 40, 3, 1, cor)
      } else mono('·', pos, 0, 55, '#fff8')
    }
    ctx.restore()
  }
  function recorte(z, x, y, ox, oy) {
    ctx.imageSmoothingEnabled = z < 2.05
    ctx.drawImage(foto, x - ox * z, y - oy * z, 1200 * z, 800 * z)
    ctx.imageSmoothingEnabled = true
  }
  function faixa(y1, y2, color1, color2) {
    const g = ctx.createLinearGradient(0, y1, 0, y2)
    g.addColorStop(0, color1)
    g.addColorStop(1, color2)
    ctx.fillStyle = g
    ctx.fillRect(0, y1, 1080, y2 - y1)
  }
  function legenda(n) {
    const cue = ed.legendas.find((c) => c[0] <= n && n < c[1])
    if (!cue) return
    const rows = cue[2].split('|')
    const col = 504,
      top = 1454 - (rows.length - 1) * 35
    ctx.save()
    ctx.font = '800 60px "Helvetica Neue",Arial,sans-serif'
    ctx.lineJoin = 'round'
    ctx.shadowColor = '#000d'
    ctx.shadowBlur = w * 0.009
    ctx.shadowOffsetY = w * 0.004
    ctx.textBaseline = 'middle'
    ctx.textAlign = 'center'
    ctx.strokeStyle = '#040b13e6'
    ctx.lineWidth = 12
    for (const [i, row] of rows.entries()) {
      const y = top + 70 * i
      ctx.strokeText(row, col, y, 872)
      texto(row, col, y, 60, papel, 800, 'center', '"Helvetica Neue",Arial,sans-serif', 872)
    }
    ctx.restore()
  }
  return ({
    layer,
    hd,
    ssd,
    id,
    dt,
    frac,
    u,
    p,
    i,
    t,
    n,
    point,
    raio,
    theta,
    head,
    hot,
    byte,
    nivel,
    times,
    trilhas,
    carga,
  }) => {
    ctx.setTransform(w / 1080, 0, 0, h / 1920, 0, 0)
    const histo =
      (t >= times.ano && t < times.prato) || (t >= times.ram && t < times.placa) || id === 'piada'
    const isHD = t < times.ram
    const cor = histo ? '#f8c37e' : isHD ? amarelo : azul

    const cab = (title, detail = '', color = cor, sz = 81) => {
      ctx.save()
      ctx.shadowColor = '#01050b'
      ctx.shadowBlur = w * 0.019
      ctx.shadowOffsetY = 3
      texto(title, 508, 301, sz, papel, 800, 'center', '"Helvetica Neue",Arial', 896)
      if (detail) mono(detail, 508, 378, 31, color, 'center', 866)
      ctx.restore()
    }
    const H = (...a) => point(hd, ...a),
      S = (...a) => point(ssd, ...a)

    ctx.fillStyle = histo ? '#140e0a' : '#040811'
    ctx.fillRect(0, 0, 1080, 1920)
    brilho(
      550 + 240 * cos(0.27 * t),
      801 + 110 * sin(0.76 * t),
      histo ? '#b3763d' : isHD ? '#214677' : '#145477',
      902,
      0.59,
    )
    brilho(156, 614 + 341 * cos(0.75 * t), histo ? '#cda979' : '#2274ad', 790, 0.33)
    brilho(923, 990 + 150 * sin(0.35 * t), histo ? '#a23916' : isHD ? '#994023' : '#3d29a2', 650, 0.24)
    for (let j = 0; j < 93; j++) {
      const x = (j * 277.5 + t * 4.5 + 113 * sin(j * 2)) % 1140,
        y = ((j * 871.38 + 40 * cos(j * 0.17) - t * 8 + 2100) % 2040) - 60
      ctx.fillStyle = j % 3 ? '#bfe2ff3f' : '#ffffff60'
      ctx.beginPath()
      ctx.arc(x, y, 0.35 + (j % 5) * 0.39, 0, tau)
      ctx.fill()
    }
    ctx.drawImage(layer, 0, 0, 1080, 1920)
    traco(t, trilhas)
    if (['segredo', 'pixel', 'olho', 'gato', 'retrato'].includes(id)) {
      let z,
        x = 540,
        y = 871,
        ox = px + 0.5,
        oy = py + 0.5
      if (id === 'segredo') z = 175 * pow(0.29, u)
      if (id === 'pixel') z = 345 * pow(0.19, u)
      if (id === 'olho') z = 65.55 * pow(0.112, u)
      if (id === 'gato' || id === 'retrato') {
        const k = id === 'gato' ? ease(min(1, frac * 2.7)) : 1
        z = 7.342 * pow(0.225, k) * (id === 'retrato' ? 1.055 - 0.055 * u : 1)
        ox += k * (464 - ox)
        oy += k * (368 - oy)
      }
      if (z < 2.95) {
        ctx.save()
        ctx.globalAlpha = 0.25
        ctx.drawImage(foto, -720, -164, 3380, 2254)
        ctx.restore()
      }
      recorte(z, x, y, ox, oy)
      if (id === 'segredo' || id === 'pixel' || id === 'olho') {
        bordas(x, y, Math.max(10, z / 2 + 3), fundo, Math.max(8, z * 0.13) + 3)
        bordas(x, y, Math.max(10, z / 2 + 3), dados, Math.max(8, z * 0.13))
        if (id === 'pixel') tag('214', x, y - max(106, z * 0.73), dados, 44)
      }
    }
    faixa(0, 536, '#020711ed', '#02071100')
    faixa(1170, 1780, '#04081200', '#02060af0')
    faixa(1780, 1920, '#02060af0', '#02060aff')
    ctx.save()
    const modo = histo
      ? 'RECONSTITUIÇÃO'
      : id === 'duelo' || id === 'fim'
        ? 'HD  /  SSD'
        : t >= times.lembrar
          ? 'ARQUIVO 01'
          : t >= times.placa && t < times.corrida
            ? 'SSD   /   1 TB'
            : t >= times.prato && t < times.ram
              ? 'HD   /   1 TB'
              : 'POR DENTRO'
    mono('@observeacena', 77, 162, 32, papel, 'left')
    mono(modo, 930, 162, 26, cor, 'right')
    box(78, 198, 852, 3, 1, '#ffffff3c')
    box(78, 198, (852 * (n + 1)) / ed.quadros, 3, 1, cor)
    if (['duelo', 'par', 'corrida', 'fim'].includes(id)) {
      if (id === 'duelo') cab('HD ou SSD?', dt < 1.65 ? '' : 'ESCUTE A BUSCA', papel, 101)
      if (id === 'par') cab('1 TB em cada um', 'MESMA FOTO   /   ESCALAS DIFERENTES', dados)
      if (id === 'corrida') cab('Leituras espalhadas', 'COMPARAÇÃO ILUSTRATIVA', dados, 76)
      if (id === 'fim') cab('@observeacena', 'QUAL É O PRÓXIMO?', azul, 82)
      tag(id === 'corrida' ? 'BUSCA MECÂNICA' : 'HD', id === 'corrida' ? 306 : 193, 911, amarelo, 36)
      tag(id === 'corrida' ? 'LEITURA EM PARALELO' : 'SSD', id === 'corrida' ? 505 : 779, 1288, azul, 36)
      if (id === 'duelo' && dt > 1.66) {
        for (let j = 0; j < 29; j++) {
          const a = 4 + 30 * pow(0.5 + 0.5 * sin(34 * t + j * 8.5), 2) * sin((PI * j) / 29)
          box(357 + 11 * j, 1039 - a, 6, a * 2, 3, amarelo)
        }
      }
      if (id === 'corrida') {
        for (let j = 0; j < 5; j++) {
          const angle = j * 2.41 - t * 3
          const q = H((22 + 4 * j) * cos(angle), 21 + (22 + 4 * j) * sin(angle), 14.19)
          ponto(...q.slice(0, 2), amarelo, 5)
          const r = S(5 * ((j % 2) - 0.5), 25 - ((t * 41 + 9 * j) % 59), 2)
          ponto(...r.slice(0, 2), azul, 7)
        }
      }
    }
    if (id === 'abrir') cab('Disco rígido', 'SEAGATE   /   ST1000DM003')
    if (id === 'mudo') {
      cab('Estado sólido', 'SAMSUNG   /   980 PRO', azul)
      if (dt > 2.51) tag('SEM GIRO', 513, 1210, azul, 36)
    }
    if (id === 'motor') cab('Você ouviu certo.', '', azul)
    if (id === 'eixo') info(H(0, 21, 16.5), 693, 1150, 'EIXO DO MOTOR')
    if (byte.length) {
      const repetido = id !== 'oito'
      const av = repetido ? 8 : ((dt - 0.81) * 8) / 1.08
      cab(id === 'oito' ? '1 byte' : 'O mesmo byte', id === 'oito' ? '8 BITS' : 'HD   =   SSD', dados)
      for (const [j, b] of byte.entries()) {
        const [x, y] = point(b, 0, 0, 1.2)
        if (av >= j) {
          brilho(x, y, dados, 56, 0.22)
          mono(palavra[j], x, y, 65, dados)
        }
      }
      if (id === 'valor' && frac > 0.36) {
        const a = ease((frac - 0.36) * 4)
        ctx.globalAlpha = a
        texto('214', 540, 1185, 157, dados, 800)
        mono('128 + 64 + 16 + 4 + 2', 530, 692, 47, papel)
      }
    }
    if (id === 'segredo') cab('Que foto é essa?', 'UM PIXEL  /  8 BITS', dados)
    if (id === 'ano') cab('1956', 'SAN JOSE, CALIFÓRNIA', cor, 120)
    if (id === 'fita') {
      cab('Fita magnética', 'ACESSO EM SEQUÊNCIA')
      for (let j = 0; j < 5; j++)
        tag(
          String(1 + j + Math.floor(dt * 3.25)).padStart(2, '0'),
          173 + 168 * j,
          1254,
          j === 4 ? cor : papel,
          34,
        )
    }
    if (id === 'pilha') cab('50 discos', 'DIÂMETRO  ≈  61 cm', cor, 90)
    if (id === 'elevador') cab('Acesso direto', 'UM BRAÇO ENTRE OS DISCOS')
    if (id === 'ramac') cab('IBM 350', 'SISTEMA 305 RAMAC')
    if (id === 'prato') {
      cab('Um único prato', 'HD  /  1 TB')
      if (u > 0.52) info(H(-20, 33, 14.2), 731, 566, 'SUPERFÍCIE MAGNÉTICA', amarelo)
    }
    if (id === 'rpm') cab(frac < 0.47 ? '7.200 rpm' : '120 voltas/s', 'MOVIMENTO DESACELERADO', amarelo, 96)
    if (id === 'busca') {
      cab('A busca', 'ROTAÇÃO DESACELERADA')
      info(H(...head), 726, 565, 'LEITOR')
      info(H(-12, -35, 17.81), 272, 1180, 'PIVÔ')
    }
    if (id === 'voo') {
      cab('Sem contato', 'VÃO AMPLIADO PARA VISUALIZAÇÃO')
      info(H(...head), 734, 1212, 'CABEÇA DE LEITURA')
    }
    if (['perde', 'passou', 'agora', 'volta', 'relogio', 'decodifica'].includes(id)) {
      if (id === 'perde' || id === 'passou')
        cab(id === 'perde' ? 'O setor certo' : 'Passou!', 'CÂMERA LENTA')
      if (id === 'agora') cab('E agora?', 'PAUSA')
      if (id === 'volta') cab('Mais uma volta?', 'ESPERA PELA ROTAÇÃO')
      if (hot) {
        const pt = H(...hot)
        brilho(pt[0], pt[1], amarelo, id === 'relogio' ? 51 : 87, 0.83)
        if (['perde', 'passou', 'agora'].includes(id)) info(pt, 266, 539, 'SETOR', amarelo)
        if (id === 'volta' && frac > 0.89) bordas(pt[0], pt[1], 61, dados, 26)
      }
      if (id === 'relogio') {
        cab('Uma volta', '7.200 rpm  /  CÂMERA LENTA')
        tag((8.33333 * lim(frac / 0.79)).toFixed(2).replace('.', ',') + ' ms', 532, 1226, dados, 51)
      }
      if (id === 'decodifica') {
        cab('Sinal magnético', 'DECODIFICAÇÃO')
        binario(529, 1196, (dt - 1.26) * 11, dados, 0.93)
      }
    }
    if (id === 'campo') {
      const [cx, cy] = H(...head)
      const signal = Array.from({ length: 134 }, (_, m) => {
        const local = (m - 67) * 0.19 - 25 * dt
        const val = Math.tanh(4.8 * (sin(local) + 0.84 * sin(2.15 * local)))
        return [188 + m * 5.13, 1146 + val * 34]
      })
      box(153, 1078, 746, 134, 22, '#050c18cf')
      linha(signal, azul, 4)
      brilho(cx, cy, dados, 69, 0.63)
      cab('Magnetização', 'REPRESENTAÇÃO AMPLIADA')
      for (let j = 0; j < 32; j++) {
        const a = theta + 0.233 - ((dt * 0.204 + j * 0.014) % 0.448)
        const [x, y] = H(raio * cos(a), 21 + raio * sin(a), 14.08)
        if (x > 40 && x < 1020 && y > 480 && y < 1280) {
          ctx.save()
          ctx.globalAlpha = 0.83
          mono((j * 13) % 11 < 6 ? '↑' : '↓', x, y, 26, (j * 13) % 11 < 6 ? azul : amarelo)
          ctx.restore()
        }
      }
    }
    if (id === 'jogo') cab('Abrir um jogo', 'PEDIDOS DE LEITURA  /  ESQUEMA')
    if (id === 'saltos' || id === 'fila') {
      cab(
        id === 'saltos' ? 'Trilhas diferentes' : 'Busca + rotação',
        'QUANDO OS DADOS NÃO ESTÃO NO CACHE',
        amarelo,
        72,
      )
      const [x, y] = H(...head)
      bordas(x, y, 49, dados, 20)
    }
    if (id === 'retira') cab('Sem o braço?', 'DESMONTAGEM EM 3D')
    if (id === 'ram') cab('Anos 1970', 'SSD COM RAM  /  ESQUEMA')
    if (id === 'flash') cab('Memória flash', 'CIRCUITO INTEGRADO')
    if (id === 'nand') cab('1987', 'TOSHIBA   /   NAND PLANA', cor, 107)
    if (id === 'energia') {
      cab('Sem energia', 'CARGA RETIDA  /  ESQUEMA')
      tag('ALIMENTAÇÃO DESLIGADA', 515, 1214, amarelo, 33)
    }
    if (id === 'prototipo' || id === 'ponte') {
      cab('1991', 'SUNDISK   /   ESQUEMA DO PROTÓTIPO')
      tag('MEMÓRIA FLASH', 505, 530, amarelo)
      if (id === 'ponte' || frac > 0.63) tag('CONTROLADOR', 511, 1263, azul)
    }
    if (id === 'placa') {
      cab('SSD de 1 TB', '980 PRO   /   M.2 NVMe')
      const a = S(-12, -40, 0),
        b = S(-12, 40, 0)
      linha([a, b], azul, 3)
      ponto(a[0], a[1], azul, 5)
      ponto(b[0], b[1], azul, 5)
      tag('80 mm', max(144, (a[0] + b[0]) / 2 - 30), (a[1] + b[1]) / 2, azul, 29)
    }
    if (id === 'entrada') cab('Pedido de leitura', 'ENDEREÇO LÓGICO  /  ESQUEMA')
    if (id === 'controle') {
      cab('O controlador', 'SAMSUNG ELPIS')
      info(S(-0.5, -20.4, 2.4), 638, 1250, 'CONTROLADOR', azul)
      info(S(-5.5, -4.8, 1.6), 249, 522, 'DRAM  /  1 GB', papel)
    }
    if (id === 'mapa') {
      cab('Onde está o dado?', 'ENDEREÇO LÓGICO → FÍSICO', azul, 76)
      info(S(1, 15.3, 1.78), 747, 829, 'NAND 1', azul)
      info(S(-1, 30.47, 1.78), 243, 565, 'NAND 2', azul)
    }
    if (id === 'mergulho') {
      cab('Dentro da NAND', 'CORTE ESQUEMÁTICO')
      brilho(540, 925, azul, 1400 * pow(frac, 5) + 1, pow(frac, 11) * 0.92)
    }
    if (id === 'camadas') cab('Memória 3D', 'CAMADAS FORA DE ESCALA')
    if (id === 'celula' || id === 'conduz') {
      cab(id === 'celula' ? 'Uma célula' : 'Limiar de condução', 'CORTE ESQUEMÁTICO', azul, 75)
      info(carga, 244, 650, 'CARGA', amarelo)
      if (id === 'conduz') {
        box(237, 1219, 536, 13, 5, '#05101ce6')
        box(237, 1219, 536 * nivel, 13, 5, azul)
        tag(nivel < 0.53 ? 'TENSÃO ↑' : 'CONDUÇÃO', 505, 1280, azul)
      }
    }
    if (id === 'faixas' || id === 'bits') {
      cab(id === 'faixas' ? '8 faixas de tensão' : '3 bits por célula', 'NAND TLC   /   ESQUEMA', azul, 78)
      for (let j = 0; j < 8; j++) {
        const a = 807,
          b = 1178 - j * 79,
          ativo = Math.round(nivel * 7) === j
        box(a - 83, b - 32, 166, 63, 7, ativo ? dados : '#071627db')
        mono(
          id === 'bits' ? j.toString(2).padStart(3, '0') : (j + 1).toString().padStart(2, '0'),
          a,
          b,
          34,
          ativo ? fundo : azul,
        )
      }
      if (id === 'bits') {
        tag('2³ = 8', 370, 1150, dados, 48)
        tag('COMBINAÇÕES', 616, 489, papel, 27)
      }
    }
    if (id === 'paralelo' || id === 'canais') cab('Leitura em paralelo', 'CAMINHOS ILUSTRATIVOS')
    if (id === 'saida') {
      cab('De volta ao PC', 'DADOS REUNIDOS')
      binario(515, 1211, (dt - 1.19) * 9, dados, 0.84)
    }
    if (id === 'contraste') cab('Esperar a rotação', 'HD', amarelo)
    if (id === 'quieto') cab('Sem partes móveis', 'SSD', azul, 77)
    if (id === 'pixel') {
      cab('Um tom de cinza', 'ARQUIVO PGM  /  8 BITS POR PIXEL', dados)
      for (let j = 0; j < 256; j++) {
        ctx.fillStyle = 'rgb(' + j + ',' + j + ',' + j + ')'
        ctx.fillRect(147 + 3 * j, 1194, 3, 29)
      }
      linha(
        [
          [147 + 214 * 3, 1180],
          [147 + 214 * 3, 1237],
        ],
        dados,
        5,
      )
      mono('0', 156, 1265, 32)
      mono('255', 892, 1265, 32)
    }
    if (id === 'olho') cab('Cinza 214', '', dados)
    if (id === 'piada') cab('1956 → 2026', '70 ANOS DE ENGENHARIA', amarelo)

    ctx.restore()
    legenda(n)
    return c.toDataURL('image/jpeg', 0.965)
  }
}
