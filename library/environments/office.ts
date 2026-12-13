import * as T from 'three'
import { box, drum, egg, group, mesh, paint, rod } from '../../engine/shapes.ts'
import { v } from '../../engine/animation/motion.ts'
import {
  environment,
  grain,
  ink,
  light,
  lit,
  plant,
  random,
  repeatBox,
  shade,
  skyline,
  texture,
  type Environment,
} from './kit.ts'

function monitor(seed: number) {
  const rand = random(seed)
  const lengths = Array.from({ length: 22 }, () => rand() * 100 + 45)
  const map = texture(320, 180, (x, y) => {
    if (y > 165) return 0x4885a0
    if (x < 42) return y % 13 < 3 && x > 7 && x < 34 ? 0x46759a : 0x132438
    if (x > 215) {
      if (y < 16 || y > 145 || x > 308) return 0x143556
      if (y < 53 + 21 * Math.cos(x * 0.1) + 16 * Math.sin(x * 0.16 + seed)) return 0x2383ba
      if (y < 102 + 19 * Math.sin(x * 0.061)) return 0x1d5672
      return 0x0b243e
    }
    const row = Math.floor(y / 8)
    const left = 51 + Math.floor(3 + 3 * Math.sin(row * 1.1)) * 6
    if (y % 8 < 3 && x > left && x < left + lengths[row])
      return row % 5 === 0 ? 0xf8a676 : row % 3 ? 0x7bcfe0 : 0x5696ed
    return 0x0c2a41
  })
  return new T.MeshBasicMaterial({ map, toneMapped: false })
}

// A ilha de dois monitores segue desk() de filme/cenas.cjs. Não inclui o ator.
export function workstation(fabric = paint('#242d44')) {
  const unit = new T.Group()
  const metal = paint('#354459', 0.41, 0.36)
  box(unit, grain('#956960', true), 0, 0.723, 0, 1.82, 0.06, 0.802, 0.012)
  for (const s of [-1, 1]) {
    box(unit, metal, s * 0.85, 0.36, 0, 0.056, 0.72, 0.728)
    const screen = group(unit, s * 0.369, 1.084, -0.19)
    screen.rotation.y = -0.17 * s
    box(screen, ink, 0, 0, 0, 0.744, 0.436, 0.042, 0.012)
    box(screen, monitor(s + 31), 0, 0, 0.022, 0.712, 0.4, 0.003)
    box(screen, metal, 0, -0.32, 0, 0.218, 0.018, 0.182)
    box(screen, metal, 0, -0.185, -0.032, 0.052, 0.258, 0.035)
    box(screen, lit('#7dffd1'), 0.29, -0.21, 0.022, 0.02, 0.003, 0.002)
  }
  box(unit, ink, 0, 0.766, 0.244, 0.452, 0.026, 0.158, 0.009)
  repeatBox(
    unit,
    metal,
    v(0.025, 0.008, 0.024),
    Array.from({ length: 75 }, (_, i) =>
      v(((i % 15) - 7) * 0.028, 0.782, 0.19 + Math.floor(i / 15) * 0.027),
    ),
  )
  egg(unit, ink, 0.324, 0.774, 0.252, 0.04, 0.026, 0.063)
  drum(unit, '#bfdfde', 0.6, 0.817, 0.154, 0.046, 0.128)
  drum(unit, '#341d1d', 0.6, 0.881, 0.154, 0.04, 0.002)
  mesh(unit, new T.TorusGeometry(0.032, 0.008, 6, 16), '#bfdfde', 0.648, 0.821, 0.154)
  box(unit, '#ededdb', -0.466, 0.762, 0.18, 0.184, 0.018, 0.238).rotation.y = -0.28
  const chair = group(unit, 0, 0, 0.78)
  box(chair, fabric, 0, 0.44, 0, 0.49, 0.094, 0.471, 0.04)
  box(chair, fabric, 0, 0.797, 0.214, 0.49, 0.642, 0.092, 0.043).rotation.x = 0.127
  for (const side of [-1, 1]) {
    box(chair, ink, 0.25 * side, 0.637, 0, 0.048, 0.046, 0.312, 0.014)
    box(chair, metal, 0.25 * side, 0.536, 0, 0.025, 0.193, 0.025)
  }
  drum(chair, metal, 0, 0.23, 0, 0.046, 0.38)
  for (let i = 0; i < 5; i++) {
    const x = 0.293 * Math.sin(i * 1.257),
      z = 0.293 * Math.cos(i * 1.257)
    rod(chair, metal, v(0, 0.123, 0), v(x, 0.054, z), 0.026)
    egg(chair, ink, x, 0.042, z, 0.037, 0.042, 0.037)
  }
  shade(unit, 0, 0.4, 2.85, 2.8)
  return unit
}

export function office(): Environment {
  const base = environment('#45567d', 0.052, v(-6, 6, -8), 7)
  const p = base.scene
  base.windowLight(skyline(p, -12))
  base.rainZone(p, v(0, 0, -10.5), v(20, 5, 2.8), 3200, true)
  const floor = base.accent(grain('#4b5564'), '#794535', '#2d6975')
  const ice = lit('#a5f1ff'),
    amber = lit('#ffad59')
  box(p, floor, 0, -0.056, -1, 18, 0.112, 18)
  for (let i = -9; i < 9; i++) box(p, ink, i, 0.001, -1, 0.009, 0.002, 18)
  // O teto recebe luz sem bloquear o recorte que vem das janelas.
  const ceiling = box(
    p,
    new T.MeshStandardMaterial({ color: '#273343', emissive: '#101726' }),
    0,
    3.85,
    -1,
    18,
    0.114,
    18,
  )
  ceiling.castShadow = false
  for (let x = -9; x <= 9; x += 1.5) box(p, ink, x, 1.93, -9, 0.09, 3.88, 0.13)
  for (const y of [0.56, 2.74]) box(p, ink, 0, y, -9, 18, 0.088, 0.13)
  const desk = workstation(base.accent(paint('#242d44'), '#c75a34', '#267d89'))
  for (let i = -3; i <= 2; i++) {
    box(p, ink, 0, 3.743, i * 2.78, 17.8, 0.096, 0.112)
  }
  light(p, '#64b6ff', 5, 0, 2.97, 2.5, 5.2)
  light(p, '#70cfff', 6, 0, 2.97, -3, 6.1)
  for (const side of [-1, 1]) {
    box(p, ice, side * 1.77, 3.76, -1, 0.032, 0.026, 17)
    box(p, '#364359', side * 3.89, 3.62, -1, 0.34, 0.28, 17)
    for (let i = -2; i <= 1; i++) {
      const z = i * 3.21
      box(p, '#465266', side * 5.036, 1.91, z - 1.21, 0.296, 3.82, 0.328)
      box(p, amber, side * 4.993, 1.91, z - 1.039, 0.022, 3.54, 0.014)
      for (const j of [1, 2, 3]) {
        const x = side * j * 1.98
        const unit = desk.clone()
        unit.position.set(x, 0, z)
        p.add(unit)
        box(p, ink, x, 3.38, z, 1.54, 0.09, 0.21)
        box(p, ice, x, 3.33, z, 1.49, 0.016, 0.18)
        for (const s of [-1, 1]) box(p, '#717e90', x + s * 0.71, 3.61, z, 0.016, 0.478, 0.016)
        if ((i + j) % 3 === 0) plant(unit, -0.7, 0.753, 0.146, 0.47)
      }
    }
    light(p, '#3ecbff', 2.9, side * 1.98, 1.25, 0.27, 3.6)
    light(p, '#ff8c41', 12, side * 4.35, 2.62, -3.2, 6)
    plant(p, side * 4.86, 0, -0.6, 1.97)
    box(p, ink, side * 8.9, 1.94, -0.5, 0.1, 3.88, 17)
  }
  return {
    ...base,
    cameraBounds: new T.Box3(v(-8.7, 0.36, -8.76), v(8.7, 3.54, 7.76)),
    views: [
      {
        label: 'Corredor central',
        eye: v(0.02, 2.25, 6.61),
        target: v(0, 1.38, -2.42),
        fov: 51,
        portrait: 71,
      },
      {
        label: 'Estação de trabalho',
        eye: v(0.77, 1.57, 1.5),
        target: v(1.9, 1, -0.07),
        fov: 44,
        portrait: 64,
      },
      {
        label: 'Vista da cidade',
        eye: v(0.45, 1.59, -5.8),
        target: v(2.2, 1.9, -10),
        fov: 55,
        portrait: 66,
      },
    ],
    contacts: {
      Mesa: v(1.37, 0.753, 0.24),
      Janela: v(1.5, 1.24, -8.935),
      Assento: v(1.98, 0.487, 0.78),
      Teclado: v(1.98, 0.786, 0.244),
    },
    path: [v(0, 0, 5), v(0, 0, -8)],
  }
}
