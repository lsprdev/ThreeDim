import { test } from 'node:test'
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { openBrowser, seek } from './browser.ts'
import { base, localStore } from './local.ts'
import { start } from './server.ts'

test('Do Blender ao Studio com montagem, figurino e duas atuações independentes', async t => {
  const work = await mkdtemp(join(tmpdir(), 'threedim-acervo-'))
  t.after(() => rm(work, { recursive: true, force: true }))
  const run = (blender?: string) =>
    execFileSync(process.execPath, [join(base, 'library/registrar.ts')], {
      env: { ...process.env, THREEDIM_LOCAL: work, BLENDER: blender },
      encoding: 'utf8',
    })
  run(process.env.BLENDER)
  // A segunda importação deve funcionar mesmo sem o programa instalado.
  run(join(work, 'inexistente'))
  const store = localStore(work)
  t.after(() => store.close())
  const items = store.catalog().filter(i => i.part?.set === 'turno')
  assert.equal(items.length, 14)
  const actor = items.find(i => i.part?.key === 'investigador')!
  const site = await start(0, work)
  t.after(() => {
    site.server.close()
  })
  const browser = await openBrowser(process.platform === 'darwin')
  t.after(() => browser.close())
  const page = await browser.newPage({ viewport: { width: 1360, height: 880 } })
  const errors: string[] = []
  page.on('pageerror', err => errors.push(err.message))
  const ready = () => page.waitForSelector('body[data-ready=true]')
  await page.goto(site.url + '#conjunto/turno')
  await ready()
  assert.equal(await page.innerText('#count'), '14')
  await page.selectOption('#partMotion', 'sequencia')
  await seek(page, 120)
  await page.click('#assemble')
  await ready()
  assert.equal(await page.locator('#layers button').count(), 12)
  await page.click('#layers button[data-id="' + actor.id + '"]')
  assert.equal(await page.inputValue('#action'), 'sequencia')
  await seek(page, 449)
  await page.uncheck('#wardrobe input[value="chapeu"]')
  await page.click('#undo')
  await page.click('#layers button[data-id="' + actor.id + '"]')
  assert(await page.isChecked('#wardrobe input[value="chapeu"]'))
  await page.goto(site.url + 'cena/nova?modelo=' + actor.id + '&acao=caminhar')
  await ready()
  assert.equal(await page.inputValue('#action'), 'caminhar')
  await page.uncheck('#wardrobe input[value="chapeu"]')
  await page.click('#add')
  await page.selectOption('#kind', 'Figurino')
  await page.fill('#searchModel', 'lenco')
  assert.equal(await page.locator('#models button:visible').count(), 1)
  await page.fill('#searchModel', '')
  await page.selectOption('#kind', 'Personagens')
  await page.click('#models button[data-id="' + actor.id + '"]')
  await page.uncheck('#wardrobe input[value="lenco"]')
  await page.selectOption('#action', 'digitar')
  await page.click('#save')
  await page.waitForSelector('#state:has-text("revisão 1")')
  const doc = await store.read(page.url().split('/').pop()!)
  assert.deepEqual(
    doc.scene.objects.map(o => [o.action, o.wear]),
    [
      ['caminhar', ['lenco']],
      ['digitar', ['chapeu']],
    ],
  )
  await page.reload()
  await ready()
  await seek(page, 134)
  for (const [i, spec] of doc.scene.objects.entries()) {
    await page.locator('#layers button').nth(i).click()
    assert.equal(await page.inputValue('#action'), spec.action)
    assert.deepEqual(
      await page
        .locator('#wardrobe input:checked')
        .evaluateAll(nodes => nodes.map(n => (n as HTMLInputElement).value)),
      spec.wear,
    )
  }
  assert.deepEqual(errors, [])
})
