import * as T from 'three'
import { v } from '../../engine/animation/motion.ts'
import { box, drum, mesh, paint, group, rod } from '../../engine/shapes.ts'
import { grain, light, shade, random } from '../../library/environments/kit.ts'
import { barrel, lantern } from '../../library/objects/brigantine.ts'

function interior() {
  const scene = new T.Scene()
  scene.background = new T.Color('#081726')
  scene.fog = new T.FogExp2('#102437', 0.16)
  scene.add(new T.HemisphereLight('#9dcffd', '#ff9873', 0.38))
  const light = new T.DirectionalLight('#79d6ff', 1.46)
  light.position.set(2, 3, -2)
  scene.add(light)
  return scene
}
export function hold() {
  const scene = interior(),
    oak = grain('#754734', true),
    copper = paint('#b85a26', 0.38, 0.47),
    steel = paint('#627885', 0.35, 0.48)
  box(scene, oak, 0, 1.4, -2.22, 8, 5, 0.17)
  for (const side of [-1, 1]) {
    box(scene, oak, 3 * side, 1.4, 0, 0.22, 5, 6)
    for (let j = -2; j <= 3; j++) {
      box(scene, oak, side * 2.76, 1.43, j, 0.28, 3.6, 0.18)
      barrel(scene, side * (1.58 + 0.25 * Math.cos(j)), 0.017, j * 0.783)
    }
    for (let i = 0; i < 3; i++) barrel(scene, side * (i * 0.78 + 0.42), 0, -1.64)
  }
  for (let i = -3; i <= 3; i++) box(scene, oak, i, 1.2, -2.06, 0.16, 3.4, 0.21)
  const water = mesh(scene, new T.PlaneGeometry(8, 7, 100, 66), paint('#0e3444', 0.18, 0.19), 0, 0.18)
  water.rotation.x = -Math.PI / 2
  const coords = water.geometry.attributes.position
  box(scene, oak, 0, 0.47, 0, 1.65, 0.19, 1.29, 0.03)
  for (const s of [-1, 1]) box(scene, oak, s * 0.65, 0.21, 0, 0.19, 0.42, 0.89)
  lantern(scene, -0.56, 0.57, -0.31)
  light(scene, '#53bbff', 5.5, 0.82, 1.8, -1.09, 5.3)
  light(scene, '#ee7738', 0.7, 0.75, 1.27, 0.91, 2.15)
  const tube = group(scene, 0.32, 0.57, -0.14)
  drum(tube, copper, 0, 0.25, 0, 0.117, 0.5)
  for (const y of [0.04, 0.47]) {
    drum(tube, steel, 0, y, 0, 0.158, 0.054)
    for (let i = 0; i < 8; i++)
      drum(tube, steel, Math.sin(i * 0.785) * 0.135, y + 0.04, Math.cos(i * 0.785) * 0.135, 0.014, 0.031)
  }
  drum(tube, '#100e10', 0, 0.504, 0, 0.096, 0.014)
  rod(tube, copper, v(0, 0.28, 0), v(-0.265, 0.28, 0), 0.057)
  const piece = group(scene, -0.125, 0.675, 0.24)
  piece.rotation.z = 1.57
  piece.rotation.order = 'YXZ'
  piece.rotation.y = 0.38
  drum(piece, steel, 0, 0, 0, 0.034, 0.68)
  for (const y of [-0.23, -0.19, 0.32]) drum(piece, copper, 0, y, 0, 0.102, 0.037)
  for (let j = 0; j < 3; j++)
    mesh(
      scene,
      new T.TorusGeometry(0.054, 0.009, 9, 24),
      steel,
      0.34 + j * 0.046,
      0.578,
      0.24 + j * 0.109,
    ).rotation.x = 1.57
  shade(scene, 0.06, 0, 1.86, 1.46, 0.568)
  return {
    scene,
    animate(t: number) {
      for (let i = 0; i < coords.count; i++)
        coords.setZ(
          i,
          0.039 * Math.sin(t * 3 + coords.getX(i) * 4) + 0.018 * Math.sin(t * 5 + coords.getY(i) * 11),
        )
      coords.needsUpdate = true
      water.geometry.computeVertexNormals()
    },
  }
}

// Carta esquemática e lousa em português. Não reproduzem os documentos de bordo.
function page(w: number, h: number, draw: (ctx: CanvasRenderingContext2D) => void) {
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  const c = canvas.getContext('2d')!
  draw(c)
  const rand = random(5),
    image = c.getImageData(0, 0, w, h)
  for (let i = 0; i < image.data.length; i += 4) {
    const n = rand() * 22 - 11
    for (let k = 0; k < 3; k++) image.data[i + k] += n
  }
  c.putImageData(image, 0, 0)
  const map = new T.CanvasTexture(canvas)
  map.colorSpace = T.SRGBColorSpace
  map.anisotropy = 8
  return new T.MeshStandardMaterial({ map, roughness: 0.88 })
}
export function chart() {
  const scene = interior(),
    oak = grain('#753e25', true),
    brass = paint('#cf9b58', 0.32, 0.48)
  box(scene, oak, 0, -0.064, 0, 6, 0.12, 4)
  light(scene, '#9ed5ff', 0.45, 0.49, 0.48, 0.29, 2.5)
  const paper = page(1600, 1200, c => {
    c.fillStyle = '#e5c898'
    c.fillRect(0, 0, 1600, 1200)
    c.strokeStyle = '#826747'
    c.lineWidth = 1.25
    c.beginPath()
    for (let j = 0; j < 20; j++) {
      c.moveTo(j * 92, 0)
      c.lineTo(j * 92, 1200)
      c.moveTo(0, j * 92)
      c.lineTo(1600, j * 92)
    }
    c.stroke()
    c.fillStyle = '#71492e'
    c.font = 'italic 43px Georgia,serif'
    c.fillText('A T L Â N T I C O', 858, 231)
    c.font = '35px Georgia,serif'
    c.fillText('A Ç O R E S', 914, 502)
    const island = new Path2D(
      'M1022 651 1047 644 1057 625 1098 630 1131 607 1182 618 1199 652 1182 682 1156 682 1146 711 1112 703 1092 683 1050 692 1021 683 Z',
    )
    c.fillStyle = '#6c7451'
    c.fill(island)
    c.lineWidth = 3
    c.stroke(island)
    c.font = 'bold 32px Georgia,serif'
    c.fillStyle = '#492d21'
    c.fillText('Santa Maria', 1007, 771)
    c.lineWidth = 4
    c.strokeStyle = '#9c3316'
    c.setLineDash([13, 12])
    c.beginPath()
    c.moveTo(0, 367)
    c.quadraticCurveTo(577, 201, 1242, 587)
    c.stroke()
    c.setLineDash([])
    c.beginPath()
    c.arc(1242, 587, 22, 0, Math.PI * 2)
    c.stroke()
    c.lineWidth = 3
    c.strokeStyle = '#826747'
    c.strokeRect(18, 18, 1564, 1164)
  })
  box(scene, paper, 0, 0, 0, 0.94, 0.009, 0.705)
  const slate = group(scene, -0.129, 0.015, -0.058)
  slate.rotation.y = 0.1
  box(slate, oak, 0, 0.004, 0, 0.309, 0.022, 0.396, 0.008)
  const chalk = page(650, 860, c => {
    c.fillStyle = '#1a2b2c'
    c.fillRect(0, 0, 650, 860)
    c.strokeStyle = '#a29272'
    c.lineWidth = 3
    c.strokeRect(20, 20, 610, 820)
    c.textAlign = 'center'
    c.fillStyle = '#d3c29f'
    c.font = '28px Georgia,serif'
    c.fillText('M A R Y   C E L E S T E', 325, 117)
    c.fillStyle = '#f3ead4'
    c.font = 'italic 177px Georgia,serif'
    c.fillText('25', 325, 365)
    c.font = 'bold 45px Georgia,serif'
    c.fillText('NOVEMBRO', 325, 448)
    c.font = 'italic 56px Georgia,serif'
    c.fillText('1872', 325, 530)
    c.fillRect(99, 610, 452, 2)
    c.font = 'italic 52px Georgia,serif'
    c.fillText('Santa Maria', 325, 719)
  })
  box(slate, chalk, 0, 0.017, 0, 0.282, 0.005, 0.364)
  const compass = group(scene, 0.047, 0.018, 0.173)
  drum(compass, brass, 0, 0.013, 0, 0.084, 0.032)
  const rose = page(400, 400, c => {
    c.fillStyle = '#f6e4c6'
    c.fillRect(0, 0, 400, 400)
    c.translate(200, 200)
    c.strokeStyle = '#2a2423'
    c.fillStyle = '#2a2423'
    c.lineWidth = 3
    c.font = 'bold 36px Georgia,serif'
    c.textAlign = 'center'
    for (let j = 0; j < 64; j++) {
      c.fillRect(-2, 155, 4, j % 4 ? 9 : 26)
      if (j % 16 === 0) c.fillText('NESO'[j / 16], 0, -112)
      c.rotate(Math.PI / 32)
    }
    c.beginPath()
    c.arc(0, 0, 108, 0, 2 * Math.PI)
    c.stroke()
    for (let j = 0; j < 8; j++) {
      c.beginPath()
      c.moveTo(-13, 0)
      c.lineTo(0, -105)
      c.lineTo(13, 0)
      c.fill()
      c.rotate(Math.PI / 4)
    }
  })
  drum(compass, rose, 0, 0.032, 0, 0.071, 0.004)
  mesh(compass, new T.TorusGeometry(0.076, 0.007, 11, 64), brass, 0, 0.034).rotation.x = 1.57
  const needle = group(compass, 0, 0.036, 0)
  box(needle, '#a51411', 0, 0, -0.033, 0.009, 0.003, 0.064)
  box(needle, brass, 0, 0, 0.033, 0.009, 0.003, 0.064)
  drum(needle, brass, 0, 0, 0, 0.008, 0.008)
  const lamp = group(scene, -0.433, 0.003, -0.286)
  lamp.scale.setScalar(0.42)
  lantern(lamp, 0, 0, 0)
  rod(scene, brass, v(0.115, 0.014, -0.26), v(0.37, 0.014, -0.14), 0.009)
  shade(scene, 0.047, 0.173, 0.24, 0.24, 0.007)
  return {
    scene,
    animate(t: number) {
      needle.rotation.y = 0.54 + 0.23 * Math.sin(t * 2.04)
    },
  }
}
