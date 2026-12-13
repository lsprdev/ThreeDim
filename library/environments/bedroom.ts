import * as T from 'three'
import { box, drum, group, paint } from '../../engine/shapes.ts'
import { v } from '../../engine/animation/motion.ts'
import {
  brass,
  environment,
  glow,
  grain,
  ink,
  lamp,
  legs,
  light,
  lit,
  plant,
  repeatBox,
  shade,
  skyline,
  texture,
  walnut,
  type Environment,
} from './kit.ts'

// Adaptação do quarto de mundo.cjs. A parede da cabeceira fica em -X.
export function bedroom(): Environment {
  const base = environment('#253569', 0.069, v(7, 6, 4), 4)
  const p = base.scene
  const wood = grain('#975741', true)
  const wall = base.accent(grain('#585870'), '#825344', '#275576')
  box(p, grain('#633e39', true), 0, -0.05, 0, 5.8, 0.1, 6.2)
  box(p, '#494257', 0, 3.06, 0, 5.83, 0.118, 6.2).castShadow = false
  box(p, wall, 0, 1.5, -3.06, 5.8, 3, 0.1)
  for (const s of [-1, 1]) {
    box(p, wall, s * 2.9, 1.5, 0, 0.1, 3, 6.2)
    box(p, walnut, s * 2.815, 0.068, 0, 0.08, 0.136, 6)
    box(p, walnut, s * 2.81, 2.93, 0, 0.08, 0.12, 6)
  }
  box(p, walnut, 0, 0.068, -2.978, 5.8, 0.136, 0.074)
  box(p, walnut, 0, 2.93, -2.978, 5.8, 0.12, 0.074)
  light(p, '#538bff', 2.5, 0.38, 2.68, 1.65, 5.5)
  box(p, ink, 0.91, 1.1, -2.982, 1.12, 2.2, 0.076)
  box(p, wood, 0.91, 1.065, -2.929, 0.99, 2.13, 0.042)
  box(p, brass, 1.305, 1.042, -2.871, 0.082, 0.228, 0.054)
  box(p, brass, 1.246, 1.032, -2.824, 0.15, 0.033, 0.039, 0.013)
  const strip = lit('#ffac66')
  box(p, strip, 0.91, 0.017, -2.9, 1.02, 0.022, 0.01)
  light(p, '#fb7032', 0.45, 0.91, 0.15, -2.75, 1.52)
  box(p, wood, -2.12, 1.25, -2.65, 1.326, 2.5, 0.684)
  for (const s of [-1, 1]) {
    box(p, wood, -2.12 + s * 0.317, 1.25, -2.285, 0.608, 2.34, 0.054, 0.018)
    drum(p, brass, -2.12 + s * 0.07, 1.22, -2.237, 0.014, 0.43)
  }
  const bed = group(p, -1.648, 0, -0.47)
  shade(bed, 0, 0, 3.65, 3.5)
  box(bed, wood, -1.092, 0.843, 0, 0.166, 1.2, 3.408, 0.04)
  for (let j = -3; j <= 3; j++) box(bed, '#47313c', -0.98, 0.965, j * 0.435, 0.158, 0.788, 0.414, 0.05)
  box(bed, '#382438', 0, 0.21, 0, 2.18, 0.36, 2.05, 0.055)
  box(bed, '#bfbbb7', 0, 0.41, 0, 2.18, 0.25, 2.045, 0.09)
  box(bed, grain('#bed0dc'), 0.13, 0.544, 0, 1.98, 0.174, 2.13, 0.08)
  const quilt = base.accent(grain('#336676'), '#bd4930', '#4266bb')
  box(bed, quilt, 0.72, 0.625, 0, 0.88, 0.108, 2.206, 0.052)
  for (const s of [-1, 1]) {
    box(bed, quilt, 0.72, 0.467, 1.077 * s, 0.88, 0.343, 0.063, 0.03)
    box(bed, '#bf9067', 0.34, 0.681, s * 0.47, 0.017, 0.006, 0.94)
  }
  box(bed, quilt, 1.12, 0.46, 0, 0.075, 0.365, 2.19, 0.033)
  for (const s of [-1, 1]) {
    box(bed, '#d7d8d3', -0.67, 0.731, s * 0.46, 0.627, 0.238, 0.87, 0.11).rotation.z = -0.18
    box(bed, wood, -0.724, 0.25, s * 1.396, 0.66, 0.5, 0.58, 0.02)
    box(bed, wood, -0.724, 0.508, s * 1.396, 0.71, 0.04, 0.632, 0.014)
    box(bed, brass, -0.38, 0.385, s * 1.396, 0.023, 0.018, 0.21)
    if (s < 0) lamp(bed, -0.706, 0.528, s * 1.396)
    else plant(bed, -0.706, 0.528, s * 1.396, 0.76)
  }
  const art = texture(256, 128, (x, y) => {
    if (y < 32 + 17 * Math.sin(x * 0.046) + 6 * Math.cos(x * 0.106)) return 0x10213a
    if (y < 64 + 25 * Math.cos(x * 0.029) + 5 * Math.sin(x * 0.128)) return 0x295474
    if (Math.hypot(x - 92, y - 88) < 20) return 0xffbb78
    return 0x6a94aa
  })
  const frame = group(p, -2.79, 2.1, -0.47)
  frame.rotation.y = Math.PI / 2
  box(frame, ink, 0, 0, 0, 1.74, 0.89, 0.065)
  box(frame, new T.MeshStandardMaterial({ map: art }), 0, 0, 0.035, 1.62, 0.79, 0.01)
  const table = group(p, 2.47, 0, -0.45)
  legs(table, ink, 0.76, 3.62, 0.68)
  box(table, wood, 0, 0.716, 0, 0.76, 0.074, 3.62, 0.01)
  box(table, ink, 0.177, 1.427, 0, 0.108, 0.992, 1.69, 0.047)
  const display = group(table, 0.117, 1.427, 0)
  display.rotation.y = -Math.PI / 2
  box(display, new T.MeshBasicMaterial({ map: art, toneMapped: false }), 0, 0, 0, 1.62, 0.913, 0.015)
  box(display, lit('#f9f1df'), 0, -0.37, 0.009, 1.089, 0.006, 0.003)
  box(display, lit('#ff9948'), -0.343, -0.37, 0.011, 0.408, 0.008, 0.004)
  box(display, lit('#ff9948'), -0.14, -0.37, 0.012, 0.026, 0.026, 0.004, 0.002)
  const remote = group(table, -0.188, 0.765, 0.532)
  remote.rotation.y = 0.32
  box(remote, ink, 0, 0, 0, 0.074, 0.024, 0.217, 0.009)
  repeatBox(
    remote,
    paint('#7c8a9f'),
    v(0.015, 0.005, 0.011),
    Array.from({ length: 21 }, (_, i) => v(0.02 * ((i % 3) - 1), 0.014, (i % 7) * 0.021 - 0.056)),
  )
  box(remote, lit('#f65335'), -0.017, 0.016, -0.083, 0.018, 0.007, 0.012)
  for (let i = 0; i < 3; i++)
    box(
      table,
      ['#c5774d', '#dcccaa', '#284259'][i],
      0,
      0.783 + i * 0.06,
      1.293,
      0.336,
      0.057,
      0.418,
      0.009,
    ).rotation.y = i * 0.119
  for (const s of [-1, 1]) box(table, ink, 0.17, 0.84, s * 0.54, 0.04, 0.2, 0.05)
  plant(table, 0, 0.753, -1.38, 0.83)
  light(p, '#5499ff', 4.4, 1.92, 1.44, -0.45, 4.8)
  const rug = box(
    p,
    base.accent(grain('#864658'), '#ce8b53', '#426d84'),
    0.58,
    0.012,
    -0.36,
    2.15,
    0.024,
    3.34,
    0.009,
  )
  for (const s of [-1, 1]) box(rug, '#c48a67', s * 0.98, 0.013, 0, 0.025, 0.002, 3.2)
  // Janela panorâmica e cortinas, abertas para a câmera de frente.
  const city = group(p)
  city.rotation.y = Math.PI
  base.windowLight(skyline(city, -9))
  base.rainZone(city, v(0, 0, -5), v(8, 5, 3.8), 1200, true)
  for (const s of [-1, 1]) {
    box(p, wall, s * 2.11, 1.5, 2.99, 1.53, 3, 0.1)
    for (let i = 0; i < 10; i++)
      box(
        p,
        '#403550',
        s * (1.18 + i * 0.062),
        1.48,
        2.72 + 0.04 * Math.cos(i * 2),
        0.078,
        2.95,
        0.115,
        0.035,
      )
  }
  repeatBox(
    p,
    paint(ink),
    v(0.047, 3, 0.08),
    [-1.3, 0, 1.3].map(x => v(x, 1.5, 2.98)),
  )
  light(p, '#598eff', 3.8, -0.68, 1.9, 2.46, 5.8)
  glow(p, -2.13, 1.06, -1.866, 0.93, '#ff9333')
  return {
    ...base,
    cameraBounds: new T.Box3(v(-2.46, 0.32, -2.14), v(2.016, 2.78, 2.59)),
    views: [
      { label: 'Quarto', eye: v(1.68, 1.45, 2.53), target: v(-1.37, 1, -0.62), fov: 57, portrait: 72 },
      {
        label: 'Cabeceira',
        eye: v(0.61, 1.15, -0.75),
        target: v(-2.2, 1.17, -0.96),
        fov: 52,
        portrait: 70,
      },
      { label: 'Bancada', eye: v(-0.28, 1.56, 1.1), target: v(2.52, 1.17, -0.64), fov: 49, portrait: 65 },
    ],
    contacts: {
      Maçaneta: v(1.246, 1.032, -2.824),
      Cama: v(-0.8, 0.679, -0.47),
      'Criado-mudo': v(-2.12, 0.528, -1.866),
      Bancada: v(2.32, 0.753, 0.14),
    },
    path: [v(0.91, 0.024, 1.2), v(0.91, 0.024, -1.89)],
  }
}
