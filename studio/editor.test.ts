import { test } from 'node:test'
import assert from 'node:assert/strict'
import { mkdtemp, readFile, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { Client } from '@modelcontextprotocol/sdk/client/index.js'
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js'
import { openBrowser, seek } from './browser.ts'
import { start } from './server.ts'
import { base, localStore, type Document } from './local.ts'
import { inspectModel } from './glb.ts'
import { AnimationClip, NumberKeyframeTrack, Object3D } from 'three'
import { clipPlayer } from './scene.ts'

test('O GLB conserva a pose final, permite voltar e continua repetindo no meio da cena', () => {
  const model = new Object3D()
  const track = new NumberKeyframeTrack('.position[x]', [0, 15], [0, 3])
  const tick = clipPlayer(model, new AnimationClip('Teste', 15, [track]))
  for (const [t, end, expected] of [
    [15, true, 3],
    [5, false, 1],
    [0, false, 0],
    [15, false, 0],
    [30, true, 3],
  ] as const) {
    tick(t, end)
    assert.ok(Math.abs(model.position.x - expected) < 0.00001)
  }
})

test('O Studio bloqueia requisições de outra origem, modelos externos e revisões obsoletas', async t => {
  const { server, url } = await start(0, ':memory:')
  t.after(() => {
    server.close()
  })
  for (const path of ['api/cenas', 'api/modelos']) {
    const response = await fetch(url + path, {
      method: 'POST',
      headers: { 'X-ThreeDim': 'studio', Origin: 'https://example.org' },
    })
    assert.equal(response.status, 403)
  }
  for (const path of ['local/estudio.sqlite', 'desktop/host.ts', 'studio/mcp.ts', 'studio/local.ts']) {
    assert.equal((await fetch(url + path)).status, 404)
  }
  const original = await readFile(join(base, 'episodes/001-rockstar/assets/glb/lamp.glb'))
  inspectModel(original)
  const external = Buffer.from(original)
  external.write('"uri"      ', external.indexOf('"generator"'))
  assert.throws(() => inspectModel(external), /links externos/)
  assert.throws(() => inspectModel(original.subarray(0, 80)))
  const store = localStore(':memory:')
  t.after(() => store.close())
  const { scene } = await store.read('nova')
  await assert.rejects(store.save({ scene: { ...scene, seconds: 0 }, revision: 0 }))
  await assert.rejects(
    store.save({
      scene: {
        ...scene,
        objects: [{ asset: 'arquivo', scale: 1, position: [0, 0, 0], rotation: [0, 0, 0] }],
      },
      revision: 0,
    }),
    /ausente/,
  )
  const data = { scene, id: '001-rockstar', revision: 0 }
  await store.save(data)
  await assert.rejects(store.save(data), /mais recente/)
})

test(
  'Importar GLB, montar a cena, receber a edição pelo MCP e conservar uma edição concorrente',
  { timeout: 90000 },
  async t => {
    const folder = await mkdtemp(join(tmpdir(), 'threedim-studio-'))
    const { server, url } = await start(0, folder)
    const client = new Client({ name: 'studio-teste', version: '1.0' })
    const browser = await openBrowser(process.platform === 'darwin')
    t.after(async () => {
      await browser.close()
      await client.close()
      await new Promise<void>(ok => server.close(() => ok()))
      await rm(folder, { recursive: true, force: true })
    })
    const transport = new StdioClientTransport({
      command: process.execPath,
      args: [join(base, 'studio/mcp.ts')],
      env: {
        THREEDIM_LOCAL: folder,
        ...(process.env.THREEDIM_CHROMIUM ? { THREEDIM_CHROMIUM: process.env.THREEDIM_CHROMIUM } : {}),
      },
    })
    await client.connect(transport)
    const tools = await client.listTools()
    assert.equal(tools.tools.length, 5)
    async function call(name: string, args: Record<string, unknown> = {}) {
      const result = await client.callTool({ name, arguments: args })
      const [part] = result.content as { type: string; text: string; data: string }[]
      assert.ok(!result.isError, part.text)
      return part.type === 'image' ? Buffer.from(part.data, 'base64') : JSON.parse(part.text)
    }
    const before = await call('listar_modelos')
    const page = await browser.newPage({ viewport: { width: 1280, height: 850 } })
    page.setDefaultTimeout(15000)
    const errors: string[] = []
    page.on('pageerror', e => errors.push(e.message))
    await page.goto(url)
    const ready = () => page.waitForSelector('body[data-ready=true]')
    await ready()
    const file = await readFile(join(base, 'episodes/001-rockstar/assets/glb/lamp.glb'))
    // Uma versão diferente do mesmo exemplo, sem arquivos licenciados do usuário.
    file.write('Teste', file.indexOf('Three.js'))
    async function add() {
      await page.click('#import')
      await page.setInputFiles('.importer input[type=file]', {
        name: 'Luminária.glb',
        mimeType: 'model/gltf-binary',
        buffer: file,
      })
      await page.fill('.importer [name=origin]', 'Exemplo interno')
      await page.fill('.importer [name=license]', 'Apenas teste')
      await page.click('.importer [type=submit]')
    }
    await add()
    await page.waitForSelector('#name:text-is("Luminária")')
    await ready()
    const items = await call('listar_modelos')
    assert.equal(items.length, before.length + 1)
    const model = items.at(-1)
    assert.equal(model.license, 'Apenas teste')
    await page.click('#newScene')
    await ready()
    await page.waitForSelector('#objectName:text-is("Luminária")')
    await page.fill('#title', 'Cena teste')
    await page.fill('input[aria-label="Posição · m X"]', '0.15')
    await page.click('#end')
    await page.fill('#fov', '32')
    await page.click('#note')
    await page.fill('#note', 'Ajustar iluminação')
    await seek(page, 120)
    assert.equal(await page.inputValue('#fov'), '44')
    const downloaded = page.waitForEvent('download')
    await page.click('#picture')
    const picture = await downloaded
    assert.match(picture.suggestedFilename(), /-0120\.jpg$/)
    assert.equal(await picture.failure(), null)
    await picture.delete()
    await page.click('#save')
    await page.waitForSelector('#state:has-text("revisão 1")')
    const id = page.url().split('/').pop()!
    // Verifica o texto sem substituir a área de transferência do usuário.
    await page.evaluate(() => Object.defineProperty(navigator, 'clipboard', { value: undefined }) && true)
    await page.click('#prompt')
    const request = await page.inputValue('#request')
    assert.ok(
      request.includes(id) &&
        request.includes('revisão 1, quadro 120') &&
        request.includes('Ajustar iluminação'),
    )
    await page.click('#manual button')
    const doc: Document = await call('ler_cena', { id })
    assert.equal(doc.scene.objects[0].position[0], 0.15)
    assert.equal(doc.scene.objects[0].asset, model.id)
    assert.equal(doc.scene.endCamera?.fov, 32)
    assert.equal(doc.scene.note, 'Ajustar iluminação')
    assert.equal((await call('listar_projetos'))[0].id, id)
    const scene = { ...doc.scene, light: 1 }
    const jpg = await call('prever_cena', { scene, frame: 120 })
    assert.equal(jpg.readUInt16BE(0), 0xffd8)
    assert.ok(jpg.length > 3000)
    const edit = { scene, id, revision: 1 }
    await call('salvar_cena', edit)
    await page.waitForSelector('#state:has-text("revisão 2")')
    assert.equal(await page.inputValue('#light'), '1')
    assert.ok((await client.callTool({ name: 'salvar_cena', arguments: edit })).isError)
    await page.fill('#note', 'Manter minha edição')
    await call('salvar_cena', { id, revision: 2, scene: { ...scene, note: 'Ajuste do agente' } })
    await page.waitForSelector('#state:has-text("Nova revisão")')
    await page.click('#save')
    await page.click('#fork')
    await page.waitForSelector('#state:has-text("revisão 1")')
    const copyId = page.url().split('/').pop()!
    assert.notEqual(copyId, id)
    assert.equal((await call('ler_cena', { id: copyId })).scene.note, 'Manter minha edição')
    assert.equal((await call('ler_cena', { id })).scene.note, 'Ajuste do agente')
    await page.click('#add')
    await add()
    await page.waitForSelector('#layers button:nth-child(2)')
    assert.equal((await call('listar_modelos')).length, items.length)
    await page.click('#remove')
    await page.click('#undo')
    await page.waitForSelector('#layers button:nth-child(2)')
    assert.deepEqual(errors, [])
  },
)
