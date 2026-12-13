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
  const parts = [labels[clip.kind], duration(clip)]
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
  button.querySelector('span')!.textContent = labels[clip.kind]
  button.querySelector('small')!.textContent = duration(clip)
  button.onclick = () => play(project, clip)
  return button
}
function card(project: Project) {
  const el = template.content.querySelector('article')!.cloneNode(true) as HTMLElement
  const image = el.querySelector('img')!
  const link = el.querySelector('a')!
  const actions = el.querySelector<HTMLElement>('.actions')!
  const review = project.model ? 'Abrir em 3D' : 'Abrir biblioteca'
  el.dataset.project = project.id
  link.href = project.model ? '/#modelo/' + project.model : '/'
  link.setAttribute('aria-label', review + ' · ' + project.title)
  link.querySelector('.open-model span')!.textContent = review
  if (project.cover) image.src = '/media/' + project.id + '/poster?v=' + project.cover
  else image.hidden = true
  el.querySelector('small')!.textContent = 'EP. ' + project.id.split('-')[0]
  el.querySelector('h2')!.textContent = project.title
  const updated = Math.max(0, ...project.clips.map(c => c.updated))
  const time = el.querySelector('time')!
  if (updated) {
    time.dateTime = new Date(updated).toISOString()
    time.textContent = date.format(updated).replace('.,', ' ·')
    time.title = 'Último vídeo atualizado em ' + new Date(updated).toLocaleString('pt-BR')
  } else time.remove()
  for (const clip of project.clips) actions.append(playerButton(project, clip))
  if (project.id === '003-mary-celeste') {
    const board = document.createElement('a')
    board.className = 'board'
    board.href = '/roteiro/' + project.id
    board.textContent = 'Roteiro e legendas'
    actions.append(board)
  }
  if (project.rendering || !project.clips.length || project.clips[0].silent) {
    const state = document.createElement('p')
    state.textContent = project.rendering
      ? 'Renderizando…'
      : !project.clips.length
        ? 'Sem vídeo local'
        : 'Sem áudio'
    actions.append(state)
  }
  return el
}
const normalize = (s: string) => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()
function render() {
  const search = normalize(query.value.trim())
  const list = data.filter(p => normalize(p.title + ' ' + p.id).includes(search))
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
  if (document.hidden || fetching || dialog.open) return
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
