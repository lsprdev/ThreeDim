import assert from 'node:assert/strict'
import { readFileSync, readdirSync, writeFileSync, renameSync, mkdirSync, existsSync } from 'node:fs'
import { basename, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { isDeepStrictEqual } from 'node:util'
import { DatabaseSync } from 'node:sqlite'
import { lerPautas } from '../../../studio/pautas.ts'
import { compararProduzidos, entregas, reunir } from './historico.mjs'
import { conferir, lerRecurso, marca, pasta } from '../kit.mjs'
import { tratarFormato, planejarSemana, guiaDaSemana, guiaDoFormato } from './semana.mjs'

const dir = import.meta.dirname
const ler = path => readFileSync(path, 'utf8')
const perfil = JSON.parse(ler(join(dir, '../canal.json')))
const pesos = [5, 5, 4, 4, 2]
const faixas = ['S', 'A', 'B', 'C', 'D']
export function classificar(notas) {
  assert(notas.length === pesos.length && notas.every(n => Number.isInteger(n) && n >= 0 && n <= 5))
  const bruto = notas.reduce((a, n, i) => a + n * pesos[i], 0)
  const nota = notas[3] < 3 ? Math.min(59, bruto) : bruto
  const faixa = faixas[[90, 80, 70, 60, 0].findIndex(piso => nota >= piso)]
  return { nota, faixa }
}

function link(url) {
  const u = new URL(url)
  assert(u.protocol === 'https:' && !u.username && !u.password)
  assert(!/[\s<>"]/.test(url) && !/signature|token=|credential|X-Amz-|expires=/i.test(u.search))
  return u
}

export function ordenar(dados) {
  assert.equal(dados.canal, perfil.id)
  assert.equal(dados.corte.slice(0, 10), dados.data)
  assert(new Date(dados.inicio) < new Date(dados.corte))
  assert(dados.pautas.length && dados.agenda.length)
  assert.equal(new Set(dados.fontes.map(f=>f.id)).size,dados.fontes.length)
  const resumo = dados.leitura
  const somar = (filtro, campo) => dados.fontes.filter(filtro).reduce((a,f) => a + f[campo], 0)
  assert.equal(somar(() => true, 'lidos'), resumo.lidos)
  assert.equal(somar(f => f.id.startsWith('yc-'), 'usados'), resumo.turmas)
  assert.equal(somar(f => !f.id.startsWith('yc-'), 'usados'), resumo.janela)
  assert(resumo.distintos <= resumo.janela)
  for (const f of dados.fontes) {
    link(f.url)
    assert(Number.isInteger(f.lidos) && Number.isInteger(f.usados) && f.usados>=0 && f.usados<=f.lidos)
    if (f.indireto || f.alternativa) {
      assert(f.indireto === true && f.falha_direta)
      link(f.alternativa)
    }
  }
  const ids = new Set()
  const lista = dados.pautas.map(p => {
    assert(typeof p.id === 'string' && /^[a-z0-9-]{1,128}$/.test(p.id) && !ids.has(p.id), 'ID inválido ou repetido em ' + p.id)
    ids.add(p.id)
    assert(['Short', 'YouTube'].includes(p.formato))
    for (const k of ['nome','area','gancho','alternativa','sinal','abertura','explicacao','cuidado','prazo'])
      assert(p[k]?.trim(), 'Falta ' + k + ' em ' + p.id)
    assert.notEqual(p.gancho, p.alternativa)
    if (p.ensaio) assert(['calor','padrao'].includes(p.ensaio))
    assert.equal(new Set(p.fontes.map(f=>f.url)).size,p.fontes.length)
    assert(p.fontes.length >= 2 && p.fontes.some(f => link(f.url).hostname !== 'x.com'))
    for (const f of p.fontes) {
      const u = link(f.url)
      assert(f.nome)
      if (u.hostname === 'x.com') assert(f.origem === 'Grok / X' && /^\/\w+\/status\/\d+$/.test(u.pathname))
    }
    return { ...tratarFormato(p,perfil), ...classificar(p.notas) }
  })
  for (const item of dados.agenda) assert(ids.has(item.pauta) && item.acao && item.texto)
  if (resumo.acrescimos!==undefined) {
    const novos=resumo.acrescimos
    assert(Array.isArray(novos) && new Set(novos).size===novos.length && novos.every(id=>ids.has(id)),
      'A ampliação deve listar apenas pautas desta edição, sem repetir identificadores.')
  }
  lista.sort((a,b) => b.nota - a.nota || [0,1,3,2,4].reduce((d,i) => d || b.notas[i] - a.notas[i], 0))
  const plano = planejarSemana(dados.semana, lista, perfil.publishingGoals)
  return { ...dados, ...plano, pesos, pautas: lista.map((p,i) => ({ ...p, posicao: i+1 })) }
}

function publicarLocal(destino, texto) {
  const tmp = destino + '.' + process.pid + '.tmp'
  writeFileSync(tmp, texto, {flag: 'wx'})
  renameSync(tmp, destino)
}

export function tabela(d) {
  const l = d.leitura
  const dia = d.data.split('-').reverse().join('/')
  const texto = [
    '# Pautas do @HighTechInSeconds · ' + dia, '',
    '[Guia do canal](../README.md) · [Fichas e referências](' + d.data + '.json) · [Critérios de pesquisa](../../../.agents/skills/pautas-tech/references/fontes.md#prioridade)', '',
    'Use `make painel` para abrir a [tier list mais recente](http://127.0.0.1:4317/painel) no navegador, escolher favoritas e comparar os ganchos. Para consultar esta edição em arquivo, rode `node channels/hightechinseconds/pautas/montar.mjs ' + d.data + '` e abra `local/channels/hightechinseconds/pautas/' + d.data + '.html`.', '',
    ...(l.acrescimos?.length ? [
      '[Ver apenas as novidades no painel](http://127.0.0.1:4317/painel?edicao='+d.data+'#novas) · '+
        l.acrescimos.length+' de '+d.pautas.length+' pautas. Use os filtros de formato para escolher o próximo vídeo.', ''
    ] : []),
    ...guiaDaSemana(d),
    '## Prioridades da rodada', '',
    ...d.agenda.map(a => '- **' + a.acao + ' · ' + d.pautas.find(p => p.id === a.pauta).nome + '** — ' + a.texto),
    '', '## Classificação editorial', '',
    'A nota combina momento, demonstração, interesse, evidência e produção. Os pesos são 5, 5, 4, 4 e 2. Cada dimensão vale de 0 a 5. Evidência abaixo de 3 limita o resultado a 59. Os cortes de S a D são 90, 80, 70, 60 e 0. A nota mede a prioridade para o canal nesta rodada.', '',
    'O formato ideal define a contagem. As alternativas têm outra pergunta e não entram em dobro. As durações são estimativas editoriais.', '',
    '| # | Faixa | Pauta e fonte | Formato ideal e duração | Gancho em inglês |',
    '|---:|:---:|---|---|---|',
    ...d.pautas.map(p => '| ' + p.posicao + ' | ' + p.faixa + ' · ' + p.nota + ' | [' + p.nome + '](' + p.fontes[0].url + ') | [' + p.tipo + ' · ' + p.duracao + '](#pauta-' + p.id + ')' + (p.outroFormato?' · Ambos':'') + ' | ' + p.gancho + ' |'),
    '', '## Cobertura', '',
    'A busca leu ' + l.lidos + ' entradas. A triagem das listas, comunidades e feeds reteve ' + l.janela + ' registros, com ' + l.distintos + ' links ou títulos distintos. O levantamento separado de turmas incluiu ' + l.turmas + ' perfis. O Grok foi consultado ' + l.consultasGrok + ' vezes sobre o X.', '',
    ...l.notas.map(n => '- ' + n), '',
    '## Antes de gravar', '',
    ...d.pautas.flatMap(p => [
      '<a id="pauta-' + p.id + '"></a>',
      '### ' + p.posicao + ' · ' + p.nome, '',
      [p.tipo, p.duracao, p.quadro, p.voz, p.prazo, 'Notas ' + p.notas.join(' / ')].join(' · '), '',
      ...guiaDoFormato(p),
      ...(p.motivo ? [p.motivo,''] : []), p.sinal, '',
      '**Gancho em inglês** — “' + p.gancho + '”', '',
      '**Primeiro plano** — ' + p.abertura, '', '**Resposta** — ' + p.explicacao, '',
      '**Gancho alternativo** — “' + p.alternativa + '”', '', '**Limite** — ' + p.cuidado, '',
      p.fontes.map(f => '[' + f.nome + '](' + f.url + ')').join(' · '), ''
    ])
  ]
  return texto.join('\n')
}

export function pagina(dados, kit, recurso = rel => '../' + basename(marca) + '/' + rel) {
  const modelo = ler(join(dir, 'lista.html'))
  const tema = ler(join(dir, 'lista.css'))
  return (kit ? modelo : modelo.replace(/<img id="marca".*?>/,'<strong>HTIS</strong>').replace(/<link rel="icon".*?>/,''))
    .replace('{{tema}}', () => kit ? tema : tema.replace(/^@font-face.*$/gm,''))
    .replace(/\{\{kit\}\}\/([^"]+)/g, (_, rel) => recurso(rel))
    .replace('{{codigo}}', () => ler(join(dir, 'grade.mjs')) + '\n' + ler(join(dir, 'lista.mjs')))
    .replace('{{dados}}', () => JSON.stringify(dados).replaceAll('<','\\u003c'))
}

function dataValida(data) {
  return /^\d{4}-\d\d-\d\d$/.test(data) && Number.isFinite(Date.parse(data)) &&
    new Date(data).toISOString().slice(0, 10) === data
}

function listarEdicoes(diretorio) {
  return readdirSync(diretorio, {withFileTypes:true})
    .filter(item => item.isFile() && item.name.endsWith('.json'))
    .map(item => item.name.slice(0, -5))
    .filter(dataValida)
    .sort().reverse()
}

export function ultimaEdicao(diretorio = dir) {
  const datas = listarEdicoes(diretorio)
  assert(datas.length, 'Nenhuma edição de pautas encontrada.')
  return datas[0]
}

function lerEdicao(data, diretorio = dir) {
  assert(dataValida(data), 'Use a data da pesquisa em AAAA-MM-DD.')
  const dados = ordenar(JSON.parse(ler(join(diretorio, data + '.json'))))
  assert.equal(dados.data, data)
  return dados
}

export function resumoAtual(diretorio = dir) {
  const {data,corte} = lerEdicao(ultimaEdicao(diretorio),diretorio)
  return {data,corte}
}

export function catalogoPautas(diretorio = dir) {
  const edicoes = new Set(listarEdicoes(diretorio))
  const fichas = new Map()
  function origem(data,id) {
    if (!edicoes.has(data)) return
    if (!fichas.has(data)) {
      const {pautas} = lerEdicao(data,diretorio)
      fichas.set(data,new Map(pautas.map(p=>[p.id,{...p,edicao:data,totalOrigem:pautas.length}])))
    }
    return fichas.get(data).get(id)
  }
  const videos = entregas(origem)
  return {
    resolver: (data,id) => {
      const pronta = videos.find(p=>p.id===id)
      if (pronta && pronta.edicao===data) return pronta
      if (!edicoes.has(data)) return
      return pronta && !pronta.edicao ? pronta : origem(data,id)
    },
    colecao: (registros=[]) => reunir(videos,registros)
  }
}

export function historicoLocal() {
  const arquivo=resolve(pasta,'../../estudio.sqlite')
  const catalogo=catalogoPautas()
  if (!existsSync(arquivo)) return catalogo.colecao()
  const db=new DatabaseSync(arquivo,{readOnly:true})
  try { return catalogo.colecao(lerPautas(db)) }
  finally { db.close() }
}

export function painelAtual(data = null, registros = []) {
  const edicoes = listarEdicoes(dir)
  const selecionada = data ?? edicoes[0]
  assert(edicoes.includes(selecionada), 'Edição indisponível.')
  const dados = lerEdicao(selecionada)
  // Só o modelo e a folha de estilos escolhem os arquivos locais incorporados.
  const tipos = {svg: 'image/svg+xml', ttf: 'font/ttf', woff: 'font/woff'}
  const colecao=catalogoPautas().colecao(registros)
  return pagina({...dados, edicoes, colecao}, existsSync(marca), rel => {
    const tipo = tipos[rel.split('.').at(-1)]
    assert(tipo, 'Tipo de recurso desconhecido.')
    return 'data:' + tipo + ';base64,' + lerRecurso(rel).toString('base64')
  })
}

function gerarArquivos(dados, guia, diretorio, base) {
  const {data} = dados
  const kit = existsSync(marca)
  if (kit) conferir(marca)
  // O HTML de arquivo pode ser copiado. As estrelas e as marcações pessoais ficam no Studio.
  const html = pagina({...dados,colecao:catalogoPautas().colecao()}, kit)
  mkdirSync(base, {recursive:true})
  const arquivo = join(base, data + '.html')
  publicarLocal(arquivo, html)
  if (guia) publicarLocal(join(diretorio, data + '.md'), tabela(dados))
  return arquivo
}

// O JSON é a entrada que o Studio lê. Só o tornamos visível após validar e gerar os derivados.
export function atualizarPainel(entrada, diretorio = dir, base = join(pasta,'pautas'), historico) {
  const fonte = JSON.parse(ler(entrada))
  const {data} = fonte
  assert(dataValida(data), 'Data da pesquisa inválida.')
  const dados = ordenar(fonte)
  const datas = listarEdicoes(diretorio)
  const destino = join(diretorio, data + '.json')
  assert(!datas.length || data >= datas[0], 'Para editar uma edição anterior, use a data e --guia.')
  assert(!existsSync(destino) || datas.includes(data), 'Destino da pesquisa inválido.')
  let candidatas = dados.pautas
  if (datas.includes(data)) {
    const antes = lerEdicao(data,diretorio)
    const existentes = new Set(antes.pautas.map(p=>p.id))
    candidatas = candidatas.filter(p=>!existentes.has(p.id))
    if (!isDeepStrictEqual(antes,dados)) {
      assert(Date.parse(dados.corte)>Date.parse(antes.corte), 'Informe o novo horário de corte da pesquisa.')
      const formatos = new Map(dados.pautas.map(p=>[p.id,p.formato]))
      assert(antes.pautas.every(p=>formatos.get(p.id)===p.formato),
        'Ao complementar o dia, preserve as pautas existentes e os seus formatos.')
    }
  }
  const colecao = historico ?? (diretorio===dir ? historicoLocal() : null)
  if (colecao) {
    const repetidas = compararProduzidos(colecao,candidatas)
    assert(!repetidas.length,'Revise as pautas que coincidem com vídeos já produzidos. Correspondências de ID ou título em '+
      repetidas.map(p=>p.id+' → '+p.produzido).join(', '))
  }
  const arquivo = gerarArquivos(dados,true,diretorio,base)
  publicarLocal(destino, JSON.stringify(fonte,null,2)+'\n')
  return {dados,arquivo}
}

function informar({dados,arquivo}) {
  const kit = existsSync(marca)
  console.log(dados.pautas.length + ' pautas · ' + new Set(dados.pautas.flatMap(p => p.fontes.map(f => f.url))).size + ' links · ' + (kit ? 'Volt' : 'fontes de sistema'))
  console.log(arquivo)
}

export function montar(data, guia = false) {
  const dados = lerEdicao(data)
  informar({dados,arquivo:gerarArquivos(dados,guia,dir,join(pasta,'pautas'))})
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  if (process.argv[2]==='--historico') {
    const {arquivo,favoritas,produzidas} = historicoLocal()
    console.log(JSON.stringify(arquivo.map(p=>({
      id:p.id, nome:p.nome, pergunta:p.video?.titulo || p.gancho, explicacao:p.explicacao,
      edicao:p.edicao, episodio:p.video?.episodio,
      favorita:favoritas.includes(p.id), produzida:produzidas.includes(p.id)
    })),null,2))
  }
  else if (process.argv[2]==='--atualizar') informar(atualizarPainel(process.argv[3]))
  else montar(process.argv[2], process.argv.includes('--guia'))
}
