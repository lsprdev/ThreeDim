import type { Production } from '../engine/production/read.ts'
import { paint, type Variant } from '../engine/subtitles/paint.ts'
import { srt } from '../engine/subtitles/timing.ts'

const get = <T extends HTMLElement = HTMLElement>(selector: string) => document.querySelector<T>(selector)!
const notice = get('#notice'),
  canvas = get<HTMLCanvasElement>('canvas'),
  ctx = canvas.getContext('2d')!
const image = get<HTMLImageElement>('#stage img'),
  sound = get<HTMLAudioElement>('audio')
const scrub = get<HTMLInputElement>('#position'),
  play = get<HTMLButtonElement>('#play'),
  lines = get('#lines')
const clock = (seconds: number) =>
  [Math.floor(seconds / 60), Math.floor(seconds) % 60].map(n => String(n).padStart(2, '0')).join(':')
const button = (selector: string, on: boolean) => get(selector).setAttribute('aria-pressed', String(on))
function failure() {
  sound.pause()
  get('main').hidden = true
  notice.hidden = false
  notice.textContent = 'Falha na prévia. Confira o roteiro com pnpm threedim plan e o suporte a WebGL 2.'
}
async function setup() {
  const id = location.pathname.split('/').at(-1)!
  const response = await fetch('/api/roteiro/' + id)
  if (!response.ok) throw Error('Roteiro indisponível')
  const plan: Production = await response.json()
  const { plans, captions, frames, fps, speech } = plan
  const sample = id === 'exemplo',
    seconds = frames / fps
  document.title = plan.title + ' · Roteiro'
  get('h1').textContent = plan.title
  get('#episode').textContent =
    (sample ? 'Exemplo' : plan.channel === 'misterios' ? 'Mistérios' : plan.channel) +
    ' · ' +
    plans.length +
    ' planos · ' +
    fps +
    ' fps · ' +
    plan.format
  get('#voice').textContent =
    speech.voice
      .split('-')
      .map(s => s[0].toUpperCase() + s.slice(1))
      .join(' ') +
    ' · ' +
    speech.language +
    ' · ElevenLabs'
  get('#budget').textContent =
    (speech.reusable
      ? 'Voz reutilizada · 0 créditos novos'
      : 'Simulação · ' + speech.needed + ' créditos') +
    (speech.license === 'noncommercial-attribution' ? ' · Uso não comercial' : '')
  const link = get<HTMLAnchorElement>('#download')
  get('#styles').hidden = get('#captions').hidden = get('#downloads').hidden = !captions.length
  if (captions.length) {
    link.href = URL.createObjectURL(new Blob([srt(captions)], { type: 'application/x-subrip' }))
    link.download = plan.id + '.srt'
  }
  image.hidden = !sample
  canvas.hidden = sample
  scrub.max = String(frames - 1)
  const reel = '/media/' + id + '/reel'
  let hasSound = !sample && !!captions.length && (await fetch(reel, { method: 'HEAD' })).ok
  const mute = () => {
    hasSound = false
    get('#sound').textContent = 'Prévia sem áudio · Reel local indisponível'
  }
  if (hasSound) {
    sound.onerror = mute
    sound.onloadedmetadata = () => {
      if (Math.abs(sound.duration - seconds) > 0.05) mute()
    }
    sound.src = reel
  } else if (sample) get('#sound').textContent = 'Maquetes de referência · Sem narração'
  else mute()
  const film = sample
    ? undefined
    : (await import('../episodes/003-mary-celeste/film.ts')).film(canvas.width, canvas.height)
  const still = new Image()
  let current = 0,
    drawn = -1,
    active = -1,
    playing = false,
    byCaption = false,
    variant: Variant = 'ouro',
    loading = false
  let since = 0,
    teaser = !sample,
    animation = 0
  function updateList() {
    const index = byCaption
      ? captions.findIndex(c => c.start <= current / fps && current / fps < c.end)
      : plans.findIndex(p => p.start <= current && current < p.end)
    if (index === active) return
    active = index
    Array.from(lines.children).forEach((el, i) => {
      const on = i === active
      el.querySelector('button')!.setAttribute('aria-current', String(on))
      const links = el.querySelector<HTMLElement>('.sources')
      if (links) links.hidden = !on
    })
    const entry = lines.children[active] as HTMLElement | undefined
    if (entry) {
      const rect = entry.getBoundingClientRect(),
        bounds = lines.getBoundingClientRect()
      if (rect.top < bounds.top || rect.bottom > bounds.bottom)
        lines.scrollTop += rect.top - bounds.top - (bounds.height - rect.height) / 2
    }
  }
  function renderList(next: boolean) {
    active = -1
    byCaption = next
    button('#captions', next)
    button('#plans', !next)
    lines.replaceChildren()
    const count = next ? captions.length : plans.length
    for (let i = 0; i < count; i++) {
      const shot = plans[i],
        cue = captions[i]
      const n = next ? Math.ceil(cue.start * fps) : shot.start
      const row = document.createElement('div'),
        jump = document.createElement('button')
      row.className = 'entry'
      const time = document.createElement('time'),
        title = document.createElement('b')
      time.textContent = clock(n / fps)
      title.textContent = next
        ? cue.words.map(w => w.text).join(' ')
        : sample
          ? shot.environment.name
          : shot.name
      jump.append(time, title)
      jump.onclick = () => seek(n)
      row.append(jump)
      if (!next) {
        const p = document.createElement('p')
        p.textContent = shot.narration
        jump.append(p)
        if (shot.review !== 'checked') {
          const flag = document.createElement('em')
          flag.textContent = { dramatized: 'Dramatização', pending: 'Revisar', hypothesis: 'Hipótese' }[
            shot.review
          ]
          title.append(flag)
        }
        const refs = document.createElement('div')
        refs.className = 'sources'
        for (const ref of shot.refs) {
          const a = document.createElement('a')
          a.href = ref.url
          a.target = '_blank'
          a.rel = 'noreferrer'
          a.textContent = new URL(a.href).hostname.replace(/^www\./, '') + ' ↗'
          a.title = ref.consulted ? 'Consulta em ' + ref.consulted : 'Data pendente'
          refs.append(a)
        }
        row.append(refs)
      }
      lines.append(row)
    }
    updateList()
  }
  const cover = get<HTMLButtonElement>('#cover')
  cover.onclick = () => {
    const poster = canvas.cloneNode(false) as HTMLCanvasElement
    const context = poster.getContext('2d')!
    context.drawImage(still, 0, 0)
    paint(context, { ...plan, captions: [] }, drawn, variant)
    const download = document.createElement('a')
    download.download = plan.id + '-capa.jpg'
    download.href = poster.toDataURL('image/jpeg', 0.96)
    download.click()
  }
  function compose() {
    ctx.drawImage(still, 0, 0)
    paint(ctx, plan, drawn, variant)
    canvas.dataset.frame = String(drawn)
  }
  async function show() {
    if (loading) return
    loading = true
    cover.disabled = true
    try {
      do {
        const n = current
        if (film) {
          still.src = film.frame(n, false)
          await still.decode()
          drawn = n
          compose()
        } else {
          const shot = plans.find(p => p.start <= n && n < p.end)!
          image.src = '/' + shot.environment.thumbnail
          image.alt = shot.environment.name
          drawn = n
        }
      } while (current !== drawn)
    } catch {
      failure()
    } finally {
      loading = false
      cover.disabled = playing || drawn < 0
    }
  }
  function setFrame(n: number) {
    current = n
    scrub.valueAsNumber = n
    scrub.style.setProperty('--at', (100 * n) / (frames - 1) + '%')
    get('#clock').textContent = clock(n === frames - 1 ? seconds : n / fps) + ' / ' + clock(seconds)
    updateList()
    if (current !== drawn) void show()
  }
  function setStyle(value: Variant) {
    variant = value
    button('#gold', value === 'ouro')
    button('#ice', value === 'gelo')
    if (drawn >= 0 && !loading && film) compose()
  }
  function running(value: boolean) {
    playing = value
    cover.disabled = playing || loading || drawn < 0
    if (!value) {
      sound.pause()
      cancelAnimationFrame(animation)
    }
    play.title = value ? 'Pausar' : 'Reproduzir'
    play.setAttribute('aria-label', play.title)
    play.querySelector('path')!.setAttribute('d', value ? 'M5 3h5v18H5ZM14 3h5v18h-5Z' : 'M6 3v18l15-9Z')
  }
  function seek(n: number) {
    teaser = false
    running(false)
    setFrame(n)
  }
  function tick() {
    if (!playing) return
    const t = hasSound ? sound.currentTime : (performance.now() - since) / 1000
    setFrame(Math.min(frames - 1, Math.floor(t * fps)))
    if (t >= seconds || (hasSound && sound.ended)) running(false)
    else animation = requestAnimationFrame(tick)
  }
  play.onclick = () => {
    if (playing) {
      running(false)
      return
    }
    if (teaser || current === frames - 1) setFrame(0)
    teaser = false
    since = performance.now() - (current / fps) * 1000
    running(true)
    if (hasSound) {
      sound.currentTime = current / fps
      sound.play().catch(e => {
        if (e.name !== 'AbortError') mute()
      })
    }
    animation = requestAnimationFrame(tick)
  }
  scrub.oninput = () => seek(scrub.valueAsNumber)
  get('#plans').onclick = () => renderList(false)
  get('#captions').onclick = () => renderList(true)
  get('#gold').onclick = () => setStyle('ouro')
  get('#ice').onclick = () => setStyle('gelo')
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) running(false)
  })
  document.addEventListener('keydown', event => {
    if (event.code === 'Space' && event.target === document.body) {
      event.preventDefault()
      play.click()
    }
  })
  get('main').hidden = false
  notice.hidden = true
  renderList(false)
  setFrame(sample ? 0 : Math.round(fps * 0.75))
}
setup().catch(failure)
