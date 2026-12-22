import { test } from 'node:test'
import assert from 'node:assert/strict'
import { DatabaseSync } from 'node:sqlite'
import { mkdir, mkdtemp, realpath, rm, symlink, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { start } from './server.ts'
import { guardarPautas } from './pautas.ts'
import { projects, type Project } from './projects.ts'
import { workspace } from '../engine/renderer/storage.ts'
import { openBrowser, seek } from './browser.ts'
import { shots } from '../episodes/002-mouse/shots.ts'
import type { Item } from '../library/catalog.ts'

test('A galeria só serve os recursos públicos previstos', async t => {
  const { server, url } = await start(0, ':memory:')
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
    'episodes/004-codigo-de-barras/tomada/voz.mp3',
    'episodes/004-codigo-de-barras/modelos.json',
    'local/004-codigo-de-barras/caixa.blend',
    'local/005-investigador/turno.blend',
    'local/channels/hightechinseconds/pautas/evidencias-2026-12-16.json',
    'local/channels/hightechinseconds/volt-1.0/02-Logos/SVG/HTIS-Volt.svg',
    'channels/hightechinseconds/pautas/2026-12-16.json',
    'painel/montar.mjs',
  ]) {
    assert.equal((await fetch(url + file)).status, 404)
  }
  assert.equal((await fetch(url, { method: 'POST' })).status, 403)
})

test('O painel de pautas é uma página local de leitura, independente do HTML gerado', async t => {
  const { server, url } = await start(0, ':memory:')
  t.after(() => { server.close() })
  const response = await fetch(url + 'painel')
  assert.equal(response.status, 200)
  assert.match(response.headers.get('content-type') ?? '', /^text\/html/)
  assert.match(response.headers.get('cache-control') ?? '', /no-store/)
  const html = await response.text()
  assert.match(html, /<h1>Tier list<\/h1>/)
  assert.doesNotMatch(html, /\{\{kit\}\}|\.\.\/volt-|\/local\/channels\//)
  assert.match(html, /<strong>HTIS<\/strong>|<img id="marca" src="data:image\/svg\+xml;base64,/)
  const json = html.match(/<script id="dados" type="application\/json">([\s\S]*?)<\/script>/)
  assert(json)
  const dados = JSON.parse(json[1])
  assert.equal(dados.canal, 'hightechinseconds')
  assert(dados.pautas.length > 0)
  const resumo = await fetch(url + 'painel?resumo=1')
  assert.equal(resumo.headers.get('x-threedim'), 'studio')
  assert.match(resumo.headers.get('cache-control') ?? '', /no-store/)
  assert.deepEqual(await resumo.json(), { data: dados.data, corte: dados.corte })
  assert.equal(dados.edicoes[0], dados.data)
  for (const invalida of ['../.env', '2026-12-16.json', '2026-11-31', '']) {
    const resposta = await fetch(url + 'painel?edicao=' + encodeURIComponent(invalida))
    assert.equal(resposta.status, 422)
    assert.doesNotMatch(await resposta.text(), /<script|\.env/)
  }
  const head = await fetch(url + 'painel/', { method: 'HEAD' })
  assert.equal(head.status, 200)
  assert.equal(head.headers.get('x-threedim'), 'studio')
  assert.equal(head.headers.get('x-threedim-pautas'), '1')
  assert.equal(await head.text(), '')
  assert.equal((await fetch(url + 'painel', { method: 'POST' })).status, 403)
})

test('A ampliação de 22/12 separa novidades e permite conferir as medidas das fichas', async t => {
  const {server,url}=await start(0,':memory:')
  t.after(()=>{server.close()})
  const navegador=await openBrowser()
  t.after(()=>navegador.close())
  const pagina=await navegador.newPage({viewport:{width:1280,height:820}})
  pagina.setDefaultTimeout(5000)
  await pagina.goto(url+'painel?edicao=2026-12-22#novas')
  await pagina.waitForSelector('#novas[aria-pressed=true]')
  const linhas=pagina.locator('[data-id]')
  const novas=await linhas.count()
  assert(novas>=20)
  assert.equal(await pagina.locator('[data-id="escape"]').count(),0)
  await pagina.click('[data-formato=YouTube]')
  assert(await linhas.count()>=3)
  assert.equal(await pagina.locator('[data-id="fim-dos-fios"]').count(),1)
  await pagina.click('#limpar')
  assert.equal(await linhas.count(),novas+17)
  const numeros=()=>pagina.locator('.barras b').allTextContents()
  await pagina.click('[data-id="perna-chips"]')
  assert.deepEqual(await numeros(),['3,0 de 3','0,8 de 3'])
  await pagina.getByRole('button',{name:'Força de pico'}).click()
  assert.deepEqual(await numeros(),['10,7 N','7,9 N'])
  await pagina.click('[data-id="energia-usb"]')
  await pagina.getByRole('button',{name:'Energia · Wh'}).click()
  assert.deepEqual(await numeros(),['37 Wh','27,5 Wh'])
  await pagina.click('[data-id="lote-rayson"]')
  assert.deepEqual(await numeros(),['0,29%','0,58%'])
  await pagina.getByRole('button',{name:'Ações',exact:true}).click()
  assert.deepEqual(await numeros(),['0,29%','0,29%'])
  await pagina.click('[data-id="escape"]')
  await pagina.locator('#batida').press('ArrowLeft')
  assert.equal(await pagina.textContent('#contagem'),'5 de 6 · 25 quadros')
  await pagina.click('[data-id="rede50"]')
  assert.equal(await pagina.textContent('#faixa-hz'),'49,839 a 50,017 Hz')
  await pagina.locator('#hora-rede').press('Home')
  assert.equal(await pagina.textContent('#faixa-hz'),'49,866 a 50,122 Hz')
  await pagina.click('[data-id="kimi-video"]')
  assert.equal(await pagina.locator('.amostras .vermelho.ativo').count(),0)
  await pagina.locator('#fase-video').press('ArrowRight')
  assert.equal(await pagina.locator('.amostras .vermelho.ativo').count(),1)
  await pagina.goto(url+'painel?edicao=2026-12-20')
  assert(await pagina.locator('#novas').isHidden())
})

test('O exemplo da Pasqal troca os rótulos sem mudar os bits nem a posição dos pontos', async t => {
  const { server, url } = await start(0, ':memory:')
  t.after(() => { server.close() })
  const navegador = await openBrowser()
  t.after(() => navegador.close())
  const pagina = await navegador.newPage({viewport:{width:360,height:780}})
  pagina.setDefaultTimeout(5000)
  await pagina.goto(url + 'painel?edicao=2026-12-20#pauta-agentes-quanticos')
  const botao = pagina.getByRole('button', {name:'Trocar as etiquetas B e C'})
  const linha = (classe: string) => pagina.locator(`#mapa-rotulos text.${classe}`).evaluateAll(nos =>
    nos.sort((a,b)=>Number(a.getAttribute('x'))-Number(b.getAttribute('x'))).map(n=>n.textContent).join(''))
  for (const ordem of ['ABCD','ACBD','ABCD']) {
    const correto = ordem==='ACBD'
    assert.equal(await botao.getAttribute('aria-pressed'),String(correto))
    assert.equal(await linha('ponto'),'ABCD')
    assert.equal(await linha('etiqueta'),ordem)
    assert.equal(await linha('bit'),'1100')
    assert.equal(await pagina.textContent('#resultado-rotulos'),correto?'A e C ficam separados.':'A e B são vizinhos.')
    assert(await pagina.locator('.teste-rotulos').evaluate(el=>el.scrollWidth<=el.clientWidth))
    await botao.click()
  }
})

test('A prévia do giroscópio distingue ângulo, sentido e repouso em uma tela estreita', async t => {
  const { server, url } = await start(0, ':memory:')
  t.after(() => { server.close() })
  const navegador = await openBrowser()
  t.after(() => navegador.close())
  const pagina = await navegador.newPage({viewport:{width:360,height:780}})
  pagina.setDefaultTimeout(5000)
  await pagina.goto(url + 'painel?edicao=2026-12-20#pauta-giro')
  const controle = pagina.locator('#tempo-giro')
  assert.equal(await controle.inputValue(), '120')
  for (const [valor, angulo, taxa] of [['60','45°','90°/s'],['120','90°','0°/s'],['186','68°','-45°/s'],['240','45°','0°/s']]) {
    await controle.fill(valor)
    assert.equal(await pagina.textContent('#graus'),angulo)
    assert.equal(await pagina.textContent('#taxa-giro'),taxa)
    assert((await controle.getAttribute('aria-valuetext'))?.includes(taxa))
  }
  assert(await pagina.locator('.teste-giro').evaluate(el=>el.scrollWidth<=el.clientWidth))
  await pagina.click('#repetir-giro')
  await pagina.waitForFunction(()=>document.querySelector<HTMLInputElement>('#tempo-giro')!.valueAsNumber < 240)
  await pagina.click('#repetir-giro')
  assert.equal(await pagina.textContent('#repetir-giro'),'Continuar')
})

test('O painel acompanha a pesquisa mais recente, preserva o ajuste aberto e dá acesso ao histórico', async t => {
  const { server, url } = await start(0, ':memory:')
  t.after(() => { server.close() })
  const navegador = await openBrowser()
  t.after(() => navegador.close())
  const painel = url + 'painel'
  const anterior = painel + '?edicao=2026-12-16'
  const arquivo = await (await fetch(anterior)).text()
  const resumo = await (await fetch(painel + '?resumo=1')).json() as {data:string}
  const pagina = await navegador.newPage()
  pagina.setDefaultTimeout(5000)
  const erros:string[] = []
  pagina.on('pageerror', erro => erros.push(erro.message))
  const edicao = () => pagina.inputValue('#edicoes')
  // Simula uma aba que permaneceu aberta desde a rodada anterior, sem alterar os arquivos de pesquisa.
  await pagina.route(painel, rota => rota.fulfill({contentType:'text/html',body:arquivo}), {times:1})
  await pagina.goto(painel)
  assert.equal(await edicao(),'2026-12-16')
  await pagina.click('.linha [data-fav="banho"]')
  await pagina.waitForSelector('.linha [data-fav="banho"][aria-pressed=true]')
  await pagina.click('#agenda')
  await pagina.click('#editar-semana')
  assert.equal(await pagina.locator('#editor option[value="banho"]').count(),1)
  assert.equal(await pagina.locator('#editor option[value="banho"]:checked').count(),1)
  assert.match(await pagina.innerText('#editor option[value="banho"]'),/✓/)
  const opcao=pagina.locator('[data-dia="0"][data-col="0"] option:not(:checked):not([value=""])')
  const substituta=await opcao.count() ? await opcao.first().getAttribute('value') || '' : ''
  await pagina.selectOption('[data-dia="0"][data-col="0"]',substituta)
  const consulta = pagina.waitForResponse(painel+'?resumo=1')
  await pagina.evaluate(()=>window.dispatchEvent(new Event('focus')))
  await consulta
  assert.equal(await pagina.inputValue('[data-dia="0"][data-col="0"]'),substituta)
  await pagina.click('#salvar')
  const recarga=pagina.waitForNavigation({waitUntil:'domcontentloaded'})
  await pagina.click('#info [data-fechar]')
  await recarga
  assert.equal(await edicao(),resumo.data)
  assert.equal(await pagina.textContent('#quantidade'),'1')
  await pagina.click('#salvas')
  await pagina.waitForSelector('[data-id="banho"]')
  assert.equal(await pagina.locator('.linha').count(),1)
  assert.match(await pagina.innerText('.ficha'),/020-gpu/)
  await pagina.selectOption('#edicoes','2026-12-16')
  await pagina.waitForURL(anterior)
  await pagina.evaluate(()=>window.dispatchEvent(new Event('focus')))
  await pagina.click('#agenda')
  await pagina.click('#editar-semana')
  assert.equal(await pagina.inputValue('[data-dia="0"][data-col="0"]'),substituta)
  assert.equal(await pagina.textContent('#quantidade'),'1')
  await pagina.click('#info [data-fechar]')
  await pagina.selectOption('#edicoes',resumo.data)
  await pagina.waitForURL(painel)
  assert.equal(await edicao(),resumo.data)
  assert.deepEqual(erros,[])
})

test('A ficha salva preserva a pesquisa e pode ser desmarcada mesmo sem a edição de origem', t => {
  const db = new DatabaseSync(':memory:')
  t.after(() => db.close())
  const colecao = guardarPautas(db)
  const ref = {id:'arquivo',data:'2026-12-17'}
  const ficha = {id:ref.id,edicao:ref.data,gancho:'What makes it work?',explicacao:'Resposta original',
    fontes:[{nome:'Referência',url:'https://example.org/referencia'}]}
  const salvar = {...ref,campo:'favorita',valor:true}
  colecao.alterar(salvar, () => ficha)
  const ausente = () => undefined
  colecao.alterar({...salvar,campo:'produzida'},ausente)
  assert.deepEqual(colecao.listar(),[{ficha,favorita:true,produzida:true}])
  assert.throws(()=>colecao.alterar({...salvar,data:'2026-12-18',valor:false},ausente))
  colecao.alterar({...salvar,valor:false},ausente)
  assert.deepEqual(colecao.listar(),[{ficha,favorita:false,produzida:true}])
  colecao.alterar({...salvar,campo:'produzida',valor:false},ausente)
  assert.deepEqual(colecao.listar(),[])
})

// Os próximos episódios podem transformar qualquer uma das sugestões em um vídeo da rotação.
async function pautaLivre(url: string, data: string) {
  const html = await (await fetch(url+'painel?edicao='+data)).text()
  const json = html.match(/<script id="dados" type="application\/json">([\s\S]*?)<\/script>/)
  assert(json)
  const d = JSON.parse(json[1]) as {pautas:{id:string}[],colecao:{produzidas:string[]}}
  const livre = d.pautas.find(p => !d.colecao.produzidas.includes(p.id))
  assert(livre)
  return livre.id
}

test('O Studio importa estrelas de todas as pesquisas e separa favoritas de produzidos', async t => {
  const {server,url} = await start(0, ':memory:')
  t.after(() => { server.close() })
  const navegador = await openBrowser()
  t.after(() => navegador.close())
  const pagina = await navegador.newPage({viewport:{width:390,height:844}})
  pagina.setDefaultTimeout(6000)
  const erros: string[] = []
  pagina.on('pageerror', erro => erros.push(erro.message))
  const painel = url + 'painel?edicao=2026-12-17'
  const antiga = await pautaLivre(url,'2026-12-16')
  const nova = await pautaLivre(url,'2026-12-17')
  await pagina.goto(painel)
  await pagina.evaluate(({antiga,nova}) => {
    localStorage.setItem('threedim:pautas:hightechinseconds:2026-12-16', JSON.stringify([antiga,'banho','ausente']))
    localStorage.setItem('threedim:pautas:hightechinseconds:2026-12-17', JSON.stringify([nova]))
    localStorage.setItem('threedim:pautas:hightechinseconds:2026-12-17:produzidas', JSON.stringify([nova,'ausente']))
  },{antiga,nova})
  await pagina.reload()
  await pagina.click('#salvas')
  assert.equal(await pagina.locator('.linha').count(),3)
  await pagina.click(`[data-id="${nova}"]`)
  await pagina.click(`[data-feita="${nova}"][aria-pressed=true]`)
  await pagina.waitForSelector(`[data-feita="${nova}"][aria-pressed=false]`)
  await pagina.click('#celular [data-fechar]')
  await pagina.click(`[data-id="${antiga}"]`)
  await pagina.click(`[data-feita="${antiga}"]`)
  await pagina.waitForSelector(`[data-feita="${antiga}"][aria-pressed=true]`)
  await pagina.click('#celular [data-fechar]')
  await pagina.click('#feitos')
  assert.equal(await pagina.locator(`.linha [data-id="${antiga}"]`).count(),1)
  await pagina.click('[data-id="anc"]')
  assert.match(await pagina.innerText('#conteudo'),/fase/)
  assert.equal(await pagina.locator('[data-feita="anc"]').count(),0)
  await pagina.click('#celular [data-fechar]')
  await pagina.click(`[data-id="${antiga}"]`)
  await pagina.click(`[data-feita="${antiga}"]`)
  await pagina.waitForSelector(`[data-id="${antiga}"]`,{state:'detached'})
  await pagina.click('#celular [data-fechar]')
  const outra = await navegador.newPage()
  await outra.goto(painel+'#favoritas')
  assert.equal(await outra.locator('.linha').count(),3)
  await outra.click(`.linha [data-fav="${antiga}"]`)
  await outra.waitForSelector(`[data-id="${antiga}"]`,{state:'detached'})
  await pagina.reload()
  assert.equal(await pagina.textContent('#quantidade'),'2','Uma importação antiga não pode ressuscitar a estrela removida.')
  assert.equal(await pagina.getAttribute('#feitos','aria-pressed'),'true')
  assert.equal(pagina.url(),painel+'#produzidos')
  assert.equal(await pagina.locator(`[data-id="${nova}"]`).count(),0)
  await pagina.click('#feitos')
  await pagina.evaluate(()=>{
    const botoes = document.querySelectorAll<HTMLButtonElement>('.linha [data-fav][aria-pressed=false]')
    botoes[0].click()
    botoes[1].click()
  })
  await pagina.waitForFunction(()=>document.querySelector('#quantidade')?.textContent==='4')
  await pagina.reload()
  assert.equal(await pagina.textContent('#quantidade'),'4')
  assert.deepEqual(erros,[])
})

test('Marcações persistem no banco local e aceitam apenas referências válidas do painel', async t => {
  const pasta = await mkdtemp(join(tmpdir(), 'threedim-pautas-'))
  t.after(() => rm(pasta,{recursive:true,force:true}))
  const a = await start(0,pasta)
  t.after(() => { if(a.server.listening) a.server.close() })
  const mudar = async (body:unknown, origem=a.url.slice(0,-1)) =>
    fetch(a.url+'api/pautas',{method:'POST',headers:{origin:origem,'x-threedim':'studio','content-type':'application/json'},body:JSON.stringify(body)})
  const estrela={id:await pautaLivre(a.url,'2026-12-17'),data:'2026-12-17',campo:'favorita',valor:true}
  assert.equal((await mudar(estrela,'https://example.org')).status,403)
  for(const op of [{...estrela,id:'../segredo'},{...estrela,id:'ausente'},{...estrela,html:'texto'},
    {...estrela,id:'mar',data:'2026-12-16',campo:'produzida',valor:false},{...estrela,data:'2000-01-01'},
    {...estrela,id:'anc',data:'2026-13-54'}, {importar:[],campo:'outro'}, {...estrela,valor:'sim'}]) {
    assert.equal((await mudar(op)).status,400)
  }
  assert.equal((await mudar('x'.repeat(65000))).status,413)
  assert.equal((await mudar(estrela)).status,200)
  assert.equal((await mudar({...estrela,campo:'produzida'})).status,200)
  await new Promise<void>(resolve => a.server.close(()=>resolve()))
  const b = await start(0,pasta)
  t.after(() => { b.server.close() })
  const res = await fetch(b.url+'api/pautas')
  assert.match(res.headers.get('cache-control')||'',/no-store/)
  const salvo = await res.json() as {favoritas:string[],produzidas:string[],arquivo:{id:string,edicao:string}[]}
  assert.deepEqual(salvo.favoritas,[estrela.id])
  for (const id of [estrela.id,'mar','anc','banho','starship']) assert(salvo.produzidas.includes(id))
  assert.equal(salvo.arquivo.find(p=>p.id===estrela.id)?.edicao,estrela.data)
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

test('O filme da Rockstar vem antes dos cortes, mesmo com uma prévia mais recente', async t => {
  const root = await realpath(await mkdtemp(join(tmpdir(), 'threedim-')))
  t.after(() => rm(root, { recursive: true, force: true }))
  const id = '001-rockstar'
  for (const [area, file] of [
    ['episodes', 'rockstar.mp4'],
    ['exports', 'reel.mp4'],
    ['.cache/threedim', 'preview.mp4'],
  ]) {
    const dir = join(root, area, id)
    await mkdir(dir, { recursive: true })
    await writeFile(join(dir, file), 'amostra')
  }
  await writeFile(join(root, 'episodes', id, 'projeto.json'), JSON.stringify({ title: 'Teste' }))
  const [project] = await projects(root)
  assert.deepEqual(
    project.clips.map(c => c.kind),
    ['filme', 'reel', 'preview'],
  )
  assert.equal(project.clips[0].seconds, 300)
})

test('O servidor envia apenas o intervalo pedido pelo player', async t => {
  const { server, url } = await start(0, ':memory:')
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
  const { server, url } = await start(0, ':memory:')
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
  assert.equal(await pilot.locator('.review').getAttribute('href'), '/#modelo/wood')
  assert.equal(await rockstar.locator('.review').getAttribute('href'), '/#modelo/person')
  const barcode = page.locator('[data-project="004-codigo-de-barras"]')
  assert.equal(await barcode.locator('.review').getAttribute('href'), '/cena/004-codigo-de-barras')
  const night = page.locator('[data-project="005-investigador"]')
  assert.equal(await night.locator('.review').getAttribute('href'), '/cena/005-investigador')
  assert.equal(await pilot.locator('.facts').textContent(), 'Sem vídeo local')
  assert.equal(await page.locator('nav a').count(), 3)
  assert.equal(await page.getByRole('link', { name: 'Páginas', exact: true }).getAttribute('href'), '/paginas')
  assert.equal(await page.locator('article button').count(), 0)
  await page.fill('#query', 'MÓUSE')
  assert.equal(await page.locator('article').count(), 1)
  await page.fill('#query', 'sem resultado')
  assert.ok(await page.locator('#message').isVisible())
  await page.fill('#query', '')
  await page.getByRole('button', { name: 'Lista', exact: true }).click()
  assert.ok(await page.locator('#projects.rows').isVisible())
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
  await page.selectOption('#sort', 'title')
  list.find(p => p.id === '002-mouse')!.clips = [
    { kind: 'preview', seconds: 45, updated: Date.now(), silent: true },
  ]
  list.find(p => p.id === '005-investigador')!.clips = [
    { kind: 'reel', width: 1600, height: 900, seconds: 15, updated: Date.now() },
  ]
  await page.evaluate(() => window.dispatchEvent(new Event('focus')))
  await pilot.locator('.facts').filter({ hasText: '00:45' }).waitFor()
  assert.match((await night.locator('.facts').textContent()) ?? '', /Vídeo.*00:15.*16:9/)
  assert.match((await pilot.locator('.facts').textContent()) ?? '', /Sem áudio/)
  await rockstar.locator('.cover').click()
  await page.waitForSelector('body[data-ready=true]')
  assert.equal(await page.locator('#name').textContent(), 'Mascarado')
  await page.getByRole('link', { name: 'Projetos' }).click()
  await pilot.waitFor()
  assert.ok(await page.locator('#projects.rows').isVisible())
  assert.equal(await page.locator('#sort').inputValue(), 'title')
  await pilot.locator('h2').click()
  await page.waitForSelector('body[data-ready=true]')
  assert.equal(await page.locator('#name').textContent(), 'Mouse de madeira')
  assert.ok(await page.locator('#hint').isVisible())
  await page.locator('#scenes').click()
  await page.waitForSelector('#overlay')
  await page.goBack()
  await page.waitForSelector('#hint')
  assert.equal(page.url(), url + '#modelo/wood')
})

test('Filme, Reel e prévia têm controles independentes e o foco volta ao fechar o player', async t => {
  const { server, url } = await start(0, ':memory:')
  t.after(() => {
    server.close()
  })
  const browser = await openBrowser()
  t.after(() => browser.close())
  const page = await browser.newPage()
  const items: Project[] = await (await fetch(url + 'api/projetos')).json()
  const rockstar = items.find(p => p.id === '001-rockstar')!
  rockstar.clips = [
    { kind: 'filme', seconds: 300, width: 1920, height: 1080, updated: 1 },
    { kind: 'reel', seconds: 10, width: 720, height: 1280, updated: 2 },
    { kind: 'preview', seconds: 15, updated: 3 },
  ]
  await page.route('**/api/projetos', route => route.fulfill({ json: items }))
  await page.route('**/media/001-rockstar/*?v=*', route => route.fulfill({ status: 404 }))
  await page.goto(url + 'projetos')
  const article = page.locator('[data-project="001-rockstar"]')
  const movie = article.locator('[data-clip=filme]')
  await movie.waitFor()
  assert.equal(await article.locator('button').first().getAttribute('data-clip'), 'filme')
  assert.equal(await movie.locator('small').textContent(), '05:00')
  await movie.press('Enter')
  const source = () => page.locator('video').getAttribute('src')
  assert.equal(await source(), '/media/001-rockstar/filme?v=1')
  assert.ok(await page.locator('dialog[open] video.wide').isVisible())
  await page.click('dialog [data-clip=reel]')
  assert.equal(await source(), '/media/001-rockstar/reel?v=2')
  assert.match(await page.innerText('#specs'), /Reel · 00:10 · 9:16/)
  await page.waitForSelector('#failure')
  await page.keyboard.press('Escape')
  await page.waitForSelector('dialog', { state: 'hidden' })
  await page.waitForFunction(() => !document.querySelector('video')!.hasAttribute('src'))
  assert.ok(await movie.evaluate(el => el === document.activeElement))
  await page.setViewportSize({ width: 320, height: 640 })
  await article.locator('summary').click()
  await article.locator('[data-clip=preview]').click()
  assert.equal(await source(), '/media/001-rockstar/preview?v=3')
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
  await page.click('#close')
})

test('Chromium abre o catálogo, muda a cena, percorre a animação e os nove cortes em 9:16', async t => {
  const { server, url } = await start(0, ':memory:')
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
  await click('[data-id=wood]')
  await click('#scenes')
  await page.waitForSelector('#overlay')
  assert.equal(page.url(), url + '#cenas/mouse')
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
  await click('#return-model')
  await page.waitForSelector('#collection')
  assert.ok(await el('collection').isVisible())
  await page.goto(url + '#piloto')
  await page.waitForSelector('#overlay')
  await page.goto(url + '#sequencia')
  await page.waitForFunction(
    () => document.querySelector<HTMLSelectElement>('#motion')!.value === 'sequence',
  )
  await seek(page, 419)
  assert.equal(await el('total').textContent(), '14s')
  assert.deepEqual(errors, [])
})

test('A Biblioteca abre os quatro ambientes urbanos e internos, alterna câmeras e projeta os contatos em 9:16', async t => {
  const { server, url } = await start(0, ':memory:')
  t.after(() => {
    server.close()
  })
  const browser = await openBrowser()
  t.after(() => browser.close())
  const page = await browser.newPage({ viewport: { width: 1200, height: 732 } })
  const errors: string[] = []
  page.on('pageerror', e => errors.push(e.message))
  page.on('response', r => {
    if (r.status() >= 400) errors.push(r.url())
  })
  await page.goto(url + '#ambientes')
  await page.waitForSelector('body[data-ready=true]')
  assert.equal(await page.textContent('#count'), '5')
  assert.equal(await page.textContent('#name'), 'Quarto à noite')
  await page.fill('#search', 'corporativo')
  assert.equal(await page.textContent('#count'), '1')
  await page.fill('#search', '')
  await page.click('#vertical')
  await page.check('#contacts')
  const images = new Set<string>()
  const capture = async () =>
    page.locator('canvas').evaluate(canvas => (canvas as HTMLCanvasElement).toDataURL('image/jpeg', 0.5))
  for (const id of ['bedroom', 'street', 'investigation', 'office']) {
    await page.click('[data-id="' + id + '"]')
    assert.equal(page.url(), url + '#ambientes/' + id)
    assert.ok(await page.locator('#environment').isVisible())
    assert.equal(await page.locator('#angles button').count(), 3)
    for (let i = 0; i < 3; i++) {
      await page.locator('#angles button').nth(i).click()
      const frame = await page.locator('#frame').boundingBox()
      assert.ok(frame && Math.abs(frame.width / frame.height - 9 / 16) < 0.005)
      assert.equal(await page.locator('#angles button[aria-pressed=true]').count(), 1)
      const picture = await capture()
      assert.ok(picture.length > 4000)
      images.add(picture)
    }
    await page.locator('#angles button').first().click()
    assert.ok((await page.locator('#markers span').count()) > 0)
    const before = await capture()
    await page.click('.lights button:last-child')
    assert.notEqual(await capture(), before)
    await page.click('.lights button:first-child')
    assert.equal(await capture(), before)
  }
  assert.equal(images.size, 12)
  await page.reload()
  await page.waitForSelector('body[data-ready=true]')
  assert.equal(await page.textContent('#name'), 'Escritório')
  await page.setViewportSize({ width: 390, height: 844 })
  await page.click('#angles button:last-child')
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
  await page.goto(url + '#modelo/wood')
  await page.waitForSelector('#scenes')
  assert.ok(await page.isHidden('#environment'))
  assert.ok(await page.isHidden('#markers'))
  assert.deepEqual(errors, [])
})

test('Mary Celeste abre em 3D pelo projeto e as variações do oceano são reversíveis', async t => {
  const { server, url } = await start(0, ':memory:')
  t.after(() => {
    server.close()
  })
  const browser = await openBrowser()
  t.after(() => browser.close())
  const page = await browser.newPage({ viewport: { width: 1230, height: 810 } })
  const errors: string[] = []
  page.on('pageerror', e => errors.push(e.message))
  page.on('response', r => {
    if (r.status() >= 400) errors.push(r.url())
  })
  await page.goto(url + 'projetos')
  await page.click('[data-project="003-mary-celeste"] .cover')
  await page.waitForSelector('body[data-ready=true]')
  assert.equal(await page.textContent('#name'), 'Mary Celeste')
  await page.click('#vertical')
  const shot = () =>
    page.locator('canvas').evaluate(c => (c as HTMLCanvasElement).toDataURL('image/jpeg', 0.87))
  const baseline = await shot()
  await page.selectOption('#time', 'dusk')
  const dusk = await shot()
  assert.notEqual(baseline, dusk)
  await page.selectOption('#decor', 'warm')
  assert.notEqual(dusk, await shot())
  await page.selectOption('#weather', 'rain')
  await seek(page, 0)
  const a = await shot()
  await seek(page, 67)
  assert.notEqual(a, await shot())
  await seek(page, 0)
  assert.equal(a, await shot())
  await page.selectOption('#weather', 'clear')
  await seek(page, 0)
  await page.selectOption('#time', 'night')
  await page.selectOption('#decor', 'original')
  assert.equal(await shot(), baseline)
  await page.setViewportSize({ width: 390, height: 844 })
  await page.check('#contacts')
  await page.click('#angles button:last-child')
  assert.ok(await page.locator('#markers span').count())
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
  assert.deepEqual(errors, [])
})

test('A lente não carrega rastros de um plano para outro no render do Mary Celeste', async t => {
  const { prepareFilm } = await import('./capture.ts')
  const { server, url } = await start(0, ':memory:')
  t.after(() => {
    server.close()
  })
  const browser = await openBrowser()
  t.after(() => browser.close())
  const { frame } = await prepareFilm(await browser.newPage(), url, 180, 320)
  const first = await frame(782)
  const before = await frame(781)
  assert.ok(first.length > 4000)
  assert.ok(!first.equals(before))
  assert.ok(first.equals(await frame(782)))
  assert.ok(!first.equals(await frame(782, false)))
  assert.ok(
    !first.equals(await frame(782, true, { grade: false, bloom: false, occlusion: false, contact: false })),
  )
})

test('Roteiro e legendas têm busca por fala, estilos no mesmo quadro, SRT e prévia sem mídia', async t => {
  const { server, url } = await start(0, ':memory:')
  t.after(() => {
    server.close()
  })
  const browser = await openBrowser()
  t.after(() => browser.close())
  const page = await browser.newPage({ viewport: { width: 1240, height: 840 } })
  const errors: string[] = []
  page.on('pageerror', e => errors.push(e.message))
  for (const path of [
    'api/roteiro/002-mouse',
    'episodes/003-mary-celeste/tomada/voz.mp3',
    'episodes/003-mary-celeste/palavras.json',
    'engine/production/read.ts',
  ])
    assert.equal((await fetch(url + path)).status, 404)
  await page.route('**/media/003-mary-celeste/reel', route => route.fulfill({ status: 404 }))
  await page.goto(url + 'projetos')
  await page.click('[data-project="003-mary-celeste"] summary')
  await page.click('article .board')
  await page.waitForSelector('canvas[data-frame]')
  assert.equal(await page.locator('#lines button').count(), 15)
  assert.match((await page.textContent('#sound'))!, /sem áudio/)
  assert.match((await page.textContent('#lines'))!, /Hipótese/)
  assert.equal(await page.locator('.sources:visible a').count(), 2)
  for (const [selector, extension] of [
    ['#cover', 'jpg'],
    ['#description', 'txt'],
    ['#download', 'srt'],
  ]) {
    const [download] = await Promise.all([page.waitForEvent('download'), page.click(selector)])
    assert.ok(download.suggestedFilename().endsWith('.' + extension))
    const bytes = await (await download.createReadStream()).toArray()
    const content = Buffer.concat(bytes)
    if (extension === 'jpg') {
      assert.deepEqual([...content.subarray(0, 3)], [255, 216, 255])
      assert.ok(content.length > 10000)
    } else assert.match(content.toString(), extension === 'txt' ? /ElevenLabs/ : /00:00:00,420/)
    await download.delete()
  }
  await page.click('#captions')
  assert.equal(await page.locator('#lines button').count(), 30)
  await page.getByText('Em dezembro de 1872,', { exact: true }).click()
  const canvas = page.locator('canvas')
  await page.waitForSelector('canvas[data-frame="247"]')
  const capture = () => canvas.evaluate(c => (c as HTMLCanvasElement).toDataURL())
  const frame = await capture()
  await page.click('#ice')
  assert.equal(await canvas.getAttribute('data-frame'), '247')
  assert.notEqual(await capture(), frame)
  await page.click('#gold')
  assert.equal(await capture(), frame)
  const srt = await page
    .locator('#download')
    .evaluate(async a => (await fetch((a as HTMLAnchorElement).href)).text())
  assert.match(srt, /00:00:08,210 --> 00:00:10,810\nEm dezembro de 1872,/)
  await page.click('#play')
  await page.waitForFunction(() => Number(document.querySelector('canvas')?.dataset.frame) > 247)
  await page.click('#play')
  for (const width of [320, 390, 940]) {
    await page.setViewportSize({ width, height: 810 })
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
  }
  await page.goto(url + 'roteiro/exemplo')
  await page.waitForSelector('#stage img')
  assert.equal(await page.locator('#lines button').count(), 8)
  assert.equal(await page.locator('#download').isVisible(), false)
  await page.locator('#lines button').nth(2).click()
  await page.waitForFunction(() => document.querySelector('img')?.naturalWidth)
  assert.equal(await page.getAttribute('#stage img', 'src'), '/library/thumbs/investigation.jpg')
  assert.deepEqual(errors, [])
})
