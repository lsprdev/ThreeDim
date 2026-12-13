import { test } from 'node:test'
import assert from 'node:assert/strict'
import { mkdir, mkdtemp, realpath, rm, symlink, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { start } from './server.ts'
import { projects, type Project } from './projects.ts'
import { workspace } from '../engine/renderer/storage.ts'
import { openBrowser, seek } from './browser.ts'
import { shots } from '../episodes/002-mouse/shots.ts'
import type { Item } from '../library/catalog.ts'

test('A galeria só serve os recursos públicos previstos', async t => {
  const { server, url } = await start(0)
  t.after(() => {
    server.close()
  })
  for (const file of [
    '.env',
    'package.json',
    'studio/server.ts',
    'studio/projects.ts',
    'media/001-rockstar/elevenlabs.json',
    'media/002-mouse/filme',
    'media/099-exemplo/preview',
    '.cache/threedim/002-mouse/preview.mp4',
    'exports/001-rockstar/reel.mp4',
    'episodes/001-rockstar/rockstar.mp4',
  ]) {
    assert.equal((await fetch(url + file)).status, 404)
  }
  assert.equal((await fetch(url, { method: 'POST' })).status, 403)
})

test('Um projeto novo acompanha o ciclo da prévia até a entrega sem expor arquivos externos', async t => {
  const root = await realpath(await mkdtemp(join(tmpdir(), 'threedim-')))
  t.after(() => rm(root, { recursive: true, force: true }))
  const id = '003-teste',
    folder = join(root, 'episodes', id)
  await mkdir(folder, { recursive: true })
  assert.deepEqual(await projects(root), [])
  await writeFile(join(folder, 'projeto.json'), JSON.stringify({ title: 'Teste', private: 'ignorar' }))
  await symlink(join(folder, 'projeto.json'), join(folder, 'poster.jpg'))
  const [item] = await projects(root)
  assert.deepEqual(item, { id, title: 'Teste', model: undefined, cover: 0, rendering: false, clips: [] })
  const session = workspace(root, id)
  try {
    assert.ok((await projects(root))[0].rendering)
    session.preview(
      Buffer.from('amostra'),
      Buffer.from('prancha'),
      { episode: id, width: 540, height: 960, seconds: 45, audio: false },
      [],
    )
    const [clip] = (await projects(root))[0].clips
    assert.equal(clip.kind, 'preview')
    assert.equal(clip.silent, true)
    assert.equal(clip.seconds, 45)
    await writeFile(join(session.work, 'reel.mp4'), 'entrega')
    session.finish('teste', { episode: id, format: { width: 720, height: 1280 }, seconds: 10 }, () => {})
  } finally {
    session.close()
  }
  const [ready] = await projects(root)
  assert.equal(ready.rendering, false)
  assert.deepEqual(
    ready.clips.map(c => [c.kind, c.seconds, c.width]),
    [['reel', 10, 720]],
  )
})

test('O servidor envia apenas o intervalo pedido pelo player', async t => {
  const { server, url } = await start(0)
  t.after(() => {
    server.close()
  })
  const src = url + 'media/002-mouse/poster'
  const head = await fetch(src, { method: 'HEAD' })
  const size = Number(head.headers.get('content-length'))
  assert.ok(size > 2)
  const first = await fetch(src, { headers: { range: 'bytes=0-1' } })
  assert.equal(first.status, 206)
  assert.equal(first.headers.get('content-range'), 'bytes 0-1/' + size)
  assert.deepEqual([...new Uint8Array(await first.arrayBuffer())], [255, 216])
  const last = await fetch(src, { headers: { range: 'bytes=-2' } })
  assert.deepEqual([...new Uint8Array(await last.arrayBuffer())], [255, 217])
  const invalid = await fetch(src, { headers: { range: 'bytes=' + size + '-' } })
  assert.equal(invalid.status, 416)
})

test('Projetos funciona sem MP4 e reconhece atualizações ao retornar à tela', async t => {
  const { server, url } = await start(0)
  t.after(() => {
    server.close()
  })
  const browser = await openBrowser()
  t.after(async () => {
    await browser.close()
  })
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } })
  const list: Project[] = await (await fetch(url + 'api/projetos')).json()
  for (const item of list) item.clips = []
  await page.route('**/api/projetos', route => route.fulfill({ json: list }))
  await page.goto(url + 'projetos')
  const pilot = page.locator('[data-project="002-mouse"]')
  const rockstar = page.locator('[data-project="001-rockstar"]')
  await pilot.waitFor()
  assert.equal(await pilot.locator('.review').getAttribute('href'), '/#piloto')
  assert.equal(await rockstar.locator('.review').getAttribute('href'), '/#modelo/person')
  assert.equal(await pilot.locator('.badge').textContent(), 'Em produção')
  await page.getByRole('button', { name: 'Lista', exact: true }).click()
  assert.ok(await page.locator('#projects.rows').isVisible())
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
  await page.selectOption('#sort', 'title')
  list.find(p => p.id === '002-mouse')!.clips = [
    { kind: 'preview', seconds: 45, updated: Date.now(), silent: true },
  ]
  await page.evaluate(() => window.dispatchEvent(new Event('focus')))
  await pilot.getByText('00:45').waitFor()
  assert.equal(await pilot.locator('.badge').textContent(), 'Prévia')
  await rockstar.locator('button.cover').click()
  await page.waitForSelector('body[data-ready=true]')
  assert.equal(await page.locator('#name').textContent(), 'Mascarado')
  await page.getByRole('link', { name: 'Projetos' }).click()
  await pilot.locator('.review').click()
  await page.waitForSelector('body[data-ready=true]')
  assert.ok(await page.locator('#overlay').isVisible())
})

test('Chromium abre o catálogo, muda a cena, percorre a animação e os nove cortes em 9:16', async t => {
  const { server, url } = await start(0)
  t.after(() => {
    server.close()
  })
  const browser = await openBrowser()
  t.after(async () => {
    await browser.close()
  })
  const page = await browser.newPage({ viewport: { width: 1400, height: 880 } })
  const errors: string[] = []
  page.on('pageerror', e => errors.push(e.message))
  page.on('response', r => {
    if (r.status() >= 400) errors.push(r.url())
  })
  const started = performance.now()
  await page.goto(url)
  await page.waitForSelector('body[data-ready=true]')
  t.diagnostic(
    'Inicialização em ' + Math.round(performance.now() - started) + ' ms no Chromium ' + browser.version(),
  )
  const items: Item[] = await (await fetch(url + 'library/catalog.json')).json()
  const click = (selector: string) => page.locator(selector).click()
  const el = (id: string) => page.locator('#' + id)
  assert.equal(await el('count').textContent(), String(items.length))
  await el('search').fill('televisao')
  assert.equal(await el('count').textContent(), '1')
  await el('search').clear()
  await click('#filters button:text-is("Personagens")')
  assert.equal(await el('count').textContent(), '2')
  await click('#filters button:text-is("Todos")')
  const images = new Set<string>()
  async function shot() {
    const pixels = await page.evaluate(() =>
      document.querySelector('canvas')!.toDataURL('image/jpeg', 0.65),
    )
    assert.ok(pixels.length > 4000)
    images.add(pixels)
  }
  for (const item of items) {
    await click('[data-id="' + item.id + '"]')
    await el('notice').waitFor({ state: 'hidden' })
    assert.equal(await el('name').textContent(), item.name)
    await shot()
  }
  assert.equal(images.size, items.length)
  await click('[data-id=actor]')
  await page.mouse.move(680, 400)
  await page.mouse.down()
  await page.mouse.move(760, 420, { steps: 4 })
  await page.mouse.up()
  await shot()
  assert.equal(images.size, items.length + 1)
  await click('#reset')
  await click('#vertical')
  await click('#detail')
  await seek(page, 68)
  await click('#next')
  assert.equal(await el('scrub').inputValue(), '69')
  await click('#back')
  assert.equal(await el('scrub').inputValue(), '68')
  await el('body').selectOption('slim')
  await el('outfit').selectOption('hoodie')
  await el('mask').selectOption('visor')
  assert.equal(await el('glasses').isDisabled(), true)
  await el('body').selectOption('broad')
  await el('outfit').selectOption('sweater')
  await el('mask').selectOption('fabric')
  await click('#glasses')
  await click('#watch')
  await el('seat').selectOption('0.42')
  for (const index of [2, 3, 1]) {
    await click('.lights button:nth-child(' + index + ')')
    await shot()
  }
  assert.equal(images.size, items.length + 4)
  await el('motion').selectOption('sequence')
  await page.waitForFunction(() => document.querySelector<HTMLInputElement>('#scrub')!.valueAsNumber > 1)
  await seek(page, 386)
  await click('#speed')
  await click('#loop')
  assert.equal(await el('loop').getAttribute('aria-pressed'), 'false')
  await page.setViewportSize({ width: 390, height: 844 })
  await click('#pilot')
  assert.equal(page.url(), url + '#piloto')
  let first = 0
  for (const [index, shot] of shots.entries()) {
    const end = shot.end * 30
    await el('shots').locator('button').nth(index).click()
    assert.equal(await el('scrub').inputValue(), String(first))
    for (const f of [first, (first + end) / 2, end - 1]) {
      await seek(page, f)
      assert.equal(await el('line').textContent(), shot.sentence)
      assert.equal(await el('shots').locator('button[aria-pressed=true]').count(), 1)
      const box = await el('frame').boundingBox(),
        line = await el('line').boundingBox()
      assert.ok(box && line && Math.abs(box.width / box.height - 9 / 16) < 0.005)
      assert.ok(
        line.y + line.height <= box.y + box.height * 0.85 && line.x + line.width <= box.x + box.width * 0.9,
      )
    }
    first = end
  }
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
  await page.reload()
  await page.waitForSelector('body[data-ready=true]')
  assert.ok(await el('overlay').isVisible())
  await click('#assets')
  assert.ok(await el('collection').isVisible())
  await page.goto(url + '#sequencia')
  await page.waitForFunction(
    () => document.querySelector<HTMLSelectElement>('#motion')!.value === 'sequence',
  )
  await seek(page, 419)
  assert.equal(await el('total').textContent(), '14s')
  assert.deepEqual(errors, [])
})
