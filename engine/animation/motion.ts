import { MathUtils, Vector3 } from 'three'

export const v = (x = 0, y = 0, z = 0) => new Vector3(x, y, z)
export const mix = MathUtils.lerp
export function fade(t: number, start: number, end: number) {
  const s = MathUtils.clamp((t - start) / (end - start), 0, 1)
  return s * s * (3 - 2 * s)
}

// O polo orienta o joelho ou o cotovelo para o lado anatômico da dobra.
export function solveIK(from: Vector3, goal: Vector3, pole: Vector3, a: number, b: number) {
  const dir = goal.clone().sub(from)
  const length = dir.length()
  if (length < 1e-8) dir.set(0, -1, 0)
  dir.normalize()
  const d = MathUtils.clamp(length, Math.abs(a - b) + 1e-6, a + b - 1e-6)
  const along = (d * d + a * a - b * b) / (2 * d)
  const normal = pole.clone().addScaledVector(dir, -dir.dot(pole))
  if (normal.lengthSq() < 1e-9) normal.crossVectors(dir, Math.abs(dir.z) > 0.9 ? v(1, 0) : v(0, 0, 1))
  const joint = from
    .clone()
    .addScaledVector(dir, along)
    .addScaledVector(normal.normalize(), Math.sqrt(Math.max(0, a * a - along * along)))
  const tip = from.clone().addScaledVector(dir, d)
  return { joint, tip, error: tip.distanceTo(goal) }
}

export const actions = {
  mouse: 'Usar o mouse',
  idle: 'Respirar',
  walk: 'Caminhar',
  run: 'Correr',
  type: 'Digitar',
  sit: 'Sentar',
  phone: 'Pegar celular',
  sequence: 'Sequência completa',
}
export type Action = keyof typeof actions
export const duration: Record<Action, number> = {
  mouse: 7,
  idle: 5,
  walk: 4,
  run: 3,
  type: 5,
  sit: 4,
  phone: 6,
  sequence: 14,
}
export const tableY = 0.745
export const keyY = tableY + 0.037
export const seatHeight = 0.46
const up = v(0, 1)
export const rotate = (p: Vector3, yaw: number) => p.clone().applyAxisAngle(up, yaw)

// Posição do punho e do dedo em relação à caixa, em metros.
export const button = v(0.018, 0.063, 0.032)
export const mouseWrist = v(0, 0.094, -0.116)
export function keyTravel(t: number, side: number) {
  const cycle = Math.sin(t * 17 + side * 1.59)
  const depth = 0.003 * Math.max(0, -cycle)
  return { depth, gap: 0.018 * Math.max(0, cycle) }
}
export const keyWrist = v(0, 0.049, -0.143)
export const hinge = v(-1.53, 0, -0.77)
export const knobAt = (angle: number) => rotate(v(-0.067, 1.075, 0.99), angle).add(hinge)
export const phoneBase = v(-0.308, tableY + 0.008, 0.472)
export const palmOffset = v(0, 0.033, -0.078)

// Cada passada fixa o pé de apoio no mundo até a próxima transferência de peso.
function stride(p: number, i: number, step: number, running: boolean) {
  const offset = i === 0 ? 0 : 1
  const cycle = (p + offset) % 2,
    swing = running ? 0.72 : 1
  const u = Math.min(1, cycle / (2 - swing))
  return {
    forward: step * (2 * fade(u, 0, 1) - cycle - 0.5 + (running ? 0.1 : 0)),
    height: Math.sin(Math.PI * u) ** 2 * (running ? 0.205 : 0.105),
  }
}
export function sample(action: Action, t: number, seat = seatHeight) {
  const seq = action === 'sequence',
    walking = action === 'walk' || action === 'run',
    run = action === 'run'
  const desk = ['mouse', 'type', 'phone', 'sequence'].includes(action)
  const sit = seq
    ? fade(t, 5.6, 7.05)
    : action === 'sit'
      ? fade(t, 0.6, 2.2) - fade(t, 2.9, 4)
      : desk
        ? 1
        : 0
  const turn = seq ? fade(t, 4.75, 5.62) : 0
  const yaw = seq ? (Math.PI / 2) * (1 - turn) : 0
  const door = seq ? 1.47 * fade(t, 1.94, 3.55) : 0
  const reach = seq ? fade(t, 1.13, 1.77) * (1 - fade(t, 2.13, 2.46)) : 0
  const lift = seq ? fade(t, 11.36, 12.85) : action === 'phone' ? fade(t, 1.65, 3.2) - fade(t, 4, 5.18) : 0
  const grip = seq
    ? fade(t, 10.5, 11.36)
    : action === 'phone'
      ? fade(t, 0.62, 1.65) * (1 - fade(t, 5.18, 6))
      : 0
  const typing = action === 'type' ? 1 : seq ? fade(t, 7.1, 7.95) * (1 - fade(t, 9.72, 10.6)) : 0
  const using = action === 'mouse' ? fade(t, 0.16, 1.55) : 0
  const press =
    action === 'mouse'
      ? [2.12, 4.27, 5.91].reduce((s, n) => s + fade(t, n, n + 0.125) - fade(t, n + 0.18, n + 0.31), 0)
      : 0
  const mouse = v(
    -0.309 - 0.054 * fade(t, 2.55, 3.6) + 0.107 * fade(t, 4.63, 5.75),
    tableY,
    0.48 + 0.05 * fade(t, 2.66, 3.72) - 0.063 * fade(t, 4.6, 5.89),
  )
  const phone = phoneBase.clone().lerp(v(-0.116, 1.105, 0.347), lift)
  phone.y += Math.sin(lift * Math.PI) * 0.04
  const phonePitch = -lift * 1.17
  const knob = knobAt(door)
  const p = walking ? t * (run ? 4 : 2) : seq ? 2 * fade(t, 0, 1.42) + 4 * fade(t, 2.38, 5.52) : 0
  const gait = walking
    ? fade(t, 0, 0.36) * (1 - fade(t, duration[action] - 0.36, duration[action]))
    : seq
      ? fade(t, 0, 0.34) - fade(t, 1.04, 1.42) + fade(t, 2.38, 2.94) - fade(t, 4.88, 5.52)
      : 0
  const phase = p * Math.PI,
    step = run ? 0.54 : 0.424
  const breath = Math.sin((t * 2 * Math.PI) / 5)
  const position = seq
    ? v(-2.89 + 2 * step * fade(t, 0, 1.42) + 2.042 * fade(t, 2.38, 5.52), 0, 0.157 * (1 - sit) * turn)
    : walking
      ? v(0, 0, p * step)
      : action === 'sit'
        ? v(0, 0, 0.35 * (1 - sit))
        : v()
  const bob = gait * ((run ? 0.05 : 0.023) * Math.cos(2 * phase) - (run ? 0.034 : 0.022))
  const lean =
    0.035 +
    0.012 * breath +
    sit * 0.122 +
    Math.sin(sit * Math.PI) * 0.43 +
    reach * 0.235 +
    grip * 0.05 +
    gait * (run ? 0.19 : 0.03)
  const hips = v(
    Math.sin(phase) * 0.024 * gait,
    mix(0.943 + bob, seat + 0.098, sit),
    -0.075 * Math.sin(sit * Math.PI),
  )
  const headYaw = seq
    ? -0.44 * fade(t, 0.66, 1.73) + 0.58 * fade(t, 2.6, 3.5) - 0.2 * fade(t, 5.08, 6.43) + 0.42 * grip
    : action === 'mouse'
      ? 0.53 - 0.8 * fade(t, 2.2, 3.56) + 0.77 * fade(t, 5.28, 6.45)
      : action === 'phone'
        ? 0.44 * grip
        : 0.12 * Math.sin(t * 1.55)
  const feet = [-1, 1].map((side, i) => {
    const f = stride(p, i, step, run)
    const foot = v(side * 0.114, 0.083 + f.height * gait, f.forward * gait + (0.036 + 0.35 * sit))
    return foot
  })
  const clearDesk = seq ? fade(t, 4.34, 5.1) * (1 - fade(t, 5.84, 7.08)) : 0
  return {
    sit,
    turn,
    yaw,
    door,
    reach,
    grip,
    lift,
    phone,
    phonePitch,
    knob,
    typing,
    using,
    press,
    mouse,
    phase,
    gait,
    breath,
    position,
    lean,
    hips,
    headYaw,
    feet,
    desk,
    run,
    seat,
    t,
    clearDesk,
  }
}
export type Pose = ReturnType<typeof sample>
