import { test } from 'node:test'
import assert from 'node:assert/strict'
import { start } from './server.ts'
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
    'exports/001-rockstar/reel.mp4',
    'episodes/001-rockstar/rockstar.mp4',
  ]) {
    assert.equal((await fetch(url + file)).status, 404)
  }
  assert.equal((await fetch(url, { method: 'POST' })).status, 403)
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
