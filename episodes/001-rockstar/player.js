const $ = id => document.getElementById(id)
const film = $('film'), mode = $('mode'), voices = $('voices')
const slider = $('seek'), volume = $('volume')
const speech = window.speechSynthesis
const cues = window.falas
const lengthSeconds = Number(slider.max)
const narrated = 'rockstar.mp4'
const soundtrack = 'rockstar-trilha.mp4'
const chapters = [...document.querySelectorAll('[data-at]')]
const stamp = t => [Math.floor(t/60), Math.floor(t%60)].map(v=>String(v).padStart(2,'0')).join(':')
let previousSecond = -1
const levels = {pedro:90, browser:32, music:85}
let selected = mode.value, chosen = [], active = false, hold = false
let last = -1, utterance, watchdog, voiceSession = 0, playSession = 0, revision = 0
let clock, jumpTo = null

// The archive can be opened offline with only the narrated master.
// Metadata probes also work under file:// where fetch may be blocked.
for (const link of document.querySelectorAll('a[data-optional]')) {
  const sample = document.createElement('video')
  sample.preload = 'metadata'
  sample.onloadedmetadata = () => {
    link.href = link.dataset.optional
    link.hidden = false
    if (link.dataset.optional === soundtrack) {
      mode.querySelector('[value="music"]').disabled = false
      mode.querySelector('[value="browser"]').disabled = !speech
    }
  }
  sample.src = link.dataset.optional
}

function describe() {
  $('message').textContent = {
    pedro:'Narração em português brasileiro gravada no vídeo.',
    browser:'Prévia com síntese do aparelho. O MP4 narrado usa a voz de Pedro Alves.',
    music:'Trilha e efeitos sonoros, com legendas em português.'
  }[selected]
  $('volumeLabel').textContent = selected === 'browser' ? 'Trilha' : 'Volume'
  voices.hidden = selected !== 'browser'
}

function rank(voice) {
  return (/antonio|antônio|thiago|daniel|ricardo|felipe|fabio/i.test(voice.name) ? 60 : 0)
    + (/natural|premium|enhanced/i.test(voice.name) ? 10 : 0)
}
function options() {
  if (!speech) {
    mode.querySelector('[value="browser"]').disabled = true
    return
  }
  const previous = voices.value
  chosen = speech.getVoices().filter(o => /^pt[-_]br$/i.test(o.lang)).sort((a,b) => rank(b)-rank(a))
  if (!chosen.length) return
  voices.replaceChildren(...chosen.map(o => new Option(o.name, o.voiceURI)))
  if (chosen.some(o => o.voiceURI === previous)) voices.value = previous
}
function stopVoice() {
  voiceSession++
  clearTimeout(watchdog)
  if (utterance) speech.cancel()
  utterance = null
}
function speak(i) {
  stopVoice()
  if (selected !== 'browser' || !speech) return
  const cue = cues[i], elapsed = film.currentTime-cue.inicio
  if (cue.fim-film.currentTime < .38) return
  const words = cue.texto.split(' ')
  const skip = Math.max(0,Math.floor(words.length*elapsed/(cue.fim-cue.inicio)))
  const u = new SpeechSynthesisUtterance(words.slice(skip).join(' ')), id = voiceSession
  u.voice = chosen.find(o => o.voiceURI === voices.value) || chosen[0] || null
  u.lang = 'pt-BR'
  u.pitch = .89
  u.rate = Math.min(1.17,Math.max(.94,words.length/(2.56*(cue.fim-cue.inicio))))
  function finish(failed) {
    if (id !== voiceSession) return
    clearTimeout(watchdog)
    utterance = null
    if (failed) {
      changeMode('music')
      $('message').textContent = 'A voz do navegador não respondeu. Selecione Pedro Alves para ouvir a gravação.'
    } else if (hold && active) {
      hold = false
      resume()
    }
  }
  u.onend = () => finish(false)
  u.onerror = () => finish(true)
  utterance = u
  speech.speak(u)
  watchdog = setTimeout(() => { if (id === voiceSession && utterance) { finish(true); speech.cancel() } }, (cue.fim-cue.inicio+1.65)*1000)
}
function position(t) {
  slider.value = t
  if (Math.floor(t) === previousSecond) return
  previousSecond = Math.floor(t)
  $('time').textContent = stamp(t) + ' / ' + stamp(lengthSeconds)
  chapters.forEach((b,i) => {
    if (t >= +b.dataset.at && t < +(chapters[i+1]?.dataset.at ?? Infinity)) b.setAttribute('aria-current','true')
    else b.removeAttribute('aria-current')
  })
}
function tick() {
  if (!active) return
  const t = jumpTo ?? film.currentTime
  position(t)
  if (selected === 'browser' && !film.seeking && jumpTo === null) {
    const i = cues.findIndex(c => t >= c.inicio && t < c.fim)
    if (i >= 0 && i !== last) { last = i; speak(i) }
    if (utterance && last >= 0 && t >= cues[last].fim && !hold) { hold = true; film.pause() }
  }
  clock = requestAnimationFrame(tick)
}
function stop() {
  playSession++
  active = hold = false
  stopVoice()
  film.pause()
  cancelAnimationFrame(clock)
  $('watch').hidden = false
  $('play').textContent = '▶'
  $('play').setAttribute('aria-label','Reproduzir')
}
function resume() {
  const id = ++playSession
  film.play().catch(() => {
    if (id !== playSession) return
    stop()
    $('message').textContent = 'Não foi possível reproduzir esta faixa. Tente abrir o MP4 diretamente.'
  })
}
function play() {
  if (active) { stop(); return }
  if (jumpTo === null && (film.ended || film.currentTime >= lengthSeconds - .01)) film.currentTime = 0
  active = true
  last = -1
  $('watch').hidden = true
  $('play').textContent = 'Ⅱ'
  $('play').setAttribute('aria-label','Pausar')
  resume()
  tick()
}
function changeMode(value) {
  const previousTime = jumpTo ?? film.currentTime, wasPlaying = active
  const switchVideo = (selected === 'pedro') !== (value === 'pedro')
  stop()
  mode.value = selected = value
  describe()
  volume.value = levels[selected]
  film.volume = levels[selected]/100
  if (switchVideo) {
    const key = ++revision
    jumpTo = previousTime
    film.onloadedmetadata = () => {
      if (key !== revision) return
      film.onloadedmetadata = null
      film.currentTime = jumpTo ?? 0
      jumpTo = null
    }
    film.src = selected === 'pedro' ? narrated : soundtrack
    film.load()
  }
  if (wasPlaying) play()
}
function seek(t) {
  last = -1
  stopVoice()
  if (jumpTo !== null || film.readyState === 0) jumpTo = t
  else film.currentTime = t
  position(t)
  if (hold && active) { hold = false; resume() }
}
film.onloadedmetadata = () => {
  if (jumpTo !== null) { film.currentTime = jumpTo; jumpTo = null }
}
film.onended = () => { stop(); position(lengthSeconds) }
film.onerror = () => {
  stop()
  $('message').textContent = 'Confira o arquivo de vídeo ou escolha outra opção de áudio.'
}
$('play').onclick = $('watch').onclick = film.onclick = play
$('back').onclick = () => { stop(); seek(0); play() }
slider.oninput = () => seek(+slider.value)
volume.oninput = () => { levels[selected] = +volume.value; film.volume = +volume.value/100 }
mode.onchange = () => changeMode(mode.value)
voices.onchange = () => seek(film.currentTime)
$('full').onclick = () => {
  const theatre = $('theatre') || $('stage')
  if (document.fullscreenElement) document.exitFullscreen()
  else if (theatre.requestFullscreen) theatre.requestFullscreen()
  else film.webkitEnterFullscreen?.()
}
chapters.forEach(button => {
  button.onclick = () => {
    seek(+button.dataset.at)
    if (!active) play()
    if ($('stage').getBoundingClientRect().top < 0) $('stage').scrollIntoView({block:'nearest'})
  }
})
position(0)
window.addEventListener('pagehide',stop)
document.addEventListener('visibilitychange',() => { if (document.hidden) stop() })
document.addEventListener('keydown',e => {
  if (e.target.matches('button,select,input,a')) return
  if (e.code === 'Space') { e.preventDefault(); play() }
  if (e.code === 'ArrowRight' || e.code === 'ArrowLeft') {
    e.preventDefault()
    seek(Math.min(lengthSeconds,Math.max(0,(jumpTo ?? film.currentTime)+(e.code === 'ArrowRight' ? 5 : -5))))
  }
})
options()
speech?.addEventListener?.('voiceschanged',options)
film.volume = levels[selected]/100
describe()
