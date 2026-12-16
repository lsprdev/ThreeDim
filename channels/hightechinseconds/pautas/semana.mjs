import assert from 'node:assert/strict'
import { contarGrade, duracao } from './grade.mjs'

const dois = n => String(n).padStart(2,'0')
const relogio = s => Math.floor(s/60) + ':' + dois(s%60)


function formatoIdeal(perfil, formato, segundos) {
  const curto = formato === 'Short'
  const quadro = curto ? '9:16' : '16:9'
  const voz = perfil.voices[perfil.voiceByFormat[quadro]].name
  assert(Number.isInteger(segundos) && segundos > 0, 'Informe a duração prevista em segundos.')
  if (!curto) assert(segundos <= perfil.formats[quadro].targetSeconds[1], 'Longo acima do limite editorial do canal.')
  return {tipo:curto ? 'Curto' : 'Longo', duracao:duracao(segundos), quadro, voz}
}

export function tratarFormato(p, perfil) {
  assert(p.nomeBreve?.trim() && p.porQueFormato?.trim(), 'Explique a escolha do formato de ' + p.id)
  const resultado = {...p, ...formatoIdeal(perfil,p.formato,p.segundos)}
  if (p.outroFormato) {
    const extra = p.outroFormato
    assert(extra.recorte?.trim() && extra.gancho?.trim() && ![p.gancho,p.alternativa].includes(extra.gancho),
      'O segundo formato precisa de uma pergunta própria.')
    const formato = p.formato === 'Short' ? 'YouTube' : 'Short'
    resultado.outroFormato = {...extra, ...formatoIdeal(perfil,formato,extra.segundos)}
  }
  if (p.planoLongo) {
    const {titulo,capa,capitulos} = p.planoLongo
    assert(p.formato === 'YouTube' && titulo?.trim() && capa?.trim() && capitulos.length)
    let t = 0
    const planos = capitulos.map(({segundos,acao}) => {
      assert(Number.isInteger(segundos) && segundos > 0 && acao?.trim())
      const inicio = t
      t += segundos
      return {segundos,acao,intervalo:relogio(inicio)+'–'+relogio(t)}
    })
    assert.equal(t,p.segundos,'Confira a soma dos capítulos de ' + p.id)
    resultado.planoLongo = {titulo,capa,capitulos:planos}
  }
  return resultado
}

export function planejarSemana(semana, pautas, metas) {
  const {shortsPerDay:porDia,longVideosPerWeek:metaLongos} = metas
  assert(Number.isInteger(porDia) && porDia > 0 && Number.isInteger(metaLongos) && metaLongos >= 0)
  const meta = {porDia, metaCurtos:7*porDia, metaLongos}
  if (!semana) return {meta}
  const {inicio, dias, criterio, contingencia, reservas={}} = semana
  const base = new Date(inicio+'T12:00:00Z')
  assert(Number.isFinite(base.valueOf()) && base.toISOString().slice(0,10)===inicio, 'Início da semana inválido.')
  assert(criterio?.trim() && contingencia?.trim())
  const totais = contarGrade(dias,pautas,meta,reservas)
  const diasBR = ['Dom','Seg','Ter','Qua','Qui','Sex','Sáb']
  const calendario = dias.map((dia,i)=>{
    const data = new Date(base)
    data.setUTCDate(data.getUTCDate()+i)
    const legenda = diasBR[data.getUTCDay()]+' · '+dois(data.getUTCDate())+'/'+dois(data.getUTCMonth()+1)
    return {...dia,data:data.toISOString().slice(0,10),legenda}
  })
  const extras=[reservas.curto,reservas.longo].filter(Boolean)
  return {meta, semana:{...semana,...totais,dias:calendario,reservas:extras}}
}

export function guiaDaSemana({semana:s,meta,pautas}) {
  const linhas = ['<a id="semana"></a>', '## Plano semanal', '',
    'A meta é de '+meta.porDia+' curtos por dia e '+meta.metaLongos+' longos por semana no YouTube. Cada curto conta uma vez, mesmo quando também sai como Reel.', '']
  if (!s) return linhas
  const porId=new Map(pautas.map(p=>[p.id,p]))
  const item=id=>{
    const p=porId.get(id)
    return p ? '['+p.nomeBreve+'](#pauta-'+p.id+') · '+p.duracao : 'Em aberto'
  }
  const colunas=['Dia', ...Array.from({length:meta.porDia},(_,i)=>'Curto '+(i+1)), 'Longo no YouTube']
  return [...linhas,
    '**Proposta, sem agendamento.** '+s.curtos+'/'+meta.metaCurtos+' curtos ('+s.tempoCurtos+') e '+s.longos+'/'+meta.metaLongos+' longos ('+s.tempoLongos+'). Previsão de '+s.total+' de vídeo.', '',
    '| '+colunas.join(' | ')+' |', '|'+colunas.map(()=>'---').join('|')+'|',
    ...s.dias.map(dia=>'| '+[dia.legenda,...dia.curtos.map(item),dia.longo?item(dia.longo):'—'].join(' | ')+' |'),
    '', s.criterio, '', s.contingencia, '',
    ...(s.reservas.length ? ['**Reservas** — '+s.reservas.map(item).join(' · '),''] : [])]
}

export function guiaDoFormato(p) {
  const outro=p.outroFormato, plano=p.planoLongo
  return ['**Por que este formato?** '+p.porQueFormato, '',
    ...(plano ? [
      '**Título** — '+plano.titulo, '', '**Capa** — '+plano.capa, '',
      '| Tempo previsto | Capítulo |', '|---|---|',
      ...plano.capitulos.map(c=>'| '+c.intervalo+' | '+c.acao+' |'), ''
    ] : []),
    ...(outro ? ['**Outra versão · '+outro.tipo+' · '+outro.duracao+' · '+outro.voz+'** — “'+outro.gancho+'” '+outro.recorte,''] : [])]
}
