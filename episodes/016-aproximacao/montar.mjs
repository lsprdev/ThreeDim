// Regenera o plano de corte e as legendas sem consultar o serviço de voz.
import { readFileSync as read, writeFileSync as write } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { linhas, fala, texto } from './leitura.mjs'
import { cortes } from './direcao.mjs'
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
process.chdir(fileURLToPath(new URL('.', import.meta.url)))
const {
  characters,
  character_start_times_seconds: st,
  character_end_times_seconds: en,
} = JSON.parse(read('tomada/tempos.json'))
assert.equal(texto, characters.join(''))
const dur = Number(
  execFileSync('ffprobe', [
    '-v',
    'error',
    '-show_entries',
    'format=duration',
    '-of',
    'csv=p=0',
    'tomada/voz.mp3',
  ]),
)
const fps = 30
// Inserções de silêncio em quadros. Cada corte de áudio cai entre frases.
// Silêncios medidos no PCM a 48 kHz. Os tempos do alinhamento podem
// ultrapassar o fim do áudio, por isso o último marco termina no arquivo.
const pausa = { 0: 7, 1: 2, 2: 3, 3: 4, 4: 1, 5: 5, 6: 12, 7: 4, 8: 3, 9: 3, 10: 4, 11: 11, 12: 19 }
const divisoes = {
  0: 2.3857,
  1: 4.6741,
  2: 9.0406,
  3: 10.8187,
  4: 13.5434,
  5: 18.9676,
  6: 21.0042,
  7: 22.0427,
  8: 25.5764,
  9: 28.8099,
  10: 32.2033,
  11: 35.0542,
}
const marcos = [],
  trechos = [],
  legendas = []
let cursor = 0,
  deslocamento = 4 / fps,
  de = 0
for (const [i, s] of linhas.entries()) {
  const t = fala(s),
    fim = cursor + t.length
  const a = st[cursor],
    b = Math.min(dur, en[fim - 1])
  const m = { inicio: a + deslocamento, fim: b + deslocamento, fala: s }
  marcos.push(m)
  // Quebras semânticas no texto original. A pronúncia pode expandir as siglas.
  const div = {
    2: 'lançaram',
    5: 'a Sony',
    8: 'que muda',
    9: 'na antena',
    10: 'alterando',
    11: 'acende até',
    12: 'apagou.',
  }[i]
  const partes = div ? [s.slice(0, s.indexOf(div)).trim(), s.slice(s.indexOf(div))] : [s]
  assert.equal(partes.join(' '), s)
  let pos = cursor
  for (const [j, v] of partes.entries()) {
    const begin = j ? st[pos] + deslocamento : m.inicio
    const end = j + 1 === partes.length ? m.fim : st[pos + fala(v).length + 1] + deslocamento
    const words = v.split(' ')
    const breaks = words
      .slice(1)
      .map((w, k) => {
        const x = words.slice(0, k + 1).join(' '),
          y = words.slice(k + 1).join(' ')
        return [
          Math.abs(x.length - y.length) +
            (/\b(a|e|que|o|um|pra|de|por|do|se|sobre|em|ao|num|com|é|os|da|no|dos|das|na|nem|uma)$/iu.test(
              x,
            )
              ? 10
              : 0) +
            (Math.max(x.length, y.length) > 26 ? 15 : 0),
          x + '|' + y,
        ]
      })
      .sort((a, b) => a[0] - b[0])
    const ajuste = {
      'Como esse cartão acende sem bateria?': 'Como esse cartão|acende sem bateria?',
      'Pra ninguém ficar catando moeda pra passagem,':
        'Pra ninguém ficar|catando moeda pra passagem,',
      'lançaram o cartão Octopus.': 'lançaram o cartão|Octopus.',
    }[v]
    const legenda = ajuste ?? (v.length > 24 ? breaks[0][1] : v)
    assert.equal(legenda.replace('|', ' '), v)
    legendas.push([Math.round(begin * fps), Math.round(end * fps), legenda])
    pos += fala(v).length + 1
  }
  if (pausa[i]) {
    const ate = i === linhas.length - 1 ? dur : divisoes[i]
    trechos.push([de, ate, deslocamento])
    de = ate
    deslocamento += pausa[i] / fps
  }
  cursor = fim + 1
}
const quadros = Math.ceil((dur + deslocamento) * fps - 1e-6)
assert(quadros >= 900 && quadros <= 1200)
for (const [i, l] of legendas.entries()) {
  const prox = legendas[i + 1]?.[0] ?? quadros
  l[1] = Math.min(l[1] + 3, prox)
  assert(l[0] < l[1])
  if (l[1] - l[0] < 17 || (l[2].length * 30) / (l[1] - l[0]) > 23)
    console.log('Rever legenda', i + 1, l)
}
const planos = cortes.map(([i, p, id, camera, som, defasagem = 0], j) => {
  const m = marcos[i],
    frame = j === 0 ? 0 : Math.round((m.inicio * (1 - p) + m.fim * p) * 30) + defasagem
  return { id, frame, fala: i, camera, som }
})
assert(new Set(planos.map((p) => p.id)).size === planos.length)
const tempo = (f) =>
  new Date(Math.round((f * 1000) / 30)).toISOString().slice(11, 23).replace('.', ',')
const trecho = (a, b) => tempo(a).slice(3, 11) + '–' + tempo(b).slice(3, 11)
let md =
  '# Como esse cartão acende sem bateria?\n\nPlano de filmagem do ThreeDim Reels para @observeacena. Formato vertical 1080 × 1920, 30 fps. ' +
  tempo(quadros).slice(3) +
  ' com pausas, ' +
  quadros +
  ' quadros, ' +
  planos.length +
  ' planos. [Locução integral](narracao.txt) · [Pesquisa e limites](fontes.md) · [Legendas](legendas.srt)\n\n'
md +=
  'O trem impresso ganha luz ao se aproximar do leitor. Pelo farol, a câmera chega à estação em Hong Kong. A mesma ação na catraca e no café atravessa os anos. A câmera volta ao objeto do começo, abre o leitor, segue a energia e mostra a luz sumir quando o cartão se afasta.\n\nO azul acompanha o campo variável. O dourado corre apenas pelo metal. A estampa iluminada pertence a um modelo especial. O brilho indica alimentação e a resposta da compra só aparece no visor depois. A placa no café permanece neutra. Todo o percurso é uma reconstituição em 3D.\n\n'
md += '| Tempo | Trecho da locução | Câmera e ação | Som |\n|---|---|---|---|\n'
for (let [i, p] of planos.entries()) {
  const next = planos[i + 1]?.frame ?? quadros
  assert(next - p.frame >= 3)
  md +=
    '| ' +
    trecho(p.frame, next) +
    ' | ' +
    (p.fala !== planos[i - 1]?.fala ? linhas[p.fala] : '↳') +
    ' | ' +
    p.camera +
    ' | ' +
    p.som +
    ' |\n'
}
write('plano.md', md)
write(
  'legendas.srt',
  legendas
    .map(([a, b, s], i) => [i + 1, tempo(a) + ' --> ' + tempo(b), s.replace('|', '\n')].join('\n'))
    .join('\n\n') + '\n',
)
write(
  'edicao.json',
  JSON.stringify({ fps, quadros, marcos, trechos, planos, legendas }, null, 2) + '\n',
)
console.log({
  dur,
  quadros,
  segundos: quadros / fps,
  planos: planos.length,
  legendas: legendas.length,
})
