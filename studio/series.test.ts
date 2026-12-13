import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdir, mkdtemp, realpath, rm, symlink, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import { start } from './server.ts'
import { openBrowser } from './browser.ts'

test('Páginas isola os enredos, associa o elenco e volta da ficha ao capítulo', async t => {
  const root = await realpath(await mkdtemp(join(tmpdir(), 'threedim-series-')))
  const { server, url } = await start(0, root)
  t.after(async () => {
    server.close()
    await rm(root, { recursive: true, force: true })
  })
  const api = url + 'api/paginas'
  assert.deepEqual(await (await fetch(api)).json(), [])
  const json = (path: string, item: unknown) =>
    writeFile(join(root, 'paginas', path + '.json'), JSON.stringify(item))
  const chapter = {
    title: 'A porta',
    number: 1,
    setting: 'Rua',
    seconds: 23,
    cast: ['Dora por telefone'],
    summary: 'Ela ouviu um som.',
    script: [{ who: 'DORA', text: 'Alguém aí?' }, { text: 'Silêncio.' }],
    post: 'Parte 1',
  }
  for (const page of ['a', 'b']) {
    for (const id of ['01', '02']) {
      await mkdir(join(root, 'paginas', page, id), { recursive: true })
      await json(page + '/' + id + '/roteiro', {
        title: page + ' ' + id,
        chapters: [chapter, { ...chapter, number: 2, title: 'O retorno', cast: ['Dora'] }],
      })
    }
    await json(page + '/pagina', { title: 'Canal ' + page, genre: 'Drama', handle: '@' + page })
  }
  await json('a/01/continuidade', {
    opening: '011-entrada',
    projects: { 1: '012-estreia', 2: '013-roteiro' },
    assets: [{ name: 'Chave', kind: 'objeto', note: 'Detalhe de cobre.', chapters: [1, 2] }],
  })
  await symlink(join(root, 'estudio.sqlite'), join(root, 'paginas', 'a', '01', 'capa.png'))
  assert.equal((await fetch(api + '/a/01/capa')).status, 404)
  assert.equal((await fetch(url + 'local/paginas/a/01/roteiro.json')).status, 404)
  assert.equal((await fetch(api + '/a/01')).headers.get('cache-control'), 'private, no-store')
  const resident = {
    id: 'vizinha',
    kind: 'morador',
    name: 'Doroteia',
    note: 'Usa um lenço estampado.',
    model: 'glb-' + 'a'.repeat(64),
    appearances: [
      { story: '01', role: 'Figurante na janela', chapters: [1] },
      { story: '02', role: 'Protagonista', castAs: 'Dora' },
    ],
  }
  const world = { title: 'Vila', ideas: ['Talvez ela volte.'], entries: [resident] }
  await json('a/universo', world)
  const browser = await openBrowser()
  t.after(() => browser.close())
  const p = await browser.newPage({ viewport: { width: 1190, height: 800 } })
  p.setDefaultTimeout(7000)
  await p.route('**/api/projetos', route =>
    route.fulfill({
      json: [
        { id: '011-entrada', clips: [{ kind: 'reel' }] },
        { id: '012-estreia', clips: [{ kind: 'reel' }] },
        { id: '013-roteiro', clips: [] },
      ],
    }),
  )
  await p.goto(url + 'paginas#a/01/01')
  await p.waitForSelector('.hook')
  for (const [button, id] of [
    ['Abertura', '011-entrada'],
    ['Assistir ao capítulo 01', '012-estreia'],
  ]) {
    await p.getByRole('button', { name: button }).click()
    assert.equal(await p.locator('dialog[open] video').getAttribute('src'), '/media/' + id + '/reel')
    await p.click('#dismiss')
    await p.waitForSelector('video[src]', { state: 'detached' })
  }
  assert.equal(await p.locator('#chapters a').count(), 2)
  await p.fill('#query', 'alguem')
  assert.equal(await p.locator('#chapters a').count(), 2)
  await p.fill('#query', 'retorno')
  await p.locator('#chapters a').click()
  await p.waitForSelector('.paper h2:text("O retorno")')
  assert.equal(await p.locator('.playback button').count(), 1)
  await p.locator('.roles a').first().click()
  await p.waitForSelector('.inventory details[open]')
  assert.equal(await p.locator('.inventory details').count(), 1)
  assert.equal(await p.locator('.references a').count(), 2)
  await p.click('#assetsTab')
  await p.getByText('Detalhe de cobre.').waitFor()
  await p.locator('.references a').first().click()
  await p.waitForSelector('.paper h2:text("A porta")')
  assert.equal(await p.inputValue('#query'), '')
  await p.setViewportSize({ width: 320, height: 750 })
  await p.click('#worldTab')
  await p.waitForSelector('.universe')
  await p.click('.ideas summary')
  await p.getByText('Talvez ela volte.').waitFor()
  assert.equal(await p.locator('.references a').count(), 3)
  assert.equal(await p.locator('.references [aria-current]').count(), 1)
  await p.locator('.references a').last().click()
  await p.waitForSelector('#storyName:text("a 02")')
  await p.waitForSelector('.paper h2:text("O retorno")')
  await p.click('#castTab')
  assert.equal(await p.locator('a[href^="/#modelo/"]').getAttribute('href'), '/#modelo/' + resident.model)
  await p.click('.shared')
  await p.waitForSelector('.universe details[open] strong:text("Doroteia")')
  assert.ok(p.url().endsWith('/universo/vizinha'))
  await p.locator('.references a').first().click()
  await p.waitForSelector('#storyName:text("a 01")')
  await p.click('#castTab')
  await p.waitForSelector('.inventory:not(.universe)')
  assert.equal(await p.locator('.shared').count(), 0)
  await p.setViewportSize({ width: 1190, height: 800 })
  await p.selectOption('#stories', '02')
  await p.waitForSelector('#storyName:text("a 02")')
  await p.click('#assetsTab')
  await p.getByText('Nenhuma ficha cadastrada.').waitFor()
  await p.selectOption('#pages', 'b')
  await p.waitForSelector('#storyName:text("b 01")')
  assert.equal(await p.locator('#worldTab').isVisible(), false)
  await p.setViewportSize({ width: 320, height: 750 })
  await p.click('#showList')
  await p.click('#chapters a:last-child')
  await p.waitForSelector('.paper h2:text("O retorno")')
  assert.equal(await p.locator('#chapters').isVisible(), false)
  assert.ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
  for (const appearances of [
    [{ story: 'b/01', role: 'Vizinha', chapters: [1] }],
    [{ story: '01', role: 'Vizinha', chapters: [3] }],
    [{ story: '01', role: 'Vizinha', castAs: 'Nome incorreto' }],
  ]) {
    await json('a/universo', { ...world, entries: [{ ...resident, appearances }] })
    const [a, b] = await (await fetch(api)).json()
    assert.equal(a.worldInvalid, true)
    assert.equal(a.world, undefined)
    assert.equal(b.stories.length, 2)
    assert.equal((await fetch(api + '/a/01')).status, 200)
  }
  await json('a/01/roteiro', { title: 'Inconsistente', chapters: [chapter, chapter] })
  assert.equal((await fetch(api + '/a/01')).status, 422)
})
