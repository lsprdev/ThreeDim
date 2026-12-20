// Planos em 16:9. Os arquivos de trabalho só valem para as entradas registradas.
import { readFileSync,writeFileSync,mkdirSync,mkdtempSync,existsSync,renameSync,rmdirSync } from 'node:fs'
import { join,basename,resolve } from 'node:path'
import { createHash } from 'node:crypto'
import { spawn,execFileSync } from 'node:child_process'
import { once } from 'node:events'
import assert from 'node:assert/strict'
import { abrirPulso } from '../../channels/hightechinseconds/motion/render.mjs'
import { ep,raiz,ler,cache,out,cfg,fps,filme,trilha } from './cronologia.mjs'

const hash=x=>createHash('sha256').update(x).digest('hex')
const glb=(reg,chaves=reg.grupos)=>{
  const path=reg.modelo.startsWith('episodes/')?join(raiz,reg.modelo):join(ep,reg.modelo)
  const b=readFileSync(path)
  assert.equal(hash(b),reg.sha256)
  const doc=JSON.parse(b.toString('utf8',20,20+b.readUInt32LE(12)))
  for(const nome of chaves)assert(doc.nodes.some(n=>n.name===nome),nome)
  return b.toString('base64')
}
const md=ler('modelos'),geo=ler('maquetes')
const [modo='--validar',arg='4',tam='640',dest=cache]=process.argv.slice(2)
const opcoes=ler('../018-htis-finais/edicao').opcoes
const finais=Object.fromEntries(opcoes.map(a=>[a.id,{...a,frases:a.legendagem.map(e=>e[2].toUpperCase())}]))
const somenteFim=modo==='--convites'||modo==='--assinatura'
const dados=somenteFim?{somenteFim,finais}:{glb:glb(md),fone:glb(md.reuso[0]),extensao:glb(geo),filme,geo,finais}
const base=['longa','lente','arte','bancada','laboratorio','telas','grafismos','frio','ondas','pesquisa','mensagem','convite']
const modulos=Object.fromEntries(base.map(n=>[n+'.mjs',join(ep,n+'.mjs')]))
modulos['originais.mjs']=join(ep,'../018-htis-finais/cena.mjs')
const modos=['--painel','--quadro','--render','--validar','--convites','--assinatura','--abertura']
assert(modos.includes(modo))
const revisao=execFileSync(process.execPath,[join(raiz,'channels/hightechinseconds/revisar.mjs'),join(ep,'leitura.json'),'--conferir',join(ep,'audio.json')],{encoding:'utf8'})
assert(revisao.includes('APROVADO'))
const cps=arg.split(',').map(Number)
const secoes=filme.planos.filter(x=>cps.includes(x.parte))
const report=()=>console.log(filme.planos.length,'planos novos ·',filme.total,'quadros ·',filme.total/fps,'s ·',trilha?.voz??'planejamento')
report()
if(modo==='--validar')process.exit(0)
const width=['--render','--assinatura'].includes(modo)?1920:+tam
const pasta=resolve(dest)
mkdirSync(pasta,{recursive:true})
const area=join(cache,'planos')
mkdirSync(area,{recursive:true})
const lerDados=p=>JSON.parse(readFileSync(p,'utf8'))
function conferir(path,q){
  const doc=lerStream(path)
  return doc.width===1920&&doc.height===1080&&doc.r_frame_rate==='30/1'&&+doc.nb_frames===q&&doc.color_space==='bt709'
}
function lerStream(path){
  return JSON.parse(execFileSync('ffprobe',['-v','error','-of','json','-select_streams','v','-show_streams',path])).streams[0]
}
if(modo==='--abertura'){
  const pasta=mkdtempSync(join(area,'inicio-'))
  const original=[join(cache,'preview.mp4'),join(out,'reel.mp4')].find(v=>existsSync(v))
  assert(original,'Renderize a prévia com render.mjs --previa.')
  const src=join(pasta,'abertura.mp4')
  execFileSync('ffmpeg',['-v','error','-nostdin','-xerror','-i',original,'-map','0:v','-an','-c:v','copy','-frames:v',String(cfg.abertura),src])
  assert(conferir(src,cfg.abertura))
  const d=lerStream(src)
  assert.equal(Math.round(+d.duration*fps),cfg.abertura)
  const ref=hash(readFileSync(src))
  renameSync(src,join(area,'abertura.mp4'))
  rmdirSync(pasta)
  console.log('Abertura sem recodificação',d.duration,ref)
  process.exit(0)
}
const pintor=await abrirPulso({modulos,entrada:'longa.mjs',formato:'16:9',largura:width,dados,three:true,metal:!somenteFim})
const inicio=performance.now()
const tempo=()=>((performance.now()-inicio)*.001).toFixed(2)
async function amostra(nome,q,chave='filme'){
  const img=await pintor.quadro(chave,q)
  writeFileSync(join(pasta,nome+'.png'),img)
}
try{
  if(modo==='--painel'){
    assert(secoes.length)
    let i=0
    for(const {inicio:a,fim:b,id,nome} of secoes){
      const frames=[a,Math.floor((a+b)/2),b-1]
      for(const q of frames)await amostra('p'+String(++i).padStart(3,'0'),q)
      console.log(i,id,nome,...frames)
    }
  }
  if(modo==='--quadro'){
    let i=0
    for(const termo of arg.split(',')){
      let q
      if(termo.includes(':')){
        const [c,seg]=termo.split(':').map(Number)
        const {inicio:n,pontos}=filme.cenas[c-1]
        const j=Math.min(pontos.length-2,pontos.findLastIndex(([b])=>b<=seg))
        const [a,x]=pontos[j],[b,y]=pontos[j+1]
        q=n+Math.round(x+(seg-a)/(b-a)*(y-x))
      }else q=Number(termo)
      await amostra('q'+String(++i).padStart(3,'0'),q)
      console.log(i,termo,q)
    }
  }
  if(modo==='--convites'){
    for(const nome of arg.split(','))for(const q of [1,9,19,28,36,43,52,63,65])await amostra(nome+q,q,nome)
  }
  if(modo==='--render'){
    assert(trilha&&cfg.finalizacao.quadros===filme.fim)
    for(const cap of cps){
      const trechos=secoes.filter(x=>x.parte===cap)
      assert(trechos.length)
      await render('cap'+cap,'filme',trechos[0].inicio,trechos.at(-1).fim,cap)
    }
  }
  if(modo==='--assinatura'){
    for(const op of arg.split(',')){
      assert(finais[op])
      await render(op,op,0,66)
    }
  }
  console.log('Concluído em',tempo(),'s')
}finally{await pintor.fechar()}

async function render(nome,chave,inicio,fim,cap){
  const arquivo=join(area,nome+'.mp4'),reg=join(area,nome+'.json')
  const fontes=cap?['longa','lente','arte','bancada','laboratorio','grafismos',
    cap===4?'frio':cap===5?'ondas':cap<=7?'pesquisa':'mensagem']:['originais','convite','longa']
  const assinaturas=fontes.map(n=>hash(readFileSync(modulos[n+'.mjs'])))
  const entrada=hash(JSON.stringify({cap,nome,inicio,fim,assinaturas,glbs:cap?[geo,md]:null,
    cenas:cap?filme.cenas.filter(x=>x.parte===cap):finais[nome],
    planos:cap?filme.planos.filter(x=>x.parte===cap):null,
    pulso:hash(readFileSync(join(raiz,'channels/hightechinseconds/motion/pulso.mjs'))),encode:1}))
  if(existsSync(arquivo)&&existsSync(reg)&&lerDados(reg).entrada===entrada
     &&lerDados(reg).sha256===hash(readFileSync(arquivo))&&conferir(arquivo,fim-inicio)){
    console.log(nome,'em cache')
    return
  }
  const dir=mkdtempSync(join(area,nome+'-')),video=join(dir,'secao.mp4')
  const antes=performance.now()
  const ff=spawn('ffmpeg',['-nostdin','-v','error','-xerror','-f','image2pipe','-c:v','png','-framerate',String(fps),'-i','pipe:0',
    '-an','-vf','scale=out_color_matrix=bt709:in_range=full:out_range=tv,format=yuv420p,noise=c0s=2:c0f=t+u',
    '-c:v','libx264','-preset','fast','-crf','16','-threads','6','-g','60',
    '-color_primaries','bt709','-color_trc','bt709','-colorspace','bt709',
    '-bsf:v','h264_metadata=colour_primaries=1:transfer_characteristics=1:matrix_coefficients=1:video_full_range_flag=0',
    '-movflags','+faststart',video],{stdio:['pipe','ignore','inherit']})
  const acabou=once(ff,'close')
  try{
    for(let f=inicio;f<fim;++f){
      const buffer=await pintor.quadro(chave,f)
      if(!ff.stdin.write(buffer))await once(ff.stdin,'drain')
      if((f-inicio+1)%150===0||f===fim-1)console.log(nome,f-inicio+1,'/',fim-inicio,tempo(),'s')
    }
  }finally{ff.stdin.end()}
  assert.equal((await acabou)[0],0)
  const segundos=+((performance.now()-antes)*.001).toFixed(2)
  assert(conferir(video,fim-inicio))
  const sha256=hash(readFileSync(video))
  writeFileSync(join(dir,'info.json'),JSON.stringify({entrada,sha256,inicio,fim,segundos,arquivo:basename(arquivo)},null,2)+'\n')
  renameSync(video,arquivo)
  renameSync(join(dir,'info.json'),reg)
  rmdirSync(dir)
}
