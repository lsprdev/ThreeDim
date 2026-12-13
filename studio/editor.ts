import * as T from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import { TransformControls } from 'three/addons/controls/TransformControls.js'
import type { Document, Scene } from './local.ts'
import { wardrobe, type Item } from '../library/catalog.ts'
import { costumeControls } from './wardrobe.ts'
import { stage, transform, createRenderer, type View } from './scene.ts'
import { importer } from './import.ts'
import { bodyFraming, frameObject } from '../engine/animation/parts.ts'
import { dispose } from '../engine/shapes.ts'

const $ = <E extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as E
const input = (id: string) => $<HTMLInputElement>(id)
const button = (id: string) => $<HTMLButtonElement>(id)
const catalog = $<HTMLDialogElement>('catalog'),
  conflict = $<HTMLDialogElement>('conflict')
function status(text: string, error = false) {
  $('state').textContent = text
  $('state').classList.toggle('error', error)
}
async function get<T>(path: string): Promise<T> {
  const res = await fetch('/api/' + path)
  if (!res.ok) throw Error('Falha ao abrir a cena.')
  return res.json()
}
function tile(item: Item) {
  const el = document.createElement('button'),
    img = document.createElement('img'),
    label = document.createElement('span')
  img.src = '/' + item.thumbnail
  img.alt = ''
  label.textContent = item.name
  el.dataset.id = item.id
  el.append(img, label)
  return el
}

async function init() {
  const params = new URLSearchParams(location.search)
  const id = location.pathname.split('/').pop()
  const group = id === 'nova' ? params.get('conjunto') : null
  let doc = await get<Document>('cenas/' + id + (group ? '?conjunto=' + encodeURIComponent(group) : ''))
  let data = doc.scene,
    assets = await get<Item[]>('acervo')
  const canvas = $<HTMLCanvasElement>('spaceCanvas'),
    renderer = createRenderer(canvas)
  let view: Awaited<ReturnType<typeof stage>>, orbit: OrbitControls, gizmo: TransformControls
  let playing = false,
    dirty = false,
    busy = false,
    selected = -1,
    frame = 0,
    atEnd = false,
    since = 0,
    animation = 0,
    manual = false
  const undo: Scene[] = []
  const scrub = input('scrub')
  const fields: HTMLInputElement[] = []
  const last = () => data.seconds * 30 - 1
  const loaded = () =>
    doc.revision
      ? 'Salvo · revisão ' + doc.revision
      : doc.id === 'nova'
        ? 'Cena livre'
        : 'Rascunho do episódio'
  const updateButtons = () => {
    button('undo').disabled = !undo.length || busy
    button('save').disabled = button('copy').disabled = busy
    button('prompt').disabled = dirty || busy || !doc.revision
  }
  function mark() {
    dirty = true
    document.body.dataset.dirty = 'true'
    status('Alterações locais')
    updateButtons()
  }
  function remember() {
    if (JSON.stringify(undo.at(-1)) !== JSON.stringify(data)) undo.push(structuredClone(data))
    if (undo.length > 40) undo.shift()
    mark()
  }
  function draw() {
    renderer.render(view.world, view.camera)
  }
  function resize() {
    if (!view) return
    const ratio = data.format === '9:16' ? 9 / 16 : 16 / 9
    const width = Math.max(1, Math.min($('space').clientWidth - 24, ($('space').clientHeight - 14) * ratio))
    canvas.style.width = width + 'px'
    canvas.style.height = width / ratio + 'px'
    const pixels = Math.min(width * devicePixelRatio, ratio < 1 ? 900 : 1600)
    renderer.setSize(Math.round(pixels), Math.round(pixels / ratio), false)
    view.camera.aspect = ratio
    view.camera.updateProjectionMatrix()
    draw()
  }
  function uiClock() {
    scrub.max = String(last())
    scrub.valueAsNumber = frame
    scrub.style.setProperty('--at', (100 * frame) / last() + '%')
    $('clock').textContent = (frame / 30).toFixed(2).replace('.', ',') + ' s'
    input('fov').value = String(Math.round(view.camera.fov))
    $('start').setAttribute('aria-pressed', String(!atEnd))
    $('end').setAttribute('aria-pressed', String(atEnd))
    $('motion').textContent = data.endCamera
      ? 'Movimento suave entre início e fim.'
      : atEnd
        ? 'Ajuste a câmera para criar o movimento.'
        : 'Para animar, selecione Fim e ajuste a câmera.'
    $('still').hidden = !data.endCamera
  }
  function seek(n: number) {
    frame = Math.max(0, Math.min(last(), n))
    atEnd = frame === last()
    view.seek((data.seconds * frame) / last())
    orbit.target.copy(view.target)
    uiClock()
    draw()
  }
  function play(run: boolean) {
    playing = run
    cancelAnimationFrame(animation)
    $('play').textContent = run ? 'Ⅱ' : '▶'
    $('play').setAttribute('aria-label', run ? 'Pausar' : 'Reproduzir')
    gizmo.enabled = !run
    gizmo.getHelper().visible = !run && selected !== -1
    if (!run) {
      draw()
      return
    }
    if (frame === last()) seek(0)
    since = performance.now() - (frame * 1000) / 30
    function tick(now: number) {
      seek(Math.floor((now - since) * 0.03))
      if (frame === last()) play(false)
      else animation = requestAnimationFrame(tick)
    }
    animation = requestAnimationFrame(tick)
  }
  function storeCamera() {
    view.target.copy(orbit.target)
    const key = atEnd ? 'endCamera' : 'camera'
    data[key] = view.read()
    frame = atEnd ? last() : 0
    view.animate(frame / 30)
    uiClock()
    draw()
  }
  function setCamera(next: View, record = true) {
    play(false)
    if (record) remember()
    view.apply(next)
    orbit.target.copy(view.target)
    storeCamera()
  }
  function showValues() {
    const spec = data.objects[selected]
    if (!spec) return
    ;[...spec.position, ...spec.rotation, spec.scale].forEach(
      (n, i) => (fields[i].value = String(+n.toFixed(4))),
    )
  }
  function customize(item: Item, spec: Scene['objects'][number]) {
    const actions = item.part?.actions ?? []
    const action = $<HTMLSelectElement>('action')
    $('actionRow').hidden = !actions.length
    action.replaceChildren(...actions.map(a => new Option(a.label, a.id)))
    if (spec.action) action.value = spec.action
    const options = item.part?.expressions ?? []
    const expression = $<HTMLSelectElement>('expression')
    $('expressionRow').hidden = !options.length
    $('portrait').hidden = !options.length
    expression.replaceChildren(...options.map(o => new Option(o.label, o.id)))
    expression.value = spec.expression ?? 'auto'
    const supports = input('supports')
    const contextual = () => {
      $('supportsRow').hidden =
        spec.supports === undefined ||
        !['sentar', 'ligar', 'digitar', 'escrever', 'sequencia'].includes(action.value)
    }
    contextual()
    supports.checked = !!spec.supports
    const redraw = () => {
      view.animate((data.seconds * frame) / last())
      draw()
    }
    supports.onchange = () => {
      play(false)
      remember()
      spec.supports = supports.checked
      redraw()
    }
    expression.onchange = () => {
      play(false)
      remember()
      spec.expression = expression.value
      redraw()
    }
    action.onchange = () => {
      play(false)
      remember()
      spec.action = action.value
      contextual()
      seek(0)
    }
    costumeControls($('wardrobe'), item, assets, spec.wear, wear => {
      play(false)
      remember()
      spec.wear = wear
      redraw()
    })
  }
  function select(i: number) {
    selected = i
    const spec = data.objects[i]
    $('selected').hidden = !spec
    gizmo.detach()
    if (spec) {
      gizmo.attach(view.objects[i].root)
      const item = assets.find(a => a.id === spec.asset)!
      $('objectName').textContent = item.name
      customize(item, spec)
      showValues()
    }
    Array.from($('layers').children).forEach((el, index) =>
      el.setAttribute('aria-pressed', String(index === i)),
    )
    draw()
  }
  // Um clique seleciona um modelo. Arrastar continua controlando a câmera ou o manipulador.
  const ray = new T.Raycaster()
  let press: T.Vector2 | null = null
  canvas.addEventListener('pointerdown', e => {
    press = e.button === 0 && !gizmo?.axis ? new T.Vector2(e.clientX, e.clientY) : null
  })
  canvas.addEventListener('click', e => {
    if (!press || busy || playing || press.distanceTo(new T.Vector2(e.clientX, e.clientY)) > 4) return
    const rect = canvas.getBoundingClientRect()
    ray.setFromCamera(
      new T.Vector2(
        (2 * (e.clientX - rect.x)) / rect.width - 1,
        1 - (2 * (e.clientY - rect.y)) / rect.height,
      ),
      view.camera,
    )
    const roots = view.objects.map(o => o.root)
    const visible = (node: T.Object3D | null): boolean => !node || (node.visible && visible(node.parent))
    let node: T.Object3D | null =
      ray.intersectObjects(roots, true).find(hit => visible(hit.object))?.object ?? null
    while (node && node.parent !== view.world) node = node.parent
    select(roots.findIndex(root => root === node))
  })
  function layers() {
    $('amount').textContent = String(data.objects.length)
    $('empty').hidden = data.objects.length > 0 || data.environment !== 'studio'
    $('layers').replaceChildren(
      ...data.objects.map((obj, i) => {
        const el = tile(assets.find(a => a.id === obj.asset)!)
        el.onclick = () => {
          play(false)
          select(i === selected ? -1 : i)
        }
        return el
      }),
    )
  }
  function readObject() {
    if (selected < 0) return
    const spec = data.objects[selected],
      root = view.objects[selected].root
    spec.position = root.position.toArray()
    spec.rotation = [root.rotation.x, root.rotation.y, root.rotation.z].map(
      T.MathUtils.radToDeg,
    ) as Scene['objects'][number]['rotation']
    showValues()
    draw()
  }
  async function rebuild() {
    busy = true
    updateButtons()
    const main = document.querySelector('main')!
    main.inert = true
    if (view) play(false)
    try {
      const next = await stage(data, assets)
      if (view) {
        orbit.dispose()
        gizmo.detach()
        view.world.remove(gizmo.getHelper())
        gizmo.dispose()
        dispose(view.world)
      }
      view = next
      orbit = new OrbitControls(view.camera, canvas)
      orbit.target.copy(view.target)
      orbit.minDistance = 0.03
      orbit.maxDistance = 240
      orbit.update()
      gizmo = new TransformControls(view.camera, canvas)
      gizmo.setSize(0.68)
      view.world.add(gizmo.getHelper())
      gizmo.addEventListener('dragging-changed', e => {
        orbit.enabled = !e.value
        if (e.value) remember()
      })
      gizmo.addEventListener('objectChange', readObject)
      gizmo.addEventListener('change', draw)
      orbit.addEventListener('start', () => {
        play(false)
        manual = false
      })
      orbit.addEventListener('change', () => {
        if (!manual) {
          remember()
          manual = true
        }
        storeCamera()
      })
      $('move').setAttribute('aria-pressed', 'true')
      $('turn').setAttribute('aria-pressed', 'false')
      for (const key of ['environment', 'time', 'weather', 'light', 'title', 'format', 'note'] as const)
        input(key).value = String(data[key])
      input('duration').valueAsNumber = data.seconds
      $('outdoors').hidden = data.environment === 'studio'
      $('angles').replaceChildren(
        ...view.views.map((name, i) => {
          const el = document.createElement('button')
          el.textContent = name
          el.onclick = () => setCamera(view.preset(i))
          return el
        }),
      )
      layers()
      resize()
      seek(0)
      select(-1)
    } finally {
      busy = false
      main.inert = false
      updateButtons()
    }
  }
  async function insert(item: Item) {
    catalog.close()
    if (data.objects.length >= 32) {
      status('Limite de 32 objetos.', true)
      return
    }
    play(false)
    busy = true
    updateButtons()
    document.querySelector('main')!.inert = true
    const spec: Scene['objects'][number] = {
      asset: item.id,
      position: [0, 0, 0],
      rotation: [0, 0, 0],
      scale: 1,
    }
    const fromLibrary = !data.objects.length && doc.id === 'nova' && params.get('modelo') === item.id
    const motion = fromLibrary ? item.part?.actions?.find(a => a.id === params.get('acao')) : undefined
    if (motion) spec.action = motion.id
    if (item.part?.supports) {
      spec.supports = !data.objects.some(o => assets.find(a => a.id === o.asset)?.part?.key === 'cadeira')
    }
    if (fromLibrary && item.part?.expressions) {
      spec.expression = item.part.expressions.find(e => e.id === params.get('expressao'))?.id
    }
    if (item.part?.mounts) {
      const mounts = wardrobe(item, assets)
      const chosen = fromLibrary ? params.get('figurino')?.split(',') : undefined
      const available = mounts.filter(m => m.label && (!chosen || chosen.includes(m.key)))
      if (available.length !== mounts.length) spec.wear = available.map(m => m.key)
    }
    try {
      const root = await view.add(spec)
      const size = new T.Box3().setFromObject(root, true).getSize(new T.Vector3()).length()
      const distance = view.camera.position.distanceTo(view.target)
      spec.scale = T.MathUtils.clamp((distance * 0.28) / size, 0.001, 1000)
      spec.position = [view.target.x, Math.max(0, view.target.y - size * spec.scale * 0.35), view.target.z]
      if (data.environment === 'studio') spec.position[1] = 0
      if (item.part) {
        spec.scale = 1
        if (item.part.interior) spec.position = [0, 0, 0]
        if (item.part.mounts) spec.rotation[1] = 180
      }
      transform(root, spec)
      view.animate((data.seconds * frame) / last())
      remember()
      if (motion && !motion.loop) {
        data.seconds = input('duration').valueAsNumber = Math.max(
          data.seconds,
          Math.ceil((motion.last - motion.first) / motion.fps),
        )
      }
      data.objects.push(spec)
      layers()
      select(data.objects.length - 1)
      if (data.objects.length === 1 && item.part && data.environment === 'studio') {
        if (fromLibrary && item.part.expressions && params.get('retrato') === '1') focusFace(false)
        else if (fromLibrary && item.part.closeup && params.get('detalhe') === '1') {
          const { eye, target, fov } = item.part.closeup
          const point = (v: number[]) => root.localToWorld(new T.Vector3().fromArray(v)).toArray()
          setCamera(
            { eye: point(eye), target: point(target), fov: fov + (data.format === '9:16' ? 8 : 0) },
            false,
          )
        } else focusSelection(false)
      }
    } catch {
      status('Falha ao carregar o modelo.', true)
    } finally {
      busy = false
      document.querySelector('main')!.inert = false
      updateButtons()
    }
  }
  function browse() {
    play(false)
    input('searchModel').value = ''
    $('kind').replaceChildren(
      new Option('Todas as categorias', ''),
      ...(assets.some(item => item.part?.set === 'avulsos') ? [new Option('Avulsos', 'avulsos')] : []),
      ...Array.from(
        new Set(assets.filter(a => !a.environment).map(a => a.category)),
        c => new Option(c, c),
      ),
    )
    $('noResults').hidden = true
    $('models').replaceChildren(
      ...assets
        .filter(a => !a.environment)
        .map(item => {
          const el = tile(item)
          el.dataset.kind = item.category
          el.dataset.collection = item.part?.set ?? ''
          el.onclick = () => insert(item)
          return el
        }),
    )
    filterModels()
    catalog.showModal()
  }
  $('add').onclick = $('browse').onclick = browse
  $('dismiss').onclick = () => catalog.close()
  function filterModels() {
    const normalize = (s: string) =>
      s
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase()
        .trim()
    const kind = input('kind').value,
      q = normalize(input('searchModel').value)
    for (const el of $('models').querySelectorAll('button')) {
      el.hidden =
        (kind === 'avulsos'
          ? el.dataset.collection !== kind || el.dataset.kind === 'Anteriores'
          : kind
            ? el.dataset.kind !== kind
            : el.dataset.kind === 'Anteriores') || !normalize(el.textContent).includes(q)
    }
    $('noResults').hidden = !!$('models').querySelector('button:not([hidden])')
  }
  input('searchModel').oninput = filterModels
  input('kind').onchange = filterModels
  $('import').onclick = importer(item => {
    if (!assets.some(a => a.id === item.id)) assets.push(item)
    void insert(item)
  })
  for (const [i, label] of ['Posição · m', 'Rotação · °'].entries()) {
    const row = document.createElement('div')
    row.className = 'vector'
    for (const axis of ['X', 'Y', 'Z']) {
      const wrap = document.createElement('label'),
        field = document.createElement('input')
      field.type = 'number'
      field.step = i ? '1' : '.01'
      field.min = '-10000'
      field.max = '10000'
      field.setAttribute('aria-label', label + ' ' + axis)
      wrap.append(axis, field)
      fields.push(field)
      row.append(wrap)
    }
    const text = document.createElement('p')
    text.textContent = label
    $('values').append(text, row)
  }
  fields.push(input('scale'))
  for (const [index, field] of fields.entries())
    field.onchange = () => {
      const n = field.valueAsNumber
      if (!Number.isFinite(n) || n < Number(field.min) || n > Number(field.max)) {
        showValues()
        return
      }
      remember()
      const spec = data.objects[selected]
      if (index === 6) spec.scale = n
      else (index < 3 ? spec.position : spec.rotation)[index % 3] = n
      transform(view.objects[selected].root, spec)
      draw()
    }
  for (const [id, mode] of [
    ['move', 'translate'],
    ['turn', 'rotate'],
  ] as const)
    $(id).onclick = () => {
      play(false)
      gizmo.setMode(mode)
      for (const key of ['move', 'turn']) $(key).setAttribute('aria-pressed', String(id === key))
    }
  function focusFace(record = true) {
    const spec = data.objects[selected]
    const face = view.objects[selected].root.getObjectByName('Cabeça')
    if (!face) return
    view.animate(atEnd ? data.seconds : 0)
    const target = face.getWorldPosition(new T.Vector3())
    const offset =
      spec.action && ['ligar', 'digitar', 'sequencia'].includes(spec.action)
        ? new T.Vector3(0.42, 0.05, -0.28)
        : new T.Vector3(-0.245, 0.02, -0.727)
    const eye = face.localToWorld(offset)
    setCamera(
      { eye: eye.toArray(), target: target.toArray(), fov: data.format === '9:16' ? 46 : 39 },
      record,
    )
  }
  $('portrait').onclick = () => focusFace()
  function focusSelection(record = true) {
    const spec = data.objects[selected]
    const current = assets.find(a => a.id === spec.asset)
    const { root, tick } = view.objects[selected]
    if (spec.supports && spec.action === 'escrever') {
      setCamera(
        {
          eye: root.localToWorld(new T.Vector3(-0.76, 1.38, -1.16)).toArray(),
          target: root.localToWorld(new T.Vector3(0, 1.0, -0.32)).toArray(),
          fov: 51,
        },
        record,
      )
      return
    }
    if (spec.supports && (spec.action === 'digitar' || spec.action === 'ligar')) {
      setCamera(
        {
          eye: root.localToWorld(new T.Vector3(2.36, 1.38, 0.27)).toArray(),
          target: root.localToWorld(new T.Vector3(0, 0.87, -0.26)).toArray(),
          fov: 46,
        },
        record,
      )
      return
    }
    if (current?.part?.expressions && spec.action !== 'sequencia') {
      const { height: h, radius } = bodyFraming(spec.action)
      setCamera(
        {
          eye: root.localToWorld(new T.Vector3(-radius * 0.44, h + 0.31, -radius * 0.9)).toArray(),
          target: root.localToWorld(new T.Vector3(0, h, 0)).toArray(),
          fov: 46,
        },
        record,
      )
      return
    }
    if (current?.part?.set === 'avulsos' && current.view) {
      const { eye, target, fov } = frameObject(root, current.view, view.camera.aspect)
      setCamera({ eye: eye.toArray(), target: target.toArray(), fov }, record)
      return
    }
    if (current?.part?.interior) {
      setCamera(
        {
          eye: root.localToWorld(new T.Vector3(1.55, 1.47, 1.35)).toArray(),
          target: root.localToWorld(new T.Vector3(-0.85, 1.4, -1.7)).toArray(),
          fov: 60,
        },
        record,
      )
      return
    }
    const box = new T.Box3().setFromObject(root, true)
    const motion = current?.part?.actions?.find(m => m.id === spec.action)
    if (motion?.follow) {
      // Inclui as duas pontas da caminhada sem alterar a trajetória do GLB.
      for (const time of [0, data.seconds]) {
        tick(time, time === data.seconds)
        box.expandByObject(root, true)
      }
      view.animate((data.seconds * frame) / last())
    }
    const target = box.getCenter(new T.Vector3())
    const eye = view.camera.position
      .clone()
      .sub(view.target)
      .setLength(box.getSize(new T.Vector3()).length() * (data.format === '9:16' ? 2.2 : 1.4))
      .add(target)
    setCamera({ eye: eye.toArray(), target: target.toArray(), fov: 45 }, record)
  }
  $('focus').onclick = () => focusSelection()
  $('remove').onclick = () => {
    const index = selected
    play(false)
    remember()
    select(-1)
    view.remove(index)
    data.objects.splice(index, 1)
    layers()
    draw()
  }
  $('play').onclick = () => play(!playing)
  scrub.oninput = () => {
    play(false)
    seek(scrub.valueAsNumber)
  }
  $('start').onclick = () => {
    play(false)
    seek(0)
  }
  $('end').onclick = () => {
    play(false)
    seek(last())
  }
  $('still').onclick = () => {
    play(false)
    remember()
    data.endCamera = null
    seek(0)
  }
  $('reset').onclick = () => setCamera(view.preset())
  input('fov').onchange = () =>
    setCamera({ ...view.read(), fov: T.MathUtils.clamp(Number(input('fov').value), 12, 110) })
  input('duration').onchange = () => {
    play(false)
    remember()
    data.seconds = T.MathUtils.clamp(Math.round(Number(input('duration').value)), 1, 60)
    input('duration').valueAsNumber = data.seconds
    seek(0)
  }
  for (const key of ['time', 'weather', 'light', 'format'] as const)
    input(key).onchange = () => {
      play(false)
      remember()
      Object.assign(data, { [key]: key === 'light' ? Number(input(key).value) : input(key).value })
      view.style()
      seek(frame)
      resize()
    }
  input('environment').onchange = async () => {
    remember()
    data.environment = input('environment').value as Scene['environment']
    data.camera = data.endCamera = null
    await rebuild()
  }
  for (const key of ['title', 'note'] as const) {
    let first = true
    input(key).onfocus = () => {
      first = true
    }
    input(key).oninput = () => {
      if (first) {
        remember()
        first = false
      }
      data[key] = input(key).value
      mark()
    }
  }
  $('undo').onclick = async () => {
    if (!undo.length) return
    data = undo.pop()!
    mark()
    await rebuild()
  }

  async function save(copy = false) {
    if (busy) return
    if (!data.title.trim()) {
      status('Dê um nome à cena.', true)
      return
    }
    busy = true
    updateButtons()
    const main = document.querySelector('main')!
    main.inert = true
    input('title').disabled = true
    try {
      const scene = structuredClone(data)
      if (copy) scene.title = (scene.title + ' · Cópia').slice(0, 80)
      const res = await fetch('/api/cenas', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-ThreeDim': 'studio' },
        body: JSON.stringify({
          id: copy || doc.id === 'nova' ? undefined : doc.id,
          revision: copy ? 0 : doc.revision,
          scene,
        }),
      })
      if (res.status === 409) {
        conflict.showModal()
        return
      }
      const result = await res.json()
      if (!res.ok) throw Error(result.error)
      doc = result
      dirty = false
      delete document.body.dataset.dirty
      input('title').value = data.title = doc.scene.title
      history.replaceState(null, '', '/cena/' + doc.id)
      status(loaded())
    } catch (error) {
      status(error instanceof Error ? error.message : 'Falha ao salvar.', true)
    } finally {
      busy = false
      main.inert = false
      input('title').disabled = false
      updateButtons()
    }
  }
  $('picture').onclick = () => {
    play(false)
    const helper = gizmo.getHelper()
    const visible = helper.visible
    helper.visible = false
    try {
      draw()
      const link = document.createElement('a')
      link.href = canvas.toDataURL('image/jpeg', 0.96)
      link.download = doc.id + '-' + String(frame).padStart(4, '0') + '.jpg'
      link.click()
    } finally {
      helper.visible = visible
      draw()
    }
  }
  $('save').onclick = () => save()
  $('copy').onclick = () => save(true)
  $('fork').onclick = () => {
    conflict.close()
    void save(true)
  }
  $('reload').onclick = () => {
    dirty = false
    delete document.body.dataset.dirty
    location.reload()
  }
  $('prompt').onclick = async () => {
    const request =
      'Use o MCP threedim para abrir a cena ' +
      doc.id +
      ', revisão ' +
      doc.revision +
      ', quadro ' +
      frame +
      '. ' +
      (data.note || 'Revise o enquadramento.') +
      ' Confira a prévia e salve no rascunho.'
    try {
      await navigator.clipboard.writeText(request)
      status('Pedido copiado')
    } catch {
      input('request').value = request
      $<HTMLDialogElement>('manual').showModal()
      input('request').select()
    }
  }
  window.addEventListener('beforeunload', e => {
    if (dirty) {
      e.preventDefault()
      e.returnValue = true
    }
  })
  window.addEventListener('keydown', e => {
    if (document.querySelector('dialog[open]')) return
    if ((e.metaKey || e.ctrlKey) && e.code === 'KeyS') {
      e.preventDefault()
      ;(document.activeElement as HTMLElement)?.blur()
      void save()
      return
    }
    if ((e.target as Element).matches('input,select,textarea')) return
    if (e.code === 'Space' && !(e.target as Element).matches('button')) {
      e.preventDefault()
      play(!playing)
    }
    if (e.code === 'Escape') select(-1)
    if ((e.metaKey || e.ctrlKey) && e.code === 'KeyZ') {
      e.preventDefault()
      button('undo').click()
    }
  })
  if (params.has('copiar')) {
    doc = { ...doc, id: 'nova', revision: 0 }
    data.title = (data.title + ' · Cópia').slice(0, 80)
    history.replaceState(null, '', '/cena/nova')
    mark()
  }
  if (group) mark()
  const model = assets.find(
    item => doc.id === 'nova' && !data.objects.length && item.id === params.get('modelo'),
  )
  if (model) {
    data.title = model.name
    if (model.environment) data.environment = model.id as Scene['environment']
    mark()
  }
  await rebuild()
  if (model && !model.environment) await insert(model)
  if (!dirty) status(loaded())
  new ResizeObserver(resize).observe($('space'))
  document.body.dataset.ready = 'true'
  let polling = false
  setInterval(async () => {
    if (document.hidden || busy || polling || doc.id === 'nova' || document.querySelector('dialog[open]'))
      return
    polling = true
    try {
      const current = await get<Document>('cenas/' + doc.id)
      if (current.revision <= doc.revision || busy || current.id !== doc.id) return
      if (dirty) {
        status('Nova revisão disponível', true)
        return
      }
      const list = await get<Item[]>('acervo')
      if (dirty || busy || current.id !== doc.id || current.revision <= doc.revision) return
      assets = list
      doc = current
      data = doc.scene
      undo.length = 0
      await rebuild()
      status('Atualizado · revisão ' + doc.revision)
    } catch {
      status('Não foi possível atualizar.', true)
    } finally {
      polling = false
    }
  }, 2300)
}
init().catch(e => {
  console.error(e)
  status('Falha ao abrir a cena.', true)
})
