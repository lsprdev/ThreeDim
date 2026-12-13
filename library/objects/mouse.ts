import * as T from 'three'
import { box, drum, group, paint, wire } from '../../engine/shapes.ts'
import { button, v } from '../../engine/animation/motion.ts'

export function grain(base: string, dark: string, light: string) {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 512
  const ctx = canvas.getContext('2d')!
  const pixels = ctx.createImageData(512, 512)
  const [middle, low, high] = [base, dark, light].map(s =>
    [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16)),
  )
  let seed = 436
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  const bands = Float32Array.from({ length: 2048 }, () => rand() - 0.5)
  for (let y = 0; y < 512; y++)
    for (let x = 0; x < 512; x++) {
      const grainY = y + 2.3 * Math.sin(x * 0.019 + y * 0.03) + Math.sin(y * 0.079 + x * 0.011) * 3.6
      const line = Math.sin(grainY * 0.35) + 0.52 * Math.sin(grainY * 1.71)
      const n = 0.24 * line + bands[Math.floor(grainY * 1.79) + 100] * 0.56 + 0.14 * (rand() - 0.5)
      const offset = 4 * (y * 512 + x)
      const other = n > 0 ? high : low
      for (let i = 0; i < 3; i++) pixels.data[offset + i] = middle[i] + (other[i] - middle[i]) * Math.abs(n)
      pixels.data[offset + 3] = 255
    }
  ctx.putImageData(pixels, 0, 0)
  const map = new T.CanvasTexture(canvas)
  map.colorSpace = T.SRGBColorSpace
  return new T.MeshStandardMaterial({ map, bumpMap: map, bumpScale: 0.015, roughness: 0.58 })
}

export function woodenMouse() {
  const root = new T.Group()
  const timber = grain('#ad562b', '#4c1309', '#ffb370')
  const metal = paint('#ac9066', 0.36, 0.7)
  const rubber = paint('#191b20', 0.64)
  box(root, rubber, 0, 0.009, 0, 0.088, 0.011, 0.102, 0.003)
  box(root, timber, 0, 0.032, 0, 0.098, 0.047, 0.113, 0.008)
  box(root, '#582612', 0, 0.014, 0, 0.097, 0.0015, 0.111, 0.001)
  for (const side of [-1, 1]) {
    const screw = group(root, side * 0.037, 0.055, -0.044)
    drum(screw, metal, 0, 0, 0, 0.0035, 0.0017)
    box(screw, rubber, 0, 0.001, 0, 0.005, 0.00045, 0.0008).rotation.y = 0.61
  }
  const wheels = [-1, 1].map((sign, i) => {
    const pivot = group(root, sign * 0.022, 0.014, sign * 0.023)
    pivot.rotation.y = (i * Math.PI) / 2
    const wheel = group(pivot)
    drum(wheel, '#393638', 0, 0, 0, 0.014, 0.005).rotation.x = Math.PI / 2
    drum(wheel, metal, 0, 0, 0, 0.012, 0.0056).rotation.x = Math.PI / 2
    drum(wheel, rubber, 0, 0, 0, 0.004, 0.006).rotation.x = Math.PI / 2
    for (let j = 0; j < 8; j++) {
      const k = group(wheel)
      k.rotation.z = (j * Math.PI) / 4
      drum(k, rubber, 0, 0.0085, 0, 0.0016, 0.0059).rotation.x = Math.PI / 2
    }
    return wheel
  })
  drum(root, metal, button.x, 0.055, button.z, 0.012, 0.004)
  drum(root, rubber, button.x, 0.057, button.z, 0.009, 0.002)
  const cap = drum(root, paint('#d4220c', 0.21), button.x, 0.0595, button.z, 0.0076, 0.007, 0.0085)
  drum(root, rubber, 0, 0.029, -0.06, 0.005, 0.015).rotation.x = Math.PI / 2
  wire(
    root,
    rubber,
    [v(0, 0.029, -0.064), v(0.016, 0.018, -0.108), v(0.098, 0.002, -0.13), v(0.16, 0.002, -0.112)],
    0.002,
  )
  function roll(x: number, z: number, press: number) {
    cap.position.y = 0.0595 - 0.002 * press
    wheels[0].rotation.z = -x / 0.014
    wheels[1].rotation.z = z / 0.014
  }
  function separate(u: number) {
    wheels.forEach(w => {
      w.position.y = -0.047 * u
    })
  }
  return { root, roll, cap, wheels, separate }
}

// Esquema da mudança na quantidade de botões. Dimensões e cores ilustrativas.
export function buttonDiagram() {
  const root = new T.Group()
  box(root, paint('#315354', 0.4), 0, 0.03, 0, 0.113, 0.054, 0.133, 0.011)
  box(root, '#101820', 0, 0.011, 0, 0.107, 0.02, 0.129, 0.006)
  wire(
    root,
    '#131c25',
    [v(0, 0.023, -0.057), v(0, 0.019, -0.088), v(-0.012, 0.009, -0.122), v(0.01, 0.005, -0.33)],
    0.003,
  )
  const caps = [-1, 0, 1].map(i => {
    drum(root, '#131d1e', i * 0.031, 0.057, 0.035, 0.013, 0.003)
    return drum(root, paint('#e97735', 0.31), i * 0.031, 0.061, 0.035, 0.01, 0.008)
  })
  return { root, caps }
}
