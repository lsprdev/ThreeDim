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
    assets: [{ name: 'Chave', kind: 'objeto', note: 'Detalhe de cobre.', chapters: [1, 2] }],
  })
  await symlink(join(root, 'estudio.sqlite'), join(root, 'paginas', 'a', '01', 'capa.png'))
  assert.equal((await fetch(api + '/a/01/capa')).status, 404)
  assert.equal((await fetch(url + 'local/paginas/a/01/roteiro.json')).status, 404)
  assert.equal((await fetch(api + '/a/01')).headers.get('cache-control'), 'private, no-store')
  const browser = await openBrowser()
  t.after(() => browser.close())
  const p = await browser.newPage({ viewport: { width: 1190, height: 800 } })
  p.setDefaultTimeout(7000)
  await p.goto(url + 'paginas#a/01/01')
  await p.waitForSelector('.hook')
  assert.equal(await p.locator('#chapters a').count(), 2)
  await p.fill('#query', 'alguem')
  assert.equal(await p.locator('#chapters a').count(), 2)
  await p.fill('#query', 'retorno')
  await p.locator('#chapters a').click()
  await p.waitForSelector('.paper h2:text("O retorno")')
  await p.locator('.roles a').first().click()
  await p.waitForSelector('.inventory details[open]')
  assert.equal(await p.locator('.inventory details').count(), 1)
  assert.equal(await p.locator('.references a').count(), 2)
  await p.click('#assetsTab')
  await p.getByText('Detalhe de cobre.').waitFor()
  await p.locator('.references a').first().click()
  await p.waitForSelector('.paper h2:text("A porta")')
  assert.equal(await p.inputValue('#query'), '')
  await p.selectOption('#stories', '02')
  await p.waitForSelector('#storyName:text("a 02")')
  await p.click('#assetsTab')
  await p.getByText('Nenhuma ficha cadastrada.').waitFor()
  await p.selectOption('#pages', 'b')
  await p.waitForSelector('#storyName:text("b 01")')
  await p.setViewportSize({ width: 320, height: 750 })
  await p.click('#showList')
  await p.click('#chapters a:last-child')
  await p.waitForSelector('.paper h2:text("O retorno")')
  assert.equal(await p.locator('#chapters').isVisible(), false)
  assert.ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
  await json('a/01/roteiro', { title: 'Inconsistente', chapters: [chapter, chapter] })
  assert.equal((await fetch(api + '/a/01')).status, 422)
})
