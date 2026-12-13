import { readingRoom } from '../library/leitura.ts'
import { importer } from './import.ts'
import { costumeControls } from './wardrobe.ts'
import { viewport } from './viewport.ts'
import { actions, duration, type Action } from '../engine/animation/motion.ts'
import { shots, shotAt } from '../episodes/002-mouse/shots.ts'
import type { Item } from '../library/catalog.ts'

const $ = (id: string) => document.getElementById(id)!
const input = (id: string) => $(id) as HTMLInputElement
const select = (id: string) => $(id) as HTMLSelectElement
const pressed = (el: Element, active: boolean) => el.setAttribute('aria-pressed', String(active))
const icons: Record<string, string> = {
  search: 'M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0m-2 6 6 6',
  viewport: 'M2 5h20v14H2z',
  focus: 'M9 3H3v6m12-6h6v6M3 15v6h6m6 0h6v-6M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0',
  reset: 'M4 10a8.5 8.5 0 1 1 1 7M3 4v7h7',
  full: 'M9 3H3v6m12-6h6v6M3 15v6h6m6 0h6v-6',
  orbit: 'M19 16c5-1 6-8-7-8s-14 7-2 8m-3-3 3 3-3 3M10 5a5 10 0 1 1-1 14',
  back: 'M6 5v14M19 5 9 12l10 7Z',
  next: 'M18 5v14M5 5l10 7-10 7Z',
  play: 'M6 4v16l13-8Z',
  pause: 'M6 5h4v14H6zm8 0h4v14h-4z',
  loop: 'M17 2l4 4-4 4M21 6H8a5 5 0 0 0-5 5m4 11-4-4 4-4m-4 4h13a5 5 0 0 0 5-5',
}
function icon(el: HTMLElement, name: string) {
  el.innerHTML =
    '<svg aria-hidden="true" viewBox="0 0 24 24"><path stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" fill="' +
    (['pause', 'play'].includes(name) ? 'currentColor' : 'none') +
    '" d="' +
    icons[name] +
    '"/></svg>'
}
document.querySelectorAll<HTMLElement>('[data-icon]').forEach(el => icon(el, el.dataset.icon!))
const message = (msg = '') => {
  $('notice').hidden = !msg
  $('notice').textContent = msg
}
async function init() {
  const initialHash = location.hash
  const items: Item[] = await (await fetch('/api/acervo')).json()
  const reading = readingRoom(items)
  const groups = [
    { id: 'elenco', label: 'Elenco', first: 'investigador' },
    { id: 'avulsos', label: 'Avulsos', first: 'camera' },
    { id: 'turno', label: 'Turno da noite', first: 'investigador' },
  ]
    .map(group => ({
      ...group,
      items: items.filter(
        i =>
          (i.part?.set === group.id ||
            (group.id === 'elenco' && i.part?.key === 'investigador' && i.part.expressions)) &&
          i.category !== 'Anteriores',
      ),
    }))
    .filter(g => g.items.length)
  const office = groups.find(group => group.id === 'turno')
  $('import').onclick = importer(item => {
    location.assign('/#modelo/' + item.id)
    location.reload()
  })
  const canvas = document.querySelector('canvas')!
  const view = viewport(canvas)
  const s = view.state
  const scrub = input('scrub')
  let playing = false,
    loop = true,
    rate = 1,
    frame = 63,
    category = 'Todos',
    portrait = false,
    then = 0,
    remainder = 0
  const fps = 30
  const partMotion = () =>
    items.find(item => item.id === s.id)?.part?.actions?.find(m => m.id === s.partAction)
  const last = () => {
    const motion = partMotion()
    if (motion?.id === 'em-pe' && items.find(i => i.id === s.id)?.part?.expressions && !s.pilot)
      return fps * (motion.loop ? 20 : 8)
    if (motion && !s.pilot)
      return Math.max(1, Math.round((fps * (motion.last - motion.first)) / motion.fps))
    return (
      fps *
      (s.pilot ? 45 : view.views.length ? 8 : s.id === 'wood' ? (2 * Math.PI) / 0.29 : duration[s.action])
    )
  }
  const time = (f: number) =>
    String(Math.floor(f / fps)).padStart(2, '0') + 's ' + String(f % fps).padStart(2, '0')
  const updateClock = () => {
    const end = Math.round(last())
    scrub.max = String(end - 1)
    scrub.value = String(frame)
    scrub.style.setProperty('--at', (100 * frame) / Math.max(1, end - 1) + '%')
    $('clock').textContent = time(frame) + 'f'
    $('total').textContent = Math.floor(end / fps) + 's'
    if (s.pilot) {
      const shot = shotAt(frame / fps)
      $('number').textContent = 'Plano ' + String(shot.index + 1).padStart(2, '0') + ' · ' + shot.name
      $('sentence').textContent = shot.sentence
      $('line').textContent = shot.sentence
      $('stamp').textContent =
        shot.label ?? (shot.scene === 'wheels' ? 'Ilustração técnica' : 'Reconstituição')
      Array.from($('shots').children).forEach((el, i) => pressed(el, i === shot.index))
    }
  }
  const draw = () => {
    view.draw(frame / fps)
    const markers = $('markers')
    markers.hidden = !input('contacts').checked || !view.views.length || s.pilot
    if (!markers.hidden) {
      const positions: { x: number; y: number }[] = []
      const w = markers.clientWidth,
        h = markers.clientHeight
      const pins = []
      for (const { name, screen } of view.markers().sort((a, b) => b.screen.y - a.screen.y)) {
        if (Math.abs(screen.x) > 1 || Math.abs(screen.y) > 1 || Math.abs(screen.z) > 1) continue
        const x = ((screen.x + 1) * w) / 2,
          y = ((1 - screen.y) * h) / 2
        const left = Math.max(4, Math.min(w - 106, x - 50))
        let top = Math.max(5, Math.min(h - 31, y - 39))
        for (
          let step = 1;
          positions.some(pos => Math.abs(pos.x - left) < 105 && Math.abs(pos.y - top) < 30);
          step++
        ) {
          const down = y + 11 + 30 * (step - 1)
          top = down < h - 29 ? down : y - 39 - step * 30
        }
        positions.push({ x: left, y: top })
        const pin = document.createElement('span')
        pin.textContent = name
        pin.style.left = left + 'px'
        pin.style.top = top + 'px'
        pin.style.setProperty('--point-x', x - left + 'px')
        pin.style.setProperty('--point-y', y - top + 'px')
        pins.push(pin)
      }
      markers.replaceChildren(...pins)
    }
    updateClock()
  }
  const play = (active: boolean) => {
    playing = active
    then = performance.now()
    remainder = 0
    $('play').setAttribute('aria-label', playing ? 'Pausar' : 'Reproduzir')
    icon($('play'), playing ? 'pause' : 'play')
  }
  function tick(now: number) {
    if (playing) {
      const dt = Math.max(0, now - then)
      then = now
      remainder += dt * 0.001 * rate * fps
      if (remainder >= 1) {
        frame += Math.floor(remainder)
        remainder %= 1
        const end = Math.round(last())
        if (frame >= end) {
          if (loop) frame %= end
          else {
            frame = end - 1
            play(false)
          }
        }
        draw()
      }
    }
    requestAnimationFrame(tick)
  }
  const jump = (n: number) => {
    play(false)
    frame = Math.min(Math.round(last()) - 1, Math.max(0, n))
    draw()
  }
  function resize(reset = false) {
    $('frame').classList.toggle('portrait', s.pilot || portrait)
    pressed($('vertical'), portrait)
    pressed($('wide'), !portrait)
    view.resize()
    if (reset) view.reset()
    draw()
  }
  function controls() {
    const actor = s.id === 'actor',
      animated =
        actor ||
        (last() > 1 && !!partMotion()) ||
        s.id === 'wood' ||
        s.pilot ||
        (!!view.views.length && (s.look.weather === 'rain' || s.id === 'ocean'))
    $('actor').hidden = !actor || s.pilot
    $('newScene').hidden = $('info').hidden = s.pilot
    const asset = items.find(o => o.id === s.id)!
    const part = asset.part
    $('assemble').hidden = s.pilot || part?.set !== 'turno' || office?.items.length !== part.setSize
    $('readingScene').hidden = s.pilot || !reading?.objects.some(o => o.asset === asset.id)
    $('partLabel').hidden = s.pilot || !part?.actions || part.actions.length < 2
    $('facePanel').hidden = s.pilot || !part?.expressions
    $('closeup').hidden = s.pilot || !part?.closeup
    $('typingScene').hidden = $('assemble').hidden || part?.key !== 'teclado'
    $('closeup').textContent = s.closeup ? 'Ver peça inteira' : (part?.closeup?.label ?? '')
    $('faceView').textContent = s.faceDetail ? 'Ver corpo inteiro' : 'Aproximar rosto'
    select('partExpression').replaceChildren(
      ...(part?.expressions ?? []).map(e => new Option(e.label, e.id, false, e.id === s.expression)),
    )
    select('partMotion').replaceChildren(
      ...(part?.actions ?? []).map(m => new Option(m.label, m.id, false, m.id === s.partAction)),
    )
    const download = $('downloadPart') as HTMLAnchorElement
    download.hidden = !part
    if (part) {
      download.download = part.key + '.glb'
      download.href = '/' + asset.model
    }
    $('seatLabel').hidden = !['sit', 'phone', 'type', 'sequence', 'mouse'].includes(s.action)
    $('detail').hidden = !actor || !['mouse', 'type', 'phone'].includes(s.action)
    pressed($('detail'), s.detail)
    $('episode').hidden = $('overlay').hidden = !s.pilot
    $('collection').hidden = s.pilot
    $('cutlist').hidden = !s.pilot
    $('toolbar').hidden = $('hint').hidden = s.pilot
    $('lightBox').hidden = s.pilot
    view.orbit.enabled = !s.pilot
    $('scenes').hidden = s.pilot || s.id !== 'wood'
    $('atmosphere').hidden = $('environment').hidden = s.pilot || !view.views.length
    $('angles').replaceChildren(
      ...view.views.map(({ label }, index) => {
        const button = document.createElement('button')
        button.textContent = label
        pressed(button, s.viewIndex === index)
        button.onclick = () => {
          s.viewIndex = index
          Array.from($('angles').children).forEach(other => pressed(other, other === button))
          resize(true)
          window.scrollTo(0, 0)
        }
        return button
      }),
    )
    document.querySelector<HTMLElement>('.transport')!.hidden = !animated
    if (s.pilot) {
      $('category').textContent = 'Tecnologia  /  45 s'
      $('name').textContent = 'Mouse de madeira'
    } else {
      $('category').textContent = asset.environment
        ? 'Ambiente  /  ' + asset.environment
        : asset.model
          ? 'GLB  /  ' + asset.category
          : 'Modelo procedural'
      $('name').textContent = asset.name
      const add = $('newScene') as HTMLAnchorElement
      add.href = '/cena/nova?modelo=' + asset.id + (s.partAction ? '&acao=' + s.partAction : '')
      if (part?.expressions) add.href += '&expressao=' + s.expression
      if (s.wear) add.href += '&figurino=' + encodeURIComponent(s.wear.join(','))
      if (s.faceDetail) add.href += '&retrato=1'
      if (s.closeup) add.href += '&detalhe=1'
      add.textContent = asset.environment ? 'Criar cena neste ambiente' : 'Criar cena com este modelo'
      const rows = [
        ['Identificador', asset.id],
        ['Origem', asset.origin],
        ['Versão', String(asset.version)],
        ['Escala', '1 unidade = 1 m'],
        ['Uso', asset.license],
      ]
      if (asset.size) {
        const small = part?.set === 'avulsos' && Math.max(...asset.size) < 1
        const dimensions = asset.size.map(x =>
          (small ? 1000 * x : x).toLocaleString('pt-BR', { maximumFractionDigits: small ? 2 : 3 }),
        )
        rows.splice(4, 0, ['Dimensões (L × A × P)', dimensions.join(' × ') + (small ? ' mm' : ' m')])
      }
      $('meta').replaceChildren(
        ...rows.flatMap(([k, v]) => {
          const a = document.createElement('dt'),
            b = document.createElement('dd')
          a.textContent = k
          b.textContent = v
          return [a, b]
        }),
      )
      ;($('info') as HTMLDetailsElement).open =
        !actor && !asset.environment && (!part || part.set === 'avulsos')
    }
  }
  async function choose(item: Item, closeup = false) {
    play(false)
    window.scrollTo(0, 0)
    message('Carregando ' + item.name + '…')
    const pending = view.select(item, items)
    s.closeup = closeup && !!item.part?.closeup
    $('costumePanel').hidden = !item.part?.mounts?.length
    costumeControls($('galleryCostume'), item, items, s.wear, wear => {
      s.wear = wear
      controls()
      draw()
    })
    frame = item.id === 'actor' ? 63 : 0
    if (item.id === 'actor') {
      s.action = 'mouse'
      select('motion').value = 'mouse'
    }
    controls()
    tiles.forEach(({ el, asset }) => pressed(el, item.id === asset.id))
    try {
      if (await pending) {
        resize(true)
        message()
        if (item.part?.expressions) play(true)
      }
    } catch (e) {
      if (s.id === item.id) message('Falha ao abrir ' + item.name)
      console.error(e)
    }
  }
  const tiles = items.map(asset => {
    const el = document.createElement('button')
    el.dataset.id = asset.id
    el.title = asset.name
    if (asset.part?.mounts) el.style.order = '-1'
    const img = document.createElement('img')
    img.src = '/' + asset.thumbnail
    img.alt = ''
    const text = document.createElement('span')
    text.textContent = asset.name
    el.append(img, text)
    el.onclick = () => {
      const group = groups.find(g => g.label === category)
      history.replaceState(
        null,
        '',
        group
          ? '#conjunto/' + group.id + '/' + asset.part!.key
          : (asset.environment ? '#ambientes/' : '#modelo/') + asset.id,
      )
      choose(asset)
    }
    $('grid').append(el)
    return { el, asset }
  })
  const empty = document.createElement('p')
  empty.textContent = 'Nenhum modelo encontrado.'
  empty.style.gridColumn = '1/-1'
  $('grid').append(empty)
  const normalize = (str: string) =>
    str
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
  function filter() {
    const group = groups.find(g => g.label === category)
    const q = normalize(input('search').value.trim())
    for (const { el, asset } of tiles)
      el.hidden =
        !(
          (category === 'Todos' && asset.category !== 'Anteriores') ||
          category === asset.category ||
          group?.items.includes(asset)
        ) ||
        !normalize(
          [asset.name, asset.id, asset.environment, asset.part?.set, asset.part?.key].join(' '),
        ).includes(q)
    const total = tiles.filter(t => !t.el.hidden).length
    $('count').textContent = String(total)
    empty.hidden = !!total
    Array.from($('filters').children).forEach(el => pressed(el, el.textContent === category))
  }
  for (const label of ['Todos', ...groups.map(g => g.label), ...new Set(items.map(a => a.category))]) {
    const el = document.createElement('button')
    el.textContent = label
    el.onclick = () => {
      const group = groups.find(g => g.label === label)
      if (group) {
        const hash = '#conjunto/' + group.id
        history.replaceState(null, '', hash)
        void navigate(hash)
        return
      }
      category = label
      filter()
    }
    $('filters').append(el)
  }
  input('search').oninput = filter
  select('partExpression').onchange = () => {
    s.expression = select('partExpression').value
    controls()
    if (s.expression === 'auto') play(true)
    else if (s.partAction === 'em-pe') jump(0)
    else draw()
  }
  $('faceView').onclick = () => {
    s.faceDetail = !s.faceDetail
    view.reset()
    controls()
    draw()
  }
  $('closeup').onclick = () => {
    s.closeup = !s.closeup
    const key = office?.items.find(i => i.id === s.id)?.part?.key
    if (key) history.replaceState(null, '', '#conjunto/turno/' + key + (s.closeup ? '/detalhe' : ''))
    view.reset()
    controls()
    draw()
  }
  select('partMotion').onchange = () => {
    s.partAction = select('partMotion').value
    s.faceDetail = s.partAction === 'em-pe'
    view.reset()
    controls()
    jump(0)
    if (last() > 1) play(true)
  }
  for (const key of ['time', 'weather', 'decor'] as const)
    select(key).onchange = () => {
      Object.assign(s.look, { [key]: select(key).value })
      view.restyle()
      controls()
      if (key === 'weather') play(s.look.weather === 'rain' || s.id === 'ocean')
      resize()
      window.scrollTo(0, 0)
    }
  input('contacts').onchange = () => {
    draw()
    window.scrollTo(0, 0)
  }
  filter()
  for (const [value, label] of Object.entries(actions)) select('motion').add(new Option(label, value))
  for (const [index, shot] of shots.entries()) {
    const el = document.createElement('button')
    const start = shots[index - 1]?.end ?? 0
    el.innerHTML = '<small>00:' + String(start).padStart(2, '0') + '</small>' + shot.name
    el.onclick = () => jump(start * fps)
    $('shots').append(el)
  }
  select('motion').onchange = () => {
    s.action = select('motion').value as Action
    history.replaceState(null, '', s.action === 'sequence' ? '#sequencia' : location.pathname)
    s.detail = false
    frame = 0
    controls()
    resize(true)
    play(true)
  }
  select('seat').onchange = () => {
    s.seat = Number(select('seat').value)
    draw()
  }
  for (const id of ['body', 'outfit', 'mask', 'glasses', 'watch']) {
    $(id).onchange = () => {
      const visor = select('mask').value === 'visor'
      input('glasses').disabled = visor
      view.clothes({ [id]: ['watch', 'glasses'].includes(id) ? input(id).checked : select(id).value })
      draw()
    }
  }
  const lights = document.querySelectorAll<HTMLButtonElement>('.lights button')
  lights.forEach((btn, i) => {
    pressed(btn, i === 0)
    btn.onclick = () => {
      lights.forEach(b => pressed(b, b === btn))
      view.lighting(i)
      draw()
    }
  })
  $('reset').onclick = () => {
    s.detail = false
    controls()
    resize(true)
  }
  $('detail').onclick = () => {
    s.detail = !s.detail
    controls()
    resize(true)
  }
  $('full').onclick = async () => {
    if (document.fullscreenElement) await document.exitFullscreen()
    else await $('view').requestFullscreen()
  }
  $('vertical').onclick = () => {
    portrait = true
    resize(true)
  }
  $('wide').onclick = () => {
    portrait = false
    resize(true)
  }
  $('back').onclick = () => jump(frame - 1)
  $('next').onclick = () => jump(frame + 1)
  $('loop').onclick = () => {
    loop = !loop
    pressed($('loop'), loop)
  }
  $('speed').onclick = () => {
    rate = rate === 1 ? 0.5 : rate === 0.5 ? 0.25 : rate === 0.25 ? 2 : 1
    $('speed').textContent = rate.toLocaleString('pt-BR') + '×'
  }
  $('play').onclick = () => {
    if (frame === Math.round(last()) - 1) frame = 0
    play(!playing)
  }
  scrub.oninput = () => jump(scrub.valueAsNumber)
  view.orbit.addEventListener('change', () => {
    if (!playing && !s.pilot) draw()
  })
  document.addEventListener('keydown', e => {
    if (
      (e.target as HTMLElement).matches('a,input,select,button,summary') ||
      e.altKey ||
      e.metaKey ||
      e.ctrlKey ||
      $('play').offsetParent === null
    )
      return
    if (e.code === 'Space') {
      e.preventDefault()
      $('play').click()
    }
    if (e.code === 'ArrowRight') jump(frame + 1)
    if (e.code === 'ArrowLeft') jump(frame - 1)
  })
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) play(false)
  })
  async function navigate(hash: string) {
    const scenes = hash === '#cenas/mouse' || hash === '#piloto'
    view.pilot(scenes)
    if (scenes) {
      window.scrollTo(0, 0)
      if (s.id !== 'wood') await choose(items.find(item => item.id === 'wood')!)
      controls()
      jump(0)
      resize()
      play(true)
    } else {
      const environments = hash === '#ambientes' || hash.startsWith('#ambientes/')
      const [section, id, key, detail] = hash.split('/')
      const group = section === '#conjunto' ? groups.find(g => g.id === id) : undefined
      const item = environments
        ? (items.find(item => item.environment && hash === '#ambientes/' + item.id) ??
          items.find(item => item.environment))
        : group
          ? (group.items.find(item => item.part?.key === (key ?? group.first)) ?? group.items[0])
          : items.find(item => hash === '#modelo/' + item.id)
      category = environments
        ? 'Ambientes'
        : group
          ? group.label
          : item?.category === 'Anteriores'
            ? 'Anteriores'
            : 'Todos'
      input('search').value = ''
      filter()
      await choose(item ?? items[0], !!group && detail === 'detalhe')
      if (hash === '#sequencia') {
        select('motion').value = 'sequence'
        select('motion').dispatchEvent(new Event('change'))
      }
    }
  }
  window.addEventListener('hashchange', () => navigate(location.hash))
  await navigate(initialHash)
  new ResizeObserver(() => resize()).observe($('view'))
  requestAnimationFrame(tick)
  document.body.dataset.ready = 'true'
}
init().catch(e => {
  message('Não foi possível iniciar a cena. Confira o WebGL 2 no navegador.')
  console.error(e)
})
