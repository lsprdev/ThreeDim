import * as T from 'three'
import { box, drum, egg, form, group, paint, point, rod, wire } from '../shapes.ts'
import {
  button,
  keyTravel,
  keyWrist,
  keyY,
  mix,
  mouseWrist,
  palmOffset,
  rotate,
  solveIK,
  v,
  type Pose,
} from '../animation/motion.ts'

export type Costume = {
  body: 'regular' | 'slim' | 'broad'
  outfit: 'shirt' | 'hoodie' | 'sweater'
  mask: 'none' | 'fabric' | 'visor'
  glasses: boolean
  watch: boolean
}
export const defaultCostume: Costume = {
  body: 'regular',
  outfit: 'shirt',
  mask: 'none',
  glasses: true,
  watch: true,
}
const down = v(0, -1),
  xAxis = v(1)
function bone(parent: T.Object3D, name: string, x = 0, y = 0, z = 0) {
  const b = new T.Bone()
  b.name = name
  parent.add(b)
  b.position.set(x, y, z)
  return b
}
function relativeRotation(node: T.Bone, root: T.Group, q: T.Quaternion) {
  const parent = node.parent!.getWorldQuaternion(new T.Quaternion())
  node.quaternion.copy(parent.invert()).multiply(root.quaternion).multiply(q)
  node.updateWorldMatrix(false, false)
}
function aim(node: T.Bone, root: T.Group, a: T.Vector3, b: T.Vector3) {
  relativeRotation(node, root, new T.Quaternion().setFromUnitVectors(down, b.clone().sub(a).normalize()))
}

function createHand(wrist: T.Bone, side: number, skin: T.Material) {
  egg(wrist, skin, 0, 0, 0.041, 0.043, 0.024, 0.061)
  egg(wrist, skin, 0.013 * side, -0.003, 0.055, 0.033, 0.023, 0.041)
  const fingers = [0.028, 0.008, -0.012, -0.031].map((x, i) => {
    const distances = [0.083, 0.09, 0.082, 0.064]
    const lengths = [0.42, 0.33, 0.25].map(l => l * distances[i])
    const joints = [bone(wrist, 'dedo-' + i, -side * x, 0, 0.076)]
    for (let k = 1; k < 4; k++) joints.push(bone(joints[k - 1], 'falange-' + i + '-' + k))
    const segments = lengths.map((len, k) => {
      const r = 0.0108 - i * 0.0006 - k * 0.00065
      egg(joints[k], skin, 0, 0, 0, r, r, r)
      return drum(wrist, skin, 0, 0, 0, r - 0.00065, len, r)
    })
    egg(joints[3], skin, 0, 0, 0, 0.008, 0.008, 0.008)
    return { joints, segments, lengths, x: -side * x }
  })
  const thumb = bone(wrist, 'polegar', side * 0.027, -0.005, 0.027)
  rod(thumb, skin, v(), v(side * 0.027, -0.018, 0.034), 0.017, 0.013)
  egg(thumb, skin, side * 0.027, -0.018, 0.034, 0.013, 0.013, 0.013)
  rod(thumb, skin, v(side * 0.027, -0.018, 0.034), v(side * 0.03, -0.036, 0.059), 0.013, 0.011)
  egg(thumb, skin, side * 0.03, -0.036, 0.059, 0.011, 0.011, 0.011)
  function articulate(s: Pose, onMouse: number, typing: number, grab: number, tap: number) {
    const relax = 1 - Math.max(onMouse, typing, grab)
    const phoneGrip = grab * s.grip
    thumb.rotation.x = 0.43 * grab + 0.35 * relax - 0.62 * phoneGrip
    for (const [i, f] of fingers.entries()) {
      const curl = 0.65 * relax + 1.32 * grab
      const pts = [v(f.x, 0, 0.076)]
      f.lengths.forEach((l, j) => {
        const bend = 0.1 + 0.11 * j + curl * (j + 0.22) + 0.085 * i
        const p = pts[j].clone().add(v(f.x * 0.073, -Math.sin(bend) * l, Math.cos(bend) * l))
        const u = [0.4, 0.73, 1][j]
        const spread = i === 0 ? 0.018 : 0.028 - i * 0.023
        const extension = [0.148, 0.154, 0.145, 0.131][i]
        const dy = i === 0 ? button.y + 0.008 - 0.002 * s.press + 0.009 * (1 - s.press) : 0.068
        const mousePoint = v(
          mix(f.x, -side * spread, u),
          mix(0.002, dy - mouseWrist.y, u) + Math.sin(u * Math.PI) * 0.016,
          mix(0.076, extension, u),
        )
        const endY = -keyWrist.y + 0.008 + (i === 0 ? tap : 0.009)
        const keyPoint = v(
          f.x,
          mix(0, endY, u) + Math.sin(u * Math.PI) * 0.011,
          mix(0.076, i === 0 ? -keyWrist.z : extension, u),
        )
        p.lerp(mousePoint, onMouse).lerp(keyPoint, typing)
        if (phoneGrip > 0) {
          const gripPoint = v(mix(f.x, 0.047, u), -0.027 * u * u, mix(0.076, 0.129 - i * 0.022, u))
          p.lerp(gripPoint, phoneGrip)
        }
        pts.push(p)
        f.joints[j + 1].position.copy(p).sub(pts[j])
        point(f.segments[j], pts[j], p)
        f.segments[j].scale.y = p.distanceTo(pts[j]) / l
      })
    }
  }
  return { articulate, index: fingers[0].joints[3] }
}

export function createActor(settings: Partial<Costume> = {}) {
  const options = { ...defaultCostume, ...settings }
  const root = new T.Group()
  root.name = 'Ator'
  const hips = bone(root, 'quadril'),
    chest = bone(hips, 'coluna'),
    skull = bone(chest, 'cabeça', 0, 0.555, 0)
  const skin = paint('#efe8da', 0.34),
    pants = paint('#293445', 0.87),
    dark = paint('#1c2230', 0.66)
  const shirt = options.outfit === 'shirt',
    hoodie = options.outfit === 'hoodie'
  const cloth = paint(shirt ? '#537d83' : hoodie ? '#222b39' : '#b45828', 0.85)
  const seam = paint(shirt ? '#32585f' : hoodie ? '#151b28' : '#823917', 0.91)
  const trim = paint('#e2bb78', 0.26, 0.72)
  const width = options.body === 'slim' ? 0.875 : options.body === 'broad' ? 1.145 : 1
  const coat = group(chest)
  coat.scale.x = width
  egg(hips, pants, 0, 0, 0, 0.163 * width, 0.099, 0.12)
  drum(coat, dark, 0, 0.053, 0, 0.153, 0.038).scale.z = 0.73
  box(coat, trim, 0, 0.054, 0.112, 0.059, 0.031, 0.009, 0.004)
  form(
    coat,
    cloth,
    [
      [0.044, 0.15, 0.11],
      [0.067, 0.169, 0.116],
      [0.074, 0.166, 0.117],
      [0.092, 0.177, 0.13],
      [0.116, 0.168, 0.125],
      [0.175, 0.16, 0.12],
      [0.206, 0.165, 0.128],
      [0.214, 0.159, 0.122],
      [0.305, 0.185, 0.135],
      [0.365, 0.196, 0.141],
      [0.42, 0.22, 0.126],
      [0.457, 0.213, 0.107],
      [0.478, 0.163, 0.092],
      [0.493, 0.116, 0.075],
      [0.499, 0.068, 0.069],
      [0.5, 0, 0],
    ],
    0.005,
  )
  drum(chest, skin, 0, 0.535, 0, 0.067, 0.124, 0.063)
  if (shirt) {
    const placket = [
      v(0, 0.068, 0.118),
      v(0, 0.17, 0.121),
      v(0, 0.31, 0.136),
      v(0, 0.364, 0.142),
      v(0, 0.432, 0.123),
      v(0, 0.486, 0.078),
    ]
    wire(coat, seam, placket, 0.007)
    for (const pt of placket.slice(0, 5)) egg(coat, trim, pt.x, pt.y, pt.z + 0.007, 0.005, 0.005, 0.003)
    for (const side of [-1, 1]) {
      const lapel = box(coat, cloth, 0.053 * side, 0.468, 0.103, 0.076, 0.096, 0.012, 0.005)
      lapel.rotation.set(-0.58, side * 0.28, side * -0.54)
    }
    box(coat, seam, 0.096, 0.33, 0.12, 0.103, 0.091, 0.009, 0.004).rotation.y = 0.33
    box(coat, cloth, 0.096, 0.338, 0.124, 0.099, 0.083, 0.008, 0.004).rotation.y = 0.33
    rod(coat, trim, v(0.123, 0.348, 0.119), v(0.123, 0.408, 0.115), 0.005)
    drum(coat, seam, 0, 0.497, 0, 0.09, 0.041, 0.117).scale.z = 0.9
  } else {
    drum(coat, seam, 0, 0.5, 0, 0.09, 0.052, 0.115)
    if (hoodie) {
      egg(coat, cloth, 0, 0.508, -0.077, 0.209, 0.118, 0.132)
      for (const sign of [-1, 1])
        wire(
          coat,
          '#b7b1a4',
          [v(sign * 0.096, 0.504, 0.072), v(sign * 0.08, 0.427, 0.124), v(sign * 0.069, 0.295, 0.15)],
          0.004,
        )
    }
  }
  // O perfil contínuo diferencia testa, maxilar e queixo.
  form(skull, skin, [
    [-0.022, 0, 0, 0.064],
    [-0.017, 0.046, 0.057, 0.05],
    [0.008, 0.073, 0.082, 0.031],
    [0.051, 0.093, 0.102, 0.014],
    [0.111, 0.103, 0.111, 0.006],
    [0.169, 0.101, 0.112],
    [0.21, 0.085, 0.095, -0.005],
    [0.234, 0.052, 0.061, -0.008],
    [0.243, 0, 0, -0.007],
  ])
  for (const sign of [-1, 1]) egg(skull, skin, 0.099 * sign, 0.087, -0.008, 0.012, 0.028, 0.018)
  if (options.mask === 'visor') {
    egg(skull, dark, 0, 0.123, 0.04, 0.113, 0.06, 0.101)
    box(skull, '#80c4bc', 0, 0.122, 0.14, 0.084, 0.004, 0.003, 0.001)
  } else if (options.glasses) {
    for (const sign of [-1, 1]) {
      const frame = meshRing(skull, dark, 0.042 * sign, 0.118, 0.122, 0.039, 0.0038)
      frame.rotation.y = 0.14 * sign
      wire(
        skull,
        dark,
        [v(0.081 * sign, 0.122, 0.117), v(0.106 * sign, 0.121, 0.079), v(0.108 * sign, 0.108, -0.026)],
        0.0037,
      )
    }
    rod(skull, dark, v(-0.009, 0.124, 0.124), v(0.009, 0.124, 0.124), 0.004)
  }
  if (options.mask === 'fabric') {
    egg(skull, dark, 0, 0.046, 0.064, 0.098, 0.063, 0.073)
    for (const sign of [-1, 1])
      wire(
        skull,
        dark,
        [v(sign * 0.074, 0.035, 0.1), v(sign * 0.106, 0.097, 0), v(sign * 0.08, 0.082, 0.095)],
        0.003,
      )
  }
  const sides = [-1, 1].map(side => {
    const thigh = bone(hips, 'coxa' + side, side * 0.094, 0, 0)
    const calf = bone(thigh, 'perna' + side, 0, -0.45, 0)
    const foot = bone(calf, 'pé' + side, 0, -0.45, 0)
    form(
      thigh,
      pants,
      [
        [-0.466, 0.065, 0.063],
        [-0.427, 0.075, 0.079],
        [-0.41, 0.078, 0.076],
        [-0.366, 0.068, 0.074],
        [-0.31, 0.08, 0.09],
        [-0.19, 0.087, 0.103],
        [-0.06, 0.095, 0.108],
        [0.012, 0.078, 0.094],
      ],
      0.004,
    )
    egg(calf, pants, 0, 0, 0, 0.073, 0.077, 0.077)
    form(
      calf,
      pants,
      [
        [-0.423, 0.056, 0.057],
        [-0.395, 0.069, 0.064],
        [-0.38, 0.059, 0.054],
        [-0.343, 0.066, 0.056],
        [-0.28, 0.064, 0.061],
        [-0.17, 0.07, 0.077],
        [-0.1, 0.069, 0.071],
        [0, 0.065, 0.068],
      ],
      0.003,
    )
    box(foot, '#151923', 0, -0.065, 0.049, 0.126, 0.036, 0.275, 0.016)
    box(foot, '#553d34', 0, -0.027, 0.049, 0.12, 0.071, 0.265, 0.034)
    egg(foot, '#47332c', 0, 0.002, -0.004, 0.063, 0.069, 0.099)
    for (let i = 0; i < 4; i++)
      rod(
        foot,
        dark,
        v(-0.042, 0.031 - 0.006 * i, 0.041 + 0.016 * i),
        v(0.042, 0.031 - 0.006 * i, 0.041 + 0.016 * i),
        0.003,
      )
    const shoulder = bone(chest, 'ombro' + side, 0.203 * width * side, 0.434, 0)
    const elbow = bone(shoulder, 'cotovelo' + side, 0, -0.319, 0)
    const wrist = bone(elbow, 'punho' + side, 0, -0.287, 0)
    egg(shoulder, cloth, 0, -0.015, 0, 0.079, 0.081, 0.081)
    form(
      shoulder,
      cloth,
      [
        [-0.324, 0.056, 0.057],
        [-0.3, 0.064, 0.068],
        [-0.277, 0.061, 0.061],
        [-0.257, 0.068, 0.066],
        [-0.218, 0.068, 0.067],
        [-0.11, 0.076, 0.078],
        [-0.032, 0.08, 0.081],
        [0.01, 0.071, 0.072],
      ],
      0.003,
    )
    egg(elbow, cloth, 0, 0, 0, 0.063, 0.062, 0.062)
    const lower = shirt ? skin : cloth
    form(
      elbow,
      lower,
      [
        [-0.29, 0.031, 0.03],
        [-0.255, 0.034, 0.035],
        [-0.185, 0.041, 0.042],
        [-0.125, 0.052, 0.053],
        [-0.086, 0.053, 0.054],
        [-0.059, 0.053, 0.052],
        [0, 0.055, 0.056],
      ],
      shirt ? 0 : 0.003,
    )
    const y = shirt ? -0.065 : -0.258
    drum(elbow, seam, 0, y, 0, shirt ? 0.064 : 0.045, 0.052)
    drum(elbow, cloth, 0, y + 0.007, 0, shirt ? 0.066 : 0.047, 0.035)
    if (options.watch && side === -1) {
      drum(elbow, dark, 0, -0.246, 0, 0.04, 0.031)
      const watch = group(elbow, 0, -0.246, 0.038)
      drum(watch, trim, 0, 0, 0, 0.024, 0.011).rotation.x = Math.PI / 2
      drum(watch, dark, 0, 0, 0.006, 0.02, 0.004).rotation.x = Math.PI / 2
      rod(watch, trim, v(0, 0.015, 0.009), v(0, 0, 0.009), 0.0013)
      rod(watch, trim, v(0.01, -0.006, 0.009), v(0, 0, 0.009), 0.0013)
    }
    egg(wrist, skin, 0, 0, 0, 0.032, 0.029, 0.033)
    const hand = createHand(wrist, side, skin)
    return { side, thigh, calf, foot, shoulder, elbow, wrist, hand }
  })
  const bones: T.Bone[] = []
  root.traverse(o => {
    if (o instanceof T.Bone) bones.push(o)
  })
  root.updateMatrixWorld(true)
  const skeleton = new T.Skeleton(bones)
  function apply(s: Pose) {
    root.position.copy(s.position)
    root.rotation.y = s.yaw
    hips.position.copy(s.hips)
    chest.rotation.set(s.lean, -Math.sin(s.phase) * s.gait * 0.125, 0.012 * s.breath)
    chest.position.y = 0.004 * s.breath
    skull.rotation.set(
      -s.lean * 0.32 + 0.23 * s.using + 0.17 * s.typing + 0.16 * s.grip,
      s.headYaw,
      0.026 * s.breath,
    )
    root.updateWorldMatrix(true, true)
    return sides.map(({ side, thigh, calf, foot, shoulder, elbow, wrist, hand }, i) => {
      const a = s.hips.clone().add(thigh.position)
      const leg = solveIK(a, s.feet[i], v(0.06 * side, 0, 1), 0.45, 0.45)
      aim(thigh, root, a, leg.joint)
      aim(calf, root, leg.joint, leg.tip)
      relativeRotation(foot, root, new T.Quaternion().setFromAxisAngle(v(0, 1), side * 0.08))
      const b = root.worldToLocal(shoulder.getWorldPosition(v()))
      const swing = side * s.gait * Math.sin(s.phase) * 0.27
      const target = b
        .clone()
        .add(
          v(
            side * 0.07,
            -0.566 + (s.run ? 0.265 : 0.095) * s.gait,
            0.08 + swing + (s.run ? 0.168 * s.gait : 0),
          ),
        )
      target.lerp(v(side * 0.268, s.seat + 0.205, 0.217), s.sit)
      const amount = s.typing + (side === -1 ? s.grip + s.using : 0)
      if (amount > 0 || s.clearDesk > 0) {
        target.z -= 0.105 * Math.sin((amount + s.clearDesk) * Math.PI)
        target.y += 0.078 * Math.sin(amount * Math.PI)
      }
      target.lerp(v(side * 0.245, s.seat + 0.6, 0.15), s.clearDesk)
      const { depth, gap } = keyTravel(s.t, side)
      const tap = gap - depth
      const key = v(side === -1 ? -0.086 : 0.074, keyY, 0.52).add(keyWrist)
      target.lerp(key, s.typing)
      let pitch = mix(1.31, 0.14, s.sit),
        roll = 0
      pitch = mix(pitch, 0.22, s.clearDesk)
      pitch = mix(pitch, 0, s.typing)
      if (side === -1) {
        target.lerp(rotate(s.knob.clone().sub(s.position), -s.yaw).sub(v(0, 0, 0.079)), s.reach)
        target.lerp(s.mouse.clone().add(mouseWrist), s.using)
        target.lerp(s.phone.clone().add(palmOffset.clone().applyAxisAngle(xAxis, s.phonePitch)), s.grip)
        const lift = Math.sin(Math.PI * (s.using + s.grip))
        target.y += 0.102 * lift
        pitch = mix(pitch, 0, s.using + s.reach)
        pitch = mix(pitch, s.phonePitch, s.grip)
        roll = -1.17 * s.reach
      }
      target.y += Math.sin(s.typing * Math.PI) * 0.1
      const arm = solveIK(b, target, v(side * 0.55, -1 + 0.53 * s.lift, -0.61), 0.319, 0.287)
      aim(shoulder, root, b, arm.joint)
      aim(elbow, root, arm.joint, arm.tip)
      relativeRotation(wrist, root, new T.Quaternion().setFromEuler(new T.Euler(pitch, 0, roll)))
      hand.articulate(s, side === -1 ? s.using : 0, s.typing, side === -1 ? s.grip + s.reach : 0, tap)
      return { arm, leg, tap }
    })
  }
  return { root, apply, hips, skull, sides, skeleton }
}

function meshRing(p: T.Object3D, c: T.Material, x: number, y: number, z: number, r: number, w: number) {
  const ring = new T.Mesh(new T.TorusGeometry(r, w, 8, 40), c)
  ring.position.set(x, y, z)
  p.add(ring)
  return ring
}
