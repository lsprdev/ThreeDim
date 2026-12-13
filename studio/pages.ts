import type { PageInfo, Series, Chapter } from './series.ts'
import type { Project } from './projects.ts'

const byId = (id: string) => document.getElementById(id)!
const main = document.querySelector('main')!
const pages = byId('pages') as HTMLSelectElement,
  stories = byId('stories') as HTMLSelectElement
const search = byId('query') as HTMLInputElement
const chapters = byId('chapters'),
  content = byId('content')
const status = byId('status')
const player = byId('watch') as HTMLDialogElement
const video = player.querySelector('video')!
const reels = new Set<string>()
player.onclose = () => {
  video.pause()
  video.removeAttribute('src')
  video.load()
}
byId('dismiss').onclick = () => player.close()
function playback(id: string, title: string) {
  const button = el('button', '▶  ' + title)
  button.onclick = () => {
    byId('watchTitle').textContent = title
    video.src = '/media/' + id + '/reel'
    player.showModal()
    video.play().catch(() => {
      /* Os controles também permitem iniciar manualmente. */
    })
  }
  return button
}
const pad = (n: number) => String(n).padStart(2, '0')
function duration(s: number) {
  return (s >= 3600 ? Math.floor(s / 3600) + ':' : '') + pad(Math.floor(s / 60) % 60) + ':' + pad(s % 60)
}
function el<K extends keyof HTMLElementTagNameMap>(tag: K, text = '', cls = '') {
  const node = document.createElement(tag)
  if (text) node.textContent = text
  if (cls) node.className = cls
  return node
}
const normalize = (s: string) => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().trim()
const role = (s: string) => s.split(/ (?:por|em) /)[0]
const anchor = (id: string) => byId(id) as HTMLAnchorElement
type View = 'roteiro' | 'elenco' | 'acervo' | 'universo'
let catalog: PageInfo[],
  profile: PageInfo,
  series: Series,
  path = '',
  current = 1,
  request = 0
let indexText: string[] = []
const url = (n: number, view: View = 'roteiro') =>
  '#' + path + '/' + pad(n) + (view === 'roteiro' ? '' : '/' + view)
function link(text: string, href: string, cls = '') {
  const a = el('a', text, cls)
  a.href = href
  return a
}

function toggleList(show: boolean) {
  chapters.classList.toggle('expanded', show)
  byId('showList').setAttribute('aria-expanded', String(show))
}
function selectList() {
  for (const a of chapters.querySelectorAll('a')) {
    if (a.hash === url(current)) a.setAttribute('aria-current', 'true')
    else a.removeAttribute('aria-current')
  }
  const active = chapters.querySelector<HTMLElement>('[aria-current]')
  if (active && chapters.clientHeight) {
    const top = active.getBoundingClientRect().top - chapters.getBoundingClientRect().top
    if (top < 0 || top + active.offsetHeight > chapters.clientHeight)
      chapters.scrollTop += top - chapters.clientHeight / 2 + active.offsetHeight / 2
  }
}
function list() {
  const q = normalize(search.value)
  const rows = series.chapters.filter(
    (c, i) => !q || (/^\d+$/.test(q) ? c.number === Number(q) : indexText[i].includes(q)),
  )
  chapters.replaceChildren()
  for (const ch of rows) {
    const row = link('', url(ch.number))
    row.append(el('span', pad(ch.number)), el('strong', ch.title), el('time', duration(ch.seconds)))
    chapters.append(row)
  }
  if (!rows.length) chapters.append(el('p', 'Nenhum capítulo encontrado.'))
  selectList()
}
function script(c: Chapter) {
  const paper = el('article', '', 'paper')
  const meta = el('div', '', 'folio')
  meta.append(el('span', 'Capítulo ' + pad(c.number)), el('time', duration(c.seconds) + ' · estimado'))
  paper.append(meta, el('h2', c.title), el('div', c.setting, 'setting'), el('p', c.summary, 'summary'))
  const cast = el('div', '', 'roles')
  for (const name of c.cast)
    cast.append(link(name, url(c.number, 'elenco') + '/' + encodeURIComponent(role(name))))
  paper.append(cast)
  const project = series.projects[c.number]
  const actions = el('div', '', 'playback')
  if (project && reels.has(project))
    actions.append(playback(project, 'Assistir ao capítulo ' + pad(c.number)))
  if (series.opening && reels.has(series.opening)) actions.append(playback(series.opening, 'Abertura'))
  if (project) actions.append(link('Abrir cena 3D ↗', '/cena/' + project, 'project'))
  if (actions.childElementCount) paper.append(actions)
  for (const [i, l] of c.script.entries()) {
    const row = el('div', '', !i ? 'hook' : l.who ? 'line' : 'action')
    if (l.who) row.append(el('span', (!i ? 'Gancho  /  ' : '') + l.who))
    row.append(el('p', l.text))
    paper.append(row)
  }
  const objects = series.assets.filter(a => a.kind !== 'personagem' && a.chapters?.includes(c.number))
  if (objects.length) {
    const links = el('div', '', 'roles')
    for (const a of objects)
      links.append(link(a.name, url(c.number, 'acervo') + '/' + encodeURIComponent(a.name)))
    paper.append(el('h3', 'Referências de continuidade'), links)
  }
  const post = el('section', '', 'post')
  const copy = el('button', 'Copiar')
  const text = el('p', c.post)
  copy.onclick = async () => {
    try {
      await navigator.clipboard.writeText(c.post)
      copy.textContent = 'Copiado'
    } catch {
      window.getSelection()?.selectAllChildren(text)
      copy.textContent = 'Use ⌘C'
    }
  }
  post.append(el('h3', 'Descrição da postagem'), copy, text)
  paper.append(post)
  const next = series.chapters[c.number]
  if (next)
    paper.append(
      link('Próximo  ·  ' + pad(next.number) + '   ' + next.title + '  →', url(next.number), 'advance'),
    )
  content.append(paper)
}
function references(story: string, numbers: number[]) {
  const refs = el('div', '', 'references')
  for (const n of numbers) {
    const ref = link(pad(n), '#' + profile.id + '/' + story + '/' + pad(n))
    ref.setAttribute('aria-label', 'Capítulo ' + pad(n))
    if (story === stories.value) {
      ref.title = series.chapters[n - 1].title
      if (n === current) ref.setAttribute('aria-current', 'true')
    }
    refs.append(ref)
  }
  return refs
}
function universe(id?: string) {
  const world = profile.world
  const area = el('section', '', 'inventory universe')
  content.append(area)
  if (!world) {
    area.append(el('p', 'Confira o arquivo universo.json desta página e os vínculos com os capítulos.'))
    return
  }
  const labels = { lugar: 'Lugar', midia: 'Mídia', nucleo: 'Núcleo', morador: 'Morador' }
  area.append(el('h2', world.title), el('p', 'Referências compartilhadas entre os enredos desta página.'))
  if (world.ideas.length) {
    const ideas = el('details', '', 'ideas')
    const head = el('summary')
    head.append(el('strong', 'Ideias para outras histórias'), el('span', 'Rascunho'))
    ideas.append(head, ...world.ideas.map(idea => el('p', idea)))
    area.append(ideas)
  }
  let chosen: HTMLElement | undefined
  for (const people of [false, true]) {
    const group = world.entries.filter(e => (e.kind === 'morador') === people)
    if (!group.length) continue
    area.append(el('h3', (people ? 'Moradores' : 'Lugares, mídias e núcleos') + ' · ' + group.length))
    for (const item of group) {
      const entry = el('details')
      entry.open = id === item.id || (!id && item === world.entries[0])
      if (id === item.id) chosen = entry
      const head = el('summary')
      head.append(el('strong', item.name), el('span', labels[item.kind]))
      entry.append(head, el('p', item.note))
      if (item.model) entry.append(link('Ver modelo 3D ↗', '/#modelo/' + item.model, 'project'))
      for (const a of item.appearances) {
        entry.append(
          el('div', a.title, 'story-title'),
          el('div', a.role, 'story-role'),
          references(a.story, a.chapters),
        )
      }
      area.append(entry)
    }
  }
  if (chosen) chosen.scrollIntoView({ block: 'start' })
}
function inventory(view: View, name?: string) {
  const cast = view === 'elenco'
  const names = new Set(series.chapters.flatMap(c => c.cast.map(role)))
  const collection = cast
    ? Array.from(
        names,
        n =>
          series.assets.find(a => a.kind === 'personagem' && a.name === n) ?? {
            kind: 'personagem' as const,
            name: n,
            note: '',
          },
      )
    : series.assets.filter(a => a.kind !== 'personagem')
  const area = el('section', '', 'inventory')
  area.append(
    el('h2', cast ? 'Elenco do enredo' : 'Cenários e objetos'),
    el(
      'p',
      cast
        ? 'Capítulos com participação em cena, por voz, imagem ou mensagem.'
        : 'Fichas de continuidade do enredo. Os números abrem os capítulos de referência.',
    ),
  )
  let chosen: HTMLElement | undefined
  for (const item of collection) {
    const nums = cast
      ? series.chapters.filter(c => c.cast.some(v => role(v) === item.name)).map(c => c.number)
      : (item.chapters ?? [])
    const entry = el('details')
    entry.open = name === item.name || (!name && item === collection[0])
    if (name === item.name) chosen = entry
    const heading = el('summary')
    const type = cast ? pad(nums.length) + ' cap.' : item.kind === 'cenario' ? 'Cenário' : 'Objeto'
    heading.append(el('strong', item.name), el('span', type))
    entry.append(heading)
    if (item.note) entry.append(el('p', item.note))
    const shared = cast
      ? profile.world?.entries.find(e =>
          e.appearances.some(a => a.story === stories.value && a.castAs === item.name),
        )
      : undefined
    const model = item.model ?? shared?.model
    if (model) entry.append(link('Ver modelo 3D ↗', '/#modelo/' + model, 'project'))
    else entry.append(el('small', 'A modelar'))
    if (shared)
      entry.append(link('Ver no universo →', url(current, 'universo') + '/' + shared.id, 'project shared'))
    entry.append(references(stories.value, nums))
    area.append(entry)
  }
  if (!collection.length) area.append(el('p', 'Nenhuma ficha cadastrada.'))
  content.append(area)
  if (chosen) chosen.scrollIntoView({ block: 'start' })
}
function render(view: View, name?: string) {
  const c = series.chapters[current - 1]
  document.title = c.title + ' · ' + series.title + ' · ThreeDim'
  byId('position').textContent = pad(c.number) + ' / ' + pad(series.chapters.length)
  for (const [id, n] of [
    ['prev', current - 1],
    ['next', current + 1],
  ] as const) {
    if (series.chapters[n - 1]) anchor(id).href = url(n)
    else anchor(id).removeAttribute('href')
  }
  for (const [id, key] of [
    ['scriptTab', 'roteiro'],
    ['castTab', 'elenco'],
    ['assetsTab', 'acervo'],
    ['worldTab', 'universo'],
  ] as const) {
    const tab = anchor(id)
    tab.href = url(current, key)
    if (key === view) tab.setAttribute('aria-current', 'page')
    else tab.removeAttribute('aria-current')
  }
  byId('steps').hidden = view !== 'roteiro'
  content.replaceChildren()
  content.scrollTop = 0
  window.scrollTo(0, 0)
  if (view === 'roteiro') script(c)
  else if (view === 'universo') universe(name)
  else inventory(view, name)
  toggleList(false)
  selectList()
}
function options(select: HTMLSelectElement, items: { id: string; title: string }[], id: string) {
  select.replaceChildren(...items.map(i => new Option(i.title, i.id)))
  select.value = id
  select.hidden = items.length <= 1
}
async function get<T>(route: string): Promise<T> {
  const result = await fetch('/api/paginas' + route)
  if (!result.ok) throw Error()
  return result.json()
}
function notice(message: string) {
  main.hidden = true
  status.hidden = false
  status.textContent = message
}
async function navigate() {
  if (player.open) player.close()
  const seq = ++request
  try {
    const [p, s, n, v, name] = location.hash.slice(1).split('/')
    const page = catalog.find(a => a.id === p) ?? catalog[0]
    if (!page) return notice('Nenhuma página cadastrada neste Studio.')
    const choice = page.stories.find(a => a.id === s) ?? page.stories[0]
    const key = page.id + '/' + choice.id
    if (path !== key) {
      const data = await get<Series>('/' + key)
      if (data.opening || Object.keys(data.projects).length) {
        const items: Project[] = await fetch('/api/projetos')
          .then(r => (r.ok ? r.json() : []))
          .catch(() => [])
        if (seq !== request) return
        reels.clear()
        for (const item of items) if (item.clips.some(c => c.kind === 'reel')) reels.add(item.id)
      }
      if (seq !== request) return
      path = key
      series = data
      profile = page
      byId('worldTab').hidden = !profile.world && !profile.worldInvalid
      byId('castTab').replaceChildren(
        'Elenco',
        el('span', ' · ' + new Set(series.chapters.flatMap(c => c.cast.map(role))).size),
      )
      byId('assetsTab').replaceChildren(
        'Acervo',
        el('span', ' · ' + series.assets.filter(a => a.kind !== 'personagem').length),
      )
      options(pages, catalog, page.id)
      options(stories, page.stories, choice.id)
      byId('pageName').textContent = page.title
      byId('genre').textContent = page.genre + '   /   ' + page.handle
      byId('volume').textContent = 'Enredo ' + pad(page.stories.indexOf(choice) + 1)
      byId('storyName').textContent = series.title
      byId('total').textContent =
        series.chapters.length +
        ' cap.  ·  ' +
        duration(series.chapters.reduce((sum, c) => sum + c.seconds, 0)) +
        ' est.'
      const cover = byId('cover') as HTMLImageElement
      cover.hidden = false
      cover.onerror = () => {
        cover.hidden = true
      }
      cover.src = '/api/paginas/' + key + '/capa'
      indexText = series.chapters.map(c =>
        normalize([c.title, c.setting, c.summary, ...c.cast, ...c.script.map(l => l.text)].join(' ')),
      )
      search.value = ''
      list()
    }
    current = series.chapters[Number(n) - 1]?.number ?? 1
    const view =
      v === 'elenco' || v === 'acervo' || (v === 'universo' && !byId('worldTab').hidden) ? v : 'roteiro'
    if (!location.hash) history.replaceState(null, '', url(current))
    if (search.value && !Array.from(chapters.querySelectorAll('a')).some(a => a.hash === url(current))) {
      search.value = ''
      list()
    }
    main.hidden = false
    status.hidden = true
    render(view, name ? decodeURIComponent(name) : undefined)
  } catch {
    if (seq === request)
      notice('Não foi possível ler o enredo. Confira o roteiro e as fichas de continuidade.')
  }
}

pages.onchange = () => {
  location.hash = pages.value
}
stories.onchange = () => {
  location.hash = pages.value + '/' + stories.value
}
search.oninput = () => {
  toggleList(true)
  list()
}
byId('showList').onclick = () => {
  toggleList(!chapters.classList.contains('expanded'))
  selectList()
}
chapters.addEventListener('click', e => {
  if ((e.target as Element).closest('a')) toggleList(false)
})
get<PageInfo[]>('')
  .then(data => {
    catalog = data.filter(p => p.stories.length)
    window.addEventListener('hashchange', navigate)
    return navigate()
  })
  .catch(() => notice('Não foi possível carregar as páginas locais.'))
