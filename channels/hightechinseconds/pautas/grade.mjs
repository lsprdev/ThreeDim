// Compartilhado pelo gerador e pelo painel offline. Só os ids dos espaços são editáveis.
export const duracao = s => s < 60 ? s + ' s' : Math.floor(s/60) + ' min' + (s%60 ? ' ' + s%60 + ' s' : '')
export const elegivel = p => p && p.prazo !== 'Aguardar' && p.notas[3] >= 3

export function contarGrade(dias, pautas, meta, reservas={}) {
  if (dias.length !== 7) throw Error('Uma semana precisa de sete dias.')
  const porId = new Map(pautas.map(p=>[p.id,p]))
  const vistos = new Set()
  let curtos=0, longos=0, segundosCurtos=0, segundosLongos=0
  function conferir(id, formato) {
    const p=porId.get(id)
    if (!elegivel(p) || p.formato !== formato || vistos.has(id))
      throw Error('Pauta ausente, em espera, repetida ou com formato incorreto — '+id)
    vistos.add(id)
    return p.segundos
  }
  for (const dia of dias) {
    if (dia.curtos.length !== meta.porDia) throw Error('Use null para cada vaga em aberto.')
    for (const id of dia.curtos) {
      if (id===null) continue
      segundosCurtos += conferir(id,'Short')
      curtos++
    }
    if (dia.longo!=null) {
      segundosLongos += conferir(dia.longo,'YouTube')
      longos++
    }
  }
  if (longos>meta.metaLongos) throw Error('Escolha um dos longos da semana para mover ou libere um dia antes.')
  if (reservas.curto) conferir(reservas.curto,'Short')
  if (reservas.longo) conferir(reservas.longo,'YouTube')
  const total = duracao(segundosCurtos+segundosLongos)
  return {curtos,longos,total,tempoCurtos:duracao(segundosCurtos),tempoLongos:duracao(segundosLongos)}
}

export function posicoes(dias) {
  return dias.map(dia=>({curtos:[...dia.curtos],longo:dia.longo??null}))
}

// Ao escolher um tema que já está em outro dia, as duas posições são trocadas.
export function trocarPauta(dias, linha, coluna, id) {
  const novos = posicoes(dias)
  const destino = novos[linha]
  const anterior = coluna==='longo' ? destino.longo : destino.curtos[coluna]
  if (id!=null) {
    for (const dia of novos) {
      if (dia.longo===id) dia.longo=anterior
      const i=dia.curtos.indexOf(id)
      if (i!==-1) dia.curtos[i]=anterior
    }
  }
  if (coluna==='longo') destino.longo=id
  else destino.curtos[coluna]=id
  return novos
}
