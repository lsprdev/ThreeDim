'use strict'
const $ = id => document.getElementById(id)
const items = galeria.assets
const detail = $('detail'), surface = $('surface'), canvas = $('spin'), still = $('still')
const storageKey = 'rockstar.revisao.v1'
let notes = {}, persistent = true
try {
  const saved = JSON.parse(localStorage.getItem(storageKey) || '{}')
  for (const {key} of items) if (typeof saved[key] === 'string') notes[key] = saved[key]
} catch { persistent = false }

const timecode = item => '00:' + String(Math.floor(item.t)).padStart(2, '0')
const photo = (item, mode) => mode + '/' + item.id + '.jpg'
const clamp = (n, min, max) => Math.min(max, Math.max(min, n))
let index = 0, view = 'modelo', mode = view
let render, fallback = false, pending = false, drag
let yaw, tilt, zoom, pan, subject

const tiles = items.map((item, i) => {
  const tile = document.createElement('button')
  tile.className = 'tile'
  tile.innerHTML = '<span class="thumb"><img alt=""></span><span class="meta"><span class="num"></span><span class="label"></span><span class="stamp"></span></span><span class="flag" aria-label="Com nota" hidden><svg><use href="#message"/></svg></span>'
  tile.querySelector('.num').textContent = item.id
  tile.querySelector('.label').textContent = item.label
  tile.querySelector('.stamp').textContent = timecode(item)
  tile.onclick = () => {
    mode = view
    select(i)
    detail.showModal()
  }
  $('grid').append(tile)
  return tile
})
function updateGrid() {
  for (const button of document.querySelectorAll('[data-view]')) {
    button.setAttribute('aria-pressed', button.dataset.view === view)
    button.onclick = () => { view = button.dataset.view; updateGrid() }
  }
  tiles.forEach((tile, i) => { tile.querySelector('img').src = photo(items[i], view) })
}
function updateNotes() {
  const active = items.map(item => Boolean(notes[item.key]?.trim()))
  tiles.forEach((tile, i) => { tile.querySelector('.flag').hidden = !active[i] })
  $('count').textContent = active.filter(Boolean).length
  $('status').textContent = !persistent ? 'Notas temporárias. Salve o TXT antes de sair.' :
    active[index] ? 'Nota salva neste navegador.' : 'As notas ficam neste navegador.'
}
updateGrid()
updateNotes()

function draw() {
  if (pending) return
  pending = true
  requestAnimationFrame(() => {
    pending = false
    if (!detail.open) return
    const studio = mode === 'modelo'
    if (studio && !fallback) {
      canvas.hidden = false
      try {
        render ||= createInspector(canvas)
        render(subject, yaw, tilt, zoom, pan)
      } catch (error) {
        console.warn('Usando imagem de estúdio.', error)
        fallback = true
      }
    }
    canvas.hidden = !studio || fallback
    still.hidden = !canvas.hidden
    if (canvas.hidden) {
      still.style.transform = 'translate(' + (pan[0]*50) + '%, ' + (-pan[1]*50) + '%) scale(' + zoom + ')'
      $('hint').textContent = (studio ? '3D indisponível. ' : '') + 'Amplie a imagem e arraste para mover.'
    } else {
      $('hint').textContent = 'Arraste para girar. Use Shift ao arrastar para mover. Dê dois cliques para voltar à vista inicial.'
    }
    $('level').textContent = Math.round(zoom*100) + '%'
    $('out').disabled = zoom <= .6
    $('in').disabled = zoom >= 4
  })
}
function reset() {
  yaw = subject.yaw
  tilt = subject.tilt
  zoom = 1
  pan = [0, 0]
  drag = null
  draw()
}
function setMode(nextMode, portrait = false) {
  mode = nextMode
  const item = items[index]
  subject = portrait ? {...item, ...item.portrait} : item
  $('portrait').hidden = mode !== 'modelo' || !item.portrait
  $('portrait').textContent = portrait ? 'Ver corpo inteiro' : 'Ver máscara'
  for (const button of document.querySelectorAll('[data-mode]')) {
    button.setAttribute('aria-pressed', button.dataset.mode === mode)
  }
  still.src = portrait ? 'modelo/mascara.jpg' : photo(item, mode)
  still.alt = portrait ? 'Máscara do manequim em detalhe' : item.label + (mode === 'modelo' ? ' em estúdio' : ' na abertura')
  $('jpg').href = still.src
  reset()
}
$('portrait').onclick = () => setMode('modelo', subject === items[index])
function select(i) {
  index = (i + items.length) % items.length
  const item = items[index]
  $('counter').textContent = item.id + ' / ' + items.length
  $('type').textContent = item.category + ' · ' + timecode(item)
  $('name').textContent = item.label
  $('tip').textContent = item.tip
  $('glb').href = 'glb/' + item.key + '.glb'
  $('note').value = notes[item.key] || ''
  detail.scrollTop = 0
  setMode(mode)
  updateNotes()
}
for (const button of document.querySelectorAll('[data-mode]')) button.onclick = () => setMode(button.dataset.mode)
for (const button of document.querySelectorAll('[data-close]')) button.onclick = () => button.closest('dialog').close()
$('before').onclick = () => select(index - 1)
$('after').onclick = () => select(index + 1)
detail.onkeydown = e => {
  if (e.target === $('note') || e.altKey || e.metaKey || e.ctrlKey) return
  if (e.key === 'ArrowLeft') select(index - 1)
  if (e.key === 'ArrowRight') select(index + 1)
}
window.addEventListener('resize', draw)
canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); fallback = true; reset() })
canvas.addEventListener('webglcontextrestored', () => { render = null; fallback = false; reset() })

function magnify(factor) {
  zoom = clamp(zoom * factor, .6, 4)
  if (zoom <= 1 && canvas.hidden) pan = [0, 0]
  draw()
}
$('in').onclick = () => magnify(1.25)
$('out').onclick = () => magnify(.8)
$('reset').onclick = reset
surface.ondblclick = reset
surface.addEventListener('wheel', e => {
  e.preventDefault()
  magnify(Math.exp(-clamp(e.deltaY, -100, 100) * .003))
}, {passive:false})
surface.onpointerdown = e => {
  if (drag || e.button !== 0) return
  surface.setPointerCapture(e.pointerId)
  drag = {id:e.pointerId, x:e.clientX, y:e.clientY}
}
surface.onpointermove = e => {
  if (!drag || e.pointerId !== drag.id) return
  const dx = e.clientX - drag.x, dy = e.clientY - drag.y
  drag.x = e.clientX
  drag.y = e.clientY
  if (canvas.hidden || e.shiftKey) {
    const max = canvas.hidden ? Math.max(0, zoom-1) : zoom
    pan[0] = clamp(pan[0] + 2*dx/surface.clientWidth, -max, max)
    pan[1] = clamp(pan[1] - 2*dy/surface.clientHeight, -max, max)
  } else {
    yaw -= dx * .45
    tilt = clamp(tilt + dy * .36, -85, 85)
  }
  draw()
}
surface.onlostpointercapture = e => { if (e.pointerId === drag?.id) drag = null }

$('note').oninput = () => {
  notes[items[index].key] = $('note').value
  try {
    localStorage.setItem(storageKey, JSON.stringify(notes))
    persistent = true
  } catch { persistent = false }
  updateNotes()
}
$('all').onclick = $('summary').onclick = () => {
  const entries = items.filter(item => notes[item.key]?.trim())
  $('list').value = entries.map(item => item.id + ' · ' + item.label + ' (' + timecode(item) + ')\n' + notes[item.key].trim()).join('\n\n')
  $('help').textContent = entries.length ? 'Copie as notas e cole na conversa. Nada é enviado automaticamente.' :
    'Abra uma peça e escreva o que mudaria. Suas notas vão aparecer aqui.'
  $('save').disabled = $('copy').disabled = !entries.length
  $('notes').showModal()
}
$('copy').onclick = async () => {
  const list = $('list')
  let copied = false
  try {
    await navigator.clipboard.writeText(list.value)
    copied = true
  } catch {
    list.focus()
    list.select()
    try { copied = document.execCommand('copy') } catch {}
  }
  $('help').textContent = copied ? 'Notas copiadas. Cole na conversa.' : 'Use ⌘C ou Ctrl+C para copiar a seleção.'
}
$('save').onclick = () => {
  const link = document.createElement('a')
  link.download = 'revisao-rockstar.txt'
  link.href = URL.createObjectURL(new Blob([$('list').value], {type:'text/plain;charset=utf-8'}))
  link.click()
  setTimeout(() => URL.revokeObjectURL(link.href), 1000)
}
