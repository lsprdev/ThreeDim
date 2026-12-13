import type { Clip, Project } from './projects.ts'

const grid = document.querySelector<HTMLElement>('#projects')!
const sort = document.querySelector<HTMLSelectElement>('#sort')!
const query = document.querySelector<HTMLInputElement>('#query')!
const template = document.querySelector<HTMLTemplateElement>('#card')!
const clipTemplate = document.querySelector<HTMLTemplateElement>('#clip')!
const message = document.querySelector<HTMLElement>('#message')!
const dialog = document.querySelector('dialog')!
const versions = document.querySelector<HTMLElement>('#versions')!
const video = document.querySelector('video')!
const failure = document.querySelector<HTMLElement>('#failure')!
const date = new Intl.DateTimeFormat('pt-BR', {
  day: '2-digit',
  month: 'short',
  hour: '2-digit',
  minute: '2-digit',
})
const labels = { preview: 'Prévia', reel: 'Reel', filme: 'Filme completo' }
function label(clip: Clip) {
  if (clip.kind === 'reel' && clip.width && clip.height && clip.width > clip.height) return 'Vídeo'
  return labels[clip.kind]
}
let data: Project[] = []
let lastResponse = ''
let fetching = false

function duration(clip: Clip) {
  if (!clip.seconds) return ''
  const seconds = Math.round(clip.seconds)
  return [Math.floor(seconds / 60), seconds % 60].map(n => String(n).padStart(2, '0')).join(':')
}
function description(clip: Clip) {
  const { width: w, height: h } = clip
  const parts = [label(clip), duration(clip)]
  if (w && h) {
    if (w * 16 === h * 9) parts.push('9:16')
    if (w * 9 === h * 16) parts.push('16:9')
    parts.push(w + ' × ' + h)
  }
  if (clip.silent) parts.push('Sem áudio')
  return parts.filter(Boolean).join(' · ')
}
function play(project: Project, clip: Clip) {
  if (!dialog.open) {
    document.querySelector('#playing')!.textContent = project.title
    versions.hidden = project.clips.length < 2
    versions.replaceChildren(...project.clips.map(c => playerButton(project, c)))
    dialog.showModal()
  }
  for (const button of versions.querySelectorAll('button'))
    button.setAttribute('aria-pressed', String(button.dataset.clip === clip.kind))
  document.querySelector('#specs')!.textContent = description(clip)
  failure.hidden = true
  video.classList.toggle('wide', !!(clip.width && clip.height && clip.width > clip.height))
  video.src = '/media/' + project.id + '/' + clip.kind + '?v=' + clip.updated
  video.play().catch(() => {
    if (video.error) failure.hidden = false
  })
}
video.onloadedmetadata = () => video.classList.toggle('wide', video.videoWidth > video.videoHeight)
video.onerror = () => {
  if (dialog.open) failure.hidden = false
}
document.querySelector('#close')!.addEventListener('click', () => dialog.close())
dialog.addEventListener('click', event => {
  if (event.target === dialog) dialog.close()
})
dialog.addEventListener('close', () => {
  const parent = (document.activeElement as HTMLElement)?.closest<HTMLDetailsElement>('.more')
  if (parent) parent.querySelector('summary')!.focus()
  video.pause()
  video.removeAttribute('src')
  video.load()
  versions.replaceChildren()
  refresh()
})
function playerButton(project: Project, clip: Clip) {
  const button = clipTemplate.content.querySelector('button')!.cloneNode(true) as HTMLButtonElement
  button.dataset.clip = clip.kind
  button.title = description(clip)
  button.setAttribute('aria-label', 'Assistir · ' + description(clip) + ' · ' + project.title)
  button.querySelector('span')!.textContent = label(clip)
  button.querySelector('small')!.textContent = duration(clip)
  button.onclick = () => play(project, clip)
  return button
}
function card(project: Project) {
  const el = template.content.querySelector('article')!.cloneNode(true) as HTMLElement
  const image = el.querySelector('img')!
  const link = el.querySelector('a')!
  const actions = el.querySelector<HTMLElement>('.actions')!
  const draft = project.draft,
    personal = project.id.startsWith('cena-')
  const editor = '/cena/' + project.id
  const menu = el.querySelector<HTMLElement>('.options')!
  const more = el.querySelector<HTMLDetailsElement>('.more')!
  el.dataset.project = project.id
  const openScene = personal || !project.model
  link.href = openScene ? editor : '/#modelo/' + project.model
  link.setAttribute('aria-label', (openScene ? 'Editar cena' : 'Abrir em 3D') + ' · ' + project.title)
  el.querySelector<HTMLAnchorElement>('.edit')!.href = editor
  if (openScene) el.querySelector('.inspect')!.textContent = 'Editar cena ↗'
  if (project.cover) image.src = '/media/' + project.id + '/poster?v=' + project.cover
  else if (draft?.thumbnail) image.src = '/' + draft.thumbnail
  else image.hidden = true
  el.querySelector('small')!.textContent = personal ? 'Cena livre' : 'EP. ' + project.id.split('-')[0]
  el.querySelector('h2')!.textContent = project.title
  const updated = Math.max(draft?.updated ?? 0, ...project.clips.map(c => c.updated))
  const time = el.querySelector('time')!
  if (updated) {
    time.dateTime = new Date(updated).toISOString()
    time.textContent = date.format(updated).replace('.,', ' ·')
  } else time.remove()
  const facts = el.querySelector('.facts')!
  const [first, ...extra] = project.clips
  const info = first
    ? [
        label(first),
        duration(first),
        ...(extra.length ? [extra.map(c => label(c) + ' ' + duration(c)).join(' · ')] : []),
      ]
    : []
  if (first?.width && first.height && !extra.length) info.push(first.width > first.height ? '16:9' : '9:16')
  if (personal && draft) info.push('Rascunho', draft.seconds + ' s', draft.format)
  else if (draft) info.push('Com rascunho')
  if (project.rendering) info.push('Renderizando…')
  else if (!personal && (!first || first.silent)) info.push(first ? 'Sem áudio' : 'Sem vídeo local')
  facts.textContent = info.filter(Boolean).join('  ·  ')
  if (first) {
    const main = playerButton(project, first)
    main.querySelector('span')!.textContent = 'Assistir'
    actions.insertBefore(main, more)
  }
  function option(title: string, href: string, css = '') {
    const anchor = document.createElement('a')
    anchor.className = css
    anchor.href = href
    anchor.textContent = title
    menu.append(anchor)
  }
  if (project.id === '003-mary-celeste') option('Roteiro e legendas', '/roteiro/' + project.id, 'board')
  if (project.id === '002-mouse') option('Revisar os 9 planos', '/#cenas/mouse')
  if (!personal) option('Abrir modelo 3D', link.href)
  option('Duplicar como cena', editor + '?copiar')
  for (const clip of extra) menu.append(playerButton(project, clip))
  more.ontoggle = () => {
    if (more.open)
      for (const other of grid.querySelectorAll<HTMLDetailsElement>('details[open]'))
        if (other !== more) other.open = false
  }
  menu.addEventListener('click', () => {
    more.open = false
  })
  return el
}
function closeMenus() {
  for (const menu of grid.querySelectorAll<HTMLDetailsElement>('details[open]')) menu.open = false
}
document.addEventListener('click', e => {
  if (!(e.target as Element).closest('details')) closeMenus()
})
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') closeMenus()
})
const normalize = (s: string) => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()
function render() {
  const search = normalize(query.value.trim())
  const list = data.filter(p => normalize([p.title, p.draft?.title, p.id].join(' ')).includes(search))
  if (sort.value === 'title') list.sort((a, b) => a.title.localeCompare(b.title, 'pt-BR'))
  const focus = document.activeElement as HTMLElement | null
  const project = focus?.closest<HTMLElement>('[data-project]')?.dataset.project
  grid.replaceChildren(...list.map(card))
  if (project) {
    const selector = focus?.dataset.clip ? '[data-clip="' + focus.dataset.clip + '"]' : 'a'
    grid
      .querySelector<HTMLElement>('[data-project="' + project + '"] ' + selector)
      ?.focus({ preventScroll: true })
  }
  document.querySelector('#count')!.textContent = String(list.length)
  message.hidden = !!list.length
  message.textContent = data.length ? 'Nenhum projeto corresponde à busca.' : 'Nenhum projeto encontrado.'
}
async function refresh() {
  if ((document.hidden && lastResponse) || fetching || dialog.open || grid.querySelector('details[open]'))
    return
  fetching = true
  try {
    const response = await fetch('/api/projetos')
    if (!response.ok) throw Error()
    const raw = await response.text()
    if (raw !== lastResponse && !dialog.open) {
      data = JSON.parse(raw)
      render()
      lastResponse = raw
    }
  } catch {
    lastResponse = ''
    message.hidden = false
    message.textContent = 'Sem conexão com o Studio. Tentando reconectar…'
  } finally {
    fetching = false
  }
}
const toggles = document.querySelectorAll<HTMLButtonElement>('.toggle button')
function layout(rows: boolean) {
  grid.classList.toggle('rows', rows)
  toggles.forEach((button, index) => button.setAttribute('aria-pressed', String(rows === (index === 1))))
}
function remember() {
  try {
    localStorage.setItem('threedim.sort', sort.value)
    localStorage.setItem('threedim.view', grid.classList.contains('rows') ? 'rows' : 'grid')
  } catch {
    /* As preferências ainda funcionam nesta aba. */
  }
}
try {
  if (localStorage.getItem('threedim.sort') === 'title') sort.value = 'title'
  layout(localStorage.getItem('threedim.view') === 'rows')
} catch {
  /* O armazenamento pode estar desabilitado. */
}
query.oninput = render
sort.onchange = () => {
  remember()
  render()
}
toggles.forEach((button, index) => {
  button.onclick = () => {
    layout(index === 1)
    remember()
  }
})
document.addEventListener('visibilitychange', refresh)
window.addEventListener('focus', refresh)
setInterval(refresh, 10_000)
refresh()
