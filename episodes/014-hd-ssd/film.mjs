import * as T from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { luz, reflexo } from './luz.mjs'
import { grafismo } from './arte.mjs'
const { sin, cos, PI, atan2, hypot } = Math,
  rad = PI / 180,
  tau = 2 * PI
const lim = (x) => Math.max(0, Math.min(1, x)),
  ease = (x) => lim(x) ** 2 * (3 - 2 * lim(x))
const lerp = (a, b, p) => a + (b - a) * p
const V = (...a) => new T.Vector3(...a)
export async function film(w, h) {
  const ed = await (await fetch('/edicao.json')).json()
  const blocos = new Uint8Array(await (await fetch('/misterio.pgm')).arrayBuffer())
  const foto = blocos.subarray(16)
  if (foto.length !== 960000 || foto[207 * 1200 + 252] !== 214)
    throw Error('O arquivo ou o pixel da demonstração mudou')
  const scene = new T.Scene(),
    cam = new T.PerspectiveCamera(31, w / h, 0.1, 4000)
  cam.up.set(0, 0, 1)
  const luzes = luz(scene, cam, w, h)
  const arte = grafismo(w, h, foto, ed)
  const loader = new GLTFLoader()
  const [hd0, ssd0, hist, det] = await Promise.all(
    ['HD', 'SSD', 'Historia', 'Detalhes'].map(
      async (n) => (await loader.loadAsync('/' + n + '.glb')).scene,
    ),
  )
  const pool = new Map()
  function wrap(mesh) {
    const root = new T.Group(),
      units = new T.Group()
    units.rotation.x = PI * 0.5
    units.scale.setScalar(1000)
    units.add(mesh)
    root.add(units)
    scene.add(root)
    return root
  }
  const hd = wrap(hd0),
    ssd = wrap(ssd0)
  function obj(n) {
    const x =
      hd0.getObjectByName(n) || ssd0.getObjectByName(n) || hist.getObjectByName(n) || det.getObjectByName(n)
    if (!x) throw Error(n)
    return x
  }
  function usar(n, idx = 0) {
    const key = n + ':' + idx
    if (!pool.has(key)) {
      const c = obj(n).clone()
      c.position.set(0, 0, 0)
      pool.set(key, wrap(c))
    }
    const o = pool.get(key)
    o.visible = true
    o.scale.setScalar(1)
    o.rotation.set(0, 0, 0)
    o.position.set(0, 0, 0)
    return o
  }
  const base = {}
  for (const n of ['Atuador', 'Tampa', 'Fixadores', 'Ima', 'Elpis', 'NAND1', 'NAND2', 'DRAM']) {
    const o = obj(n)
    base[n] = o.position.clone()
  }
  const aniso = []
  const originais = new Set()
  hd0.traverse((o) => {
    if (o.isMesh && o.material.name === 'Midia' && !originais.has(o.material)) {
      originais.add(o.material)
      aniso.push(reflexo(o.material))
    }
  })
  const times = Object.fromEntries(ed.planos.map((p) => [p.id, p.frame / 30]))
  const point = (o, x, y, z) => {
    const v = o.localToWorld(V(x, y, z)).project(cam)
    return [(1 + v.x) * 540, (1 - v.y) * 960, v.z]
  }
  const fov = 2 * Math.tan((cam.fov * rad) / 2) * cam.aspect
  function draw(n) {
    const i = ed.planos.findLastIndex((p) => n >= p.frame),
      p = ed.planos[i],
      id = p.id
    const t = n / 30,
      dt = (n - p.frame) / 30,
      frac = (n - p.frame) / ((ed.planos[i + 1]?.frame ?? ed.quadros) - p.frame),
      u = frac * 0.54 + 0.46 * ease(frac)
    const range = (a, b) => ease((t - times[a]) / (times[b] - times[a]))
    const entre = (a, b) => t >= times[a] && t < times[b]
    const para = (a, b) => ease((frac - a) / (b - a))
    hd.visible = ssd.visible = false
    for (const o of pool.values()) o.visible = false
    for (const o of [hd, ssd]) {
      o.position.set(0, 0, 0)
      o.rotation.set(0, 0, 0)
      o.scale.setScalar(1)
    }
    for (const k in base) {
      const o = obj(k)
      o.position.copy(base[k])
      o.visible = true
    }
    let distancia,
      iris = 9,
      angulo = 43,
      rotor = 0,
      head,
      raio,
      theta,
      hot,
      nivel = 0,
      byte = []
    const camera = (a, b = a, r = u) => {
      const [x, y, z, width, incl, dir] = a.map((v, k) => lerp(v, b[k], r))
      const dist = width / fov,
        az = dir * rad,
        el = incl * rad
      distancia = dist
      cam.position.set(x + dist * sin(el) * sin(az), y - dist * sin(el) * cos(az), z + dist * cos(el))
      cam.near = dist * 0.093
      cam.far = dist * 4.9
      cam.lookAt(x, y, z)
      cam.updateProjectionMatrix()
      cam.updateMatrixWorld()
    }
    function par(m) {
      hd.visible = ssd.visible = true
      hd.scale.setScalar(0.47)
      hd.position.set(-3, 18.9, 0)
      hd.rotation.set(-0.05, 0.05, -0.29 + 0.135 * m)
      ssd.position.set(-1, -31.2, 9)
      ssd.rotation.set(0.12, -0.08, -1.39 - 0.12 * m)
      angulo = 43 + 10 * sin(6 * t)
      camera([0, -5, 4, 112, 21, -3], [0, -5, 7, 103, 11, 4], m)
    }
    function hdReal() {
      hd.visible = true
      const busca = (x) => Math.sin(3.2 * x + sin(8.4 * x)) * 0.64 + 0.36 * sin(13.7 * x)
      angulo = 45 + 14 * busca(t)
      if (entre('busca', 'campo')) angulo = lerp(27, 46, ease(dt / 1.36))
      if (entre('voo', 'passou')) angulo = entre('voo', 'perde') ? 46 : lerp(31, 43, u)
      if (entre('passou', 'jogo')) angulo = lerp(43, 46, ease((t - times.passou) * 4))
      if (id === 'abrir' || id === 'prato') {
        const muda = ease(frac * 1.78)
        for (const k of ['Tampa', 'Fixadores']) {
          const o = obj(k),
            k1 = k === 'Tampa' ? muda : ease(frac * 3.29)
          o.visible = k1 < 0.99
          o.position.y += 0.054 * k1
          o.position.x -= 0.164 * k1
        }
        camera([12, 3, 11, 134, 42, -31], [0, 8, 13, 113, 18, -8])
      } else if (id === 'eixo') camera([0, 21, 15, 52, 48, -19], [0, 21, 15, 36, 59, 13])
      else if (id === 'rpm') camera([0, 21, 14, 104, 19, 12], [0, 21, 14, 57, 47, -28])
      else if (id === 'busca') camera([0, 1, 14, 111, 27, 12], [5, -7, 15, 83, 13, -21])
      else if (id === 'voo')
        camera([19.51, -2.31, 14.46, 9.4, 77, 30], [19.84, -1.98, 14.33, 5.63, 83.75, 58])
      else if (id === 'perde') camera([22, -4.1, 14, 34, 51, -16], [15, 2, 14, 53, 21, -6])
      else if (entre('passou', 'campo'))
        camera([6, 8, 14, 71, 18, -5], [0, 19, 14, 94, 5, 5], range('passou', 'campo'))
      else if (id === 'campo') camera([20, -1.93, 14.21, 10.3, 62, 40], [19.8, -2.06, 14.23, 5.9, 73, 63])
      else if (id === 'decodifica') camera([19.8, -2.24, 14, 34, 51, -16], [11, 4, 13, 75, 32, -1])
      else if (id === 'relogio') camera([0, 20, 14, 103, 4, 1], [0, 20, 14, 88, 15, 14])
      else if (id === 'saltos') camera([16, -4, 15, 46, 47, -32], [12, -6, 15, 52, 42, 24])
      else if (id === 'retira') {
        const k = para(0.05, 0.91)
        for (const s of ['Atuador', 'Ima']) {
          obj(s).position.y += k * 0.052
          obj(s).position.x -= k * 0.143
        }
        camera([0, -6, 14, 99, 28, 14], [0, 8, 14, 108, 38, 5])
      } else camera([0, 12, 14, 122, 15, -16], [0, 8, 14, 105, 34, 13])
    }
    function ssdReal() {
      ssd.visible = true
      const lift = (k, d) => (obj(k).position.y += d / 1000)
      if (id === 'mudo') camera([-2, 12, 1, 62, 49, -31], [1, 0, 1, 73, 28, -12])
      else if (id === 'motor') camera([0, -2, 1, 67, 22, 18], [0, -17, 1, 34, 56, 32])
      else if (id === 'placa') camera([0, 8, 1, 57, 52, 21], [0, -5, 1, 65, 23, -14])
      else if (id === 'entrada') camera([0, -35, 1, 24, 58, -10], [0, -22, 1, 26, 41, 12])
      else if (id === 'controle') {
        lift('Elpis', 1.81 * sin(PI * u))
        camera([0, -14, 2, 35, 47, 19], [0, -11, 1, 36, 19, -11])
      } else if (id === 'mapa') camera([-0.8, 4.5, 1, 57, 24, -9], [0, 8, 1, 55, 24, 11])
      else if (id === 'mergulho') camera([0, 11, 1, 42, 28, 12], [1, 18.5, 1.7, 1.1, 6, -1], u * u)
      else if (id === 'canais') camera([0, 16, 2, 44, 41, -18], [0, 4, 1, 62, 28, -4])
      else if (id === 'saida') camera([0, -8, 1, 40, 29, 20], [0, -25, 1, 33, 55, -40])
      else camera([0, -3, 1, 63, 16, -16], [0, 0, 1, 66, 24, 12])
    }
    if (id === 'duelo' || id === 'par' || id === 'corrida' || id === 'fim') par(id === 'fim' ? 1 - u : u)
    else if (['abrir', 'eixo', 'contraste'].includes(id) || entre('prato', 'ram')) hdReal()
    else if (
      ['motor', 'mudo', 'quieto'].includes(id) ||
      entre('placa', 'camadas') ||
      entre('canais', 'corrida')
    )
      ssdReal()
    else {
      camera([0, 0, 0, 94, 10, 0])
    }
    if (id === 'ano' || id === 'pilha' || id === 'elevador' || id === 'ramac' || id === 'piada') {
      usar('Gabinete')
      const desloc = id === 'ano' ? para(0, 0.86) : 1
      for (let j = 0; j < 50; j++) {
        const d = usar('DiscoAntigo', j)
        const a = id === 'pilha' ? para(j * 0.014, j * 0.014 + 0.22) : 1
        const raio1 = id === 'ano' ? ease((desloc - j / 67) * 5) : 1
        d.visible = raio1 > 0.005
        d.scale.setScalar(Math.max(raio1, 0.0001))
        d.position.set(-21, 0, 33 + j * 1.88)
        d.rotation.z = -t * 2.71
        if (id === 'pilha') d.scale.z = 0.95 + 0.43 * (1 - a)
      }
      const pz = id === 'elevador' ? lerp(59.32, 91.28, ease(frac * 1.9)) : id === 'ramac' ? 91.28 : 59.32
      const cx = id === 'elevador' ? lerp(60, 34, para(0.48, 0.81)) : id === 'ramac' ? 34 : 60
      usar('Carro').position.set(45, 0, pz)
      usar('Garra').position.set(cx, 0, pz)
      if (id === 'ano') camera([-12, 0, 77, 204, 72, 24], [-21, 0, 74, 123, 83, 11])
      if (id === 'pilha') camera([-19, -12, 37, 97, 80, -15], [-19, -12, 111, 91, 75, 12])
      if (id === 'elevador') camera([28, -4, pz, 86, 83, -5], [20, -4, pz, 63, 88, 4])
      if (id === 'ramac' || id === 'piada') camera([0, 0, 76, 194, 74, -13], [0, 0, 78, 179, 78, 8])
    }
    if (id === 'fita') {
      usar('Deck')
      for (let j = 0; j < 2; j++) {
        const x = usar('Bobina', j)
        x.position.set(j ? 35 : -35, 2, 0)
        x.rotation.z = dt * (j ? 3.2 : 4.52)
      }
      camera([-26, -7, 6, 96, 49, 12], [6, -4, 7, 169, 24, -9])
    }
    if (id === 'ram') {
      usar('PlacaRAM')
      usar('Superficie')
      usar('Bateria').position.z = 10 * (1 - ease(frac * 1.96))
      camera([-3, 0, 4, 123, 33, -14], [13, 32, 4, 63, 49, 15])
    }
    if (id === 'flash' || id === 'prototipo' || id === 'ponte') {
      const flash = usar('FlashAntiga'),
        x = usar('ComandoAntigo')
      const k = id === 'prototipo' ? para(0.06, 0.89) : 1
      flash.position.set(0, id === 'flash' ? 0 : 22, -2)
      flash.rotation.z = 0.11 * cos(1.9 * t)
      x.visible = id !== 'flash'
      x.scale.setScalar(1.06)
      x.position.set(0, -28, -1 - (1 - k) * 58)
      if (id === 'flash') camera([0, 0, 1, 82, 34, 26], [0, 0, 1, 49, 15, -11])
      else if (id === 'ponte') camera([0, 0, 1, 82, 11, -4], [0, -22, 2, 56, 33, 19])
      else camera([0, 0, 1, 116, 40, -15], [0, 0, 1, 82, 11, -4])
    }
    if (id === 'nand' || id === 'energia') {
      usar('Planar')
      for (let k = 0; k < 7; k++) {
        const o = usar('CargaPlana', k)
        o.position.set((k - 3) * 6, -20.061, 3.31)
        o.visible = k % 3 !== 0 && (id === 'energia' || dt > k * 0.26)
      }
      if (id === 'nand') camera([0, 0, 2, 71, 36, 22], [0, -12, 3, 39, 64, -4])
      else camera([0, -12, 3, 39, 64, -4], [0, -17, 3, 23, 78, -1])
    }
    if (['camadas', 'celula', 'conduz', 'faixas', 'bits', 'paralelo'].includes(id)) {
      const matriz = ['camadas', 'paralelo'].includes(id)
      if (matriz) {
        const k = id === 'camadas' ? 1 - u : u
        for (let j = 0; j < 14; j++) {
          const s = usar('Fatia', j)
          s.position.z = (j - 6.5) * (0.94 + 0.62 * k)
          s.position.x = -j * 0.059
          s.rotation.z = 0.02 * (j - 6.5) * k
          s.scale.setScalar(1 - 0.009 * j)
        }
        for (let j = 0; j < 42; j++) {
          const s = usar('Canal', j)
          s.position.set(((j % 7) - 3) * 2.34, (Math.floor(j / 7) - 2.5) * 2.52, 0)
          s.scale.set(0.76, 0.76, 1.095)
          if (id === 'paralelo') {
            const a = usar('Pulso', j)
            a.position.set(s.position.x, s.position.y, 11.18 + ((6 * dt + 0.43 * j) % 4))
            a.scale.setScalar(0.93)
          }
        }
        if (id === 'camadas') camera([0, 0, 1, 36, 55, 32], [1, -4, 3, 20, 73, -7])
        else camera([0, -4, 4, 24, 77, 0], [0, 0, 3, 41, 20, 39])
      } else {
        const n = 1
        for (let k = 0; k < n; k++) {
          const x = (k - (n - 1) / 2) * 3.28
          const c = usar('Canal', k)
          c.position.x = x
          for (let j = 0; j < 11; j++) {
            const item = j + 11 * k
            const a = usar('Porta', item),
              b = usar('Carga', item)
            a.position.set(x, 0, 1.55 * (j - 5))
            b.position.copy(a.position)
            b.visible = j === 5
            if (id === 'celula' || id === 'conduz' || id === 'bits' || id === 'faixas') {
              a.position.x += (j === 5 ? 0.24 : 0) * (id === 'celula' ? u : 1)
              if (j === 5) a.rotation.z = 0.16
            }
            if (id === 'conduz' || id === 'faixas') {
              const pul = usar('Pulso', item)
              pul.position.set(x + 0.77 * cos(3 * t), -0.77 * sin(3 * t), ((dt * 3 + j * 1.69) % 17) - 8)
              pul.scale.set(0.45, 0.45, 0.36)
              pul.visible = id !== 'conduz' || u > 0.44
            }
          }
        }
        if (id === 'celula') camera([0, 0, 0.31, 8.4, 65, 20], [0, 0, 0, 4.7, 76, 31])
        else if (id === 'conduz') camera([0, 0, 0, 4.7, 76, 31], [0, 0, 0, 5.3, 85, 12])
        else camera([0.88, 0, 0, 6.3, 84, 12], [0.88, 0, 0, 6, 80, 21])
        nivel = id === 'conduz' ? para(0.05, 0.82) : id === 'faixas' ? para(0.03, 0.87) : 1
      }
    }
    if (['oito', 'lembrar', 'valor'].includes(id)) {
      for (let j = 0; j < 8; j++) {
        const o = usar('Bit', j),
          k = id === 'valor' ? 1 : lim((frac - 0.055 * j) * 3.4)
        o.position.set((j - 3.5) * 8.94, 1.6 * sin(t * 2.5 + j * 0.69), -26 * (1 - ease(k)))
        o.rotation.x = -(1 - ease(k)) * 1.52
        byte.push(o)
      }
      camera([0, 0, 1, 105, 32, -6], [0, 0, 1, 92, 7, 1], id === 'valor' ? 1 : u)
    }

    if (hd.visible) {
      if (!['abrir', 'prato'].includes(id)) obj('Fixadores').visible = obj('Tampa').visible = false
      obj('Atuador').rotation.set(0, angulo * rad, 0)
      head = [-12 + 46 * cos(angulo * rad), -35 + 46 * sin(angulo * rad), 14.18]
      raio = hypot(head[0], head[1] - 21)
      theta = atan2(head[1] - 21, head[0])
      // Movimento desacelerado para impedir o efeito estroboscópico a 30 fps.
      rotor = -(t * 3.9 + 1.1 * sin(t * 0.91))
      const ref = atan2(-56 + 46 * sin(46 * rad), -12 + 46 * cos(46 * rad))
      if (id === 'perde') rotor = ref + 2.31 * (1 - u)
      if (id === 'passou') rotor = ref - 2.21 * u
      if (id === 'agora') rotor = ref - 2.21
      if (id === 'volta') rotor = ref - 2.21 - (tau - 2.21) * para(0.01, 0.91)
      if (id === 'decodifica') rotor = ref - 2.71 * u
      if (id === 'relogio') rotor = ref - tau * lim(frac / 0.79)

      obj('Rotor').rotation.y = rotor
      for (let v of aniso) v.value = rotor + 0.27 * sin(t * 0.67) + 0.4
    }
    const trilhas = [],
      add = (points, speed, color, largura, kind = '', index = 0) => {
        const traj = new T.CatmullRomCurve3(
          points.map((q) => V(...q)),
          false,
          'centripetal',
          0.5,
        )
        const pontos = traj.getSpacedPoints(48)
        const percorre = (k) => traj.getPointAt(lim(k))
        const fase = ((speed % 1) + 1) % 1
        const obj3d = usar('Pulso', 500 + trilhas.length),
          pos = percorre(fase)
        obj3d.position.copy(pos)
        obj3d.scale.setScalar(largura * 0.71)
        obj3d.quaternion.setFromUnitVectors(V(0, 0, 1), traj.getTangentAt(fase))
        trilhas.push({ path: pontos.map((q) => point(scene, q.x, q.y, q.z)), fase, color, kind, index })
      }
    const clean = '#7ef8f8',
      gold = '#ffb940',
      dados = '#fff08a'
    if (['mudo', 'entrada', 'controle', 'mapa', 'mergulho', 'canais', 'saida'].includes(id)) {
      const recebido = ['mudo', 'entrada', 'controle', 'mapa', 'mergulho'].includes(id)
      const ssdtempo = recebido ? t - times.entrada : t - times.canais
      if (['mudo', 'entrada', 'controle', 'saida'].includes(id)) {
        for (let k = 0; k < 5; k++) {
          const xx = 1.68 * (k - 2),
            points = [
              [xx * 1.4, -39.8, 0.51],
              [xx * 1.4, -35.1, 1.3],
              [xx, -31, 1.46],
              [xx, -28, 2.03],
              [xx * 0.84, -24, 2.2],
              [xx * 0.5, -20.48, 2.3],
            ]
          add(
            recebido ? points : points.reverse(),
            ssdtempo * 0.83 + k * 0.18,
            recebido ? clean : dados,
            0.83,
            !recebido && k === 2 ? 'resposta' : '',
            k,
          )
        }
      }
      if (!['entrada', 'controle'].includes(id)) {
        for (let j = 0; j < 2; j++)
          for (let k = 0; k < 3; k++) {
            const side = j === 0 ? -1 : 1,
              x = (8.61 + k * 0.68) * side
            const route = [
              [0, -20.48, 2.09],
              [5.5 * side, -17.61, 2.2],
              [x, -12, 1.7],
              [x, 1.47, 2.1],
              [x, 7, 2.1],
              [x, 12 + j * 15.19, 2.16],
              [side * 4, 15.28 + j * 15.19, 2.1],
              [0, 15.28 + j * 15.19, 2],
            ]
            add(
              recebido ? route : route.reverse(),
              ssdtempo * 0.62 + k * 0.22 - j * 0.12,
              recebido ? clean : dados,
              0.79,
              recebido ? 'pedido' : 'retorno',
              j * 3 + k,
            )
          }
      }
    }
    if (id === 'ponte') {
      for (let j = -2; j < 3; j++)
        add(
          [
            [j * 1.3, -25, 2],
            [j * 2.97, -14, 2],
            [j * 3.8, 9, 2],
          ],
          dt * 0.97 + 0.19 * j,
          clean,
          1.45,
        )
    }
    if (id === 'ram') {
      add(
        [
          [21, 45, 6],
          [19, 39, 6],
          [4, 36, 6],
          [0, 32, 5],
          [0, -22, 6],
        ],
        t * 0.53,
        gold,
        1.34,
      )
    }
    if (id === 'camadas' || id === 'paralelo') {
      for (let j = 0; j < 5; j++) {
        const z = (j - 2) * 2.09
        add(
          [
            [-11, -8.84, z],
            [-4, -9.36, z],
            [4, -9.27, z],
            [8.82, -9.17, z],
            [11.71, -5.5, z],
            [11.52, 2.63, z],
          ],
          dt * 0.55 + j * 0.09,
          j % 2 ? clean : dados,
          0.68,
          'canal',
          j,
        )
      }
    }
    if (entre('busca', 'jogo') && !['voo', 'campo'].includes(id)) {
      const x = -12 + 46 * cos(46 * rad),
        y = -35 + 46 * sin(46 * rad)
      const alvoR = hypot(x, y - 21),
        ref = atan2(y - 21, x)
      const rt = usar('Trilha')
      rt.position.set(0, 21, 14.048)
      rt.scale.setScalar(alvoR)
      if (id === 'busca' || id === 'decodifica') rt.scale.setScalar(raio)
      if (entre('perde', 'campo') || id === 'relogio' || id === 'decodifica') {
        const setor = usar('Setor')
        setor.position.set(0, 21, 14.089)
        setor.scale.setScalar(alvoR)
        setor.rotation.z = rotor
        hot = [alvoR * cos(rotor), 21 + alvoR * sin(rotor), 14.19]
      }
    }
    if (id === 'jogo' || id === 'saltos' || id === 'fila') {
      for (let j = 0; j < 18; j++) {
        const o = usar('Setor', j)
        const r = 20 + ((j * 7.51) % 25)
        o.position.set(0, 21, 14.087)
        o.scale.setScalar(r)
        o.rotation.z = rotor + j * 2.385
        o.visible = id !== 'jogo' || frac > j * 0.029
      }
    }
    if (id === 'campo') {
      for (let j = 0; j < 32; j++) {
        const a = theta + 0.233 - ((dt * 0.204 + j * 0.014) % 0.448)
        const o = usar('Dominio', j)
        o.position.set(raio * cos(a), 21 + raio * sin(a), 14.049)
        o.rotation.z = a + PI / 2
        if ((j * 13) % 11 < 6) o.scale.y = 0.68
      }
    }

    const layer = luzes(
      t,
      distancia,
      iris,
      entre('ano', 'prato') || entre('ram', 'placa') || id === 'piada',
    )
    return arte({
      layer,
      hd,
      ssd,
      id,
      dt,
      frac,
      u,
      p,
      i,
      t,
      n,
      point,
      raio,
      theta,
      head,
      hot,
      byte,
      nivel,
      times,
      trilhas,
      carga: point(scene, 0.46, -0.63, 0),
    })
  }
  return draw
}
