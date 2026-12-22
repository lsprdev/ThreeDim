import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { atualizarPainel, catalogoPautas, classificar, ordenar, tabela, pagina, resumoAtual, ultimaEdicao } from './montar.mjs'
import { compararProduzidos } from './historico.mjs'
import { contarGrade, posicoes, trocarPauta } from './grade.mjs'

const ler = arquivo => readFileSync(new URL(arquivo,import.meta.url),'utf8')
const dados = () => JSON.parse(ler('2026-12-16.json'))

test('O painel acompanha a data da edição e ignora cópias, links e datas inválidas', t => {
  const dir = mkdtempSync(join(tmpdir(), 'threedim-pautas-'))
  t.after(() => rmSync(dir, {recursive:true, force:true}))
  mkdirSync(join(dir, '2030-01-01.json'))
  for (const nome of ['rascunho.json', '2029-02-29.json', '2028-12-16.json.tmp', '2027-05-04.html'])
    writeFileSync(join(dir, nome), '{}')
  symlinkSync('rascunho.json', join(dir, '2028-05-04.json'))
  assert.throws(() => ultimaEdicao(dir), /Nenhuma edição/)
  writeFileSync(join(dir, '2026-12-16.json'), '{}')
  assert.equal(ultimaEdicao(dir), '2026-12-16')
  writeFileSync(join(dir, '2027-01-01.json'), '{}')
  writeFileSync(join(dir, '2026-11-19.json'), '{}')
  assert.equal(ultimaEdicao(dir), '2027-01-01')
})

test('A inclusão atualiza guia, painel e histórico somente depois de validar a rodada', t => {
  const dir=mkdtempSync(join(tmpdir(),'threedim-pesquisa-'))
  t.after(()=>rmSync(dir,{recursive:true,force:true}))
  const entrada=join(dir,'pesquisa.json')
  const saida=join(dir,'local')
  const inserir=pesquisa=>{
    writeFileSync(entrada, JSON.stringify(pesquisa))
    return atualizarPainel(entrada,dir,saida)
  }
  const ontem=dados()
  const hoje=JSON.parse(ler('2026-12-17.json'))
  inserir(ontem)
  const anterior=readFileSync(join(dir,ontem.data+'.json'),'utf8')
  const invalida=structuredClone(hoje)
  invalida.pautas[0].fontes=[]
  assert.throws(()=>inserir(invalida))
  assert.equal(ultimaEdicao(dir),ontem.data)
  const {dados:lista,arquivo}=inserir(hoje)
  assert.deepEqual(resumoAtual(dir),{data:hoje.data,corte:hoje.corte})
  assert.equal(readFileSync(join(dir,hoje.data+'.md'),'utf8'),tabela(lista))
  assert.match(readFileSync(arquivo,'utf8'),/How did an antenna this big/)
  assert.deepEqual(inserir(hoje).dados,lista)
  assert.throws(()=>inserir(ontem),/anterior/)
  const complemento=structuredClone(hoje)
  complemento.pautas.push({...hoje.pautas[0],id:'extra',nome:'Teste adicional'})
  assert.throws(()=>inserir(complemento),/horário de corte/)
  complemento.corte=new Date(Date.parse(hoje.corte)+1000).toISOString()
  assert.equal(inserir(complemento).dados.pautas.length,hoje.pautas.length+1)
  assert.throws(()=>inserir({...hoje,corte:new Date(Date.parse(hoje.corte)+2000).toISOString()}),/preserve/)
  assert.equal(resumoAtual(dir).corte,complemento.corte)
  assert.equal(readFileSync(join(dir,ontem.data+'.json'),'utf8'),anterior)
})

test('A rotação fornece o histórico real, sem contar testes de estilo ou o encerramento separado', () => {
  const canal=catalogoPautas()
  const historico=canal.colecao()
  const esperados = {anc:'017-anc',starship:'019-starship',banho:'020-gpu',mar:'021-mar',antena:'022-antena',arvore:'023-arvore',ipo:'024-ipo',fliptrack:'025-fliptrack',giro:'026-giroscopio',
    'agentes-quanticos':'027-quantum'}
  const videos = new Map(historico.arquivo.map(p=>[p.id,p.video.episodio]))
  for (const [id,episodio] of Object.entries(esperados)) {
    assert(historico.produzidas.includes(id))
    assert.equal(videos.get(id),episodio)
  }
  assert(![...videos.values()].includes('018-htis-finais'))
  for (const p of historico.arquivo.filter(p=>p.edicao))
    assert(p.notas && p.fontes.length,'Verifique o vínculo de '+p.video.episodio+' com a edição '+p.edicao)
  assert.equal(canal.resolver('2026-12-16','mar').video.tempo,'1 min 15 s')
  assert.equal(canal.resolver('2026-12-17','antena').video.tempo,'1 min 29 s')
  assert.equal(canal.resolver('2026-12-17','arvore').video.tempo,'1 min 30 s')
  assert.equal(canal.resolver('2026-12-16','ipo').video.tempo,'1 min 17 s')
  assert.equal(canal.resolver('2026-12-20','fliptrack').video.tempo,'1 min 6 s')
  assert.equal(canal.resolver('2026-12-20','giro').video.tempo,'1 min 3 s')
  const longo = canal.resolver('2026-12-20','agentes-quanticos')
  assert.equal(longo.video.tempo,'9 min 9 s')
  assert.equal(longo.quadro,'16:9')
  assert.equal(longo.duracao,longo.video.tempo)
  assert.deepEqual(longo.planoLongo.capitulos.map(c=>c.intervalo),[
    '0:00–0:49','0:49–1:29','1:29–2:25','2:25–3:27','3:27–4:46',
    '4:46–5:51','5:51–6:28','6:28–7:42','7:42–9:09',
  ])
  assert.deepEqual(compararProduzidos({...historico,produzidas:Object.keys(esperados)},[
    {id:'banho',nome:'Novo título'},
    {id:'mesma-pergunta',gancho:'WHY would you put a launchpad on a ship!'},
    {id:'outra-antena',gancho:'How did an antenna this big fit inside that rocket?'},
    {id:'natal',gancho:'Which part of this Christmas tree is real?'},
    {id:'outra-oferta',gancho:'How can six-dollar shares add up to an $18.6 million IPO?'},
    {id:'outro-painel',gancho:'How do 9 pins flip 450 pixels?'}
  ]),[{id:'banho',produzido:'banho'},{id:'mesma-pergunta',produzido:'mar'},{id:'outra-antena',produzido:'antena'},{id:'natal',produzido:'arvore'},
      {id:'outra-oferta',produzido:'ipo'},{id:'outro-painel',produzido:'fliptrack'}])
})

test('Sem a edição antiga, mantém os vídeos, as fontes da favorita e o acesso à nova edição', t => {
  const dir=mkdtempSync(join(tmpdir(),'threedim-acervo-'))
  t.after(()=>rmSync(dir,{recursive:true,force:true}))
  writeFileSync(join(dir,'2026-12-17.json'),ler('2026-12-17.json'))
  const ficha=catalogoPautas().resolver('2026-12-16','mar')
  const reduzido=catalogoPautas(dir)
  assert.equal(reduzido.resolver('2026-12-16','mar').video.episodio,'021-mar')
  assert.equal(reduzido.resolver('2026-12-17','antena').id,'antena')
  const colecao=reduzido.colecao([{ficha,favorita:true,produzida:false}])
  const salvas=colecao.arquivo.filter(p=>p.id==='mar')
  assert.deepEqual(salvas,[ficha])
  assert(colecao.produzidas.includes('mar') && colecao.favoritas.includes('mar'))
  assert.equal(colecao.arquivo.find(p=>p.id==='banho').video.episodio,'020-gpu')
})

test('Uma favorita sozinha não bloqueia uma pauta. Produzi-la impede repetir a pergunta em outra pesquisa', t => {
  const dir=mkdtempSync(join(tmpdir(),'threedim-duplicadas-'))
  t.after(()=>rmSync(dir,{recursive:true,force:true}))
  const entrada=join(dir,'proposta.json')
  const proposta=JSON.parse(ler('2026-12-17.json'))
  const ficha=proposta.pautas.find(p=>p.id==='antena')
  writeFileSync(entrada,JSON.stringify(proposta))
  const estado={arquivo:[{...ficha,id:'anterior'}],favoritas:['anterior'],produzidas:['anterior']}
  const incluir=()=>atualizarPainel(entrada,dir,join(dir,'local'),estado)
  assert.throws(incluir,/antena → anterior/)
  assert.throws(()=>ultimaEdicao(dir))
  estado.produzidas=[]
  assert.equal(incluir().dados.data,proposta.data)
})

test('Régua editorial, cortes e limite por evidência', () => {
  for (const [notas,nota,faixa] of [
    [[5,5,5,5,5],100,'S'], [[4,4,5,5,5],90,'S'], [[5,4,4,5,4],89,'A'],
    [[4,4,4,4,4],80,'A'], [[3,4,4,5,4],79,'B'], [[3,3,4,4,4],70,'B'],
    [[3,4,3,4,3],69,'C'], [[3,3,3,3,3],60,'C'], [[5,5,5,2,5],59,'D'], [[0,0,0,0,0],0,'D']
  ]) assert.deepEqual(classificar(notas),{nota,faixa})
  for (const n of [[5,5,5,5], [5,5,5,5,6], [4,4,2.5,3,4], [2,2,2,-1,0]]) assert.throws(()=>classificar(n))
})

test('Desempate por momento, demonstração, evidência e ordem editorial', () => {
  const d=dados()
  delete d.semana
  d.pautas=d.pautas.slice(0,5)
  d.agenda=d.agenda.slice(0,4)
  d.pautas.forEach((p,i)=>p.notas=[[4,4,4,4,4],[4,4,3,5,4],[5,3,4,4,4],[3,5,4,4,4],[4,4,4,4,4]][i])
  const ordenada=ordenar(d).pautas
  assert.deepEqual(ordenada.map(p=>p.id),['starship','tv','banho','nuvens','mar'])
  assert.equal(d.pautas[0].id,'banho')
})

test('Cada pauta tem formato, tempo, motivo próprio e voz do perfil correspondente', () => {
  const {pautas,meta}=ordenar(dados())
  assert.deepEqual(meta,{porDia:2,metaCurtos:14,metaLongos:3})
  assert.equal(new Set(pautas.map(p=>p.porQueFormato)).size,32)
  assert.equal(pautas.filter(p=>p.outroFormato).length,9)
  for (const p of pautas) {
    for (const v of [p,p.outroFormato].filter(Boolean)) {
      assert(v.duracao)
      if (v.tipo==='Curto') {
        assert(v.segundos>=30 && v.segundos<=45)
        assert.equal(v.quadro,'9:16')
        assert.equal(v.voz,'Liam')
      } else {
        assert(v.segundos>45 && v.segundos<=600)
        assert.equal(v.quadro,'16:9')
        assert.equal(v.voz,'Chris')
      }
    }
    if (p.outroFormato) assert.notEqual(p.tipo,p.outroFormato.tipo)
  }
})

test('Sete dias com duas pautas curtas, três longos com capítulos, reservas fora da soma', () => {
  const {semana:s,pautas}=ordenar(dados())
  assert.equal(s.dias[0].legenda,'Qui · 17/12')
  assert.equal(s.dias.at(-1).legenda,'Qua · 23/12')
  assert(s.dias.every(d=>d.curtos.length===2 && d.curtos.every(Boolean)))
  assert.deepEqual([s.curtos,s.longos,s.tempoCurtos,s.tempoLongos,s.total],[14,3,'9 min 4 s','26 min','35 min 4 s'])
  const longos=s.dias.map(d=>d.longo).filter(Boolean)
  assert.deepEqual(longos,['local','openpilot','linux'])
  const ids=s.dias.flatMap(d=>d.curtos).concat(longos)
  assert.equal(new Set(ids).size,17)
  assert(s.reservas.every(id=>!ids.includes(id)))
  for (const id of longos) {
    const p=pautas.find(a=>a.id===id)
    assert(p.segundos>=480 && p.segundos<=600)
    const capitulos=p.planoLongo.capitulos
    assert.equal(capitulos.reduce((t,c)=>t+c.segundos,0),p.segundos)
    assert(capitulos[0].intervalo.startsWith('0:00–'))
    assert(capitulos.slice(1).every((c,i)=>c.intervalo.split('–')[0]===capitulos[i].intervalo.split('–')[1]))
  }
})

test('Rodada parcial mantém vagas abertas e atravessa a virada do ano', () => {
  const d=dados()
  d.semana.inicio='2026-12-29'
  d.semana.dias[0].curtos[0]=null
  delete d.semana.dias[2].longo
  const plano=ordenar(d)
  assert.equal(plano.semana.curtos,13)
  assert.equal(plano.semana.longos,2)
  assert.equal(plano.semana.dias.at(-1).data,'2027-01-04')
  assert.match(tabela(plano),/Em aberto/)
  assert.match(tabela(plano),/2\/3 longos/)
})

test('Trocas locais movem a pauta, mantêm a proposta original e recalculam as durações', () => {
  const {semana,pautas,meta}=ordenar(dados())
  const dias=posicoes(semana.dias)
  const troca=trocarPauta(dias,0,'0','tv')
  assert.equal(troca[1].curtos[0],'banho')
  assert.equal(troca[0].curtos[0],'tv')
  assert.deepEqual(dias,posicoes(semana.dias))
  const movido=trocarPauta(troca,1,'longo','local')
  assert.equal(movido[2].longo,null)
  assert.equal(movido[1].longo,'local')
  assert.equal(contarGrade(movido,pautas,meta).total,semana.total)
  const reserva=trocarPauta(movido,1,'longo','rede')
  assert.equal(contarGrade(reserva,pautas,meta).total,'35 min 19 s')
  const parcial=trocarPauta(reserva,1,0,null)
  assert.equal(contarGrade(parcial,pautas,meta).curtos,13)
  assert.equal(contarGrade(parcial,pautas,meta).total,'34 min 37 s')
  for(const id of ['vbox','starship','falso','go']) {
    assert.throws(()=>contarGrade(trocarPauta(dias,0,'longo',id),pautas,meta))
  }
})

test('Rejeita repetição, formato incorreto, rumor, excesso e duração incoerente', () => {
  for (const alterar of [
    d=>d.semana.dias[1].curtos[1]='banho',
    d=>d.semana.dias[1].curtos[1]='local',
    d=>d.semana.dias[2].longo='vbox',
    d=>d.semana.dias[2].longo='sotto',
    d=>d.semana.dias[0].longo='mac',
    d=>d.semana.dias[0].curtos.push('muse'),
    d=>d.semana.reservas.curto='mar',
    d=>d.semana.inicio='2026-02-31',
    d=>d.pautas.find(p=>p.planoLongo).planoLongo.capitulos[0].segundos++,
    d=>d.pautas[0].outroFormato.segundos=601,
    d=>d.pautas[0].outroFormato.gancho=d.pautas[0].gancho,
    d=>d.pautas[0].segundos=0,
    d=>delete d.pautas[0].porQueFormato,
  ]) {
    const d=dados()
    alterar(d)
    assert.throws(()=>ordenar(d))
  }
})

test('Edição de dezembro tem origem, agenda, ganchos, vozes e guia coerentes', () => {
  const d = ordenar(dados())
  assert.deepEqual(d.pautas.map(p=>p.faixa).join(''),'S'.repeat(4)+'A'.repeat(14)+'B'.repeat(10)+'CCCD')
  assert.deepEqual(d.pautas.slice(0,4).map(p=>p.nota),[94,92,92,91])
  assert.equal(d.pautas.filter(p=>p.formato==='Short' && p.voz==='Liam').length,23)
  assert.equal(d.pautas.filter(p=>p.formato==='YouTube' && p.voz==='Chris').length,9)
  assert.equal(new Set(d.pautas.flatMap(p=>[p.gancho,p.alternativa])).size,64)
  const urls = new Set(d.pautas.flatMap(p=>p.fontes.map(f=>f.url)))
  assert.equal(urls.size,103)
  assert.equal([...urls].filter(url=>url.startsWith('https://x.com/')).length,12)
  assert.deepEqual(d.fontes.filter(f=>f.indireto).map(f=>f.id),['fortune'])
  assert.equal(tabela(d),ler('2026-12-16.md'),'Recrie o guia da edição com --guia.')
})

test('Rodada de 17/12 traz novos temas, recortes do canal e uma grade completa com reservas', () => {
  const anterior = dados().pautas
  const d = ordenar(JSON.parse(ler('2026-12-17.json')))
  const {pautas,semana,leitura} = d
  assert(pautas.length>=28)
  assert(pautas.filter(p=>p.formato==='Short').length>=20)
  assert(pautas.filter(p=>p.outroFormato).length>=12)
  const ganchos = new Set(anterior.flatMap(p=>[p.gancho,p.alternativa]))
  const formatos = JSON.parse(ler('../canal.json')).formats
  for (const p of pautas) {
    assert(!anterior.some(a=>a.id===p.id || a.nome===p.nome))
    for (const gancho of [p.gancho,p.alternativa,p.outroFormato?.gancho].filter(Boolean)) {
      assert(!ganchos.has(gancho),gancho)
      ganchos.add(gancho)
    }
    for (const v of [p,p.outroFormato].filter(Boolean)) {
      const [min,max]=formatos[v.quadro].targetSeconds
      assert(v.segundos>=min && v.segundos<=max,p.id)
      assert.equal(v.voz,v.quadro==='9:16'?'Liam':'Chris')
    }
    if (p.formato==='YouTube') assert(p.planoLongo?.capitulos.length>=2,p.id)
    if (p.notas[3]<3) assert.equal(p.prazo,'Aguardar')
  }
  assert.deepEqual([semana.inicio,semana.dias.at(-1).data],['2026-12-18','2026-12-24'])
  assert.deepEqual([semana.curtos,semana.longos,semana.reservas.length],[14,3,2])
  assert.equal(semana.total,'41 min 17 s')
  assert.deepEqual(pautas.filter(p=>['antena','arvore','buffer'].includes(p.id)).map(p=>p.id),['antena','arvore','buffer'])
  const urls = new Set(pautas.flatMap(p=>p.fontes.map(f=>f.url)))
  assert(urls.size>=97)
  assert([...urls].filter(u=>new URL(u).hostname==='x.com').length>=6)
  assert(leitura.linksGrok>=16)
  assert.deepEqual(d.fontes.filter(f=>f.indireto).map(f=>f.id),['fortune'])
  const html=pagina(d,false)
  for(const id of ['antena','buffer']) assert(html.includes('<template id="'+id+'">'))
  assert.equal(tabela(d),ler('2026-12-17.md'),'Recrie o guia da edição com --guia.')
})

test('A pesquisa de 20/12 preserva o histórico e entrega a semana de Natal com quatro prévias', () => {
  const anteriores = [dados(), JSON.parse(ler('2026-12-17.json'))].flatMap(d=>d.pautas)
  const d = ordenar(JSON.parse(ler('2026-12-20.json')))
  const {pautas,semana} = d
  const ganchos = p => [p.gancho,p.alternativa,p.outroFormato?.gancho].filter(Boolean)
  const vistos = new Set(anteriores.flatMap(ganchos))
  for (const p of pautas) {
    assert(!anteriores.some(a=>a.id===p.id || a.nome===p.nome),p.id)
    for (const gancho of ganchos(p)) {
      assert(!vistos.has(gancho),gancho)
      vistos.add(gancho)
    }
    if (p.formato==='YouTube') assert(p.planoLongo?.capitulos.length>=2,p.id)
  }
  assert.deepEqual([semana.inicio,semana.dias.at(-1).data],['2026-12-21','2026-12-27'])
  assert.deepEqual([semana.curtos,semana.longos,semana.reservas.length],[14,3,2])
  const html = pagina(d,false)
  for (const id of ['fliptrack','gif-retangulo','giro','agentes-quanticos']) {
    assert(pautas.some(p=>p.id===id))
    assert(html.includes('<template id="'+id+'">'))
  }
  assert.equal(tabela(d),ler('2026-12-20.md'),'Recrie o guia da edição com --guia.')
})

test('A ampliação de 22/12 mantém os 17 vídeos previstos e as comparações da pesquisa', () => {
  const d=ordenar(JSON.parse(ler('2026-12-22.json')))
  const {pautas,semana}=d
  const anteriores=['16','17','20'].flatMap(dia=>JSON.parse(ler('2026-12-'+dia+'.json')).pautas)
  const ganchos=p=>[p.gancho,p.alternativa,p.outroFormato?.gancho].filter(Boolean)
  const usados=new Set(anteriores.flatMap(ganchos))
  for (const p of pautas) {
    assert(!anteriores.some(a=>a.id===p.id || a.nome===p.nome),p.id)
    for (const gancho of ganchos(p)) {
      assert(!usados.has(gancho),gancho)
      usados.add(gancho)
    }
    if (p.formato==='YouTube') {
      assert.equal(p.planoLongo.capitulos.reduce((s,c)=>s+c.segundos,0),p.segundos,p.id)
    }
  }
  assert(pautas.filter(p=>p.formato==='Short').length>=31)
  assert(pautas.filter(p=>p.formato==='YouTube').length>=6)
  assert(pautas.filter(p=>p.outroFormato).length>=15)
  assert(new Set(pautas.flatMap(p=>p.fontes.map(f=>f.url))).size>=135)
  assert.deepEqual([semana.inicio,semana.dias.at(-1).data],['2026-12-23','2026-12-29'])
  assert.deepEqual([semana.curtos,semana.longos,semana.total],[14,3,'40 min 33 s'])
  assert.deepEqual(semana.dias.map(dia=>[...dia.curtos,dia.longo??null]),[
    ['escape','ruby41',null],['rede50','arco','kimi-video'],['spindle','apollo-mix',null],
    ['calor-local','mapa-denso',null],['escritorios','pesos-manuais','tampa'],
    ['paraph','linux-mac',null],['nomes-mapa','zotero-abas','voz-minima']
  ])
  assert.deepEqual(semana.reservas,['perna-chips','fim-dos-fios'])
  const grade=new Set(semana.dias.flatMap(dia=>[...dia.curtos,dia.longo]))
  const novas=pautas.filter(p=>d.leitura.acrescimos.includes(p.id))
  assert(novas.length>=20 && novas.every(p=>!grade.has(p.id)))
  assert(novas.filter(p=>p.formato==='YouTube').length>=3)
  const html=pagina(d,false)
  for (const id of ['perna-chips','energia-usb','lote-rayson','escape','rede50','kimi-video']) {
    assert(pautas.some(p=>(p.ensaio??p.id)===id))
    assert(html.includes('<template id="'+id+'">'))
  }
  assert.equal(tabela(d),ler('2026-12-22.md'),'Recrie o guia da edição com --guia.')
})

test('Rejeita links inseguros, fontes repetidas e contagens inconsistentes', () => {
  for (const alterar of [
    d=>d.pautas[0].fontes[0].url='javascript:alert(1)',
    d=>d.pautas[0].fontes[1].url='https://site.com/?signature=redacted',
    d=>d.pautas[0].fontes=d.pautas[0].fontes.filter(f=>f.origem==='Grok / X'),
    d=>d.pautas[0].fontes.push(d.pautas[0].fontes[0]),
    d=>d.pautas[1].id=d.pautas[0].id,
    d=>d.agenda[0].pauta='inexistente',
    d=>d.leitura.acrescimos=['inexistente'],
    d=>d.leitura.acrescimos=[d.pautas[0].id,d.pautas[0].id],
    d=>d.fontes[0].usados++,
    d=>d.leitura.lidos++,
    d=>d.pautas[1].ensaio='desconhecido',
    d=>d.pautas[1].alternativa=d.pautas[1].gancho
  ]) {
    const d=dados()
    alterar(d)
    assert.throws(()=>ordenar(d))
  }
})

test('Página sem kit preserva dados como texto e distingue os botões dos ícones', () => {
  const d=ordenar(dados())
  d.pautas[0].sinal='</script><script>alert(1)</script>'
  const html=pagina(d,false)
  assert.doesNotMatch(html, /@font-face|\.woff|\{\{kit\}\}|<script>alert\(1\)/)
  const ids=[...html.split('<script')[0].matchAll(/\sid="([^"]+)"/g)].map(m=>m[1])
  assert.equal(ids.length,new Set(ids).size)
  assert.match(html,/<button id="copiar"/)
  const json=html.match(/<script id="dados" type="application\/json">([\s\S]*?)<\/script>/)
  assert.deepEqual(JSON.parse(json[1]),d)
})
