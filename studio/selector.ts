import type { Clip, Project } from './projects.ts'

const grid = document.querySelector<HTMLElement>('#projects')!
const sort = document.querySelector<HTMLSelectElement>('#sort')!
const template = document.querySelector<HTMLTemplateElement>('#card')!
const message = document.querySelector<HTMLElement>('#message')!
const dialog = document.querySelector('dialog')!
const video = document.querySelector('video')!
const failure = document.querySelector<HTMLElement>('#failure')!
const date = new Intl.DateTimeFormat('pt-BR', {
  day: '2-digit',
  month: 'short',
  hour: '2-digit',
  minute: '2-digit',
})
const labels = { preview: 'Prévia', reel: 'Reel final', filme: 'Filme completo' }
let data: Project[] = []
let lastResponse = ''
let fetching = false

function play(project: Project, clip: Clip) {
  document.querySelector('#playing')!.textContent = project.title + ' · ' + labels[clip.kind]
  failure.hidden = true
  video.classList.toggle('wide', !!(clip.width && clip.height && clip.width > clip.height))
  video.src = '/media/' + project.id + '/' + clip.kind + '?v=' + clip.updated
  dialog.showModal()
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
  refresh()
})

function card(project: Project) {
  const el = template.content.querySelector('article')!.cloneNode(true) as HTMLElement
  const cover = el.querySelector('button')!
  const image = el.querySelector('img')!
  const link = el.querySelector('a')!
  const actions = el.querySelector<HTMLElement>('.actions')!
  const [current, ...extras] = project.clips
  const pilot = project.id === '002-mouse'
  const review = pilot ? 'Abrir piloto 3D' : project.model ? 'Ver modelo 3D' : 'Abrir biblioteca'
  el.dataset.project = project.id
  link.href = pilot ? '/#piloto' : project.model ? '/#modelo/' + project.model : '/'
  link.querySelector('span')!.textContent = review
  if (project.cover) image.src = '/media/' + project.id + '/poster?v=' + project.cover
  else image.hidden = true
  el.querySelector('small')!.textContent = 'EP. ' + project.id.split('-')[0]
  el.querySelector('h2')!.textContent = project.title
  const badge = el.querySelector<HTMLElement>('.badge')!
  badge.dataset.kind = current?.kind ?? 'draft'
  badge.textContent = current ? labels[current.kind] : 'Em produção'
  if (project.rendering) {
    badge.textContent = 'Renderizando…'
    badge.dataset.kind = 'preview'
  }
  const runtime = el.querySelector<HTMLElement>('.runtime')!
  runtime.hidden = !current?.seconds
  cover.setAttribute(
    'aria-label',
    (current ? 'Assistir · ' + labels[current.kind] : review) + ' · ' + project.title,
  )
  if (current) {
    const time = el.querySelector('time')!
    time.dateTime = new Date(current.updated).toISOString()
    time.textContent = date.format(current.updated).replace('.,', ' ·')
    time.title = 'Arquivo atualizado em ' + new Date(current.updated).toLocaleString('pt-BR')
    if (current.seconds) {
      const seconds = Math.round(current.seconds)
      runtime.textContent = [Math.floor(seconds / 60), seconds % 60]
        .map(n => String(n).padStart(2, '0'))
        .join(':')
    }
    const { width: w, height: h } = current
    const specs = []
    if (w && h) {
      if (w * 16 === h * 9) specs.push('9:16')
      if (w * 9 === h * 16) specs.push('16:9')
      specs.push(w + ' × ' + h)
    }
    if (current.silent) specs.push('Sem áudio')
    el.querySelector('p')!.textContent = specs.join('   ·   ') || 'MP4 local'
    cover.onclick = () => play(project, current)
  } else {
    el.querySelector('.start')!.remove()
    el.querySelector('p')!.textContent = 'Sem vídeo renderizado neste computador'
    cover.onclick = () => link.click()
  }
  for (const clip of extras) {
    const btn = document.createElement('button')
    btn.textContent = labels[clip.kind]
    btn.onclick = () => play(project, clip)
    actions.append(btn)
  }
  return el
}
function render() {
  const list = [...data]
  if (sort.value === 'title') list.sort((a, b) => a.title.localeCompare(b.title, 'pt-BR'))
  grid.replaceChildren(...list.map(card))
  document.querySelector('#count')!.textContent = String(list.length)
}
async function refresh() {
  if (document.hidden || fetching || dialog.open) return
  fetching = true
  try {
    const response = await fetch('/api/projetos')
    if (!response.ok) throw Error()
    const raw = await response.text()
    if (raw !== lastResponse) {
      data = JSON.parse(raw)
      render()
      lastResponse = raw
    }
    message.hidden = !!data.length
    message.textContent = data.length ? '' : 'Nenhum projeto encontrado.'
  } catch {
    message.hidden = false
    message.textContent = 'Sem conexão com o estúdio local. Tentando reconectar…'
  } finally {
    fetching = false
  }
}
sort.onchange = render
const toggles = document.querySelectorAll<HTMLButtonElement>('.toggle button')
toggles.forEach((button, index) => {
  button.onclick = () => {
    grid.classList.toggle('rows', index === 1)
    toggles.forEach(other => other.setAttribute('aria-pressed', String(button === other)))
  }
})
document.addEventListener('visibilitychange', refresh)
window.addEventListener('focus', refresh)
setInterval(refresh, 10_000)
refresh()
