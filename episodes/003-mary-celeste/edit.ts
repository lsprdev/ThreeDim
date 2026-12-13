import type { Move } from '../../engine/cameras/cinematic.ts'
import type { Look } from '../../engine/lighting/atmosphere.ts'
export const fps = 30,
  seconds = 55,
  frames = fps * seconds
export const voiceHash = '3a35e12beeee98b614649cd4971b436e661734f5c6c574cef62f25bfa8066b00'
// Os intervalos pertencem à tomada original. A coluna "at" abre respiros na montagem.
export const sections = [
  {
    start: 0,
    at: 0.42,
    lines: [
      [0, 1.98, 'Dez pessoas saíram de Nova York'],
      [1.98, 3.1, 'neste veleiro.'],
      [3.33, 4.72, 'Quando ele foi encontrado,'],
      [4.72, 6.34, 'não havia ninguém a bordo.'],
    ],
  },
  {
    start: 6.6,
    at: 7.95,
    lines: [
      [6.85, 9.95, 'Em dezembro de 1872,'],
      [9.95, 11.94, 'marinheiros avistaram o Mary Celeste'],
      [11.94, 13.44, 'à deriva no Atlântico.'],
      [13.7, 15.02, 'Chamaram pelo capitão.'],
      [15.27, 16.56, 'Nenhuma resposta.'],
    ],
  },
  {
    start: 16.7,
    at: 18.9,
    lines: [
      [16.84, 19.2, 'No convés, faltava o único bote.'],
      [19.45, 21.08, 'No porão, havia água.'],
      [21.26, 23.46, 'E uma das bombas estava desmontada.'],
    ],
  },
  {
    start: 23.6,
    at: 26.36,
    lines: [
      [23.73, 25.32, 'Mas a pista mais intrigante'],
      [25.32, 26.68, 'era uma anotação.'],
      [26.92, 29.08, 'Na manhã de 25 de novembro,'],
      [29.08, 30.73, 'alguém a bordo registrou'],
      [30.73, 32.92, 'que a ilha de Santa Maria, nos Açores,'],
      [32.92, 34.01, 'estava à vista.'],
    ],
  },
  {
    start: 34.13,
    at: 37.74,
    lines: [
      [34.28, 36.95, 'Dali até o dia em que encontraram o navio,'],
      [36.95, 38.92, 'são nove dias de silêncio.'],
      [39.17, 40.55, 'Será que o capitão achou'],
      [40.55, 41.53, 'que o veleiro ia afundar?'],
    ],
  },
  { start: 41.72, at: 46.36, lines: [[41.9, 44, 'O Mary Celeste chegou a Gibraltar.']] },
  {
    start: 44.1,
    at: 49.68,
    lines: [
      [44.2, 45.43, 'Das dez pessoas,'],
      [45.58, 47.37, 'nunca mais se teve notícia.'],
    ],
  },
] as const
export const cues = sections.flatMap(s =>
  s.lines.map(([a, b, text]) => ({ start: a - s.start + s.at, end: b - s.start + s.at, text })),
)
export function subtitles() {
  function stamp(t: number) {
    return new Date(Math.round(t * 1000)).toISOString().slice(11, 23).replace('.', ',')
  }
  return cues
    .map(
      ({ start, end, text }, i) => i + 1 + '\n' + stamp(start) + ' --> ' + stamp(end) + '\n' + text + '\n',
    )
    .join('\n')
}
type Shot = {
  start: number
  name: string
  set: 'sea' | 'hold' | 'chart'
  time?: Look['time']
  weather?: Look['weather']
  move: Move
  fit?: boolean
  aperture?: number
}
export const shots: Shot[] = [
  {
    start: 0,
    name: 'O veleiro',
    set: 'sea',
    time: 'dusk',
    fit: true,
    move: { eye: [39, 7, 45], end: [33, 4, 34], at: [2, 8, 0], fov: 61, orbit: 0.18 },
  },
  {
    start: 3.7,
    name: 'Timão vazio',
    set: 'sea',
    move: {
      eye: [-12.3, 4.03, 1.08],
      end: [-10.75, 3.47, 0.53],
      at: [-9.4, 3.07, 0],
      fov: 63,
      follow: true,
      shake: 0.0018,
    },
    aperture: 0.006,
  },
  {
    start: 7.5,
    name: 'Atlântico',
    set: 'sea',
    weather: 'mist',
    move: { eye: [-18, 23, 18], end: [-8, 16, 20], at: [-2, 6, 0], orbit: 0.3, fov: 63 },
  },
  {
    start: 11.4,
    name: 'À deriva',
    set: 'sea',
    weather: 'mist',
    move: { eye: [24, 1.85, 19], end: [24, 2.94, 12], at: [7, 6, 0], fov: 56, shake: 0.0025 },
  },
  {
    start: 15,
    name: 'O chamado',
    set: 'sea',
    move: {
      eye: [-3.85, 3.63, 1.76],
      end: [-2.75, 3.36, 1.92],
      at: [1.8, 3.15, 0.7],
      fov: 52,
      follow: true,
      focus: [9, 4.7],
    },
    aperture: 0.008,
  },
  {
    start: 18.6,
    name: 'Sem o bote',
    set: 'sea',
    move: {
      eye: [-0.65, 9.45, 2.25],
      end: [0.34, 8.68, 1.6],
      at: [0, 2.64, 0],
      fov: 73,
      orbit: -0.37,
      follow: true,
    },
  },
  {
    start: 21.5,
    name: 'Porão',
    set: 'hold',
    move: {
      eye: [-0.86, 0.55, 2.95],
      end: [-0.52, 0.74, 2.1],
      at: [-0.16, 0.63, 0.1],
      fov: 62,
      shake: 0.003,
    },
  },
  {
    start: 23.45,
    name: 'A bomba',
    set: 'hold',
    move: {
      eye: [0.76, 1.52, 1.34],
      end: [0.34, 1.18, 1.03],
      at: [0.1, 0.69, 0.17],
      fov: 54,
      focus: [1.58, 1.01],
    },
    aperture: 0.009,
  },
  {
    start: 26.05,
    name: 'O registro',
    set: 'chart',
    move: {
      eye: [0.78, 1.03, 0.41],
      end: [0.58, 0.79, 0.36],
      at: [0.01, 0.008, 0.02],
      toward: [-0.02, 0.015, -0.02],
      fov: 45,
      focus: [1.1, 1.04],
    },
    aperture: 0.012,
  },
  {
    start: 29.55,
    name: '25 de novembro',
    set: 'chart',
    move: { eye: [-0.18, 0.9, 0.45], end: [-0.06, 0.79, 0.29], at: [-0.112, 0.03, -0.009], fov: 47 },
    aperture: 0.004,
  },
  {
    start: 33.3,
    name: 'Santa Maria',
    set: 'chart',
    move: { eye: [0.38, 0.67, 0.28], end: [0.135, 0.52, 0.14], at: [0.185, 0.023, 0.073], fov: 47 },
  },
  {
    start: 37.4,
    name: 'Nove dias',
    set: 'sea',
    fit: true,
    weather: 'mist',
    move: { eye: [-36, 10, 35], end: [-42, 37, 56], at: [1, 7, 0], orbit: -0.49, fov: 64 },
  },
  {
    start: 42.65,
    name: 'Hipótese',
    set: 'sea',
    weather: 'rain',
    move: {
      eye: [-3.68, 4.45, 1.65],
      end: [-0.73, 3.54, 1.25],
      at: [1.8, 2.93, 0.76],
      fov: 38,
      dollyZoom: true,
      follow: true,
      shake: 0.003,
    },
  },
  {
    start: 46.08,
    name: 'O resgate',
    set: 'sea',
    time: 'dusk',
    move: { eye: [8, 4, 26], end: [16, 6, 26], at: [4, 7, 0], fov: 59, orbit: 0.33 },
  },
  {
    start: 49.45,
    name: 'Sem notícias',
    set: 'sea',
    time: 'dusk',
    fit: true,
    move: { eye: [18, 7, 49], end: [26, 10, 85], at: [2, 7, 0], orbit: 0.18, fov: 64 },
  },
]
export function shotAt(t: number) {
  const index = shots.findLastIndex(s => s.start <= t)
  if (index < 0 || t >= seconds) throw Error('Fora da duração')
  const shot = shots[index],
    end = shots[index + 1]?.start ?? seconds
  return { shot, index, end, u: (t - shot.start) / (end - shot.start) }
}
