export const fps = 30,
  lead = 0.3,
  seconds = 51,
  voiceHash = '0d660376408af92edc069ddb9e647de8a4da6fb06477fb3491201bf08b2be2bf'
// Esta janela começa e termina em silêncio, no relógio do vídeo.
export const slot = { start: 16.4, end: 22.7 }
export const span = slot.end - slot.start
export const presses = [9.43, 9.67, 9.91, 10.15, 10.39, 10.63, 10.87]
export type Cue = { start: number; end: number; text: string }
export type Campaign = { name: string; site: string; color: string; logo: string; cues?: Cue[] }
const phrases: [number, string][] = [
  [0, 'Você coloca o ar'],
  [0.96, 'no 17 °C'],
  [1.76, 'pra gelar mais rápido?'],
  [3.12, 'O Davi também.'],
  [4.24, 'No quarto dele,'],
  [5.28, '30 °C.'],
  [6.4, 'Ele só queria'],
  [7.04, '24 °C.'],
  [8.12, 'Então, por que'],
  [8.96, 'apertar o botão'],
  [9.84, 'mais sete vezes?'],
  [11.44, 'Antes,'],
  [12.08, 'reparou nessas caixas?'],
  [13.44, 'O Davi importou'],
  [14.28, 'um lote de fones'],
  [15.32, 'pra revender.'],
  [16.32, 'O patrocinador de hoje'],
  [17.68, 'é a ATC China Brasil.'],
  [19.6, 'Ela cuidou dessa'],
  [20.32, 'importação.'],
  [21.2, 'Link na descrição.'],
  [22.56, 'De volta ao quarto.'],
  [23.76, 'Mesmo aparelho,'],
  [24.88, 'duas regulagens.'],
  [26.16, 'Num ar de velocidade fixa,'],
  [27.76, 'o compressor'],
  [28.56, 'já trabalha'],
  [29.227, 'a plena potência.'],
  [30.4, 'Olha os termômetros.'],
  [31.44, 'Os dois chegam a'],
  [32.48, '24 °C juntos.'],
  [34.08, 'Aí vem a diferença.'],
  [35.44, 'De um lado,'],
  [36.04, 'o compressor desliga.'],
  [37.36, 'Do outro,'],
  [38.12, 'continua ligado,'],
  [39.2, 'tentando chegar'],
  [39.96, 'aos 17 °C.'],
  [41, 'É esse tempo extra'],
  [42.16, 'que pode pesar'],
  [43, 'na conta de luz.'],
  [44.08, 'No inverter,'],
  [44.84, 'a potência varia.'],
  [46, 'Então, se você quer'],
  [47.2, '24 °C,'],
  [48.08, 'já começa'],
  [48.84, 'no 24 °C.'],
]
export const captions = phrases.map(([a, text], i) => ({
  start: a + lead,
  end: Math.min((phrases[i + 1]?.[0] ?? 49.94) + lead, a + lead + 1.9),
  text,
}))
captions.find(c => c.start < slot.start && c.end > slot.start)!.end = slot.start - 0.06
captions.find(c => c.start < slot.end && c.end > slot.end)!.end = slot.end - 0.05
const cuts: [number, string][] = [
  [0, 'Dezessete'],
  [1.91, 'Jato de ar'],
  [3.31, 'Davi'],
  [4.47, 'Noite quente'],
  [5.42, 'Termômetro'],
  [6.61, 'A meta'],
  [8.35, 'Sete toques'],
  [11.58, 'O lote'],
  [13.67, 'Fones para revenda'],
  [slot.start, 'A etiqueta'],
  [19.78, 'A encomenda'],
  [slot.end, 'Volta ao quarto'],
  [23.98, 'Dois ajustes'],
  [26.38, 'A condensadora'],
  [28.01, 'O compressor'],
  [30.52, 'Mesmo ritmo'],
  [34.14, 'Chegar à meta'],
  [35.62, 'A pausa'],
  [37.57, 'Tempo extra'],
  [39.4, 'Abaixo da meta'],
  [41.16, 'Energia'],
  [43.18, 'Conta de luz'],
  [44.32, 'Inverter'],
  [46.25, 'Decisão'],
  [48.21, 'Conforto'],
]
export const shots = cuts.map(([start, name], i) => ({ start, name, end: cuts[i + 1]?.[0] ?? seconds }))
export function timeline(campaign: Campaign | null) {
  const shift = campaign ? 0 : span
  function remap<T extends { start: number }>(items: T[]) {
    return items
      .filter(c => c.start < slot.start || c.start >= slot.end || !!campaign)
      .map(c => ({ ...c, start: c.start >= slot.end ? c.start - shift : c.start }))
  }
  const cues = campaign?.cues
    ? [
        ...captions.filter(c => c.start < slot.start),
        ...campaign.cues.map(c => ({ ...c, start: c.start + slot.start, end: c.end + slot.start })),
        ...captions.filter(c => c.start >= slot.end),
      ]
    : captions
  return {
    seconds: seconds - shift,
    shots: remap(shots).map(s => ({ ...s, end: s.end >= slot.end ? s.end - shift : s.end })),
    cues: remap(cues).map(c => ({ ...c, end: c.end > slot.end ? c.end - shift : c.end })),
  }
}
function timestamp(t: number) {
  return new Date(Math.round(t * 1000)).toISOString().slice(11, 23).replace('.', ',')
}
export function subtitles(cues: Cue[]) {
  return cues
    .map(({ start, end, text }, i) =>
      [i + 1, timestamp(start) + ' --> ' + timestamp(end), text, ''].join('\n'),
    )
    .join('\n')
}
