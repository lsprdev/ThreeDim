const $ = id => document.getElementById(id)
const d = JSON.parse($('dados').textContent)
const { pautas, meta } = d
const todas = new Map(pautas.map(p => [p.id, p]))
const classes = {S:'Prioridade máxima', A:'Prontas para desenvolver', B:'Boas alternativas', C:'Falta um recorte mais forte', D:'Aguardar evidência'}
const criterios = ['Momento', 'Demonstração', 'Interesse', 'Evidência', 'Produção']
const estreita = matchMedia('(max-width:940px)')
const chave = 'threedim:pautas:' + d.canal + ':' + d.data
const chavePlano = chave+':semana:'+d.semana?.inicio
const previsto = new Map()
let semana = d.semana
let rascunho
let planoTemporario = false
function aplicarGrade(grade) {
  const slots = posicoes(grade)
  const totais = contarGrade(slots,pautas,meta)
  const dias = d.semana.dias.map((dia,i)=>({...dia,...slots[i]}))
  previsto.clear()
  for (const dia of dias) {
    for (const id of [...dia.curtos,dia.longo]) if (id) previsto.set(id,dia.legenda)
  }
  const reservas = d.semana.reservas.filter(id=>!previsto.has(id))
  const ajustada = JSON.stringify(slots)!==JSON.stringify(posicoes(d.semana.dias))
  semana={...d.semana,...totais,dias,reservas,ajustada}
}
if (semana) {
  try { aplicarGrade(JSON.parse(localStorage.getItem(chavePlano)) || semana.dias) }
  catch { aplicarGrade(d.semana.dias) }
}
const esc = s => String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const ico = id => `<svg aria-hidden="true"><use href="#${id}"/></svg>`
const dois = n => String(n).padStart(2,'0')
const normal = s => s.toLowerCase().normalize('NFD').replace(/\p{Diacritic}/gu,'')
const texto = p => normal([p.nome,p.nomeBreve,p.tipo,p.area,p.voz,p.gancho,p.alternativa,p.sinal,p.abertura,p.explicacao,p.cuidado,
  p.porQueFormato,p.outroFormato?.gancho,p.planoLongo?.titulo,...p.fontes.map(f=>f.nome)].join(' '))
const indice = new Map(pautas.map(p=>[p.id,texto(p)]))
const corresponde = (s, t) => t.length <= 2 ? s.split(/[^a-z0-9]+/).includes(t) : s.includes(t)
const itens = (n, nome) => n + ' ' + nome + (n===1?'':'s')
const fontes = lista => `<ul class="fontes">${lista.map(f => `<li><a href="${esc(f.url)}" target="_blank" rel="noopener noreferrer"><span>${esc(f.nome)}<em>${esc(f.origem==='Grok / X' ? 'Pista do Grok · post não conferido diretamente' : f.obs || new URL(f.url).hostname.replace(/^www\./,''))}</em></span>${ico('link')}</a></li>`).join('')}</ul>`
let favoritas = new Set()
let formato = 'todos', salvas = false, visiveis = pautas, ativa = pautas[0], aba = 'direcao', aproveitamento = 100
let aviso
try {
  const ids = JSON.parse(localStorage.getItem(chave))
  if (Array.isArray(ids)) favoritas = new Set(ids.filter(id => todas.has(id)))
} catch { /* O navegador pode não oferecer armazenamento em file://. */ }

function avisar(msg) {
  clearTimeout(aviso)
  $('aviso').textContent = msg
  $('aviso').hidden = false
  aviso = setTimeout(() => $('aviso').hidden = true, 3000)
}

function favoritar(id) {
  if (favoritas.has(id)) favoritas.delete(id)
  else favoritas.add(id)
  try { localStorage.setItem(chave,JSON.stringify([...favoritas])) }
  catch { avisar('Favoritas só nesta sessão. Use Copiar seleção para guardar a lista.') }
  if (salvas) return preencher()
  $('quantidade').textContent = favoritas.size
  document.querySelectorAll('[data-fav="'+id+'"]').forEach(btn => {
    const tem = favoritas.has(id)
    btn.setAttribute('aria-pressed',tem)
    btn.title = tem?'Remover das favoritas':'Adicionar às favoritas'
  })
}
function estrela(p) {
  const tem = favoritas.has(p.id)
  return `<button class="fav" data-fav="${p.id}" aria-label="Favorita · ${esc(p.nome)}" aria-pressed="${tem}" title="${tem?'Remover das favoritas':'Adicionar às favoritas'}">${ico('estrela')}</button>`
}
function linha(p) {
  const atual = p === ativa
  return `<div class="linha${atual?' atual':''}">
  <button class="abrir" data-id="${p.id}" aria-current="${atual}">
   <span class="codigo">${dois(p.posicao)}</span><span>${esc(p.nome)}<small><b>${p.tipo} · ${p.duracao}</b><i></i>${esc(p.area)}<i></i>${esc(p.prazo)}</small></span>
   <span class="pontos" aria-label="${p.nota} pontos">${p.nota}</span>
  </button>${estrela(p)}</div>`
}
function preencher() {
  const termos = normal($('busca').value).split(/\s+/).filter(Boolean)
  const area = $('area').value, faixa = $('faixa').value
  visiveis = pautas.filter(p =>
    (formato === 'todos' || p.formato === formato || (formato==='ambos' && p.outroFormato)) && (!area || p.area===area) &&
    (!faixa || p.faixa===faixa) && (!salvas || favoritas.has(p.id)) &&
    termos.every(t => corresponde(indice.get(p.id),t)))
  if (!visiveis.includes(ativa)) ativa = visiveis[0]
  $('selecao').hidden = !salvas && formato==='todos' && !termos.length && !area && !faixa
  $('resultado').textContent = itens(visiveis.length,'pauta') + (formato==='ambos'?' com duas versões':'')
  $('copiar').hidden = !salvas || !visiveis.length
  $('quantidade').textContent = favoritas.size
  $('salvas').setAttribute('aria-pressed',salvas)
  document.querySelectorAll('[data-formato]').forEach(b => b.setAttribute('aria-pressed',b.dataset.formato===formato))
  $('lista').innerHTML = visiveis.length ? Object.entries(classes).map(([tier,titulo]) => {
    const grupo = visiveis.filter(p => p.faixa === tier)
    if (!grupo.length) return ''
    return `<section class="bloco" data-tier="${tier}"><div class="camada"><span class="selo">${tier}</span><h2>${titulo}</h2><span class="legenda">${itens(grupo.length,'pauta')}</span></div>${grupo.map(linha).join('')}</section>`
  }).join('') : `<p class="vazio">${salvas && !favoritas.size?'Marque uma estrela na lista para guardar a pauta neste navegador.':'Nenhuma pauta combina com esses filtros. Tente outro termo ou limpe os filtros.'}</p>`
  if (!ativa && $('celular').open) $('celular').close()
  ficha()
}
function limpar() {
  salvas=false
  formato='todos'
  for (const id of ['busca','area','faixa']) $(id).value=''
  preencher()
  $('lista').scrollTop=0
}
function escolher(id, navegar=false) {
  ativa = todas.get(id)
  if (!navegar) aba = 'direcao'
  document.querySelectorAll('[data-id]').forEach(b => {
    const atual=b.dataset.id===id
    b.setAttribute('aria-current',atual)
    b.parentElement.classList.toggle('atual',atual)
    if (atual && !estreita.matches) b.scrollIntoView({block:'nearest'})
  })
  ficha()
  if (estreita.matches && !$('celular').open) $('celular').showModal()
}

function calcular() {
  aproveitamento = Number($('taxa').value)
  const minutos = Math.round(50 * 3.785412 * 4184 * (18 * 5 / 9) / (2 * 450 * aproveitamento / 100) / 60)
  $('tempo').textContent = Math.floor(minutos / 60) + 'h' + dois(minutos % 60)
  $('percentual').textContent = aproveitamento+'%'
  $('taxa').setAttribute('aria-valuetext',aproveitamento+' por cento do calor. Tempo estimado de '+$('tempo').textContent)
}

function comparar(fundo) {
  const cinza = fundo === 'cinza'
  const tela = document.querySelector('.tela')
  tela.classList.toggle('cinza',cinza)
  tela.setAttribute('aria-label','Quadrado branco sobre fundo '+(cinza?'cinza escuro':'preto'))
  document.querySelectorAll('[data-fundo]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.fundo===fundo))
  $('efeito').textContent = cinza ? 'Com o fundo ligeiramente mais claro, os solavancos voltaram.' : 'Com o padrão original, o laboratório observou movimento quase sem solavancos.'
}

function guiaFormato(p) {
  const outro=p.outroFormato, plano=p.planoLongo
  const status=previsto.get(p.id) || (semana?.reservas.includes(p.id) ? 'Reserva' : '')
  return `<h3>Por que este formato?${status?' · '+esc(status):''}</h3><p>${esc(p.porQueFormato)}</p>
    ${plano ? `<details class="desdobrar" ${formato==='ambos'?'':'open'}><summary>${plano.capitulos.length} capítulos · ${p.duracao}</summary>
      <p class="ingles" lang="en-US">${esc(plano.titulo)}</p><p class="chamada">Capa · <b lang="en-US">${esc(plano.capa)}</b></p>
      <ol class="capitulos">${plano.capitulos.map(c=>`<li><small>${c.intervalo}</small><span>${esc(c.acao)}</span></li>`).join('')}</ol>
      </details>` : ''}
    ${outro ? `<details class="desdobrar" ${formato==='ambos'?'open':''}><summary>Outra versão · ${outro.tipo} · ${outro.duracao}</summary>
      <small>${outro.quadro} · ${esc(outro.voz)}</small><p class="ingles" lang="en-US">“${esc(outro.gancho)}”</p><p>${esc(outro.recorte)}</p>
      </details>` : ''}`
}

function verAba() {
  const p=ativa
  const valores=p.notas.map((v,i)=>v*d.pesos[i])
  const tabs = {
    direcao: `${guiaFormato(p)}<h3>Primeiro plano</h3><p>${esc(p.abertura)}</p>
      <h3>Como responder</h3><p>${esc(p.explicacao)}</p>
      <h3>Outro gancho</h3><p lang="en-US" class="ingles">“${esc(p.alternativa)}”</p>
      <h3>Por que agora</h3><p>${esc(p.sinal)}</p>
      <h3>Antes de gravar</h3><p>${esc(p.cuidado)}</p>`,
    fontes: `<h3>O que apareceu</h3><p>${esc(p.sinal)}</p>${fontes(p.fontes)}<h3>Limite da apuração</h3><p>${esc(p.cuidado)}</p>`,
    nota: `<h3>${p.faixa} · ${p.nota} de 100 pontos</h3>${criterios.map((c,i)=>`<div class="crit">${c}<div class="barra"><i style="width:${20*p.notas[i]}%"></i></div><span>${p.notas[i]} × ${d.pesos[i]} = ${valores[i]}</span></div>`).join('')}
      <p class="nota">Cada quesito vai de 0 a 5. Com evidência abaixo de 3, a pontuação fica limitada a 59. A nota indica prioridade editorial para o canal.</p>
      ${p.motivo ? '<h3>Decisão editorial</h3><p>'+esc(p.motivo)+'</p>' : ''}
      <h3>Momento</h3><p>${esc(p.sinal)}</p><h3>O que revisar</h3><p>${esc(p.cuidado)}</p>`
  }
  $('conteudo').innerHTML = tabs[aba]
  document.querySelectorAll('[data-aba]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.aba===aba))
}
function ficha() {
  const p=ativa
  const host=estreita.matches?$('celular'):$('lateral')
  if (!p) {
    host.innerHTML='<p class="vazio">Selecione uma pauta para ver o gancho, a direção e as fontes.</p>'
    return
  }
  const pos=visiveis.indexOf(p)
  host.innerHTML=`<article class="ficha" aria-label="${esc(p.nome)}">
    <div class="topo">
     <div class="por"><span class="rank">${p.faixa} · ${p.nota}</span><span class="tag">#${dois(p.posicao)} / ${pautas.length}</span></div>
     <div class="navegar">
      ${estrela(p)}
      <button class="voltar" data-mover="-1" ${pos===0?'disabled':''} aria-label="Anterior">${ico('seta')}</button>
      <button data-mover="1" ${pos===visiveis.length-1?'disabled':''} aria-label="Próxima">${ico('seta')}</button>
      <button data-fechar aria-label="Fechar ficha">${ico('fechar')}</button>
     </div>
    </div>
    <div class="miolo" tabindex="0">
     <div class="detalhes"><small>${p.tipo} · ${p.duracao}</small><span>${p.quadro}</span><span>${esc(p.voz)}</span><span>${esc(p.prazo)}</span></div>
     <blockquote lang="en-US">${esc(p.gancho)}</blockquote>
     <div class="abas" role="group" aria-label="Conteúdo da ficha">
      <button data-aba="direcao">Direção</button><button data-aba="fontes">Fontes (${p.fontes.length})</button><button data-aba="nota">Nota</button>
     </div>
     <div class="painel" id="conteudo"></div>
    </div>
  </article>`
  if (p.ensaio) host.querySelector('blockquote').after($(p.ensaio).content.cloneNode(true))
  if (p.ensaio==='calor') {
    $('taxa').value=aproveitamento
    $('taxa').addEventListener('input',calcular)
    calcular()
  }
  if (p.ensaio==='padrao') comparar('preto')
  verAba()
}

function modal(titulo,html,plano=false) {
  $('info').classList.toggle('plano',plano)
  $('assunto').textContent=titulo
  $('texto').innerHTML=html
  if (!$('info').open) $('info').showModal()
  $('info').scrollTop=0
}
function editarSemana() {
  rascunho = posicoes(semana.dias)
  modal('Ajustar semana',`<div class="controles">
    <button id="original">Usar sugestão original</button>
    <button id="cancelar">Cancelar</button><button id="salvar">Salvar plano</button>
   </div>
   <p class="observacao">Escolha outro tema ou deixe uma vaga aberta. Selecionar uma pauta já usada troca os dois lugares. As estrelas indicam suas favoritas. Só este navegador guarda o plano.</p>
   <p id="previsao" role="status"></p>
   <div id="editor" class="dias" style="--curtos:${meta.porDia}"></div>`,true)
  atualizarEditor()
  $('cancelar').onclick=verSemana
  $('original').onclick=()=>{
    rascunho=posicoes(d.semana.dias)
    atualizarEditor()
  }
  $('salvar').onclick=()=>{
    aplicarGrade(rascunho)
    try {
      if (semana.ajustada) localStorage.setItem(chavePlano,JSON.stringify(rascunho))
      else localStorage.removeItem(chavePlano)
      planoTemporario=false
    } catch { planoTemporario=true }
    ficha()
    verSemana()
  }
  $('editor').onchange=e=>{
    const {dia,col}=e.target.dataset
    const nova=trocarPauta(rascunho,Number(dia),col,e.target.value || null)
    try {
      contarGrade(nova,pautas,meta)
      rascunho=nova
      atualizarEditor()
    } catch (erro) {
      atualizarEditor()
      $('previsao').textContent=erro.message
      $('previsao').scrollIntoView({block:'center'})
    }
    $('editor').querySelector(`[data-dia="${dia}"][data-col="${col}"]`).focus({preventScroll:true})
  }
}

function atualizarEditor() {
  const t = contarGrade(rascunho,pautas,meta)
  $('previsao').textContent=`${t.curtos}/${meta.metaCurtos} curtos · ${t.longos}/${meta.metaLongos} longos · ${t.total}`
  const diaDe = new Map()
  rascunho.forEach((dia,i)=>{
    for (const id of [...dia.curtos,dia.longo]) if(id) diaDe.set(id,semana.dias[i].legenda)
  })
  function opcoes(i,col,id) {
    const longo=col==='longo'
    const disponiveis=pautas.filter(p=>elegivel(p) && p.formato===(longo?'YouTube':'Short'))
    const rotulo=longo?'Longo':'Curto '+(col+1)
    return `<label class="slot ${longo?'longo':''}"><small>${rotulo}${id?' · '+todas.get(id).duracao:''}</small>
      <select aria-label="${semana.dias[i].legenda} · ${rotulo}" data-dia="${i}" data-col="${col}">
       <option value="">${longo?'Sem longo':'Em aberto'}</option>
       ${disponiveis.map(p=>{
         const uso=diaDe.has(p.id)&&p.id!==id?' · '+diaDe.get(p.id):''
         return `<option value="${p.id}" ${id===p.id?'selected':''}>${favoritas.has(p.id)?'★ ':''}${esc(p.nomeBreve+uso)}</option>`
       }).join('')}
      </select></label>`
  }
  $('editor').innerHTML=rascunho.map((dia,i)=>`<section class="dia">
    ${rotuloDia(semana.dias[i])}${dia.curtos.map((id,col)=>opcoes(i,col,id)).join('')}${opcoes(i,'longo',dia.longo)}
    </section>`).join('')
}

function rotuloDia(dia) {
  return `<h3>${dia.legenda.split(' · ').map(v=>`<span>${esc(v)}</span>`).join('')}</h3>`
}

function chamadaDaSemana(id, rotulo) {
  const p=todas.get(id)
  if (!p) return '<span class="vaga">Em aberto</span>'
  return `<button data-agenda="${id}" class="escolha ${p.tipo.toLowerCase()}" title="${esc(p.nome)}" aria-label="${esc(rotulo+' · '+p.nome+' · '+p.duracao)}">
    <span>${esc(p.nomeBreve)}</span><small>${p.tipo} · ${p.duracao}</small></button>`
}
function verSemana() {
  const s=semana
  const prioridades=d.agenda.map((a,i)=>`<button class="agendar" data-agenda="${a.pauta}"><span class="indice">${dois(i+1)}</span><span><small>${esc(a.acao)}</small><strong>${esc(todas.get(a.pauta).nome)}</strong><span>${esc(a.texto)}</span></span>${ico('seta')}</button>`).join('')
  if (!s) return modal('Prioridades da rodada',prioridades)
  modal('Plano semanal',`<div class="resumo-semana">
    <span><b>${s.curtos}/${meta.metaCurtos}</b> curtos · ${meta.porDia} por dia</span>
    <span><b>${s.longos}/${meta.metaLongos}</b> longos · YouTube</span>
    <button id="editar-semana">Ajustar</button>
    <button id="copiar-plano">${ico('icone-copiar')}Copiar plano</button>
  </div>
  <p class="observacao">${s.total} de vídeo previstos. ${planoTemporario?'Rascunho só nesta sessão. Copie o plano para guardá-lo.':s.ajustada?'Ajustes salvos neste navegador.':'Sugestão sem agendamento.'} Toque em uma pauta para abrir a ficha.</p>
  <div class="dias" style="--curtos:${meta.porDia}">
    ${s.dias.map(dia=>`<section class="dia">
      ${rotuloDia(dia)}
      ${dia.curtos.map((id,i)=>chamadaDaSemana(id,dia.legenda+' · Curto '+(i+1))).join('')}
      ${dia.longo ? chamadaDaSemana(dia.longo,dia.legenda+' · Longo') : '<span aria-hidden="true" class="sem-longo">—</span>'}
    </section>`).join('')}
  </div>
  <h3 class="secao">${s.ajustada?'Critério da proposta original':'Por que esta ordem?'}</h3><p>${esc(s.criterio)}</p>
  ${s.reservas.length?`<h3 class="secao">Reservas</h3><div class="reservas">${s.reservas.map(id=>chamadaDaSemana(id,'Reserva')).join('')}</div>`:''}
  <p>${esc(s.contingencia)}</p>
  <details class="desdobrar"><summary>Prioridades da rodada</summary>${prioridades}</details>`,true)
  $('editar-semana').onclick=editarSemana
  $('copiar-plano').onclick=()=>{
    const descrever=id=>{
      const p=todas.get(id)
      return p ? p.tipo+' · '+p.duracao+' · '+p.nome : 'Curto em aberto'
    }
    const blocos=s.dias.map(dia=>[dia.legenda,...dia.curtos.map(descrever),...(dia.longo?[descrever(dia.longo)]:[])].join('\n'))
    if (s.reservas.length) blocos.push(['Reservas',...s.reservas.map(descrever)].join('\n'))
    copiar(['@HighTechInSeconds · Plano semanal · '+s.inicio,...blocos].join('\n\n'),$('copiar-plano'))
  }
}
$('agenda').onclick=verSemana
$('metodo').onclick=()=>{
  const l=d.leitura
  modal('Método e fontes',`<p>O filtro de curtos ou longos usa o formato recomendado. Em Ambos, cada pauta inclui outra pergunta para o segundo formato. A meta conta apenas a versão principal de cada vídeo. A duração é uma estimativa.</p><p>${l.lidos} registros lidos. A triagem das listas e feeds reteve ${l.janela} entradas com ${l.distintos} links ou títulos distintos. Conferimos à parte ${l.turmas} perfis de turmas da YC.</p>
    <p>${l.consultasGrok} consultas ao Grok sobre o X. ${l.linksGrok} links distintos no retorno. As fichas mostram as referências selecionadas.</p>
    <h3 class="secao">Como ler a nota</h3><p>${criterios.map((c,i)=>c+' '+d.pesos[i]*5+'%').join(' · ')}. Cada critério recebe de 0 a 5 pontos.</p>
    <p>S ≥ 90 · A ≥ 80 · B ≥ 70 · C ≥ 60 · D &lt; 60</p>
    <h3 class="secao">Alcance e limites da busca</h3>${l.notas.map(n=>`<p>${esc(n)}</p>`).join('')}
    <h3 class="secao">Consultas · retidos / lidos</h3>${fontes(d.fontes.map(f=>({nome:f.nome,url:f.alternativa||f.url,obs:f.usados+' / '+f.lidos+(f.indireto?' · via RSS indireto · origem com '+f.falha_direta:'')})))}`)
}

document.addEventListener('click', event => {
  const b=event.target.closest('button')
  if (!b) return
  const a=b.dataset
  if ('fechar' in a) b.closest('dialog').close()
  if (a.fav) favoritar(a.fav)
  if (a.formato) {
    aba='direcao'
    formato=a.formato
    preencher()
    $('lista').scrollTop=0
  }
  if (a.id) escolher(a.id)
  if (a.fundo) comparar(a.fundo)
  if (a.agenda) {
    $('info').close()
    limpar()
    escolher(a.agenda)
  }
  if (a.mover) {
    const p=visiveis[visiveis.indexOf(ativa)+Number(a.mover)]
    if (!p) return
    escolher(p.id,true)
    const foco=document.querySelector('[data-mover="'+a.mover+'"]:enabled') || document.querySelector('[data-mover]:enabled')
    foco?.focus({preventScroll:true})
  }
  if (a.aba) {
    aba=a.aba
    verAba()
    const miolo=b.closest('.miolo')
    if (miolo.getBoundingClientRect().bottom-b.getBoundingClientRect().bottom<155)
      miolo.scrollTop += b.getBoundingClientRect().top - miolo.getBoundingClientRect().top
  }
})
for (const dlg of document.querySelectorAll('dialog')) {
  dlg.onclick=e=>{
    if (e.target!==dlg) return
    const r=dlg.getBoundingClientRect()
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) dlg.close()
  }
}
$('salvas').onclick=()=>{salvas=!salvas; preencher(); $('lista').scrollTop=0}
$('limpar').onclick=limpar
$('copiar').onclick=()=>{
  const escolha=visiveis.map(p=>`#${dois(p.posicao)} · ${p.nome} (${p.tipo} · ${p.duracao})`).join('\n')
  copiar(escolha)
}
async function copiar(escolha,botao) {
  try {
    await navigator.clipboard.writeText(escolha)
    if (botao) {
      const original=botao.innerHTML
      botao.disabled=true
      botao.textContent='Plano copiado'
      setTimeout(()=>{botao.innerHTML=original;botao.disabled=false},1900)
      return
    }
    avisar('Seleção copiada')
  } catch {
    modal('Copiar seleção','<p>Copie as pautas selecionadas com ⌘C ou Ctrl+C.</p><textarea readonly aria-label="Seleção"></textarea>')
    const campo=$('texto').querySelector('textarea')
    campo.value=escolha
    campo.select()
  }
}
for (const id of ['busca','area','faixa']) $(id).oninput=()=>{preencher();$('lista').scrollTop=0}
estreita.onchange=()=>{
  $('celular').close()
  $('celular').replaceChildren()
  $('lateral').replaceChildren()
  ficha()
}
for(const area of [...new Set(pautas.map(p=>p.area))].sort((a,b)=>a.localeCompare(b,'pt-BR'))) $('area').add(new Option(area,area))
for(const c of Object.keys(classes)) if (pautas.some(p=>p.faixa===c)) $('faixa').add(new Option(c,c))
const dia=new Date(d.data+'T12:00:00Z')
$('data').dateTime=d.corte
$('data').textContent=new Intl.DateTimeFormat('pt-BR',{day:'2-digit',month:'short',year:'numeric',timeZone:'UTC'}).format(dia).replaceAll(' de ',' ').replace('.','')
const curtos=pautas.filter(p=>p.formato==='Short').length
$('total').textContent=itens(pautas.length,'pauta')
$('divisao').textContent=itens(curtos,'curto')+' · '+(pautas.length-curtos)+' longos'
preencher()
$('ritmo').textContent=meta.porDia+' curtos/dia · '+meta.metaLongos+' longos/semana'
if (!semana) $('agenda').querySelector('span').textContent='Prioridades'
if (location.hash==='#semana') verSemana()
