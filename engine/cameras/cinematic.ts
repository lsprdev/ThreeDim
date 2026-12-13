import * as T from 'three'
import { v, fade } from '../animation/motion.ts'

export type XYZ = [number, number, number]
export type Move = {
  eye: XYZ
  end?: XYZ
  at: XYZ
  toward?: XYZ
  fov: number
  orbit?: number
  dollyZoom?: boolean
  follow?: boolean
  shake?: number
  focus?: [number, number]
}
export const safeArea = {
  reels: [0.07, 0.13, 0.86, 0.76],
  shorts: [0.06, 0.11, 0.84, 0.77],
  tiktok: [0.07, 0.12, 0.81, 0.73],
} as const
type Placement = { platform: keyof typeof safeArea; points: T.Vector3[]; offset?: [number, number] }

// Coordenadas normalizadas. As margens são guias editoriais, não medidas oficiais dos aplicativos.
export function reframe(camera: T.PerspectiveCamera, { platform, points, offset = [0, 0] }: Placement) {
  const [left, top, right, bottom] = safeArea[platform]
  if (!points.length || camera.aspect >= 1) return
  const px = (left + right) / 2 + offset[0],
    py = (top + bottom) / 2 + offset[1]
  const w = Math.min(px - left, right - px),
    h = Math.min(py - top, bottom - py)
  if (Math.min(w, h) <= 0) throw Error('Correção fora da área segura')
  const box = new T.Box2()
  for (const world of points) {
    const p = world.clone().project(camera)
    if (p.z >= 1 || p.z <= -1) throw Error('Alvo fora do alcance da lente')
    box.expandByPoint(new T.Vector2(p.x * 0.5, -p.y * 0.5))
  }
  const size = box.getSize(new T.Vector2()),
    center = box.getCenter(new T.Vector2())
  const scale = Math.max(1, size.x / (2 * w), size.y / (2 * h))
  camera.zoom /= scale
  camera.setViewOffset(
    camera.aspect,
    1,
    (0.5 - px + center.x / scale) * camera.aspect,
    0.5 - py + center.y / scale,
    camera.aspect,
    1,
  )
}
export function frameCamera(
  camera: T.PerspectiveCamera,
  move: Move,
  u: number,
  t: number,
  subject?: T.Object3D,
  placement?: Placement,
) {
  const ease = fade(u, 0, 1)
  const from = v(...move.eye),
    target = v(...move.at).lerp(v(...(move.toward ?? move.at)), ease)
  const eye = from.clone().lerp(v(...(move.end ?? move.eye)), ease)
  if (move.orbit)
    eye
      .sub(target)
      .applyAxisAngle(v(0, 1, 0), move.orbit * ease)
      .add(target)
  if (move.follow && subject) {
    subject.localToWorld(eye)
    subject.localToWorld(target)
  }
  camera.clearViewOffset()
  camera.zoom = 1
  camera.position.copy(eye)
  camera.lookAt(target)
  const distance = eye.distanceTo(target)
  if (move.shake) {
    camera.rotateX(move.shake * (Math.sin(5.7 * t) + 0.32 * Math.sin(13 * t)))
    camera.rotateY(move.shake * Math.sin(8.5 * t))
  }
  const magnification = move.dollyZoom ? from.distanceTo(v(...move.at)) / distance : 1
  camera.fov = T.MathUtils.radToDeg(
    2 * Math.atan(magnification * Math.tan(T.MathUtils.degToRad(move.fov / 2))),
  )
  camera.updateMatrixWorld()
  camera.updateProjectionMatrix()
  if (placement) reframe(camera, placement)
  camera.focus = move.focus ? T.MathUtils.lerp(...move.focus, fade(u, 0.22, 0.8)) : distance
}
