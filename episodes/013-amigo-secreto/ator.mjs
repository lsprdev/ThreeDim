// Poses em metros no referencial da câmera frontal. Sempre partir da pose de ligação.
import * as T from 'three'
const V = (...a) => new T.Vector3(...a),
  Q = () => new T.Quaternion()
const clamp = (x) => Math.max(0, Math.min(x, 1)),
  { sin, cos, PI } = Math
export const smooth = (a, b, t) => T.MathUtils.smoothstep(t, a, b)
const pulse = (t, a, b, d = 0.18) => smooth(a, a + d, t) * (1 - smooth(b - d, b, t))
const point = (o) => o.getWorldPosition(V())
function rot(o, x, y, z) {
  const p = o.parent.getWorldQuaternion(Q())
  o.quaternion.premultiply(
    p
      .clone()
      .invert()
      .multiply(Q().setFromEuler(new T.Euler(x, y, z, 'YXZ')))
      .multiply(p),
  )
}
function aim(o, child, d) {
  const a = point(child).sub(point(o)).normalize()
  const p = o.parent.getWorldQuaternion(Q())
  o.quaternion.premultiply(p.clone().invert().multiply(Q().setFromUnitVectors(a, d.normalize())).multiply(p))
}
export function actor(root, lia) {
  const bones = {},
    bind = [],
    morphs = []
  root.position.y = lia ? -0.12874 : -0.05696
  root.traverse((o) => {
    const m = o.name.match(/^CC_Base_(.+?)_0\d+$/)
    if (o.isBone && m) {
      bones[m[1]] = o
      bind.push([o, o.quaternion.clone()])
    }
    if (o.morphTargetDictionary) morphs.push(o)
    if (o.isMesh) {
      o.frustumCulled = false
      const mat = o.material
      if (mat.transparent) {
        mat.depthWrite = false
        mat.alphaTest = 0.07
      }
      if (mat.name.includes('Tearline')) o.visible = false
      if (mat.name === 'Std_Skin_Head') {
        mat.roughness = 0.72
        mat.metalness = 0
      }
      o.castShadow = !mat.transparent
    }
  })
  root.updateMatrixWorld(true)
  const eye = lia ? 1.617 : 1.543
  function arm(side, wrist, direction, curl, open = false) {
    const s = side > 0 ? 'L_' : 'R_'
    const upper = bones[s + 'Upperarm'],
      lower = bones[s + 'Forearm'],
      hand = bones[s + 'Hand']
    const a = point(upper),
      b = point(lower),
      c = point(hand)
    const l1 = a.distanceTo(b),
      l2 = b.distanceTo(c)
    const d = V(...wrist).sub(a),
      len = T.MathUtils.clamp(d.length(), 0.12, l1 + l2 - 0.003)
    d.normalize()
    const pole = V(side * 0.81, -1, -0.46)
    pole.addScaledVector(d, -pole.dot(d)).normalize()
    const h = (l1 * l1 - l2 * l2 + len * len) / (2 * len)
    const elbow = d
      .clone()
      .multiplyScalar(h)
      .addScaledVector(pole, Math.sqrt(Math.max(0, l1 * l1 - h * h)))
    aim(upper, lower, elbow.clone())
    aim(lower, hand, d.multiplyScalar(len).sub(elbow))
    aim(hand, bones[s + 'Index1'], V(...direction))
    for (const f of ['Index', 'Mid', 'Ring', 'Pinky']) {
      for (let j = 1; j <= 3; j++) {
        const o = bones[s + f + j]
        if (!o) continue
        const fwd = V(...direction).normalize(),
          axis = fwd
            .clone()
            .cross(V(-side, -0.25, 0.12))
            .normalize()
        const a = (open && f === 'Index' ? 0.04 : curl) * (j === 2 ? 1.24 : j === 1 ? 0.9 : 0.65)
        rot(o, axis.x * a, axis.y * a, axis.z * a)
      }
    }
    return point(hand)
  }
  return {
    root,
    eye,
    pose(t, v, bag) {
      for (const [o, q] of bind) o.quaternion.copy(q)
      const sway = sin(2.8 * t),
        breath = sin(4.5 * t + 0.4),
        beat = sin(10 * t)
      const g = (a, b, d) => pulse(t, a, b, d)
      const lean = lia
        ? g(3.2, 4.88, 0.36) + 0.55 * g(9.2, 11, 0.3)
        : 0.6 * g(18, 19.6, 0.3) + g(27.8, 29.6, 0.4)
      const shock = lia ? g(5.75, 8.25, 0.18) + g(9.2, 10.2, 0.21) : g(31.48, 32.6, 0.21)
      const nod = lia
        ? g(0.36, 0.87) + g(4.08, 4.53) + g(10.25, 10.85) + g(14.24, 14.77) + g(30.86, 31.3)
        : g(2.54, 3.17, 0.23) + g(6.1, 6.57) + g(8.48, 8.9) + g(26.2, 26.7) + g(32.66, 33.06)
      const lookDown = lia
        ? g(5.75, 6.7, 0.16) + g(10.6, 14.82, 0.42) + g(25.9, 27.3)
        : g(16.65, 17.72, 0.22) + g(26, 27.33, 0.28)
      const dry = lia ? g(9.1, 11.3) + g(15, 17.04) + g(29.2, 31.62) : g(16.55, 18.2) + g(31.67, 32.8)
      const smile = lia
        ? 0.86 * g(-0.4, 2.72) + g(3.19, 4.82) + 0.48 * g(14.1, 16.95) + 0.57 * g(30.76, 31.8)
        : 0.58 * g(2.38, 3.39) + 0.3 * g(17.87, 19.64) + 0.42 * g(26.5, 29.38) + 0.37 * g(32.33, 33.22)
      const turn = lia
        ? -0.1 +
          0.21 * g(1.2, 2.7, 0.38) -
          0.24 * g(9, 10.22, 0.29) +
          0.21 * g(14.6, 16.65, 0.35) -
          0.58 * g(30.9, 32, 0.45)
        : 0.09 -
          0.25 * g(5.62, 7.55, 0.48) -
          0.3 * g(16.7, 17.83, 0.29) +
          0.32 * g(28, 29.37, 0.32) -
          0.63 * g(31.32, 32.6, 0.32) +
          0.58 * g(33.14, 33.73, 0.18) -
          0.56 * g(33.6, 34.26, 0.22)
      const tilt = (lia ? -0.09 : 0.055) + 0.023 * sway + 0.19 * dry - 0.15 * lean
      rot(bones.Spine01, 0.012 * breath + 0.084 * lean, -turn * 0.09, 0.024 * sway)
      rot(bones.Spine02, -0.064 * shock, 0.065 * sway, 0.024 * breath)
      rot(
        bones.Head,
        -0.033 + 0.117 * nod + 0.218 * lookDown - 0.11 * shock + 0.04 * beat * v + 0.03 * breath,
        turn + 0.032 * sway,
        tilt,
      )
      const blink = [
        1.04, 3.02, 4.28, 5.94, 7.43, 9.77, 10.95, 14.93, 16.57, 17.8, 18.9, 26.4, 27.76, 30.12, 31.73, 33.28,
        34.51,
      ].reduce((b, x) => Math.max(b, 1 - smooth(0.019, 0.108, Math.abs(t - x))), 0)
      for (const side of ['L_Eye', 'R_Eye'])
        rot(bones[side], 0.062 * lookDown - 0.017, -turn * 0.49 + 0.027 * sin(5 * t), 0)
      rot(bones.JawRoot, 0.211 * v + 0.064 * shock, 0, 0)
      for (const ob of morphs) {
        const map = {
          Piscar: blink,
          Sorriso: smile * (1 - 0.42 * v),
          Duvida: 0.34 + 0.55 * dry + 0.13 * sway,
          Bico: v * (0.4 + 0.38 * sin(t * 18.8)),
        }
        for (const [k, j] of Object.entries(ob.morphTargetDictionary))
          ob.morphTargetInfluences[j] = map[k] || 0
      }
      if (lia) {
        const lift = g(0.1, 2.48, 0.33) + g(3.25, 4.9, 0.22) + g(9.39, 11.01, 0.28) + g(14.66, 16.81, 0.4)
        const pointUp = g(10, 10.93) + g(15.2, 16.62, 0.29),
          reach = g(30.62, 32, 0.65)
        arm(
          1,
          [
            0.238 - 0.085 * lift + 0.024 * breath + 0.23 * reach,
            1.04 + 0.36 * lift + 0.044 * beat * lift + 0.12 * reach,
            0.18 + 0.042 * sway,
          ],
          [0.12, 0.05 + lift, 0.24],
          0.21 + 0.4 * pointUp,
          pointUp > 0.4,
        )
        const open = g(3.17, 4.96, 0.31) + g(9.2, 10.71, 0.29)
        arm(-1, [-0.31 - 0.055 * sway, 1.14 + 0.14 * open, 0.206], [-0.29, open, 0.52], 0.21)
      } else {
        const lift =
          0.07 * g(2.18, 3.3, 0.36) +
          0.4 * g(5.21, 6.77, 0.32) +
          g(7.25, 9.01, 0.26) +
          g(16.8, 17.98, 0.27) +
          g(18.01, 19.69, 0.35) +
          g(27.72, 29.55, 0.37) +
          g(32.35, 33.21, 0.3) +
          0.58 * g(34.07, 36, 0.41)
        const invite = g(32.44, 33.22, 0.22)
        arm(
          -1,
          [
            -0.256 + 0.103 * lift + 0.018 * sway + 0.066 * invite,
            1.0 + 0.319 * lift + 0.04 * beat * lift,
            0.12 + 0.122 * lift,
          ],
          [0.12, 0.64 * lift - 0.17, 0.33],
          0.13 + 0.78 * invite * (0.5 + 0.5 * sin(t * 21)),
          t > 18 && t < 19.5,
        )
        let grip = arm(
          1,
          [0.32 + 0.026 * sway, 0.87 + 0.025 * breath, 0.045 + 0.042 * sway],
          [0.14, -1, 0.11],
          0.92,
        )
        if (bag) {
          bag.position.copy(grip)
          bag.position.y -= 0.084
          bag.position.z += 0.02
          bag.rotation.set(0.09 * sway, 0.29 + 0.09 * breath, 0.064 * sway)
        }
      }
    },
  }
}
