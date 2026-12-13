import { test } from 'node:test'
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { mkdtemp, rm, readFile, stat } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { openBrowser, seek } from './browser.ts'
import { base, localStore } from './local.ts'
import { start } from './server.ts'

test('Do Blender ao Studio com peças avulsas, duas montagens, figurino e atuações independentes', async t => {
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
  const singles = store.catalog().filter(i => i.part?.set === 'avulsos')
  assert.equal(singles.length, 16)
  assert.equal(new Set(singles.map(i => i.part!.key)).size, singles.length)
  for (const item of singles) {
    const suffix = item.version > 1 ? '-v' + item.version : ''
    const file = join(work, 'biblioteca', item.part!.key + suffix + '.blend')
    assert.ok((await stat(file)).size > 0)
    assert.ok(store.asset(item.id, 'jpg')!.length > 0)
  }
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
  await page.goto(site.url + '#conjunto/avulsos')
  await ready()
  assert.equal(await page.innerText('#count'), String(singles.length))
  assert.equal(await page.innerText('#name'), 'Câmera analógica')
  assert(await page.isHidden('#assemble'))
  const [download] = await Promise.all([page.waitForEvent('download'), page.click('#downloadPart')])
  assert.equal(download.suggestedFilename(), 'camera.glb')
  const cameraId = singles.find(i => i.part?.key === 'camera')!.id
  assert.deepEqual(await readFile(await download.path()), Buffer.from(store.asset(cameraId, 'glb')!))
  await download.delete()
  const results = await page.evaluate(async singles => {
    const T = await import('three')
    const path = '/engine/animation/parts.ts'
    const { loadPart, frameObject } = (await import(path)) as typeof import('../engine/animation/parts.ts')
    const results = []
    for (const item of singles) {
      // O GLB deve funcionar sem nenhum dos outros modelos no acervo.
      const { root } = await loadPart(item, [item])
      if (item.version === 2) {
        // Conferir o material lido pelo Three.js detecta perda de UV, de mapas e de tintas no GLB.
        const maps = new Set<object>()
        const tints = new Set<number>()
        let leather = false
        root.traverse(node => {
          if (!(node instanceof T.Mesh)) return
          for (const mat of [node.material].flat()) {
            if (!(mat instanceof T.MeshStandardMaterial)) continue
            if (mat.normalMap) leather = true
            if (mat.map && mat.name.includes('Lâmina')) tints.add(mat.color.getHex())
            for (const map of [mat.map, mat.normalMap]) {
              if (!map) continue
              if (!node.geometry.attributes.uv || !map.width) throw Error('Textura ausente em ' + item.name)
              maps.add(map.source)
            }
          }
        })
        const key = item.part!.key
        if (maps.size !== (key === 'poltrona' ? 2 : 1)) throw Error('Quantidade de mapas em ' + key)
        if (leather !== ['camera', 'mala', 'poltrona'].includes(key))
          throw Error('Relevo do couro em ' + key)
        if (key === 'mesa-lateral' && tints.size !== 4) throw Error('Marchetaria sem os quatro tons')
      }
      const box = new T.Box3().setFromObject(root, true)
      const center = box.getCenter(new T.Vector3())
      const error = box.getSize(new T.Vector3()).distanceTo(new T.Vector3().fromArray(item.size!))
      const edge = []
      for (const aspect of [9 / 16, 16 / 9, 4 / 3]) {
        const { eye, target, fov } = frameObject(root, item.view!, aspect)
        const camera = new T.PerspectiveCamera(fov, aspect, 0.01, 650)
        camera.position.copy(eye)
        camera.lookAt(target)
        camera.updateMatrixWorld()
        const p = new T.Vector3()
        let extent = 0
        root.traverse(node => {
          if (!(node instanceof T.Mesh)) return
          const pos = node.geometry.attributes.position
          for (let i = 0; i < pos.count; i++) {
            p.fromBufferAttribute(pos, i).applyMatrix4(node.matrixWorld).project(camera)
            if (Math.abs(p.z) > 1) throw Error('Plano de corte em ' + item.name)
            extent = Math.max(extent, Math.abs(p.x), Math.abs(p.y))
          }
        })
        edge.push(extent)
      }
      results.push({ name: item.name, error, edge, pivot: Math.hypot(center.x, box.min.y, center.z) })
    }
    return results
  }, singles)
  for (const r of results) {
    assert.ok(r.error < 1e-6 && r.pivot < 1e-6, r.name)
    assert.ok(
      r.edge.every(n => n > 0.81 && n < 0.83),
      r.name,
    )
  }
  await page.click('#readingScene')
  await ready()
  assert.equal(await page.locator('#layers button').count(), 9)
  for (const frame of [0, 90, 179]) await seek(page, frame)
  await page.click('#add')
  await page.selectOption('#kind', 'avulsos')
  assert.equal(await page.locator('#models button:visible').count(), 16)
  await page.fill('#searchModel', 'iris')
  assert.equal(await page.locator('#models button:visible').count(), 1)
  await page.click('#dismiss')
  await page.goto(site.url + '#conjunto/avulsos/celular')
  await ready()
  assert(await page.isHidden('#readingScene'))
  await page.click('#newScene')
  await ready()
  assert.equal(await page.locator('#layers button').count(), 1)
  assert.equal(await page.inputValue('#scale'), '1')
  await page.goto(site.url + '#conjunto/turno')
  await ready()
  assert.equal(await page.innerText('#count'), '14')
  await page.selectOption('#partExpression', 'duvida')
  await page.click('#faceView')
  const contact = await page.evaluate(async items => {
    const T = await import('three')
    const path = '/engine/animation/parts.ts'
    const { loadPart } = (await import(path)) as typeof import('../engine/animation/parts.ts')
    const { root, apply, face } = await loadPart(
      items.find(i => i.part?.key === 'investigador')!,
      items,
      false,
      true,
    )
    const soles: import('three').Mesh[] = []
    const morphs = new Set<string>()
    root.traverse(node => {
      if (node instanceof T.Mesh && node.name.startsWith('sola')) soles.push(node)
      if (node instanceof T.Mesh && node.morphTargetDictionary)
        for (const key of Object.keys(node.morphTargetDictionary)) morphs.add(key)
    })
    const v = new T.Vector3()
    let worst = 0
    for (const fps of [24, 30]) {
      for (let frame = 0; frame < 15 * fps; frame++) {
        apply({ action: 'sequencia' }, frame / fps)
        root.updateMatrixWorld(true)
        let lowest = Infinity
        for (const shoe of soles) {
          const pos = shoe.geometry.attributes.position
          for (let i = 0; i < pos.count; i++)
            lowest = Math.min(lowest, v.fromBufferAttribute(pos, i).applyMatrix4(shoe.matrixWorld).y)
        }
        worst = Math.max(worst, Math.abs(lowest))
      }
    }
    apply({ action: 'digitar', supports: true }, 2)
    const seat = root.getObjectByName('Cadeira')!
    const visible = () => {
      let result = seat.visible
      seat.traverseAncestors(node => {
        result = result && node.visible
      })
      return result
    }
    const enabled = visible()
    apply({ action: 'em-pe', supports: true }, 1)
    const end = face!.quaternion.clone()
    apply({ action: 'em-pe', supports: true }, 2)
    apply({ action: 'em-pe', supports: true }, 1)
    return {
      worst,
      soles: soles.length,
      expressions: [...morphs].sort(),
      enabled,
      hidden: !visible(),
      repeat: end.equals(face!.quaternion),
    }
  }, items)
  assert.equal(contact.soles, 2)
  assert.ok(contact.worst < 0.0002)
  assert.ok(contact.enabled && contact.hidden && contact.repeat)
  assert.deepEqual(contact.expressions, [
    'alegria',
    'cansaco',
    'choro',
    'duvida',
    'foco',
    'medo',
    'piscar',
    'raiva',
    'sorriso',
    'surpresa',
    'tristeza',
  ])
  const keyboard = await page.evaluate(async items => {
    const T = await import('three')
    const path = '/engine/animation/parts.ts'
    const { loadPart } = (await import(path)) as typeof import('../engine/animation/parts.ts')
    const keyboard = items.find(i => i.part?.key === 'teclado')!
    const { root, apply } = await loadPart(keyboard, items)
    root.position.fromArray(keyboard.part!.position)
    const actor = await loadPart(items.find(i => i.part?.key === 'investigador')!, items)
    const fingers: import('three').Mesh[] = []
    actor.root.traverse(o => {
      if (o instanceof T.Mesh && o.name.startsWith('Falange')) fingers.push(o)
    })
    const keys: import('three').Object3D[] = []
    root.traverse(o => {
      if (o.name.startsWith('Tecla_')) keys.push(o)
    })
    const labels = keys.map(k => k.children.find(m => m.name.startsWith('Tipo_' + k.name.slice(6) + '_'))!)
    const pos = new T.Vector3()
    const vertex = new T.Vector3()
    const ranges = keys.map(() => ({ min: Infinity, max: -Infinity }))
    let error = 0,
      gap = 0
    const samples = []
    for (const fps of [24, 30]) {
      let pressed = 0
      for (let f = 0; f < 5 * fps; f++) {
        apply({ action: 'digitar' }, f / fps)
        actor.apply({ action: 'digitar' }, f / fps)
        actor.root.updateMatrixWorld(true)
        root.updateMatrixWorld(true)
        for (const [i, key] of keys.entries()) {
          const y = pos.setFromMatrixPosition(key.matrixWorld).y
          error = Math.max(error, pos.distanceTo(vertex.setFromMatrixPosition(labels[i].matrixWorld)))
          ranges[i].min = Math.min(ranges[i].min, y)
          ranges[i].max = Math.max(ranges[i].max, y)
          // Centro da tecla a 818 mm. Meça o contato quando o curso superar 3,8 mm.
          if (y > 0.8142) continue
          pressed++
          let bottom = Infinity
          for (const finger of fingers) {
            const vertices = finger.geometry.attributes.position
            for (let j = 0; j < vertices.count; j++) {
              vertex.fromBufferAttribute(vertices, j).applyMatrix4(finger.matrixWorld)
              if (Math.abs(vertex.x - pos.x) < 0.012 && Math.abs(vertex.z - pos.z) < 0.012)
                bottom = Math.min(bottom, vertex.y)
            }
          }
          gap = Math.max(gap, Math.abs(bottom - y - 0.0115))
        }
      }
      samples.push(pressed)
    }
    return {
      labels: labels.map(l => l.name),
      error,
      samples,
      gap,
      pressed: labels
        .filter((_, i) => ranges[i].max - ranges[i].min > 0.004)
        .map(l => l.name.slice(10))
        .sort(),
    }
  }, items)
  assert.equal(new Set(keyboard.labels).size, 71)
  assert.ok(keyboard.labels.includes('Tipo_2_10_Ç'))
  assert.ok(keyboard.error < 1e-6)
  assert.deepEqual(keyboard.samples, [48, 36])
  assert.ok(keyboard.gap < 0.00005)
  assert.deepEqual(keyboard.pressed, ['D', 'F', 'G', 'L', '~^', 'Ç'].sort())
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
  await page.selectOption('#expression', 'duvida')
  await page.click('#add')
  await page.selectOption('#kind', 'Figurino')
  await page.fill('#searchModel', 'lenco')
  assert.equal(await page.locator('#models button:visible').count(), 1)
  await page.fill('#searchModel', '')
  await page.selectOption('#kind', 'Personagens')
  await page.click('#models button[data-id="' + actor.id + '"]')
  await page.uncheck('#wardrobe input[value="lenco"]')
  await page.selectOption('#action', 'digitar')
  await page.selectOption('#expression', 'foco')
  assert(await page.isChecked('#supports'))
  await page.click('#save')
  await page.waitForSelector('#state:has-text("revisão 1")')
  const doc = await store.read(page.url().split('/').pop()!)
  assert.deepEqual(
    doc.scene.objects.map(o => o.expression),
    ['duvida', 'foco'],
  )
  assert.deepEqual(
    doc.scene.objects.map(o => [o.action, o.wear]),
    [
      ['caminhar', ['lenco', 'adereco']],
      ['digitar', ['chapeu', 'adereco']],
    ],
  )
  await page.reload()
  await ready()
  await seek(page, 134)
  for (const [i, spec] of doc.scene.objects.entries()) {
    await page.locator('#layers button').nth(i).click()
    assert.equal(await page.inputValue('#action'), spec.action)
    assert.equal(await page.inputValue('#expression'), spec.expression)
    assert.deepEqual(
      await page
        .locator('#wardrobe input:checked')
        .evaluateAll(nodes => nodes.map(n => (n as HTMLInputElement).value)),
      spec.wear,
    )
  }
  assert.deepEqual(errors, [])
  await page.goto(site.url + '#conjunto/turno/teclado/detalhe')
  await ready()
  assert.equal(await page.innerText('#closeup'), 'Ver peça inteira')
  assert.match((await page.getAttribute('#newScene', 'href'))!, /detalhe=1/)
  await page.click('#closeup')
  assert.equal(await page.innerText('#closeup'), 'Ler teclas')
  await page.click('#typingScene')
  await ready()
  assert.equal(await page.inputValue('#duration'), '5')
  for (const frame of [0, 75, 149]) await seek(page, frame)
  const cast = store.catalog().filter(i => i.part?.set === 'elenco')
  assert.equal(cast.length, 5)
  for (const a of cast) assert.ok((await stat(join(work, 'biblioteca', a.part!.key + '.blend'))).size > 0)
  await page.evaluate(
    async actors => {
      const T = await import('three')
      const path = '/engine/animation/parts.ts'
      const { loadPart } = (await import(path)) as typeof import('../engine/animation/parts.ts')
      for (const item of actors) {
        const { root, apply } = await loadPart(item, [item])
        const all = root.getObjectsByProperty('isMesh', true)
        const soles = all.filter(o => o.name.startsWith('sola'))
        if (soles.length !== 2 || all.filter(o => o.name.startsWith('Pavilhão_auricular')).length !== 2)
          throw Error('Orelhas ou solas de ' + item.name)
        // Há voo intencional entre os apoios da corrida e no arco balístico do salto.
        const height = (action: string, t: number) => {
          apply({ action }, t)
          root.updateMatrixWorld(true)
          return Math.min(...soles.map(o => new T.Box3().setFromObject(o, true).min.y))
        }
        for (const { id, first, last } of item.part!.actions!) {
          for (const fps of [24, 30]) {
            for (let f = 0; f <= ((last - first) * fps) / 24; f++) {
              const at = (f * 24) / fps
              const flight = (id === 'pular' && at > 15 && at < 27) || (id === 'correr' && at % 8 > 5)
              const y = height(id, f / fps)
              if (!Number.isFinite(y) || y < -0.0002 || (!flight && y > 0.0002))
                throw Error(`Apoio de ${item.name} em ${id} no quadro ${f} a ${fps} fps, y = ${y}`)
            }
          }
        }
        if (height('correr', 6 / 24) < 0.03 || height('pular', 21 / 24) < 0.35)
          throw Error('Fase aérea de ' + item.name)
        const prop = root.getObjectByName('Escrita')!
        const accessory = root.getObjectByName(item.part!.mounts!.find(m => m.key === 'adereco')!.node)!
        if (prop.visible || !accessory.visible) throw Error('Objetos do salto de ' + item.name)
        apply({ action: 'escrever', wear: [] }, 1)
        if (!prop.visible || accessory.visible) throw Error('Objetos da escrita de ' + item.name)
        apply({ action: 'em-pe' }, 1)
        if (prop.visible || !accessory.visible) throw Error('Objetos em pé de ' + item.name)
      }
    },
    [actor, ...cast],
  )
  await page.goto(site.url + '#conjunto/elenco/ayumi')
  await ready()
  assert.equal(await page.innerText('#count'), '6')
  assert.equal(await page.innerText('#name'), 'Ayumi')
  await page.uncheck('#galleryCostume input[value="oculos"]')
  await page.selectOption('#partMotion', 'escrever')
  await page.selectOption('#partExpression', 'cansaco')
  await page.click('#newScene')
  await ready()
  await page.click('#save')
  await page.waitForSelector('#state:has-text("revisão 1")')
  await page.reload()
  await ready()
  await page.locator('#layers button').first().click()
  assert.equal(await page.inputValue('#action'), 'escrever')
  assert.equal(await page.inputValue('#expression'), 'cansaco')
  assert(await page.isChecked('#supports'))
  assert(!(await page.isChecked('#wardrobe input[value="oculos"]')))
  assert(await page.isChecked('#wardrobe input[value="brincos"]'))
  assert.deepEqual(errors, [])
})
