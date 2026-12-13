import * as T from 'three'
import { box, drum, egg, form, group, mesh, paint, rod, wire } from '../../engine/shapes.ts'
import { grain, woodenMouse } from '../objects/mouse.ts'
import { fade, hinge, keyTravel, seatHeight, tableY, v, type Pose } from '../../engine/animation/motion.ts'

function screenTexture() {
  const c = document.createElement('canvas')
  c.width = 512
  c.height = 384
  const ctx = c.getContext('2d')!
  const map = new T.CanvasTexture(c)
  map.colorSpace = T.SRGBColorSpace
  const paint = (x: number, z: number, select: boolean) => {
    ctx.fillStyle = '#0b292a'
    ctx.fillRect(0, 0, 512, 384)
    ctx.fillStyle = '#76e3b2'
    ctx.font = 'bold 19px Menlo,monospace'
    ctx.fillText('SRI    /    1964', 163, 52)
    ctx.fillRect(40, 70, 422, 2)
    for (let j = 0; j < 7; j++)
      for (let i = 0; i < 5; i++) {
        ctx.globalAlpha = 0.35 + 0.22 * Math.cos(j + i)
        ctx.fillRect(42 + 85 * i, 102 + 34 * j, 42 + 20 * Math.sin(j * 4 + i * 3), 7)
      }
    ctx.globalAlpha = 1
    const px = 252 + (x + 0.31) * 1600,
      py = 180 - (z - 0.48) * 1900
    ctx.fillStyle = select ? '#fee6a2' : '#bcffdc'
    ctx.fillRect(px - 17, py - 2, 34, 4)
    ctx.fillRect(px - 2, py - 17, 4, 34)
    ctx.fillStyle = 'rgba(0,0,0,0.21)'
    for (let i = 0; i < 384; i += 4) ctx.fillRect(0, i, 512, 1)
    map.needsUpdate = true
  }
  return { paint, map }
}

export function lab() {
  const room = new T.Group(),
    desk = group(room),
    chair = group(room),
    entrance = group(room),
    backdrop = group(room)
  const ink = paint('#17252a', 0.48, 0.3),
    brass = paint('#b28a53', 0.32, 0.72)
  const steel = paint('#50666a', 0.35, 0.65),
    beige = paint('#c6b496')
  const top = grain('#583c2c', '#241816', '#b28751')
  const wood = grain('#805438', '#422111', '#b07742')
  const wall = paint('#253f46', 0.82)
  const neon = (color: string) => new T.MeshBasicMaterial({ color })
  const lit = neon('#ffcd83'),
    aqua = neon('#70dbda')
  box(room, '#26353a', -1, -0.05, 0, 12, 0.098, 9)
  for (let i = -6; i < 6; i++) {
    box(room, ink, i * 0.69, 0.0001, 0, 0.004, 0.001, 7)
    box(room, ink, -1, 0.0001, i * 0.69, 12, 0.001, 0.004)
  }
  // Persianas, painéis e gavetas da bancada.
  box(backdrop, wall, 0, 1.4, -1.64, 8, 3, 0.06)
  for (let i = -5; i <= 5; i++) box(backdrop, '#172732', i * 0.56, 1.4, -1.588, 0.024, 2.8, 0.035)
  const glass = new T.MeshStandardMaterial({
    color: '#466276',
    emissive: '#286e80',
    emissiveIntensity: 0.83,
  })
  box(backdrop, glass, -1.05, 1.61, -1.55, 2.18, 1.52, 0.04)
  for (let n = 0; n < 20; n++) {
    const louver = box(backdrop, '#223840', -1.05, 0.865 + n * 0.078, -1.49, 2.22, 0.046, 0.08)
    louver.rotation.x = -0.34
  }
  for (let n = 0; n < 3; n++) box(backdrop, ink, 0.05 - n * 1.1, 1.6, -1.436, 0.044, 1.6, 0.06)
  box(backdrop, ink, 0, 0.39, -1.31, 4, 0.79, 0.46)
  box(backdrop, wood, 0, 0.8, -1.31, 4, 0.052, 0.56)
  for (let i = 0; i < 4; i++) {
    const unit = group(backdrop, 0.447 + i * 0.46, 1.16, -1.31)
    box(unit, steel, 0, 0.12, 0, 0.438, 0.87, 0.409, 0.016)
    for (let j = 0; j < 6; j++) {
      box(unit, ink, 0, -0.232 + j * 0.142, 0.212, 0.415, 0.12, 0.019, 0.004)
      for (let k = 0; k < 6; k++)
        drum(
          unit,
          k === j ? (j % 3 ? lit : aqua) : steel,
          -0.16 + k * 0.064,
          -0.23 + j * 0.142,
          0.233,
          0.013,
          0.018,
        ).rotation.x = Math.PI / 2
    }
    box(unit, beige, 0, -0.191, 0.236, 0.12, 0.013, 0.004)
  }
  for (const x of [-1.12, 0.82]) {
    box(backdrop, ink, x, 2.18, -1.19, 1.47, 0.079, 0.18, 0.02)
    box(backdrop, lit, x, 2.139, -1.19, 1.42, 0.022, 0.153)
  }
  const surface = group(desk, 0, tableY, 0)
  box(surface, top, 0, -0.045, 0.779, 2.05, 0.09, 0.86, 0.016)
  box(surface, brass, 0, -0.051, 0.778, 2.052, 0.006, 0.862, 0.002)
  for (const x of [-0.93, 0.93])
    for (const z of [0.46, 1.09]) box(desk, ink, x, 0.342, z, 0.068, 0.68, 0.068)
  box(surface, '#24464a', -0.32, 0.001, 0.542, 0.411, 0.002, 0.354, 0.001)
  box(chair, ink, 0, -0.062, 0, 0.404, 0.055, 0.378, 0.017)
  box(chair, '#874128', 0, -0.029, 0, 0.435, 0.058, 0.4, 0.024)
  drum(chair, steel, 0, -0.228, 0, 0.043, 0.32)
  drum(chair, ink, 0, -0.43, 0, 0.236, 0.052, 0.201)
  // Terminal e teclado. A matriz de teclas compartilha geometria e material.
  const panel = group(surface, 0.2, 0, 0.953)
  panel.rotation.y = 0.17
  box(panel, ink, 0, 0.033, 0, 0.49, 0.064, 0.412, 0.018)
  box(panel, beige, 0, 0.283, 0, 0.603, 0.48, 0.435, 0.028)
  box(panel, ink, 0, 0.301, -0.212, 0.524, 0.393, 0.064, 0.028)
  const display = screenTexture()
  box(
    panel,
    new T.MeshBasicMaterial({ map: display.map }),
    0,
    0.303,
    -0.248,
    0.453,
    0.326,
    0.019,
    0.009,
  ).rotation.y = Math.PI
  for (let k = 0; k < 4; k++)
    drum(panel, k === 0 ? aqua : ink, -0.206 + 0.042 * k, 0.082, -0.225, 0.012, 0.018).rotation.x =
      Math.PI / 2
  for (let k = 0; k < 14; k++) box(panel, ink, -0.301, 0.171 + k * 0.018, 0.023, 0.007, 0.006, 0.203)
  box(panel, ink, 0, 0.301, 0.219, 0.48, 0.344, 0.01, 0.004)
  for (let i = 0; i < 11; i++) box(panel, steel, 0, 0.2 + 0.021 * i, 0.225, 0.36, 0.009, 0.008)
  box(panel, beige, 0, 0.14, 0.226, 0.2, 0.038, 0.006)
  const keyboard = group(surface, 0.027, 0, 0.52)
  box(keyboard, beige, 0, 0.012, 0, 0.402, 0.024, 0.181, 0.007)
  const keys: T.Mesh[] = []
  for (let row = 0; row < 5; row++)
    for (let i = 0; i < 15; i++) {
      const k = box(
        keyboard,
        i < 1 || i === 14 ? ink : row === 4 ? steel : '#e2d7b5',
        -0.189 + i * 0.026,
        0.029,
        -0.063 + row * 0.032,
        0.023,
        0.016,
        0.027,
        0.003,
      )
      if (row === 2 && (i === 4 || i === 8)) keys.push(k)
    }
  const mouse = woodenMouse()
  desk.add(mouse.root)
  const phone = group(desk)
  box(phone, ink, 0, 0, 0, 0.077, 0.016, 0.152, 0.007)
  box(phone, neon('#478789'), 0, 0.008, 0, 0.07, 0.002, 0.135, 0.001)
  for (const x of [-0.021, 0.021]) drum(phone, steel, x, -0.009, 0.049, 0.008, 0.003)
  const lamp = group(surface, -0.871, 0, 0.46)
  drum(lamp, ink, 0, 0.013, 0, 0.128, 0.024)
  drum(lamp, brass, 0, 0.031, 0, 0.066, 0.025)
  rod(lamp, brass, v(0, 0.04, 0), v(-0.106, 0.31, -0.06), 0.011)
  rod(lamp, brass, v(-0.106, 0.31, -0.06), v(-0.04, 0.51, -0.08), 0.013)
  egg(lamp, ink, -0.106, 0.31, -0.06, 0.032, 0.032, 0.032)
  const shade = group(lamp, -0.01, 0.46, -0.08)
  shade.rotation.z = 0.36
  form(shade, ink, [
    [-0.076, 0.129, 0.129],
    [0.019, 0.085, 0.085],
    [0.063, 0.051, 0.051],
    [0.064, 0, 0],
  ])
  drum(shade, brass, 0, -0.076, 0, 0.13, 0.009)
  drum(shade, lit, 0, -0.082, 0, 0.124, 0.004)
  const glow = new T.PointLight('#ffa95c', 0.49, 1.4)
  glow.position.set(0, -0.108, 0.012)
  shade.add(glow)
  for (let i = 0; i < 4; i++) {
    const notebook = group(surface, 0.674, 0.025 + i * 0.044, 0.625)
    notebook.rotation.y = -0.21 + i * 0.064
    box(notebook, i % 2 ? ink : '#752d17', 0, 0, 0, 0.232, 0.044, 0.311, 0.007)
    box(notebook, beige, -0.004, 0, 0, 0.228, 0.032, 0.301, 0.003)
    box(notebook, brass, 0.118, 0, 0.071, 0.003, 0.017, 0.036)
  }
  const door = group(entrance, ...hinge.toArray())
  box(door, wood, 0, 1.044, 0.56, 0.052, 2.088, 1.12, 0.012)
  box(door, ink, -0.025, 1.583, 0.55, 0.024, 0.66, 0.784)
  box(door, glass, -0.041, 1.583, 0.55, 0.015, 0.6, 0.724)
  for (const sign of [-1, 1]) {
    box(door, brass, sign * 0.034, 1.07, 0.99, 0.023, 0.166, 0.064, 0.009)
    egg(door, brass, sign * 0.067, 1.075, 0.99, 0.033, 0.033, 0.033)
  }
  for (const z of [-0.802, 0.384]) box(entrance, ink, -1.53, 1.065, z, 0.116, 2.13, 0.062)
  box(entrance, ink, -1.53, 2.126, -0.207, 0.116, 0.086, 1.25)
  function update(s: Pose, action: string) {
    desk.visible = s.desk
    chair.visible = s.desk || action === 'sit'
    const slide = fade(s.t, 5.19, 5.9)
    chair.position.set(
      0,
      s.seat,
      action === 'sequence' ? -0.44 * (1 - slide) - 0.215 * slide * (1 - s.sit) : 0,
    )
    chair.scale.y = s.seat / seatHeight
    entrance.visible = action === 'sequence'
    door.rotation.y = s.door
    phone.visible = action === 'phone' || action === 'sequence'
    phone.position.copy(s.phone)
    phone.rotation.x = s.phonePitch
    mouse.root.visible = !phone.visible
    mouse.root.position.copy(s.mouse)
    mouse.roll(s.mouse.x, s.mouse.z, s.press)
    display.paint(s.mouse.x, s.mouse.z, s.press > 0.5)
    keys.forEach((k, i) => (k.position.y = 0.029 - s.typing * keyTravel(s.t, i ? 1 : -1).depth))
  }
  return { room, update, backdrop, mouse, phone, door, chair, keys, glow }
}
