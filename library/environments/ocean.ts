import * as T from 'three'
import { v } from '../../engine/animation/motion.ts'
import { paint } from '../../engine/shapes.ts'
import type { Look } from '../../engine/lighting/atmosphere.ts'
import { brigantine, deckY, railZ } from '../objects/brigantine.ts'
import { sea, waterLevel } from './sea.ts'
import { environment, type Environment } from './kit.ts'

export function ocean(): Environment {
  const base = environment('#6993ad', 0.006, v(-12, 24, -16), 19)
  const { scene } = base
  const water = sea(scene)
  const { ship, wheel, wind } = brigantine(base.accent(paint('#26474c'), '#ae4e21', '#22508c'))
  scene.add(ship)
  base.rainZone(scene, v(-4, 0, 0), v(65, 25, 66), 9300)
  function style(look: Look) {
    base.style(look)
    water.style(look)
    const fog = scene.fog as T.FogExp2
    if (look.weather === 'mist') fog.density = 0.012
  }
  style({ time: 'night', weather: 'clear', decor: 'original' })
  return {
    ...base,
    anchor: ship,
    style,
    animate(t: number) {
      base.animate(t)
      water.animate(t)
      wind(t)
      const x = 0.38 * Math.sin(0.45 * t)
      ship.position.set(
        x,
        (waterLevel(x, 0, t) + waterLevel(x + 5, 0, t) + waterLevel(x - 5, 0, t)) * 0.23,
        0,
      )
      ship.rotation.z = (waterLevel(x + 8, 0, t) - waterLevel(x - 8, 0, t)) / 21
      ship.rotation.x = (waterLevel(x, -3, t) - waterLevel(x, 3, t)) / 9
      wheel.rotation.z = 0.1 * Math.sin(t * 1.32)
      ship.updateMatrixWorld()
    },
    cameraBounds: new T.Box3(v(-74, 0.65, -74), v(74, 55, 74)),
    views: [
      { label: 'O veleiro', eye: v(39, 7, 38), target: v(3.8, 7.4, 0), fov: 42, portrait: 73 },
      { label: 'Timão', eye: v(-11.68, 3.82, 1.28), target: v(-9.4, 3.22, 0), fov: 50, portrait: 68 },
      { label: 'Convés', eye: v(-4.16, 4.08, 1.27), target: v(1.05, 2.97, 0.4), fov: 55, portrait: 75 },
    ],
    path: [v(-3, deckY, 1.64), v(3.1, deckY, 1.64)],
    contacts: {
      Convés: v(-1, deckY, 1.64),
      Amurada: v(0, deckY + 0.96, railZ(0)),
      Timão: v(-9.4, deckY + 1.04 + 0.62, 0),
      Escotilha: v(0, 2.704, 0),
    },
  }
}
