import * as T from 'three'
import { v, fade } from '../../engine/animation/motion.ts'
import { dispose } from '../../engine/shapes.ts'
import { frameCamera } from '../../engine/cameras/cinematic.ts'
import { documentary, lens, exposure, type Treatment } from '../../engine/effects/lens.ts'
import { ocean } from '../../library/environments/ocean.ts'
import { chart, hold } from './interiors.ts'
import { cues, fps, shotAt } from './edit.ts'

function overlay(c: CanvasRenderingContext2D, t: number, index: number) {
  c.save()
  c.scale(c.canvas.width / 720, c.canvas.height / 1280)
  const gradient = c.createLinearGradient(0, 715, 0, 1230)
  gradient.addColorStop(0, '#04102000')
  gradient.addColorStop(1, '#010811bd')
  c.fillStyle = gradient
  c.fillRect(0, 715, 720, 565)
  c.fillStyle = '#07101a'
  c.shadowColor = '#000c'
  c.shadowBlur = 10
  const stamp =
    index === 12
      ? 'HIPÓTESE'
      : index === 5 || (index >= 8 && index <= 10)
        ? 'ILUSTRAÇÃO'
        : 'RECONSTRUÇÃO 3D'
  c.font = 'bold 17px Menlo,monospace'
  c.letterSpacing = '2px'
  c.fillStyle = '#07141f91'
  c.fillRect(56, 147, c.measureText(stamp).width + 18, 32)
  c.fillStyle = '#fff4db'
  c.textAlign = 'left'
  c.fillText(stamp, 64, 170)
  c.fillStyle = '#ffbe64'
  c.fillRect(64, 185, 44, 3)
  c.textAlign = 'center'
  if (t < 3.68 || index === 11) {
    c.save()
    const first = index === 0
    c.globalAlpha = first
      ? fade(t, 0, 0.4) * (1 - fade(t, 3.16, 3.65))
      : fade(t, 37.6, 37.98) * (1 - fade(t, 42, 42.55))
    c.fillStyle = '#fff5df'
    c.font = 'bold 51px Georgia,serif'
    c.letterSpacing = '2px'
    c.fillText(first ? 'MARY CELESTE' : '9 DIAS', 332, 305)
    c.font = 'bold 20px Menlo,monospace'
    c.letterSpacing = '4px'
    c.fillText(first ? 'A T L Â N T I C O    /    1 8 7 2' : '25 NOV   —   04 DEZ', 332, 349)
    c.restore()
  }
  const cue = cues.find(x => x.start <= t && t < x.end)
  if (cue) {
    c.save()
    const u = fade(t, cue.start, cue.start + 0.085)
    c.translate(330, 926 + 8 * (1 - u))
    c.globalAlpha = 0.6 + 0.4 * u
    c.font = '800 42px "Helvetica Neue",Arial,sans-serif'
    c.letterSpacing = '-.5px'
    const words = cue.text
      .replace(/Santa Maria|Mary Celeste|Nova York/g, s => s.replace(' ', ' '))
      .split(' ')
    let rows: string[] = [cue.text],
      width = c.measureText(cue.text).width
    for (let i = 1; i < words.length && c.measureText(cue.text).width > 522; i++) {
      const test = [words.slice(0, i).join(' '), words.slice(i).join(' ')]
      const longest = Math.max(...test.map(s => c.measureText(s).width))
      if (longest < width) {
        rows = test
        width = longest
      }
    }
    c.scale(Math.min(1, 528 / width), Math.min(1, 528 / width))
    rows.forEach((str, i) => {
      const y = (i - (rows.length - 1) / 2) * 51
      c.lineWidth = 6
      c.lineJoin = 'round'
      c.strokeStyle = '#01101bce'
      c.strokeText(str, 0, y)
      c.fillStyle =
        /ninguém|Mary\sCeleste|único bote|anotação|Santa\sMaria|nove dias|notícia|Nenhuma|1872|25 de novembro/i.test(
          str,
        )
          ? '#ffd37a'
          : '#fffaf1'
      c.fillText(str, 0, y)
    })
    c.restore()
  }
  c.shadowBlur = 0
  c.fillStyle = 'rgba(1,6,11,' + fade(t, 52.95, 54.95) + ')'
  c.fillRect(0, 0, 720, 1280)
  if (t > 51) {
    c.globalAlpha = fade(t, 51, 51.7) * (1 - fade(t, 54.45, 54.95))
    c.fillStyle = '#ffefd7'
    c.font = 'bold 18px Menlo,monospace'
    c.fillText('VOZ  /  ELEVENLABS', 330, 1030)
  }
  c.restore()
}

export function film(w = 720, h = 1280) {
  const renderer = new T.WebGLRenderer({ preserveDrawingBuffer: true, antialias: false })
  renderer.setSize(w, h)
  renderer.toneMapping = T.ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.09
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = T.PCFShadowMap
  const glass = lens(renderer, w, h)
  const output = document.createElement('canvas')
  output.width = w
  output.height = h
  const c = output.getContext('2d')!
  const camera = new T.PerspectiveCamera(50, w / h, 0.05, 500)
  const ship = ocean()
  // Contorno explicativo do bote ausente. A posição é ilustrativa.
  const boat = new T.Group()
  const line = new T.LineBasicMaterial({ color: 0xffd899, transparent: true, depthWrite: false })
  function outline(points: T.Vector3[]) {
    boat.add(new T.Line(new T.BufferGeometry().setFromPoints(points), line))
  }
  for (const side of [-1, 1]) {
    for (const h of [0, 0.17, 0.34])
      outline(
        Array.from({ length: 61 }, (_, i) => {
          const x = i / 30 - 1
          return v(2.01 * x, 2.82 + h + 0.2 * x * x, side * (0.39 + h) * Math.sqrt(1 - x * x))
        }),
      )
  }
  for (let i = -3; i <= 3; i++) {
    const x = i / 4,
      z = 0.72 * Math.sqrt(1 - x * x)
    outline([
      v(2 * x, 3.16 + 0.2 * x * x, -z),
      v(2 * x, 2.76 + 0.2 * x * x, 0),
      v(2 * x, 3.16 + 0.2 * x * x, z),
    ])
  }
  ship.anchor!.add(boat)
  const sets = { sea: ship, hold: hold(), chart: chart() }
  const bounds = [v(-14, 0, 0), v(19, 4.38, 0), v(5, 19, 0), v(-5, 19, 0), v(4, -0.5, 3)]
  function frame(n: number, text = true, effects: Partial<Treatment> = {}) {
    const look = { ...documentary, ...effects }
    const { shot, index, end } = shotAt(n / fps)
    const set = sets[shot.set]
    const sun =
      shot.set === 'sea' ? v(-0.46, shot.time === 'dusk' ? 0.135 : 0.26, -0.89).normalize() : undefined
    if (shot.set === 'sea')
      ship.style({ time: shot.time ?? 'night', weather: shot.weather ?? 'clear', decor: 'original' })
    const start = Math.ceil(shot.start * fps),
      last = Math.ceil(end * fps) - 1
    for (const [i, f] of exposure(n, start, last, look).entries()) {
      const t = f / fps
      boat.visible = index === 5
      line.opacity = fade(t, 18.65, 19) * (1 - fade(t, 20.32, 21.25)) * 0.94
      set.animate(t)
      frameCamera(
        camera,
        shot.move,
        (t - shot.start) / (end - shot.start),
        t,
        ship.anchor,
        shot.fit
          ? {
              platform: 'shorts',
              points: bounds.map(p => ship.anchor!.localToWorld(p.clone())),
              offset: [0, 0.02],
            }
          : undefined,
      )
      glass.sample(set.scene, camera, i, look)
    }
    glass.finish(camera, look, shot.aperture ?? 0, sun)
    c.drawImage(renderer.domElement, 0, 0)
    if (text) overlay(c, n / fps, index)
    return output.toDataURL('image/jpeg', 0.957)
  }
  return {
    frame,
    dispose() {
      glass.dispose()
      Object.values(sets).forEach(set => dispose(set.scene))
      renderer.dispose()
    },
  }
}
