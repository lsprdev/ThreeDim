import * as T from 'three'
import { box, drum, egg, group, paint, rod } from '../../engine/shapes.ts'
import { v } from '../../engine/animation/motion.ts'
import {
  brass,
  environment,
  glow,
  grain,
  ink,
  light,
  lit,
  random,
  repeatBox,
  shade,
  sky,
  texture,
  type Environment,
} from './kit.ts'

// Fachadas geminadas e postes do trecho home, em filme/lugares.cjs.
export function street(): Environment {
  const base = environment('#30426b', 0.049, v(-4, 7, 6), 11)
  const p = base.scene,
    rand = random(37)
  base.windowLight(sky(p, -12, 0x091c41, 0x806482))
  base.rainZone(p, v(-0.6, 0, 6), v(27, 10, 12), 5600)
  const brick = base.accent(paint('#c58167'), '#ff9b56', '#769abc')
  brick.map = texture(256, 256, (x, y) => {
    const row = Math.floor(y / 8)
    const mortar = y % 8 === 0 || (x + 8 * (row % 2)) % 16 === 0
    const strength = mortar
      ? 113
      : 180 + 30 * Math.sin(Math.floor((x + 8 * (row % 2)) / 16) * 31 + row) + rand() * 29
    return Math.floor(strength) * 0x010101
  })
  brick.map.wrapS = brick.map.wrapT = T.RepeatWrapping
  brick.map.repeat.set(1.5, 1.7)
  const gardenWall = paint('#a76b61')
  gardenWall.map = brick.map.clone()
  gardenWall.map.repeat.set(0.67, 0.22)
  const steel = paint('#31394e', 0.58, 0.42),
    stone = paint('#939093')
  const warm = base.windowLight(lit('#ffb864')),
    cold = lit('#94dfff'),
    dark = paint('#1c2c49', 0.23)
  box(p, grain('#343445'), 0, -0.12, 4, 54, 0.12, 24)
  box(p, grain('#666271'), 0, 0, 1.7, 38, 0.12, 5.1)
  for (let i = -21; i <= 21; i++) {
    box(p, stone, i * 0.86, 0.042, 4.327, 0.849, 0.156, 0.174)
    box(p, ink, i * 0.86, 0.061, 3, 0.011, 0.002, 2.52)
  }
  for (let i = -5; i <= 5; i++) box(p, '#cdcabc', i * 3.51, -0.058, 7.96, 1.24, 0.003, 0.09)
  const facade = group(p, 0, 0.06, -1.55)
  for (let j = -3; j <= 3; j++) {
    const home = group(facade, j * 4.27)
    box(home, brick, 0, 2.4, 0, 4.26, 4.8, 3.76)
    box(home, brick, 1.56, 5.84, -0.32, 0.48, 1.36, 0.48)
    for (const s of [-1, 1]) {
      box(home, steel, 0, 5.41, 1.08 * s, 4.3, 0.222, 2.64).rotation.x = 0.58 * s
      for (const h of [1.42, 3.72]) {
        if (h < 2 && s < 0) continue
        const x = s * 0.968,
          window = group(home, x, h, 1.89)
        const pane = j === 0 && s === 1 && h > 2 ? cold : rand() > 0.5 || j === 0 ? warm : dark
        box(window, stone, 0, 0, 0, 1.242, 1.436, 0.096)
        box(window, pane, 0, 0, 0.072, 1.084, 1.264, 0.068)
        for (const a of [-1, 1]) box(window, '#464058', a * 0.435, 0, 0.113, 0.174, 1.275, 0.046)
        box(window, steel, 0, 0, 0.15, 0.044, 1.286, 0.036)
        box(window, steel, 0, 0.104, 0.15, 1.086, 0.052, 0.036)
        box(window, stone, 0, -0.696, 0.15, 1.26, 0.072, 0.25)
        box(window, stone, 0, 0.705, 0.15, 1.26, 0.14, 0.21)
        if (pane !== dark && Math.abs(j) < 2)
          glow(window, 0, 0, 0.22, 2.7, pane === warm ? '#ff8f33' : '#338fff')
      }
    }
    const entry = group(home, -0.973, 0, 1.98)
    box(entry, ink, 0, 1.1, 0, 1.272, 2.2, 0.294)
    const door = base.accent(paint(j === 0 ? '#90332b' : '#235263'), '#b6802f', '#366a91')
    box(entry, door, 0, 1.09, 0.156, 1.11, 2.17, 0.07)
    box(entry, warm, 0, 1.68, 0.203, 0.88, 0.55, 0.02)
    box(entry, ink, 0, 1.68, 0.22, 0.015, 0.55, 0.013)
    box(entry, ink, 0, 1.68, 0.22, 0.88, 0.014, 0.013)
    box(entry, brass, 0, 1.298, 0.224, 0.04, 0.042, 0.021)
    box(entry, steel, 0, 2.232, 0.324, 0.25, 0.111, 0.261)
    box(entry, warm, 0, 2.17, 0.324, 0.23, 0.015, 0.242)
    for (const s of [-1, 1]) box(entry, door, 0.236 * s, 0.666, 0.21, 0.36, 0.955, 0.067, 0.015)
    box(entry, brass, 0, 1.169, 0.258, 0.328, 0.076, 0.018)
    egg(entry, brass, 0.413, 1, 0.265, 0.055, 0.055, 0.055)
    box(entry, stone, 0, 2.34, 0, 1.55, 0.16, 1)
    box(entry, stone, 0, 0.071, 0.28, 1.43, 0.142, 0.62)
    for (const x of [0.34, 1.69]) {
      for (let i = 0; i < 9; i++)
        egg(
          home,
          i % 2 ? '#366449' : '#265341',
          x + 0.17 * Math.cos(i),
          0.357 + 0.235 * Math.cos(i * 1.43),
          2.77 + 0.134 * Math.sin(i),
          0.237,
          0.37,
          0.264,
        )
      shade(home, x, 2.52, 1.55, 1.56)
    }
    box(home, gardenWall, 1.104, 0.3, 4.02, 2.025, 0.6, 0.221)
    box(home, stone, 1.104, 0.63, 4.02, 2.083, 0.064, 0.248)
    for (const x of [0.1, 2.024]) {
      box(home, '#895347', x, 0.5, 4.02, 0.24, 1, 0.24)
      box(home, stone, x, 1, 4.02, 0.29, 0.07, 0.29)
    }
    repeatBox(
      home,
      steel,
      v(0.018, 0.415, 0.018),
      Array.from({ length: 12 }, (_, i) => v(0.18 + i * 0.162, 0.825, 4.02)),
    )
    box(home, steel, 1.065, 1.02, 4.02, 1.82, 0.04, 0.04)
    drum(home, steel, 2.074, 2.39, 1.978, 0.048, 4.78)
  }
  for (const x of [-4, 3.92]) {
    const post = group(p, x, 0.06, 3.52)
    drum(post, steel, 0, 1.957, 0, 0.058, 3.914, 0.081)
    drum(post, steel, 0, 0.31, 0, 0.093, 0.62, 0.163)
    drum(post, brass, 0, 0.635, 0, 0.098, 0.04)
    drum(post, steel, 0, 3.886, 0, 0.19, 0.18, 0.086)
    drum(post, warm, 0, 4.214, 0, 0.211, 0.477, 0.138)
    for (let l = 0; l < 6; l++) {
      const a = (l * Math.PI) / 3
      rod(
        post,
        steel,
        v(0.142 * Math.sin(a), 3.97, 0.142 * Math.cos(a)),
        v(0.212 * Math.sin(a), 4.46, 0.212 * Math.cos(a)),
        0.012,
      )
    }
    drum(post, steel, 0, 4.512, 0, 0.026, 0.151, 0.31)
    glow(post, 0, 4.204, 0.249, 3, '#ff992d')
    light(post, '#ff9c43', 28, 0, 3.78, 0, 7.6)
    shade(post, 0, 0, 0.8, 0.63)
  }
  light(p, '#ff873d', 5.8, -0.97, 2.24, 0.92, 3)
  light(p, '#76b9ff', 4, 1, 3.8, 0.71, 3)
  return {
    ...base,
    cameraBounds: new T.Box3(v(-13, 0.34, 1.34), v(13, 9, 16)),
    views: [
      { label: 'Rua', eye: v(-5.05, 1.44, 9.93), target: v(-0.51, 2.76, 1.4), fov: 48, portrait: 58 },
      { label: 'Entrada', eye: v(-1.89, 1.6, 4.29), target: v(-0.97, 1.26, 0.63), fov: 51, portrait: 54 },
      {
        label: 'Janela acesa',
        eye: v(-1.47, 2.35, 4.91),
        target: v(0.968, 3.75, 0.55),
        fov: 32,
        portrait: 48,
      },
    ],
    contacts: {
      Soleira: v(-0.973, 0.202, 0.71),
      Maçaneta: v(-0.56, 1.06, 0.75),
      Calçada: v(-0.973, 0.06, 3.26),
      Peitoril: v(0.968, 3.12, 0.604),
    },
    path: [v(-9, 0.06, 3.04), v(9, 0.06, 3.04)],
  }
}
