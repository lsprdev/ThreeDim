const $ = id => document.getElementById(id)
const d = JSON.parse($('dados').textContent)
const { pautas, meta } = d
const acrescimos = new Set(d.leitura.acrescimos)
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
const noStudio = Boolean(d.edicoes && d.colecao && /^https?:$/.test(location.protocol))
const arquivo = new Map()
let favoritas = new Set(), produzidas = new Set()
let formato = 'todos', salvas = false, feitos = false, soNovas = false, visiveis = pautas, ativa = pautas[0], aba = 'direcao', aproveitamento = 100
let aviso, fila=Promise.resolve()
const pendentes=new Set()
const dataCurta = data => data.split('-').reverse().join('/')
const videoDe = p => arquivo.get(p.id)?.video

function receberColecao(estado) {
  favoritas = new Set(estado.favoritas)
  produzidas = new Set(estado.produzidas)
  arquivo.clear()
  todas.clear()
  indice.clear()
  for (const p of estado.arquivo) {
    arquivo.set(p.id,p)
    todas.set(p.id,p)
    indice.set(p.id,texto(p)+' '+normal(p.video?.titulo||''))
  }
  for (const p of pautas) {
    todas.set(p.id,p)
    indice.set(p.id,texto(p)+' '+normal(videoDe(p)?.titulo||''))
  }
}

function anteriores(data, sufixo='') {
  try {
    const valor = JSON.parse(localStorage.getItem('threedim:pautas:'+d.canal+':'+data+sufixo))
    return Array.isArray(valor) ? valor.filter(id=>typeof id==='string' && /^[a-z0-9-]{1,128}$/.test(id)) : []
  } catch { return [] }
}

function problema(msg) {
  $('falha-salvar').hidden=!msg
  $('falha-salvar').textContent=msg
}

async function consultar(mudanca) {
  const resposta = await fetch('/api/pautas',{
    cache:'no-store',redirect:'error',signal:AbortSignal.timeout(6500),
    ...(mudanca ? {
      method:'POST',keepalive:true,headers:{'Content-Type':'application/json','X-ThreeDim':'studio'},
      body:JSON.stringify(mudanca)
    } : {})
  })
  if (!resposta.ok) throw Error('A gravação não foi confirmada pelo Studio.')
  return resposta.json()
}

async function iniciarColecao() {
  receberColecao(d.colecao || {favoritas:[],produzidas:[],arquivo:[]})
  if (!noStudio) {
    for (const id of anteriores(d.data)) if (todas.has(id)) favoritas.add(id)
    for (const id of anteriores(d.data,':produzidas')) if (todas.has(id)) produzidas.add(id)
    if (/^https?:$/.test(location.protocol))
      problema('Esta versão do Studio salva só no navegador. Abra a versão atual com make painel para reunir suas pesquisas.')
    return
  }
  // Somente as chaves datadas das pesquisas conhecidas. Os planos de cada semana ficam intactos.
  try {
    for (const [campo,sufixo] of [['favorita',''],['produzida',':produzidas']]) {
      const importar=d.edicoes.flatMap(data=>anteriores(data,sufixo).map(id=>({data,id})))
      for (let i=0;i<importar.length;i+=200)
        receberColecao(await consultar({campo,importar:importar.slice(i,i+200)}))
    }
  } catch {
    problema('Não foi possível trazer todas as marcações antigas. Elas permanecem no navegador. Reabra o painel para tentar de novo.')
  }
}

async function sincronizarColecao() {
  if (!noStudio || document.hidden || pendentes.size || $('editor') && $('info').open) return
  const inicio=fila
  try {
    const estado=await consultar()
    if (inicio!==fila || (JSON.stringify(estado.favoritas)===JSON.stringify([...favoritas]) &&
        JSON.stringify(estado.produzidas)===JSON.stringify([...produzidas]))) return
    receberColecao(estado)
    preencher()
  } catch { /* A última seleção confirmada segue visível enquanto o servidor estiver fora. */ }
}

function avisar(msg) {
  clearTimeout(aviso)
  $('aviso').textContent = msg
  $('aviso').hidden = false
  aviso = setTimeout(() => $('aviso').hidden = true, 3000)
}

function marcar(id,campo) {
  const p=todas.get(id)
  const estrela=campo==='favorita'
  const operacao=campo+':'+id
  if (!p || pendentes.has(operacao) || (!estrela && videoDe(p))) return
  const valor=!(estrela?favoritas:produzidas).has(id)
  const controle=estrela?'data-fav':'data-feita'
  const seletor='['+controle+'="'+id+'"]'
  const foco=document.activeElement?.matches(seletor) ? document.activeElement : null
  const origem=foco?.closest('.linha') ? '.linha ' : '.ficha '
  pendentes.add(operacao)
  for (const b of document.querySelectorAll(seletor)) b.disabled=true
  // Cada resposta contém toda a coleção. Processar em ordem evita perder cliques em pautas diferentes.
  fila=fila.then(()=>salvar(p,campo,valor,seletor)).finally(()=>{
    pendentes.delete(operacao)
    for (const b of document.querySelectorAll(seletor)) b.disabled=false
    if (foco && document.activeElement===document.body)
      document.querySelector(origem+seletor)?.focus({preventScroll:true})
  })
}
async function salvar(p,campo,valor,seletor) {
  const id=p.id
  const estrela=campo==='favorita'
  try {
    if (noStudio) {
      receberColecao(await consultar({data:p.edicao||d.data,id,campo,valor}))
      problema('')
    } else {
      const ids=new Set(estrela?favoritas:produzidas)
      if (valor) ids.add(id)
      else ids.delete(id)
      localStorage.setItem(chave+(estrela?'':':produzidas'),JSON.stringify([...ids]))
      if (estrela) favoritas=ids
      else produzidas=ids
      problema('Esta cópia guarda as marcações no navegador. Use o painel atualizado do Studio para reunir as edições.')
    }
    if (estrela && !salvas) {
      $('quantidade').textContent=favoritas.size
      for (const b of document.querySelectorAll(seletor)) {
        b.setAttribute('aria-pressed',favoritas.has(id))
        b.title=favoritas.has(id)?'Remover das favoritas':'Adicionar às favoritas'
      }
    } else {
      preencher()
    }
  } catch {
    problema('Não foi possível salvar a alteração. Confira o servidor do Studio e tente de novo.')
    avisar('Alteração não salva')
  }
}
function estrela(p) {
  const tem = favoritas.has(p.id)
  return `<button class="fav" data-fav="${p.id}" aria-label="Favorita · ${esc(p.nome)}" aria-pressed="${tem}" title="${tem?'Remover das favoritas':'Adicionar às favoritas'}">${ico('estrela')}</button>`
}
function linha(p) {
  const atual = p === ativa
  const pronto=produzidas.has(p.id)
  const video=videoDe(p)
  const posicao=feitos ? '✓' : p.posicao ? dois(p.posicao) : '—'
  const nota=feitos ? (video?'#'+video.episodio.split('-')[0]:'') : (p.nota ?? '')
  const prazo=pronto?'Produzido':p.prazo
  const data=(salvas || feitos) && p.edicao ? '<i></i>'+dataCurta(p.edicao) : ''
  return `<div class="linha${atual?' atual':''}">
  <button class="abrir" data-id="${p.id}" aria-current="${atual}">
   <span class="codigo">${esc(posicao)}</span><span>${esc(p.nome)}<small><b>${p.tipo} · ${video?.tempo||p.duracao}</b><i></i>${esc(p.area)}${data}${feitos?'':'<i></i><span class="'+(pronto?'feito':'')+'">'+esc(prazo)+'</span>'}</small></span>
   <span class="pontos">${esc(nota)}</span>
  </button>${estrela(p)}</div>`
}
function preencher() {
  const termos = normal($('busca').value).split(/\s+/).filter(Boolean)
  const area = $('area').value, faixa = $('faixa').value
  const grupo = salvas?favoritas:feitos?produzidas:null
  const rodada = soNovas ? pautas.filter(p=>acrescimos.has(p.id)) : pautas
  const lista = grupo ? [...grupo].map(id=>arquivo.get(id)||todas.get(id)).filter(Boolean) : rodada
  const areas=[...new Set(lista.map(p=>p.area))].sort((a,b)=>a.localeCompare(b,'pt-BR'))
  $('area').replaceChildren(new Option('Todos os assuntos',''),...areas.map(a=>new Option(a,a)))
  if (areas.includes(area)) $('area').value=area
  visiveis = lista.filter(p =>
    (formato === 'todos' || p.formato === formato || (formato==='ambos' && p.outroFormato)) &&
    (!$('area').value || p.area===$('area').value) && (!faixa || p.faixa===faixa) &&
    termos.every(t => corresponde(indice.get(p.id),t)))
  ativa = visiveis.find(p=>p.id===ativa?.id) || visiveis[0]
  $('selecao').hidden = !grupo && !soNovas && formato==='todos' && !termos.length && !area && !faixa
  $('resultado').textContent = itens(visiveis.length,'pauta') + (grupo?' · todas as edições':soNovas?' · ampliação':formato==='ambos'?' com duas versões':'')
  $('copiar').hidden = !grupo || !visiveis.length
  $('quantidade').textContent = favoritas.size
  $('total-feitos').textContent = produzidas.size
  $('salvas').setAttribute('aria-pressed',salvas)
  $('feitos').setAttribute('aria-pressed',feitos)
  $('novas').setAttribute('aria-pressed',soNovas)
  document.querySelectorAll('[data-formato]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.formato===formato))
  if (!visiveis.length) {
    const vazio = salvas && !favoritas.size ? 'Marque uma estrela para guardar a pauta entre pesquisas.' :
      feitos && !produzidas.size ? 'Os episódios finalizados e as pautas marcadas como produzidas aparecem aqui.' :
      'Nenhuma pauta combina com esses filtros. Tente outro termo ou limpe os filtros.'
    $('lista').innerHTML=`<p class="vazio">${vazio}</p>`
  } else if (grupo) {
    $('lista').innerHTML=`<section class="bloco arquivo"><div class="camada"><span class="selo">${ico(salvas?'estrela':'concluido')}</span><h2>${salvas?'Favoritas':'Produzidos'}</h2><span class="legenda">${itens(visiveis.length,'pauta')}</span></div>${visiveis.map(linha).join('')}</section>`
  } else {
    $('lista').innerHTML = Object.entries(classes).map(([tier,titulo]) => {
      const grupo = visiveis.filter(p => p.faixa === tier)
      if (!grupo.length) return ''
      return `<section class="bloco" data-tier="${tier}"><div class="camada"><span class="selo">${tier}</span><h2>${titulo}</h2><span class="legenda">${itens(grupo.length,'pauta')}</span></div>${grupo.map(linha).join('')}</section>`
    }).join('')
  }
  if (!ativa && $('celular').open) $('celular').close()
  ficha()
}
function limpar(secao) {
  salvas=secao==='favoritas'
  feitos=secao==='produzidos'
  soNovas=secao==='novas' && acrescimos.size>0
  formato='todos'
  aba='direcao'
  for (const id of ['busca','area','faixa']) $(id).value=''
  preencher()
  $('lista').scrollTop=0
}
function escolher(id, navegar=false) {
  ativa = visiveis.find(p=>p.id===id)
  if (!ativa) return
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

// Cada caractere ocupa uma coluna. As margens completam a matriz de 50 × 9.
const letreiro = [
  '',
  '#...# ##### .###. #...#   ##### ##### .#### #...#',
  '#...# ..#.. #...# #...#   ..#.. #.... #.... #...#',
  '#...# ..#.. #.... #...#   ..#.. #.... #.... #...#',
  '##### ..#.. #.### #####   ..#.. ####. #.... #####',
  '#...# ..#.. #...# #...#   ..#.. #.... #.... #...#',
  '#...# ..#.. #...# #...#   ..#.. #.... #.... #...#',
  '#...# ##### .###. #...#   ..#.. ##### .#### #...#',
  ''
]
function percorrerPainel() {
  const controle=$('coluna'), x=controle.valueAsNumber-1
  let pecas='', ativos=0
  const pinos=letreiro.map((linha,y)=>{
    for(let i=0;i<x;i++) if(linha[i]==='#') pecas+='M'+(10*i+1)+' '+(10*y+1)+'h8v8h-8Z'
    const aciona=linha[x]==='#'
    if(aciona) ativos++
    return '<circle cx="5" cy="'+(10*y+5)+'" r="3.4" fill="'+(aciona?'var(--v)':'none')+'"/>'
  })
  $('carro').setAttribute('transform','translate('+(10*x)+' 0)')
  $('pinos').innerHTML=pinos.join('')
  $('viradas').setAttribute('d',pecas)
  const posicao='Coluna '+(x+1)+' de 50'
  const estado=ativos===1?'1 pino ativo':ativos+' pinos ativos'
  $('posicao-carro').textContent=posicao
  $('acionados').textContent=estado+'.'
  controle.setAttribute('aria-valuetext',posicao+', '+estado)
}

// Quatro segundos a 60 amostras/s. O controle percorre o tempo simulado.
// Miniatura didática do erro de associação. A posição física e os bits nunca mudam.
function demonstrarRotulos() {
  const botao=$('trocar-rotulos'), pontos='ABCD', bits='1100'
  const x=i=>50+100*i
  function mostrar(correto) {
    const ordem=correto?'ACBD':pontos
    const acesos=[...ordem].filter((_,i)=>bits[i]==='1')
    botao.setAttribute('aria-pressed',String(correto))
    $('mapa-rotulos').innerHTML=[...ordem].map((letra,i)=>{
      const centro=x(i), destino=x(pontos.indexOf(letra)), ativo=bits[i]==='1'
      const cor=ativo?'var(--v)':'#697178'
      return `<path d="M${centro} 116C${centro} 83 ${destino} 92 ${destino} 51" stroke="${cor}" fill="none" stroke-width="2.5" ${ativo?'':'stroke-dasharray="5 5"'}/>
        <rect x="${centro-26}" y="117" width="52" height="38" rx="5" fill="#191d1e" stroke="${cor}"/>
        <text class="bit" x="${centro}" y="144" fill="${ativo?'var(--v)':'white'}">${bits[i]}</text>
        <text class="etiqueta" x="${centro}" y="108" fill="white" stroke="#0c0e0f" stroke-width="6" paint-order="stroke">${letra}</text>
        <circle cx="${destino}" cy="31" r="20" fill="${ativo?'var(--v)':'#191d1e'}" stroke="${cor}" stroke-width="2"/>
        <text class="ponto" x="${destino}" y="39" fill="${ativo?'#0c0e0f':'white'}">${letra}</text>`
    }).join('')
    $('resultado-rotulos').textContent=acesos.join(' e ')+(correto?' ficam separados.':' são vizinhos.')
  }
  botao.onclick=()=>mostrar(botao.getAttribute('aria-pressed')!=='true')
  mostrar(false)
}

// A leitura é a derivada do giro, independente da rapidez do arraste.
function demonstrarGiro(){
  const tempo=$('tempo-giro'), botao=$('repetir-giro')
  const amostras=Array.from({length:241},(_,i)=>{
    const volta=i>120
    const u=Math.min(1,Math.max(0,(i-(volta?141:15))/90))
    const arco=volta?-45:90
    const angulo=(volta?90:0)+arco*u*u*(3-2*u)
    const taxa=arco*6*u*(1-u)/1.5
    return {angulo,taxa,x:185+i*260/240,a:75-angulo*.45,g:151-taxa*.32}
  })
  for(const [curva,k] of [['angulo','a'],['giro','g']]){
    $('curva-'+curva).setAttribute('d',amostras.map(({x,[k]:y},i)=>(i?'L':'M')+x+' '+y).join(''))
  }
  function mostrar(){
    const i=tempo.valueAsNumber, {angulo,taxa,x,a,g}=amostras[i]
    const graus=Math.round(angulo)+'°', leitura=Math.round(taxa)+'°/s'
    const instante=(i/60).toFixed(2).replace('.',',')+' s'
    for(const id of ['corpo-giro','janela-giro']) $(id).setAttribute('transform','rotate('+(-angulo)+' 81 91)')
    $('instante-giro').setAttribute('transform','translate('+x+' 0)')
    $('ponto-angulo').setAttribute('transform','translate('+x+' '+a+')')
    $('ponto-giro').setAttribute('transform','translate('+x+' '+g+')')
    $('graus').textContent=graus
    $('taxa-giro').textContent=leitura
    $('segundos-giro').textContent=instante
    tempo.setAttribute('aria-valuetext',instante+', ângulo de '+graus+', giroscópio em '+leitura)
  }
  let quadro=0, origem=0
  function pausar(retomar=false){
    cancelAnimationFrame(quadro)
    quadro=0
    origem=retomar&&tempo.valueAsNumber<240?tempo.valueAsNumber:0
    botao.textContent=origem?'Continuar':'Reproduzir'
  }
  tempo.oninput=()=>{pausar(true);mostrar()}
  botao.onclick=()=>{
    if(quadro)return pausar(true)
    const inicio=performance.now()-origem/.06
    botao.textContent='Pausar'
    const atualizar=agora=>{
      if(!tempo.isConnected)return
      tempo.value=Math.min(240,Math.max(0,Math.round((agora-inicio)*.06)))
      mostrar()
      if(tempo.valueAsNumber>=240)pausar()
      else quadro=requestAnimationFrame(atualizar)
    }
    quadro=requestAnimationFrame(atualizar)
  }
  mostrar()
}

// Medidas do ensaio de 20/12. O arquivo inclui uma borda além dos 21 × 16
// da união geométrica das duas posições após a conversão de RGB24 para BGR8.
function mostrarRecorte() {
  const controle=$('quadro-gif'), n=controle.valueAsNumber-1
  const alternado=document.querySelector('[data-xadrez="alternado"]').getAttribute('aria-pressed')==='true'
  const inteiro=alternado || n===0
  const x=8+5*n
  $('xadrez').setAttribute('x',alternado && n%2 ? 8 : 0)
  $('quadrado-gif').setAttribute('x',x)
  const area=inteiro ? [0,0,160,96] : [x-5,40,22,17]
  const atributos=['x','y','width','height']
  atributos.forEach((k,i)=>$('area-gif').setAttribute(k,area[i]))
  const tamanho=area[2]+' × '+area[3]+' px'
  $('medida-gif').textContent=(n+1)+'/24 · '+tamanho
  const bytes=alternado?'21.723 bytes':'4.200 bytes'
  if ($('bytes-gif').textContent!==bytes) $('bytes-gif').textContent=bytes
  controle.setAttribute('aria-valuetext','Quadro '+(n+1)+' de 24, área de '+tamanho)
}

// Esquema em perspectiva. Os ângulos servem para visualizar as dobras,
// sem presumir a cinemática ou as dimensões das articulações do Taijing-6.
function desdobrar() {
  const controle = $('dobras')
  const fracao = controle.valueAsNumber / 100
  const juntas = [[5,0]]
  for (const [inicial,final] of [[86,4],[-84,12],[84,23]]) {
    const a = (inicial + (final-inicial)*fracao) * Math.PI / 180
    const [r,h] = juntas.at(-1)
    juntas.push([r + 39*Math.cos(a), h + 39*Math.sin(a)])
  }
  const ponto = ([r,h],a) => (r*Math.cos(a)).toFixed(2)+','+(r*Math.sin(a)*.43-h*.9).toFixed(2)
  const anel = junta => 'M'+Array.from({length:48},(_,i)=>ponto(junta,Math.PI*i/24)).join('L')+'Z'
  const raios = Array.from({length:16},(_,i)=>i*Math.PI/8)
  $('membrana').setAttribute('d',anel(juntas.at(-1)))
  $('varetas').setAttribute('d',raios.map(a=>'M'+juntas.map(p=>ponto(p,a)).join('L')).join(''))
  const linhas = []
  for (let i=1;i<juntas.length;i++) {
    const [r,h] = juntas[i-1]
    const [r1,h1] = juntas[i]
    for (let j=1;j<=4;j++) linhas.push(anel([r+(r1-r)*j/4,h+(h1-h)*j/4]))
  }
  $('malha').setAttribute('d',linhas.join(''))
  $('cabos').setAttribute('d',[-1,0,1].map(i=>'M0,-57L'+ponto(juntas[2],Math.PI/2+i*2*Math.PI/3)).join(''))
  const fase = fracao===0 ? 'Recolhida' : fracao===1 ? 'Aberta' : 'Em abertura'
  $('fase').textContent = fase
  controle.setAttribute('aria-valuetext',fase+' · posição '+controle.value+' de 100')
}

function simularReserva() {
  const controle = $('entrada')
  const taxa = controle.valueAsNumber
  const perda = 1 - taxa/20 // segundos de vídeo consumidos a mais por segundo de reprodução
  const pausa = perda>0 ? 4/perda : Infinity
  const tempo = Math.min(pausa,12)
  const x = 32 + 17.5*tempo
  const y = 70 + 10*perda*tempo
  const linha = 'M32 70L'+x+' '+y
  $('curva').setAttribute('d',linha)
  $('saldo').setAttribute('d',linha+'V110H32Z')
  $('fim-reserva').setAttribute('cx',x)
  $('fim-reserva').setAttribute('cy',y)
  $('velocidade').textContent = taxa+' Mb/s'
  const pausaPrevista = Number.isFinite(pausa)
  $('medida').textContent = pausaPrevista ? 'Até a pausa' : 'Reserva em 12 s'
  const valor = pausaPrevista ? pausa : 4-perda*tempo
  const segundos = valor.toLocaleString('pt-BR',{maximumFractionDigits:1})+' s'
  $('pausa').textContent = segundos
  $('estado-reserva').textContent = perda>0 ? 'Reserva em queda' : perda===0 ? 'Sem pausa · estável' : 'Sem pausa · em alta'
  const situacao = pausaPrevista ? 'Pausa em '+segundos : 'Sem pausa. Reserva de '+segundos+' em 12 s'
  controle.setAttribute('aria-valuetext',taxa+' megabits por segundo. '+situacao)
  $('curva').ownerSVGElement.setAttribute('aria-label','Reserva inicial de quatro segundos. '+situacao)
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
  if (!p.notas) {
    $('conteudo').innerHTML=`<h3>Sobre o vídeo</h3><p>${esc(p.explicacao || p.nome)}</p>`
    return
  }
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
function situacao(p) {
  const video=videoDe(p)
  const marcada=produzidas.has(p.id)
  const origem=p.edicao ? 'Pesquisa de '+dataCurta(p.edicao) : ''
  const botao=video ? `<span class="confirmado">${ico('concluido')} Produzido · ${esc(video.episodio)}</span>` :
    `<button class="estado" data-feita="${p.id}" aria-pressed="${marcada}">${ico('concluido')} ${marcada?'Produzido · Desfazer':'Marcar como produzido'}</button>`
  const link=video?.disponivel && noStudio ? `<a href="/media/${esc(video.episodio)}/reel" target="_blank" rel="noopener">Assistir ao vídeo ↗</a>` : ''
  return `<div class="situacao">${botao}${link || esc(origem)}</div>`
}
function opcoesMedidas(figura, mostrar, inicial=0) {
  const botoes=figura.querySelectorAll('button')
  const selecionar=i=>{
    botoes.forEach((botao,j)=>botao.setAttribute('aria-pressed',i===j))
    mostrar(i,botoes[i].value)
  }
  botoes.forEach((botao,i)=>{botao.onclick=()=>selecionar(i)})
  selecionar(inicial)
}

function compararMedidas(figura, id) {
  const decimal=(n,casas)=>n.toLocaleString('pt-BR',{minimumFractionDigits:casas,maximumFractionDigits:casas})
  function desenhar(linhas,limite,legenda) {
    const barras=figura.querySelector('.barras')
    barras.replaceChildren()
    for (const [nome,valor,rotulo] of linhas) {
      const linha=document.createElement('p')
      const numero=document.createElement('b')
      const barra=document.createElement('i')
      barra.style.setProperty('--fracao',100*valor/limite+'%')
      numero.textContent=rotulo
      linha.append(nome,numero,barra)
      barras.append(linha)
    }
    figura.querySelector('figcaption').textContent=legenda
  }
  opcoesMedidas(figura,segunda=>{
    if (id==='perna-chips') {
      // Figura 6E e seção 2.6.2 do artigo. Cada ensaio tem sua própria amostra.
      const grupos=segunda ? [[7,10.7],[9,7.9]] : [[3,3],[5,0.8]]
      const linhas=grupos.map(([n,valor],i)=>[
        (i?'Com ajuste':'Sem ajuste')+' · '+n+' quedas',valor,decimal(valor,1)+(segunda?' N':' de 3')
      ])
      desenhar(linhas,segunda?12:3,segunda
        ? 'Em outro ensaio, a força média de pico caiu 26% com o controle ativo.'
        : 'Em uma das quedas, as três batatas ficaram intactas. As barras mostram a média de batatas quebradas por queda.')
    } else if (id==='energia-usb') {
      const saida=5.5*5
      const linhas=segunda
        ? [['Células · típica',37,'37 Wh'],['Saída · 5 V e 3 A',saida,decimal(saida,1)+' Wh']]
        : [['Células · 3,7 V',10000,'10.000 mAh'],['Saída · 5 V e 3 A',5500,'5.500 mAh']]
      desenhar(linhas,linhas[0][1],segunda
        ? 'A 5 V, 5,5 Ah equivalem a 27,5 Wh. Isso dá cerca de 74% dos 37 Wh típicos do Xiaomi P16ZM.'
        : 'As tensões são diferentes. Mesmo sem perdas, 37 Wh a 5 V dariam 7.400 mAh. Troque para Wh para comparar a energia.')
    } else if (id==='lote-rayson') {
      // RaySon, grupo A, p. 15. Cada contemplado destas duas linhas recebeu 50 ações.
      const linhas=[[1,12566,36],[2,3421,20]].map(([lotes,pedidos,atendidos])=>{
        const parte=segunda?atendidos*50:atendidos
        const total=segunda?pedidos*lotes*50:pedidos
        const taxa=100*parte/total
        return [lotes+(lotes===1?' lote':' lotes')+' · '+decimal(parte,0)+' de '+decimal(total,0),taxa,decimal(taxa,2)+'%']
      })
      desenhar(linhas,0.6,segunda
        ? 'Cada contemplado recebeu 50 ações. Na segunda linha pediram 100 por inscrição. As duas frações de ações arredondam para 0,29%.'
        : 'Cada pedido conta uma vez, mesmo que tenha solicitado dois lotes. A tabela da bolsa usa a fração de ações distribuídas.')
    }
  })
}

function demonstrarEscala(figura, id) {
  const controle=figura.querySelector('input')
  const faixa=figura.querySelector('.batidas, .extremos, .amostras')
  const marcas=Array.from({length:id==='rede50'?24:id==='escape'?6:30},()=>faixa.appendChild(document.createElement('i')))
  if (id==='escape') {
    marcas.forEach((m,i)=>{m.textContent=i%2?'←':'→'})
    controle.oninput=()=>{
      const n=controle.valueAsNumber
      marcas.forEach((m,i)=>m.classList.toggle('ativo',i<n))
      $('contagem').textContent=n+' de 6 · '+5*n+' quadros'
      $('ciclos').textContent=(n/2).toLocaleString('pt-BR')+(n===2?' ciclo.':' ciclos.')
    }
  } else if (id==='rede50') {
    // NESO, 25/12/2025 GMT. Extremos de cada hora em milésimos de Hz relativos a 50 Hz.
    const horas=[[-134,122],[-54,108],[-136,123],[-136,119],[-65,122],[-66,133],[-78,122],[-119,118],
      [-107,128],[-105,153],[-83,147],[-72,162],[-116,121],[-74,73],[-118,26],[-161,17],
      [-160,69],[-112,106],[-116,117],[-140,133],[-66,116],[-154,126],[-111,139],[-79,152]]
    horas.forEach(([min,max],i)=>{
      marcas[i].style.top=(180-max)/360*100+'%'
      marcas[i].style.height=(max-min)/360*100+'%'
    })
    controle.oninput=()=>{
      const h=controle.valueAsNumber
      marcas.forEach((m,i)=>m.classList.toggle('ativo',i===h))
      $('hora-gmt').textContent=dois(h)+'h GMT'
      $('faixa-hz').textContent=horas[h].map(v=>(50+v/1000).toFixed(3).replace('.',',')).join(' a ')+' Hz'
    }
  } else if (id==='kimi-video') {
    opcoesMedidas(figura,(_,valor)=>{
      const duracao=Number(valor)
      controle.oninput=()=>{
        const inicio=controle.valueAsNumber
        const indices=[inicio,inicio+10,inicio+20]
        const vermelho=i=>i>=7 && i<7+duracao
        marcas.forEach((m,i)=>{
          m.classList.toggle('vermelho',vermelho(i))
          m.classList.toggle('ativo',indices.includes(i))
        })
        $('escolhidos').textContent=indices.map(dois).join(' · ')
        const resultado=indices.some(vermelho)?'Sinal visível. ':duracao?'Sinal perdido. ':'Controle cinza. '
        $('achado').textContent=resultado+'Inícios que captam vermelho · '+Math.min(10,duracao)+' de 10.'
      }
      controle.oninput()
    },1)
    return
  }
  controle.oninput()
}

function ficha() {
  const p=ativa
  const host=estreita.matches?$('celular'):$('lateral')
  if (!p) {
    host.innerHTML='<p class="vazio">Selecione uma pauta para ver o gancho, a direção e as fontes.</p>'
    return
  }
  const pos=visiveis.indexOf(p)
  const video=videoDe(p)
  const rank=p.notas ? `${p.faixa} · ${p.nota}` : 'HTIS'
  const info=(feitos || salvas) && p.edicao ? dataCurta(p.edicao) : p.posicao ? `#${dois(p.posicao)} / ${p.totalOrigem||pautas.length}` : esc(video?.episodio||'')
  host.innerHTML=`<article class="ficha" aria-label="${esc(p.nome)}">
    <div class="topo">
     <div class="por"><span class="rank">${rank}</span><span class="tag">${info}</span></div>
     <div class="navegar">
      ${estrela(p)}
      <button class="voltar" data-mover="-1" ${pos===0?'disabled':''} aria-label="Anterior">${ico('seta')}</button>
      <button data-mover="1" ${pos===visiveis.length-1?'disabled':''} aria-label="Próxima">${ico('seta')}</button>
      <button data-fechar aria-label="Fechar ficha">${ico('fechar')}</button>
     </div>
    </div>
    <div class="miolo" tabindex="0">
     <div class="detalhes"><small>${p.tipo} · ${video?.tempo||p.duracao}</small><span>${p.quadro}</span><span>${esc(p.voz)}</span><span>${produzidas.has(p.id)?'Produzido':esc(p.prazo)}</span></div>
     <blockquote lang="en-US">${esc(video?.titulo||p.gancho)}</blockquote>
     ${situacao(p)}
     <div class="abas" role="group" aria-label="Conteúdo da ficha" ${p.notas?'':'hidden'}>
      <button data-aba="direcao">Direção</button><button data-aba="fontes">Fontes (${p.fontes.length})</button><button data-aba="nota">Nota</button>
     </div>
     <div class="painel" id="conteudo"></div>
    </div>
  </article>`
  // Quando a ilustração leva o id da pauta, não é necessário repetir o nome na ficha.
  const ensaio = p.ensaio ?? p.id
  const modelo = $(ensaio)
  if (modelo instanceof HTMLTemplateElement) host.querySelector('blockquote').after(modelo.content.cloneNode(true))
  const medidas=host.querySelector('figure.medidas')
  if (medidas) {
    if (medidas.querySelector('.barras')) compararMedidas(medidas,ensaio)
    else demonstrarEscala(medidas,ensaio)
  }
  if (ensaio==='calor') {
    $('taxa').value=aproveitamento
    $('taxa').addEventListener('input',calcular)
    calcular()
  }
  if (ensaio==='padrao') comparar('preto')
  if (ensaio==='agentes-quanticos') demonstrarRotulos()
  if (ensaio==='giro') demonstrarGiro()
  if (ensaio==='fliptrack') {
    $('coluna').oninput=percorrerPainel
    percorrerPainel()
  }
  if (ensaio==='gif-retangulo') {
    const modos=host.querySelectorAll('[data-xadrez]')
    for (const botao of modos) botao.onclick=()=>{
      for (const opcao of modos) opcao.setAttribute('aria-pressed',opcao===botao)
      mostrarRecorte()
    }
    $('quadro-gif').oninput=mostrarRecorte
    mostrarRecorte()
  }
  if (ensaio==='antena') {
    $('dobras').oninput=desdobrar
    desdobrar()
  }
  if (ensaio==='buffer') {
    $('entrada').oninput=simularReserva
    simularReserva()
  }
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
    const disponiveis=pautas.filter(p=>elegivel(p) && (p.id===id || !produzidas.has(p.id)) && p.formato===(longo?'YouTube':'Short'))
    const rotulo=longo?'Longo':'Curto '+(col+1)
    return `<label class="slot ${longo?'longo':''}"><small>${rotulo}${id?' · '+todas.get(id).duracao:''}</small>
      <select aria-label="${semana.dias[i].legenda} · ${rotulo}" data-dia="${i}" data-col="${col}">
       <option value="">${longo?'Sem longo':'Em aberto'}</option>
       ${disponiveis.map(p=>{
         const uso=diaDe.has(p.id)&&p.id!==id?' · '+diaDe.get(p.id):''
         return `<option value="${p.id}" ${id===p.id?'selected':''}>${produzidas.has(p.id)?'✓ ':favoritas.has(p.id)?'★ ':''}${esc(p.nomeBreve+uso)}</option>`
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
    <span>${esc(p.nomeBreve)}</span><small>${produzidas.has(p.id)?'✓ Produzido':p.tipo+' · '+p.duracao}</small></button>`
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
      return p ? (produzidas.has(id)?'✓ Produzido · ':'')+p.tipo+' · '+(videoDe(p)?.tempo||p.duracao)+' · '+p.nome : 'Curto em aberto'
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
  if (a.fav) marcar(a.fav,'favorita')
  if (a.feita) marcar(a.feita,'produzida')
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
function abrirLista(secao='') {
  limpar(secao)
  if (noStudio) history.replaceState(null,'',location.pathname+location.search+(secao?'#'+secao:''))
}
$('salvas').onclick=()=>abrirLista(salvas?'':'favoritas')
$('feitos').onclick=()=>abrirLista(feitos?'':'produzidos')
if (acrescimos.size) {
  const botao=$('novas')
  botao.hidden=false
  botao.textContent=acrescimos.size+(acrescimos.size===1?' nova':' novas')
  botao.title='Filtrar pelas pautas acrescentadas nesta edição'
  botao.onclick=()=>abrirLista(soNovas?'':'novas')
}
$('limpar').onclick=()=>abrirLista()
$('copiar').onclick=()=>{
  const escolha=visiveis.map(p=>`${produzidas.has(p.id)?'✓ Produzido · ':''}${videoDe(p)?.episodio||dataCurta(p.edicao||d.data)} · ${p.nome} (${p.tipo} · ${videoDe(p)?.tempo||p.duracao})`).join('\n')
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
await iniciarColecao()
window.addEventListener('focus',sincronizarColecao)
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
function abrirAtalho() {
  if (location.hash==='#semana') return verSemana()
  if (['#favoritas','#produzidos','#novas'].includes(location.hash)) return limpar(location.hash.slice(1))
  const id=location.hash.match(/^#pauta-([a-z0-9-]+)$/)?.[1]
  if (todas.has(id)) {
    $('info').close()
    if (!visiveis.some(p=>p.id===id)) limpar(pautas.some(p=>p.id===id)?'':produzidas.has(id)?'produzidos':'favoritas')
    escolher(id)
  }
}
window.addEventListener('hashchange',abrirAtalho)
abrirAtalho()

function acompanharPesquisas() {
  // Um HTML local é uma cópia de uma edição. Apenas a página do Studio segue novas pesquisas.
  if (!/^https?:$/.test(location.protocol)) return
  if (d.edicoes?.length>1) {
    const seletor=$('edicoes')
    $('data').hidden=true
    seletor.hidden=false
    for (const data of d.edicoes) {
      const rotulo=data.split('-').reverse().join('/')
      seletor.add(new Option(rotulo,data,false,data===d.data))
    }
    seletor.onchange=()=>{
      const busca=seletor.value===d.edicoes[0] ? '' : '?edicao='+seletor.value
      location.assign(location.pathname+busca)
    }
  }
  if (new URLSearchParams(location.search).has('edicao')) return

  let consultando=false, nova=false
  function atualizar() {
    if (!nova || document.hidden || document.querySelector('dialog[open]')) return
    // Não interromper uma seleção, uma ficha em leitura ou um plano que só existe na memória.
    if (pendentes.size || planoTemporario || !$('selecao').hidden || ativa!==pautas[0] || aba!=='direcao' ||
        document.activeElement?.matches('input, select, textarea') || document.querySelector('.miolo')?.scrollTop) {
      $('novidade').hidden=false
    } else {
      location.reload()
    }
  }
  async function conferirPesquisa() {
    if (document.hidden || consultando) return
    if (nova) return atualizar()
    consultando=true
    try {
      const resposta=await fetch('/painel?resumo=1',{cache:'no-store',redirect:'error',signal:AbortSignal.timeout(5000)})
      if (!resposta.ok || resposta.headers.get('x-threedim')!=='studio') return
      let resumo
      if (resposta.headers.get('content-type')?.startsWith('application/json')) {
        resumo=await resposta.json()
      } else {
        // Um Studio que já estava aberto pode servir o HTML completo até ser reiniciado.
        const dados=(await resposta.text()).match(/<script id="dados" type="application\/json">([\s\S]*?)<\/script>/)
        if (!dados) return
        resumo=JSON.parse(dados[1])
      }
      nova=Date.parse(resumo.corte)>Date.parse(d.corte)
    } catch {
      // Se o Studio for fechado, a aba e os rascunhos continuam utilizáveis.
    } finally {
      consultando=false
    }
    atualizar()
  }
  $('novidade').onclick=()=>location.reload()
  for (const dialogo of document.querySelectorAll('dialog')) dialogo.addEventListener('close',atualizar)
  document.addEventListener('visibilitychange',conferirPesquisa)
  window.addEventListener('focus',conferirPesquisa)
  window.addEventListener('pageshow',evento=>{if (evento.persisted) conferirPesquisa()})
  setInterval(conferirPesquisa,30000)
}
acompanharPesquisas()
