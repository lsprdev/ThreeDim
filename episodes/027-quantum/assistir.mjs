// Sala local do episódio. A página também funciona offline.
import { readFileSync, writeFileSync, existsSync } from 'node:fs'
import { join } from 'node:path'
import { createServer } from 'node:http'
import { execFileSync } from 'node:child_process'
import { media } from '../../studio/projects.ts'
import { lerRecurso } from '../../channels/hightechinseconds/kit.mjs'
import assert from 'node:assert/strict'

import {lerSrt,srt as escreverSrt} from './legendas.mjs'
import {ep,raiz as root,ler,abertura as cfg,filme,cache,out,fps} from './cronologia.mjs'

function legendaPrevia(){
  const {characters,character_start_times_seconds:inicio,character_end_times_seconds:fim}=ler('tomada/tempos-abertura')
  const frase=characters.join('')
  assert.equal(frase,ler('leitura').cenas.slice(0,cfg.cenas).map(x=>x.fala).join(' '))
  const quando=s=>s+cfg.pausas.filter(([a])=>a<=s).reduce((v,[,n])=>v+n,0)/cfg.fps
  const palavras=[...frase.matchAll(/\S+/g)].map(({0:s,index:i})=>[s,quando(inicio[i]),quando(fim[i+s.length-1])])
  // Cada número termina uma legenda. Os pares marcam duas linhas por sintagma.
  const limites=[[6,9],14,19,24,31,35,39,42,47,[50,57],61,65,67,73,78,81,[85,87],[92,95],99,105,109,114,[118,122],126,[128,131],[135,139],145,[150,154],[159,162],[167,171],172,[175,179],185,189,[192,196],200,[203,209],212,216,222,226,[232,237],[242,246],[251,256],[260,263],267,271,[274,278],[281,287],[290,293],295,299,[303,305],309,[314,320],324,[327,331],336,341,345]
  const cc=[]
  let anterior=0
  for(const corte of limites){
    const [quebra,fim]=Array.isArray(corte)?corte:[0,corte]
    const bloco=palavras.slice(anterior,fim),seq=bloco.map(([s])=>s)
    assert(bloco.length&&bloco.length===fim-anterior)
    const linhas=quebra?[seq.slice(0,quebra-anterior),seq.slice(quebra-anterior)]:[seq]
    const texto=linhas.map(l=>l.join(' ')).join('\n')
    assert(texto.split('\n').every(l=>l.length&&l.length<=37))
    const a=Math.max(0,bloco[0][1]-.067)
    const prox=(palavras[fim]?.[1]??(cfg.quadros/cfg.fps))-.103
    const b=Math.min(prox,Math.max(a+1.09,bloco.at(-1)[2]+.29))
    assert(a>=(cc.at(-1)?.[1]??0)&&b>a+.59,texto)
    cc.push([+a.toFixed(3),+b.toFixed(3),texto])
    anterior=fim
  }
  assert.equal(cc.map(c=>c[2]).join(' ').replaceAll('\n',' '),frase)
  return cc
}
const longa=process.argv.includes('--filme')||(!process.argv.includes('--previa')&&!process.argv.includes('--legendas')&&existsSync(join(out,'reel.mp4')))
const pasta=longa?out:cache,arquivo=longa?'reel':'preview'
const mp4=join(pasta,arquivo+'.mp4'),poster=join(ep,'poster.jpg')
const cc=longa?lerSrt(readFileSync(join(out,'reel.srt'),'utf8')):legendaPrevia()
const srt=escreverSrt(cc)
if(!longa)writeFileSync(join(cache,'preview.srt'),srt)
console.log(cc.length,'legendas em inglês')
if(process.argv.includes('--legendas'))process.exit(0)
assert(existsSync(mp4),'Renderize o vídeo primeiro.')
const thumb=execFileSync('ffmpeg',['-v','error','-ss','108.94','-i',mp4,'-frames:v','1','-an',
  '-vf','scale=960:540:flags=lanczos','-f','image2pipe','-c:v','mjpeg','-pix_fmt','yuvj444p','-q:v','2','-'])
assert(thumb.length>10000)
if(!longa)writeFileSync(poster,thumb)
const base=(src,tipo)=>'data:'+tipo+';base64,'+src.toString('base64')
const ttf=nome=>base(lerRecurso('04-Fontes/'+nome+'.ttf'),'font/ttf')
const nomes=['A mensagem e o agente','O caminho até a nuvem','Onde fica o qubit?','Por que parece um lustre?','O efeito de medir no meio','A molécula das quatro voltas','Como proteger um qubit','Duas notificações','A proteção pós-quântica']
const capitulos=filme.capitulos.slice(0,longa?9:3).map(([q])=>q/fps)
const marcacoes=longa?capitulos.map((t,i)=>[t,nomes[i]]):[
  ['campainha','A mensagem'],['abrir','O erro nas quatro posições'],
  ['estacao','O agente e a nuvem'],['ensaio','As mil execuções'],
  ['lembrar','Onde fica o qubit?'],['ouro','A estrutura dourada'],
  ['silicio','Do silício à junção'],['degraus','Os níveis de energia']
].map(([key,titulo])=>[cfg.planos.find(p=>p[2]===key)[0]/cfg.fps,titulo])
const duracao=longa?filme.total/fps:cfg.quadros/fps
const assets={
  ETAPA:longa?'FILME':'PRÉVIA',INDICE:longa?'CAPÍTULOS':'NESTA PRÉVIA',VIDEO:arquivo,
  DURACAO:Math.floor(duracao/60)+':'+String(Math.floor(duracao)%60).padStart(2,'0'),TOTAL:String(capitulos.length).padStart(2,'0'),
  LOGO:base(lerRecurso('02-Logos/SVG/HTIS-Volt.svg'),'image/svg+xml'),
  POSTER:base(thumb,'image/jpeg'),
  GROTESK:ttf('Space-Grotesk/SpaceGrotesk_700Bold'),
  REGULAR:ttf('Space-Grotesk/SpaceGrotesk_400Regular'),
  MONO:ttf('DM-Mono/DMMono_400Regular'),
  TITULO:ler('projeto').title.replaceAll('&','&amp;').replaceAll('<','&lt;'),
  DADOS:JSON.stringify({cc,marcacoes,capitulos}).replaceAll('<','\\u003c')
}
const html=readFileSync(join(ep,'sala.html'),'utf8').replace(/@@([A-Z]+)@@/g,(_,chave)=>assets[chave])
const pagina=join(pasta,'assistir.html')
writeFileSync(pagina,html)
if(process.argv.includes('--servir')){
  const porta=4327
  // Lista fechada. Sem acesso à pasta, ao original da voz ou à chave do serviço.
  const app=createServer(async(req,res)=>{
    if(req.headers.host!=='127.0.0.1:'+porta||!['GET','HEAD'].includes(req.method))return res.writeHead(403).end()
    const path=req.url.split('?')[0]
    res.setHeader('Cache-Control','private, no-store')
    res.setHeader('X-Content-Type-Options','nosniff')
    res.setHeader('Content-Security-Policy',"default-src 'none'; font-src data:; img-src data:; script-src 'unsafe-inline'; style-src 'unsafe-inline'; media-src 'self'; frame-ancestors 'none'; base-uri 'none'")
    if(path==='/'+arquivo+'.mp4'){
      try{return await media(root,'/media/027-quantum/'+arquivo,req,res)}
      catch{if(res.headersSent)res.destroy();else res.writeHead(404).end();return}
    }
    if(path==='/')return res.writeHead(200,{'Content-Type':'text/html; charset=utf-8'}).end(existsSync(pagina)?readFileSync(pagina):html)
    if(path==='/'+arquivo+'.srt')return res.writeHead(200,{'Content-Disposition':'attachment; filename="HTIS-027.en.srt"','Content-Type':'application/x-subrip'}).end(srt)
    res.writeHead(404).end()
  })
  app.listen(porta,'127.0.0.1',()=>console.log('http://127.0.0.1:'+porta+'/'))
}
