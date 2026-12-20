// Apenas arquivos locais. As palavras mantêm a marcação de Liam durante as pausas de edição.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { createHash } from 'node:crypto'
import { execFileSync } from 'node:child_process'
import assert from 'node:assert/strict'
import { abrirPulso, exportar } from '../../channels/hightechinseconds/motion/render.mjs'
import { pixel, giro, inicio, fim, conjunto } from './mecanica.mjs'
import { finalizar } from '../../channels/hightechinseconds/motion/finalizar.mjs'
function nomes(s) {
  return s.replaceAll('\n',' ').replace(/^450/,'Four hundred and fifty')
    .replace('gate 16','gate sixteen').replace('gate 18','gate eighteen')
    .replace('50 ','fifty ').replace('9 ','nine ').replace('35.','thirty-five.')
    .replace(' 4.', ' four.').replace('450 of them.', 'four hundred and fifty of them.')
    .replace('Four hundred and fifty of them.', 'four hundred and fifty of them.')
}
const dir=import.meta.dirname, raiz=resolve(dir,'../..')
const ler=arquivo=>JSON.parse(readFileSync(join(dir,arquivo),'utf8'))
const cfg=ler('edicao.json'), { id, fps, quadros, legendas }=cfg
const cache=join(raiz,'.cache/threedim',id)
const [modo='--planos', instantes, res]=process.argv.slice(2)
assert(['--validar','--capa','--planos','--prova','--previa','--corpo','--finalizar'].includes(modo))
mkdirSync(cache,{recursive:true})
const locucao=ler('audio.json').items[0].text
const {characters,character_start_times_seconds:marca}=ler('tomada/tempos.json')
assert.equal(locucao,characters.join(''))
assert.equal(locucao,ler('leitura.json').cenas.map(x=>x.fala).join(' '))
for(const toma of ler('consumo.json').tomadas){
  assert.equal(createHash('sha256').update(readFileSync(join(dir,'tomada',toma.id+'.mp3'))).digest('hex'),toma.sha256)
}
assert.equal(cfg.quadros,cfg.finalizacao.quadros)
assert.equal(legendas.map(l=>nomes(l[2])).join(' '),locucao)
const termos=[...locucao.matchAll(/\S+/g)].map(m=>{
  const a=marca[m.index]
  return [a+cfg.voz.findLast(x=>x.corte<=a).deslocamento,m[0]]
})
const falas=legendas.map(([a,b,txt],i)=>{
  assert(a===(legendas[i-1]?.[1]??0)&&b>a&&b<=quadros/fps)
  const palavras=termos.filter(([t])=>t>=a&&t<b)
  assert.equal(palavras.map(x=>x[1]).join(' '),nomes(txt))
  return palavras.map(x=>x[0])
})
assert.equal(legendas.at(-1)[1],quadros/fps)
const canal = join(raiz,'channels/hightechinseconds')
const perfil = JSON.parse(readFileSync(join(canal,'canal.json'),'utf8'))
const finais = JSON.parse(readFileSync(join(raiz,'episodes',perfil.motion.endingProject,'edicao.json'),'utf8'))
const [min,max]=perfil.formats[cfg.format].targetSeconds
const dura=(cfg.finalizacao.quadros + finais.quadros)/fps
assert(dura >= min && dura <= max)
assert.equal(cfg.planos[0][0],0)
assert(cfg.planos.every(([t],i)=>t>(cfg.planos[i-1]?.[0]??-1)&&t<quadros/fps))
const md=ler('modelos.json')
function verificar(arq,sha){
  const b=readFileSync(arq)
  assert.equal(createHash('sha256').update(b).digest('hex'),sha,arq)
  return b
}
const glb=verificar(join(dir,md.modelo),md.sha256)
const manifesto=JSON.parse(glb.toString('utf8',20,20+glb.readUInt32LE(12)))
assert(md.grupos.every(nome=>manifesto.nodes.some(n=>n.name===nome)))
const placa=manifesto.meshes.find(m=>m.name==='Patrocinio_Neutro')
assert(Number.isInteger(placa?.primitives[0].attributes.TEXCOORD_0))
const {linhas,colunas,linha,coluna,passo,atraso}=cfg.painel
assert.deepEqual([linhas,colunas,linha,coluna,passo,atraso],[9,50,4,35,17,1])
assert.equal(md.instancias,linhas*colunas)
assert.equal(md.passoMm[0],passo)
assert.deepEqual([giro(inicio),giro(fim)],[0,1])
assert(conjunto(0,0).gancho[2]<-8&&conjunto(0,1).gancho[2]>-5)
const antes=[],depois=[],tarde=[]
for(let r=1;r<=linhas;r++)for(let c=1;c<=colunas;c++){
  antes.push(pixel(c,r))
  depois.push(pixel(c,r,18))
  tarde.push(pixel(c,r,-1))
}
function mudanca(array){
  return array.flatMap((v,i)=>v===antes[i]?[]:[[Math.floor(i/colunas)+1,1+i%colunas]])
}
assert.deepEqual(mudanca(depois),[[linha,coluna]])
assert.deepEqual(mudanca(tarde),[[linha,coluna+atraso]])
assert.equal(depois[(linha-1)*colunas+coluna-1],1)
assert.equal(dura,66)
if(modo==='--validar'){
  console.log(cfg.id,dura,'s ·',legendas.length,'legendas no corpo ·',termos.length,'palavras')
  console.log(cfg.planos.length,"planos · modelos e áudio verificados")
  process.exit(0)
}
if(modo==='--finalizar'){
  console.log(finalizar(raiz,id))
  // A prévia vem da edição comprimida. A capa reúne a pergunta num único quadro.
  const pasta=join(raiz,'exports',id)
  const quadrosDaPrevia=[.23,2.84,10.52,15.94,24.83,28.95,32.3,42.97,49.3,52.97,56.98,63.2]
  for(const [nome,tempos,filtro] of [
    ['previa',quadrosDaPrevia,',scale=300:-1:flags=lanczos,tile=4x3:padding=2:color=0x383d3e'],
  ]){
    const lista=tempos.map(t=>'eq(n,'+Math.round(t*fps)+')').join('+')
    const jpeg=execFileSync('ffmpeg',['-nostdin','-v','error','-xerror','-i',join(pasta,'reel.mp4'),
      '-an','-vf',"select='"+lista+"'"+filtro,'-frames:v','1','-c:v','mjpeg','-q:v','1',
      '-pix_fmt','yuvj444p','-f','image2pipe','-'],{maxBuffer:8*1024**2})
    assert(jpeg.length>0)
    writeFileSync(join(pasta,nome+'.jpg'),jpeg)
  }
  process.exit(0)
}
const planos=modo==='--planos', provas=planos||modo==='--prova'
const w=provas ? Number(res||360) : modo==='--previa'?360:1080
const pintor=await abrirPulso({
  modulos:Object.fromEntries(['cena','arte','modelo','mecanica','painel','corte'].map(n=>[n+'.mjs',join(dir,n+'.mjs')])),
  entrada:'cena.mjs',formato:cfg.format,largura:w,three:true,metal:process.env.THREEDIM_METAL!=='0',
  imagens:{},dados:{cfg,falas,md,modelo:glb.toString('base64')}
})
const ini=performance.now()
try {
  if(modo==='--capa'){
    const quadro = await pintor.quadro('capa',76)
    const arquivo = execFileSync('ffmpeg',['-v','error','-f','image2pipe','-i','-','-c:v','mjpeg',
      '-q:v','1','-pix_fmt','yuvj444p','-frames:v','1','-f','image2pipe','-'],{input:quadro,maxBuffer:8*1024**2})
    const pasta=join(raiz,'exports',id)
    mkdirSync(pasta,{recursive:true})
    writeFileSync(join(pasta,'capa.jpg'),arquivo)
    const poster=execFileSync('ffmpeg',['-v','error','-f','image2pipe','-i','-',
      '-vf','scale=360:640:flags=lanczos','-c:v','mjpeg','-q:v','2','-pix_fmt','yuvj444p',
      '-frames:v','1','-f','image2pipe','-'],{input:quadro})
    writeFileSync(join(dir,'poster.jpg'),poster)
  }else if(provas){
    const frames=planos ? cfg.planos.flatMap(([a],i)=>{
      const p=Math.ceil(a*fps),q=Math.ceil((cfg.planos[i+1]?.[0]??quadros/fps)*fps)-1
      return [p,Math.round((p+q)/2),q]
    }) : instantes.split(',').map(s=>Math.round(Number(s)*fps))
    const local=join(cache,planos?'planos':'provas')
    mkdirSync(local,{recursive:true})
    for(const n of frames){
      assert(Number.isInteger(n)&&n>=0&&n<quadros)
      writeFileSync(join(local,String(n).padStart(4,'0')+'.png'),await pintor.quadro(id,n))
    }
    console.log(frames.length,'provas')
  } else {
    await exportar(pintor,{cache,out:cache,chave:id,frames:quadros,mix:join(cache,'mix.wav'),
      arquivo:modo==='--previa'?'preview':cfg.finalizacao.corpo, maxKbps:8400})
    console.log(quadros,'quadros')
  }
}finally{
  console.log('Tempo de desenho e validação em segundos',((performance.now()-ini)/1000).toFixed(2))
  await pintor.fechar()
}
