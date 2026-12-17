import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { duracao } from './grade.mjs'

const ler = path => JSON.parse(readFileSync(path,'utf8'))
const raiz = resolve(import.meta.dirname,'../../..')

// A rotação só inclui episódios que terminaram a montagem. Testes e vinhetas ficam de fora.
export function entregas(resolver, base = raiz) {
  const canal = join(base,'channels/hightechinseconds')
  const perfil = ler(join(canal,'canal.json'))
  const finais = ler(join(base,'episodes',perfil.motion.endingProject,'edicao.json'))
  return ler(join(canal,'motion/rotacao.json')).reverse().map(({episodio})=>{
    assert(/^[a-z0-9_-]+$/.test(episodio))
    const pasta = join(base,'episodes',episodio)
    const edicao = ler(join(pasta,'edicao.json'))
    const {title,pauta={}} = ler(join(pasta,'projeto.json'))
    assert(edicao.channel===perfil.id && edicao.id===episodio && title)
    const id = pauta.id ?? 'video-'+episodio.replaceAll('_','-')
    assert(typeof id==='string' && /^[a-z0-9-]{1,128}$/.test(id))
    const original = pauta.data ? resolver(pauta.data,id) : null
    const quadro = edicao.format
    const curto = quadro==='9:16'
    const segundos = edicao.finalizacao?.quadros/edicao.fps + finais.quadros/finais.fps
    const tempo = Number.isFinite(segundos) ? duracao(Math.round(segundos)) : ''
    const video = {episodio,titulo:title,tempo,disponivel:existsSync(join(base,'exports',episodio,'reel.mp4'))}
    if (original) return {...original,video}
    // A entrega é independente da pesquisa. Uma edição arquivada não impede abrir os outros vídeos.
    return {
      ...(pauta.data ? {edicao:pauta.data} : {}),
      id,nome:pauta.nome||title,nomeBreve:pauta.nome||title,area:pauta.area||'HTIS',gancho:title,
      formato:curto?'Short':'YouTube',tipo:curto?'Curto':'Longo',quadro,duracao:tempo,
      voz:perfil.voices[perfil.voiceByFormat[quadro]].name,explicacao:pauta.resumo||'',fontes:[],video,
    }
  })
}

// A referência é estável no canal. A ficha salva continua acessível mesmo quando sai da lista do dia.
export function reunir(entregues, registros = []) {
  const arquivo = new Map()
  const favoritas = new Set()
  const produzidas = new Set()
  for (const {ficha,favorita,produzida} of registros) {
    if (favorita) favoritas.add(ficha.id)
    if (produzida) produzidas.add(ficha.id)
    if (favorita || produzida) arquivo.set(ficha.id,ficha)
  }
  for (const ficha of entregues) {
    const salva=arquivo.get(ficha.id)
    arquivo.set(ficha.id, !ficha.notas && salva?.notas ? {...salva,video:ficha.video} : ficha)
    produzidas.add(ficha.id)
  }
  return {arquivo:[...arquivo.values()],favoritas:[...favoritas],produzidas:[...produzidas]}
}

export function normalizarPergunta(texto) {
  return texto.toLowerCase().normalize('NFD').replace(/\p{Diacritic}/gu,'')
    .replace(/[^a-z0-9]+/g,' ').trim()
}

// Coincidência de assunto, fabricante ou fonte por si só não identifica uma repetição.
export function compararProduzidos(colecao, pautas) {
  const titulos = p => [p.nome,p.gancho,p.alternativa,p.planoLongo?.titulo,p.video?.titulo]
    .filter(Boolean).map(normalizarPergunta).filter(Boolean)
  const feitos = new Set(colecao.produzidas)
  const porPergunta = new Map()
  for (const ficha of colecao.arquivo) {
    if (!feitos.has(ficha.id)) continue
    for (const titulo of titulos(ficha)) porPergunta.set(titulo,ficha.id)
  }
  return pautas.flatMap(p=>{
    const id = feitos.has(p.id) ? p.id : titulos(p).map(t=>porPergunta.get(t)).find(Boolean)
    return id ? [{id:p.id,produzido:id}] : []
  })
}
