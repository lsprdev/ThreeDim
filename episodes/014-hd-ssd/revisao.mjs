// Gera uma página de revisão local com a única entrega e as duas faixas do episódio.
import { readFileSync as read, writeFileSync as write } from 'node:fs'
const fonte = new URL('edicao.json', import.meta.url)
const dados = JSON.parse(read(fonte, 'utf8'))
const titulos = [
  'Som e silêncio',
  'Os primeiros discos',
  'O caminho no HD',
  'Da RAM à flash',
  'O caminho no SSD',
  'A revelação',
]
const limites = ['duelo', 'ano', 'prato', 'retira', 'placa', 'lembrar']
const titulosDosPlanos = [
  'Qual faz esse barulho?',
  'O HD por dentro',
  'A mesma foto no SSD',
  'O silêncio',
  'O eixo',
  'Um tera',
  'Os oito bits',
  'O arquivo misterioso',
  'San José, 1956',
  'A fita',
  'Cinquenta discos',
  'O braço de acesso',
  'IBM 350',
  'Um prato',
  '120 voltas por segundo',
  'O braço e o leitor',
  'Um vão sem contato',
  'A trilha',
  'O setor passou',
  'Pausa',
  'A volta',
  'Magnetização',
  'O primeiro byte',
  '8,33 milissegundos',
  'Abrindo um jogo',
  'Os pedidos',
  'A espera acumulada',
  'Sem o braço',
  'RAM e bateria',
  'A memória flash',
  'NAND plana',
  'O que fica sem energia',
  'O protótipo de 1991',
  'A comunicação',
  'O 980 PRO',
  'O pedido',
  'O controlador',
  'O mapa',
  'Dentro do chip',
  'As camadas',
  'A carga',
  'O limiar',
  'Oito faixas',
  'Três bits',
  'Em paralelo',
  'Os canais',
  'Pelo conector',
  'Dois caminhos',
  'Movimento',
  'Estado sólido',
  'Os mesmos bits',
  'O valor 214',
  'Um tom de cinza',
  'O reflexo',
  'A foto',
  '1956 a 2026',
  'O retrato',
  'A pergunta final',
]
if (dados.planos.length !== titulosDosPlanos.length) throw Error('Rever títulos da montagem')
const roteiro = dados.planos.map((p, i) => ({
  ...p,
  titulo: titulosDosPlanos[i],
  secao: limites.indexOf(p.id),
  t: p.frame / dados.fps,
  fim: (dados.planos[i + 1]?.frame ?? dados.quadros) / dados.fps,
  texto: dados.marcos[p.fala].fala,
}))
const pagina = `<!doctype html>
<html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>HD ou SSD? · Plano de filmagem</title>
<style>
*{box-sizing:border-box}body{margin:0;background:#0c1016;color:#f6f7fa;font:16px/1.45 system-ui,sans-serif}
button,a{font:inherit;color:inherit;cursor:pointer}button{background:none;border:0;text-align:left}button:focus-visible,a:focus-visible{outline:3px solid #72efff;outline-offset:-3px}
header,main{max-width:1260px;margin:auto;padding:0 30px}header{display:flex;align-items:center;justify-content:space-between;min-height:78px;gap:24px}
header b{font-size:20px;font-weight:790;letter-spacing:-1px}header span,small{color:#a5b0c1;font-size:13px}header b i{color:#76dfed;margin-right:7px;font-style:normal;font-weight:600}
a{font-size:14px;font-weight:600;text-decoration:underline;text-underline-offset:4px}
main{display:grid;grid-template-columns:minmax(290px,.94fr) minmax(345px,1.18fr) minmax(238px,.86fr);gap:32px;align-items:start}
aside,section,.player{height:calc(100dvh - 110px);min-height:530px}
.player{display:flex;flex-direction:column;align-items:center;justify-content:center;background:#07090d;border-radius:12px;overflow:hidden}
video{display:block;width:100%;height:calc(100% - 64px);min-height:0;object-fit:contain}
.actions{display:flex;gap:6px;padding:12px 5px;align-items:center}
.actions button{font-size:13px;font-weight:600;border-radius:7px;white-space:nowrap;padding:9px 11px;color:#b6bfca}
.actions [aria-pressed=true]{background:#76dfed;color:#09161e}
section{display:flex;flex-direction:column;padding:8px 0;overflow:auto}
h1,h2,p,blockquote{margin:0}h1{font-size:clamp(28px,2.7vw,42px);font-weight:750;line-height:1.07;letter-spacing:-1.4px}
.lead{color:#afbbcd;margin:13px 0 23px;font-size:14px}
.meta{border-top:1px solid #2c343e;padding-top:24px;display:flex;justify-content:space-between;font:600 13px Menlo,monospace;color:#80e7f1}
h2{font-size:25px;letter-spacing:-.7px;line-height:1.14;margin:13px 0 16px}
blockquote{font-size:clamp(19px,1.63vw,25px);line-height:1.28;color:#ffce82;border-left:3px solid;padding-left:16px;letter-spacing:-.48px}
h3{color:#9baabd;font-weight:650;text-transform:uppercase;letter-spacing:1.8px;font-size:11px;margin:25px 0 5px}
section p{color:#d6dce6;line-height:1.43}.foot{margin-top:auto;padding-top:21px;display:flex;gap:14px;flex-wrap:wrap}
.foot button{padding:8px 15px;border:1px solid #434e59;border-radius:6px;font-size:14px}
.foot button:disabled{opacity:.35;cursor:default}
aside{overflow:auto;border-left:1px solid #2c343e;padding:0 0 0 19px;scrollbar-width:thin;scrollbar-color:#47505e #0c1016}
aside strong{display:block;position:sticky;top:0;background:#0c1016;font-size:15px;padding:13px 4px 11px}
aside button{display:grid;gap:11px;align-items:center;grid-template-columns:46px 1fr;padding:9px 7px;width:100%;border-radius:6px;color:#cdd3dc;font-size:14px}
time{font:12px Menlo,monospace;color:#a4b0c5}aside button:hover,.foot button:hover,.actions button:hover:not([aria-pressed=true]){background:#23313f}
aside button[aria-current]{background:#1b3640;color:#95f0fb;font-weight:600}button[aria-current] time{color:#95f0fb}
@media(max-width:970px){main{grid-template-columns:1fr 1fr;gap:21px}aside{grid-column:1/-1;height:370px;min-height:0;border-top:1px solid #343e4c;border-left:none;padding:0}.player,section{height:72dvh}main,header{padding:0 17px}}
@media(max-width:670px){header{min-height:54px;gap:8px}header b{font-size:16px}header span{display:none}main{display:flex;flex-direction:column;padding:0 13px;gap:17px}.player,aside,section{width:100%;height:auto;min-height:0}.player{height:62dvh;min-height:345px}aside{height:43dvh;margin-bottom:25px}h1{font-size:26px}.lead{margin:7px 0 12px}.meta{padding-top:14px}h3{margin-top:15px}}
</style></head>
<body><header><b><i>◢</i>ThreeDim Reels</b><span>@observeacena &nbsp; / &nbsp; Episódio 014</span>
<a href="../../exports/014-hd-ssd/reel.mp4">Abrir MP4 ↗</a></header>
<main>
<div class="player"><video controls playsinline preload="metadata" src="../../exports/014-hd-ssd/reel.mp4" poster="../../episodes/014-hd-ssd/poster.jpg"></video>
<div class="actions" role="group" aria-label="Escolher faixa">
<button aria-pressed="true">Mixagem</button><button aria-pressed="false">Só voz</button><button aria-pressed="false">Só efeitos</button></div>
<audio preload="metadata" src="locucao.wav"></audio><audio preload="metadata" src="efeitos.wav"></audio></div>
<section><h1>HD ou SSD?<br>A viagem de um byte</h1>
<p class="lead">Plano de filmagem &nbsp;·&nbsp; 2min29s &nbsp;·&nbsp; 58 planos</p>
<div class="meta"><span id="n"></span><span id="tempo"></span></div>
<h2></h2><blockquote></blockquote><h3>Câmera e movimento</h3><p id="acao"></p><h3>Som</h3><p id="som"></p>
<div class="foot"><button id="ant">← Anterior</button><button id="prox">Próximo →</button></div>
</section><aside aria-label="Capítulos e planos"></aside>
</main>
<script>
const planos=${JSON.stringify(roteiro).replaceAll('<', '\\u003c')},secoes=${JSON.stringify(titulos)}
const $=s=>document.querySelector(s),v=$('video'),sons=[...document.querySelectorAll('audio')],modos=[...document.querySelectorAll('.actions button')]
const pad=n=>String(n).padStart(2,'0'), relogio=t=>pad(Math.floor(t/60))+':'+pad(Math.floor(t%60))
let ix=-1,mix=0
function sincronizar(forcar=false){
  sons.forEach((a,i)=>{
   if(mix!==i+1){a.pause();return}
   if(forcar||Math.abs(a.currentTime-v.currentTime)>.08)a.currentTime=v.currentTime
   a.playbackRate=v.playbackRate
   a.volume=v.volume
   if(!v.paused&&!v.seeking&&v.readyState>=3){if(a.paused)a.play().catch(()=>modos[0].click())}else a.pause()
  })
}
modos.forEach((b,m)=>b.onclick=()=>{
 mix=m;modos.forEach((o,i)=>o.setAttribute('aria-pressed',String(m===i)));v.muted=m!==0;sincronizar(true)
})
const botoes=planos.map((p,i)=>{
 if(p.secao>=0){const sec=document.createElement('strong');sec.textContent=secoes[p.secao];$('aside').append(sec)}
 const bt=document.createElement('button'),tempo=document.createElement('time')
 tempo.textContent=relogio(p.t);bt.append(tempo,document.createTextNode(p.titulo));bt.onclick=()=>ir(i);$('aside').append(bt);return bt
})
function ir(i){if(!planos[i])return;v.currentTime=planos[i].t+.003;mostrar(i);v.play().catch(()=>{})}
function mostrar(i){
 if(ix===i)return
 if(ix>=0)botoes[ix].removeAttribute('aria-current')
 ix=i;const p=planos[i]
 botoes[i].setAttribute('aria-current','true')
 const item=botoes[i].getBoundingClientRect(),area=$('aside').getBoundingClientRect()
 if(item.top<area.top+50||item.bottom>area.bottom)$('aside').scrollTop+=item.top-area.top-area.height*.4
 $('#n').textContent='PLANO '+pad(i+1)+' / '+planos.length
 $('#tempo').textContent=relogio(p.t)+' – '+relogio(p.fim)
 $('h2').textContent=p.titulo
 $('blockquote').textContent='“'+p.texto+'”'
 $('#acao').textContent=p.camera
 $('#som').textContent=p.som
 $('#ant').disabled=i===0;$('#prox').disabled=i===planos.length-1
}
$('#ant').onclick=()=>ir(ix-1);$('#prox').onclick=()=>ir(ix+1)
for(const ev of ['play','playing','pause','seeking','seeked','ended','ratechange','volumechange']) v.addEventListener(ev,()=>sincronizar(ev!=='volumechange'))
v.addEventListener('waiting',()=>sons.forEach(a=>a.pause()))
v.addEventListener('timeupdate',()=>{mostrar(Math.max(0,planos.findLastIndex(p=>v.currentTime+.001>=p.t)));sincronizar()})
mostrar(0)
</script>
</body></html>`
write(new URL('../../local/014-hd-ssd/revisao.html', import.meta.url), pagina)
