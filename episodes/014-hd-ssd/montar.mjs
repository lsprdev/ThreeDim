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
const pausa = { 0: 30, 2: 24, 16: 6, 18: 8, 23: 7, 29: 6, 33: 6, 41: 5, 45: 12, 46: 14, 48: 17 }
const marcos = [],
  trechos = [],
  legendas = []
let cursor = 0,
  deslocamento = 0,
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
    3: 'O que',
    5: 'São',
    8: 'era preciso',
    14: 'sobre a',
    16: 'acabou',
    21: 'oito milésimos',
    22: 'com milhares',
    23: 'E as',
    25: 'com memória',
    29: 'num protótipo',
    32: 'pra localizar',
    35: 'a tensão',
    40: 'nas leituras',
    41: 'nem disco',
    43: 'Duzentos',
    44: 'é o tom',
    48: 'O que',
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
    legendas.push([Math.round(begin * fps), Math.round(end * fps), v.length > 24 ? breaks[0][1] : v])
    pos += fala(v).length + 1
  }
  if (pausa[i]) {
    const ate = i === linhas.length - 1 ? dur : (b + st[fim + 1]) / 2
    trechos.push([de, ate, deslocamento])
    de = ate
    deslocamento += pausa[i] / fps
  }
  cursor = fim + 1
}
const quadros = Math.ceil((dur + deslocamento) * fps - 1e-6)
assert(quadros <= 5400)
for (const [i, l] of legendas.entries()) {
  const prox = legendas[i + 1]?.[0] ?? quadros
  l[1] = Math.min(l[1] + 3, prox)
  assert(l[0] < l[1])
  if (l[1] - l[0] < 17 || (l[2].length * 30) / (l[1] - l[0]) > 23) console.log('Rever legenda', i + 1, l)
}
const planos = cortes.map(([i, p, id, camera, som], j) => {
  const m = marcos[i],
    frame = j === 0 ? 0 : Math.round((m.inicio * (1 - p) + m.fim * p) * 30)
  return { id, frame, fala: i, camera, som }
})
assert(new Set(planos.map((p) => p.id)).size === planos.length)
const tempo = (f) => new Date(Math.round((f * 1000) / 30)).toISOString().slice(11, 23).replace('.', ',')
const trecho = (a, b) => tempo(a).slice(3, 11) + '–' + tempo(b).slice(3, 11)
let md =
  '# HD ou SSD? A viagem de um byte\n\nPlano de filmagem do ThreeDim Reels para @observeacena. Formato vertical 1080 × 1920, 30 fps. ' +
  tempo(quadros).slice(3) +
  ' com pausas, ' +
  quadros +
  ' quadros, ' +
  planos.length +
  ' planos. [Locução integral](narracao.txt) · [Pesquisa e limites](fontes.md) · [Legendas](legendas.srt)\n\n'
md +=
  'A pergunta inicial deve ser legível sem áudio. Ao ouvir a segunda unidade, o silêncio vira a pista. O setor que passa antes da cabeça de leitura introduz a espera. Oito pulsos ligam a abertura ao desfecho, um pixel de uma foto real. A cor âmbar identifica o HD, o ciano identifica o SSD, e o amarelo claro marca os dados nas duas leituras.\n\nNa bancada, usar reflexos compridos e luz lateral. No arquivo histórico, luz de tungstênio e ruído de relés. Dentro da memória, manter luz fria nas camadas, com a carga em destaque. As mudanças de escala e as trilhas virtuais são explicativas. A superfície substituível na placa de RAM fica neutra. Não há campanha.\n\n'
md += '| Tempo | Fala que começa no plano | Câmera e ação | Som |\n|---|---|---|---|\n'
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
write('edicao.json', JSON.stringify({ fps, quadros, marcos, trechos, planos, legendas }, null, 2) + '\n')
console.log({ dur, quadros, segundos: quadros / fps, planos: planos.length, legendas: legendas.length })
