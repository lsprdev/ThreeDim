import * as T from 'three'

export type Look = {
  time: 'night' | 'day' | 'dusk'
  weather: 'clear' | 'mist' | 'rain'
  decor: 'original' | 'warm' | 'cool'
}
export const original: Look = { time: 'night', weather: 'clear', decor: 'original' }

// Um único lote de gotas distribuído no exterior. O instante é absoluto para permitir avanço por quadro.
function rainfall(parent: T.Object3D, center: T.Vector3, extent: T.Vector3, count: number) {
  const points = new Float32Array(count * 6)
  let seed = 811
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  for (let i = 0; i < points.length; i += 6) {
    const x = (rand() - 0.5) * extent.x,
      y = rand() * extent.y,
      z = (rand() - 0.5) * extent.z
    points.set([x, y, z, x + 0.025, y, z], i)
  }
  const geometry = new T.BufferGeometry()
  geometry.setAttribute('position', new T.BufferAttribute(points, 3))
  const clock = { value: 0 }
  const lines = new T.LineSegments(
    geometry,
    new T.ShaderMaterial({
      uniforms: { clock, height: { value: extent.y } },
      transparent: true,
      depthWrite: false,
      vertexShader: `
      uniform float clock, height;
      varying float alpha;
      void main(){
        vec3 p=position;
        float tail = float(gl_VertexID % 2);
        float t=mod(clock, 8.);
        float offset=tail*(.15+.09*fract(abs(position.z)*41.));
        p.y=mod(position.y - t*height*.75,height)+offset;
        p.x+=.14*p.y;
        vec4 view=modelViewMatrix*vec4(p,1.);
        alpha=(.07+.19*tail)*smoothstep(0.,1.,-view.z);
        gl_Position=projectionMatrix*view;
      }`,
      fragmentShader: `varying float alpha; void main(){gl_FragColor=vec4(.79,.90,1.,alpha);}`,
    }),
  )
  lines.position.copy(center)
  lines.frustumCulled = false
  parent.add(lines)
  return { lines, clock }
}

export function atmosphere(scene: T.Scene, ambient: T.HemisphereLight, key: T.DirectionalLight) {
  const fog = scene.fog as T.FogExp2,
    base = fog.color.clone(),
    density = fog.density
  const paints: { mat: T.MeshStandardMaterial; colors: T.Color[] }[] = []
  const panes: { mat: T.MeshBasicMaterial; color: T.Color }[] = []
  let lamp = 0,
    current = { ...original }
  let rain: (ReturnType<typeof rainfall> & { indoors: boolean }) | undefined
  const timeColors = { night: base, day: new T.Color('#a9d9eb'), dusk: new T.Color('#df986b') }
  function update() {
    const { time, weather, decor } = current
    const day = time === 'day',
      sunset = time === 'dusk',
      mist = weather === 'mist',
      wet = weather === 'rain'
    const overcast = mist || wet
    fog.color.copy(timeColors[time])
    if (overcast) fog.color.lerp(new T.Color(wet ? '#617590' : '#a1b5bc'), mist ? 0.65 : 0.45)
    const indoors = rain?.indoors
    const cloud = indoors ? 1.13 : 2.55
    const drizzle = indoors ? 0.91 : 1.52
    fog.density = density * (mist ? cloud : wet ? drizzle : day ? 0.68 : 1)
    ;(scene.background as T.Color).copy(fog.color)
    ambient.color.set(day ? '#d6eaff' : sunset ? '#ffbf99' : '#adccff')
    ambient.intensity = [0.92, 1.24, 1.7][lamp] * (day ? 2.12 : sunset ? 1.49 : 1) * (wet ? 0.76 : 1)
    key.color.set(['#92c7ff', '#669dff', '#ffe1ae'][lamp])
    if (day || sunset) key.color.lerp(new T.Color(day ? '#fff6da' : '#ff7e38'), 0.72)
    key.intensity = [1.25, 1.94, 2.15][lamp] * (day ? 2.15 : sunset ? 1.6 : 1) * (overcast ? 0.48 : 1)
    for (const { mat, colors } of paints)
      mat.color.copy(colors[decor === 'original' ? 0 : decor === 'warm' ? 1 : 2])
    for (const { mat, color } of panes)
      mat.color.copy(color).lerp(fog.color, day ? 0.83 : sunset ? 0.48 : overcast ? 0.32 : 0)
    if (rain) rain.lines.visible = wet
  }
  update()
  return {
    scene,
    lighting(index: number) {
      lamp = index
      update()
    },
    style(look: Look) {
      current = { ...look }
      update()
    },
    animate(t: number) {
      if (rain) rain.clock.value = t
    },
    accent(mat: T.MeshStandardMaterial, warm: string, cool: string) {
      paints.push({ mat, colors: [mat.color.clone(), new T.Color(warm), new T.Color(cool)] })
      return mat
    },
    windowLight(mat: T.MeshBasicMaterial) {
      panes.push({ mat, color: mat.color.clone() })
      return mat
    },
    rainZone(parent: T.Object3D, center: T.Vector3, extent: T.Vector3, count = 1200, indoors = false) {
      rain = { ...rainfall(parent, center, extent, count), indoors }
      rain.lines.visible = current.weather === 'rain'
    },
  }
}
