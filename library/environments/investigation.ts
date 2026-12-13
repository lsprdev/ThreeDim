import * as T from 'three'
import { box, drum, group, paint, rod } from '../../engine/shapes.ts'
import { v } from '../../engine/animation/motion.ts'
import {
  brass,
  environment,
  glow,
  grain,
  ink,
  legs,
  light,
  lit,
  random,
  repeatBox,
  shade,
  texture,
  type Environment,
} from './kit.ts'

// Reconstituição do painel case de filme/lugares.cjs, com papéis e fotos fictícios.
function caseBoard() {
  const board = new T.Group(),
    rand = random(37)
  box(board, ink, 0, 1.58, -0.098, 3.63, 2.34, 0.121)
  box(board, grain('#965e3d'), 0, 1.58, -0.04, 3.54, 2.24, 0.052)
  const pins: T.Vector3[] = []
  const red = new T.MeshStandardMaterial({ color: '#fd1f21', emissive: '#a70812' })
  const paper = grain('#fff1cf')
  const photo = texture(128, 80, (x, y) => {
    if (y < 24) return 0x3f484f
    if (x > 46 && x < 87 && y < 55 - Math.abs(x - 66) * 0.5)
      return y > 27 && y < 39 && x % 12 < 6 ? 0xffb257 : 0x1a2633
    if (y < 31 + 5 * Math.cos(x)) return 0x243547
    return 0x83a2b2
  })
  const photoMat = new T.MeshStandardMaterial({ map: photo })
  const map = texture(128, 80, (x, y) => {
    if (Math.abs(x - 60 + Math.sin(y * 0.068) * 18) < 6) return 0x537588
    if ((x + Math.floor(y * 0.369)) % 22 < 2 || y % 17 < 2) return 0xf6edda
    return 0xb9ab91
  })
  const streetMap = new T.MeshStandardMaterial({ map })
  const lines = paint('#484246')
  for (let i = 0; i < 12; i++) {
    const x = ((i % 4) - 1.5) * 0.81 + rand() * 0.145 - 0.07,
      y = 0.78 + Math.floor(i / 4) * 0.712 + 0.18 * rand()
    const doc = group(board, x, y, -0.009)
    doc.rotation.z = 0.37 * (rand() - 0.5)
    box(doc, paper, 0, 0, 0, 0.436, 0.568, 0.008)
    box(doc, i % 3 === 0 ? streetMap : i % 2 ? photoMat : ink, 0, 0.122, 0.006, 0.349, 0.189, 0.004)
    if (i % 2 === 0 && i % 3 !== 0) {
      for (let a = -1; a <= 1; a++)
        box(doc, '#adab96', 0.089 * a, 0.127, 0.01, 0.036, 0.088 * rand() + 0.031, 0.006)
    }
    for (let j = 0; j < 8; j++) {
      const length = 0.185 + 0.162 * rand()
      box(doc, lines, -0.176 + length / 2, -0.006 - 0.029 * j, 0.006, length, 0.011, 0.004)
    }
    if (i % 3 !== 0) {
      const slip = group(doc, 0.209, -0.092, 0.015)
      slip.rotation.z = 0.43 * rand() - 0.215
      box(slip, i % 3 === 1 ? paper : '#ffb32c', 0, 0, 0, 0.264, 0.197, 0.008)
      if (i % 3 === 1) box(slip, photoMat, 0, 0.009, 0.006, 0.239, 0.149, 0.004)
      else
        repeatBox(
          slip,
          lines,
          v(0.135, 0.009, 0.003),
          [0, 1, 2].map(j => v(-0.027, 0.047 - j * 0.034, 0.005)),
        )
    }
    const pin = doc.localToWorld(v(0, 0.208, 0.063))
    pins.push(pin)
    drum(board, red, pin.x, pin.y, pin.z - 0.016, 0.023, 0.103).rotation.x = Math.PI / 2
  }
  let last = pins[0]
  for (const i of [5, 9, 8, 4, 1, 6, 2, 3, 10, 7, 11, 5]) {
    rod(board, red, last, pins[i], 0.005)
    last = pins[i]
  }
  return board
}
export function investigation(): Environment {
  const base = environment('#122332', 0.06, v(-3, 7, 5), 4)
  const p = base.scene
  const wall = base.accent(grain('#28404a'), '#754636', '#264777'),
    wood = grain('#89513a', true),
    steel = paint('#495863', 0.52, 0.27)
  box(p, grain('#393944'), 0, -0.051, 0, 7, 0.102, 7)
  box(p, '#3b4345', 0, 3.394, 0, 7, 0.07, 7).castShadow = false
  box(p, wall, 0, 1.68, -2.3, 7, 3.36, 0.135)
  const board = caseBoard()
  board.position.z = -2.085
  p.add(board)
  for (const s of [-1, 1]) {
    box(p, wall, 3.47 * s, 1.68, 0, 0.08, 3.36, 7)
    const drawers = group(p, 2.425 * s, 0, -1.811)
    box(drawers, steel, 0, 0.88, 0, 0.845, 1.76, 0.685, 0.02)
    for (let j = 0; j < 5; j++) {
      const y = 0.2 + j * 0.34
      box(drawers, ink, 0, y, 0.35, 0.794, 0.31, 0.058, 0.009)
      box(drawers, brass, 0, y + 0.054, 0.394, 0.239, 0.063, 0.026)
      box(drawers, '#eee3cc', 0, y + 0.054, 0.41, 0.203, 0.045, 0.007)
      box(drawers, steel, 0, y - 0.044, 0.42, 0.22, 0.031, 0.067, 0.009)
    }
    for (const side of [-1, 1]) {
      const file = group(drawers, side * 0.202, 1.925, 0)
      box(file, '#9e7450', 0, 0, 0, 0.374, 0.328, 0.512)
      box(file, '#b78f6a', 0, 0.14, 0, 0.398, 0.059, 0.544)
      box(file, ink, 0, 0.012, 0.26, 0.124, 0.039, 0.008)
    }
  }
  const window = group(p, -3.369, 1.824, 0.38)
  window.rotation.y = Math.PI / 2
  base.rainZone(window, v(-0.1, -0.96, 0.04), v(1.66, 1.69, 0.01), 90, true)
  box(window, base.windowLight(lit('#4fbbf4')), 0, 0, 0, 2.134, 1.92, 0.05)
  repeatBox(
    window,
    steel,
    v(2.19, 0.065, 0.102),
    Array.from({ length: 20 }, (_, i) => v(0, 0.921 - i * 0.096, 0.08)),
  )
  light(p, '#4fb5ff', 7, -2.81, 1.74, 0.41, 5.6)
  box(p, ink, 0, 2.992, -1.742, 2.02, 0.087, 0.187)
  for (const s of [-1, 1]) box(p, steel, 0.807 * s, 2.99, -1.985, 0.033, 0.042, 0.48)
  box(p, lit('#ffdeab'), 0, 2.945, -1.742, 1.96, 0.019, 0.143)
  for (const s of [-1, 1]) light(p, '#ffbc77', 1.98, s * 0.713, 2.483, -1.48, 3)
  const desk = group(p, 0, 0, 0.155)
  legs(desk, ink, 2.5, 1.02, 0.67)
  box(desk, wood, 0, 0.716, 0, 2.5, 0.089, 1.02, 0.015)
  shade(desk, 0, 0.05, 4.6, 2.36)
  box(
    desk,
    base.accent(paint('#294644'), '#722f30', '#245d86'),
    0.086,
    0.765,
    0.03,
    1.32,
    0.008,
    0.777,
    0.004,
  )
  for (let i = 0; i < 5; i++) {
    const file = group(desk, (i - 2) * 0.202, 0.777 + i * 0.016, Math.cos(i) * 0.099)
    file.rotation.y = Math.sin(i) * 0.4
    box(file, '#af7343', 0, 0, 0, 0.373, 0.012, 0.415)
    box(file, '#ebd9b1', 0, 0.008, 0, 0.296, 0.004, 0.353)
    box(file, i % 2 ? ink : '#bd3d21', 0, 0.011, -0.087, 0.241, 0.002, 0.108)
    for (let j = 0; j < 6; j++) box(file, ink, -0.012, 0.012, j * 0.022, 0.202, 0.001, 0.01)
  }
  const lamp = group(desk, -0.903, 0.762, -0.088)
  drum(lamp, brass, 0, 0.021, 0, 0.145, 0.038)
  rod(lamp, brass, v(0, 0, 0), v(-0.134, 0.329, 0), 0.017)
  rod(lamp, brass, v(-0.134, 0.329, 0), v(0.196, 0.592, 0), 0.017)
  const shadeGroup = group(lamp, 0.216, 0.526, 0)
  shadeGroup.rotation.z = 0.468
  drum(shadeGroup, '#1b392f', 0, 0, 0, 0.073, 0.16, 0.164)
  drum(shadeGroup, lit('#ffdf9e'), 0, -0.08, 0, 0.164, 0.017)
  glow(shadeGroup, 0, -0.13, 0.095, 0.841, '#ffbf51')
  light(desk, '#ffad58', 1.24, -0.61, 1.128, -0.02, 2.8)
  drum(desk, ink, 0.82, 0.846, -0.12, 0.063, 0.17)
  for (let j = -1; j < 2; j++)
    drum(desk, brass, 0.82 + j * 0.027, 0.927, -0.12, 0.006, 0.263).rotation.z = -0.143 * j
  return {
    ...base,
    cameraBounds: new T.Box3(v(-3.1, 0.32, -1.24), v(3.1, 3.12, 3.35)),
    views: [
      {
        label: 'Sala de investigação',
        eye: v(1.24, 1.54, 2.83),
        target: v(-0.28, 1.379, -1.41),
        fov: 58,
        portrait: 72,
      },
      {
        label: 'Painel de pistas',
        eye: v(-0.96, 1.79, 0.36),
        target: v(-0.063, 1.63, -2.065),
        fov: 48,
        portrait: 63,
      },
      {
        label: 'Documentos',
        eye: v(-0.419, 1.697, 1.16),
        target: v(-0.203, 0.831, 0.156),
        fov: 51,
        portrait: 64,
      },
    ],
    contacts: {
      Mesa: v(0.044, 0.769, 0.503),
      Painel: v(0, 1.54, -2.099),
      Arquivo: v(2.425, 0.836, -1.391),
    },
    path: [v(-2.77, 0, -0.861), v(2.77, 0, -0.861)],
  }
}
