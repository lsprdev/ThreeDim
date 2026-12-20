import { readFileSync,writeFileSync,mkdirSync,mkdtempSync,renameSync,rmdirSync,statSync } from 'node:fs'
import { join,resolve } from 'node:path'
import { createHash } from 'node:crypto'
import { spawn,execFileSync } from 'node:child_process'
import { once } from 'node:events'
import assert from 'node:assert/strict'
import { abrirPulso } from '../../channels/hightechinseconds/motion/render.mjs'
import { validateVideo } from '../../engine/renderer/vertical.ts'
const ep=import.meta.dirname,root=resolve(ep,'../..'),id='027-quantum'
const ler=p=>JSON.parse(readFileSync(join(ep,p),'utf8'))
const md=ler('modelos.json')
function carregar(p,h){
  const b=readFileSync(p)
  assert.equal(createHash('sha256').update(b).digest('hex'),h)
  return b.toString('base64')
}
const dados={
  cfg:ler('abertura.json'),
  glb:carregar(join(ep,md.modelo),md.sha256),
  fone:carregar(join(root,md.reuso[0].modelo),md.reuso[0].sha256),
}
const cache=join(root,'.cache/threedim',id)
mkdirSync(cache,{recursive:true})
const [modo='--prova',ts='0,1,2,3',w='960',dest=cache]=process.argv.slice(2)
assert(['--prova','--previa','--validar','--planos'].includes(modo))
const {cfg}=dados, {planos,fps,quadros}=cfg
const reg=ler('consumo.json').tomadas[0]
const roteiro=ler('leitura.json'),locucao=ler('audio.json')
const som=join(cache,'mix.wav')
assert.equal(roteiro.format,'16:9')
assert.equal(cfg.id,id)
assert.equal(cfg.format,roteiro.format)
assert.equal(locucao.voice,'chris')
assert.equal(cfg.cenas,11)
assert.equal(cfg.tomada,reg.id)
assert.equal(locucao.items[0].text,roteiro.cenas.slice(0,cfg.cenas).map(x=>x.fala).join(' '))
assert.equal(locucao.items.map(x=>x.text).join(' '),roteiro.cenas.map(x=>x.fala).join(' '))
assert.equal(locucao.items[0].text,ler('tomada/tempos-abertura.json').characters.join(''))
carregar(join(ep,'tomada/abertura.mp3'),reg.sha256)
carregar(join(ep,'tomada/tempos-abertura.json'),reg.alinhamento)
assert.equal(fps,30)
assert.equal(planos[0][0],0)
assert.equal(new Set(planos.map(x=>x[2])).size,planos.length)
assert.deepEqual([...new Set(planos.map(x=>x[1]))],Array.from({length:11},(_,i)=>i+1))
for(const [i,[f,c]] of planos.entries()){
  assert(f>(planos[i-1]?.[0]??-1)&&f<quadros)
  assert(c>=(planos[i-1]?.[1]??1))
}
const b=readFileSync(join(ep,md.modelo))
const glb=JSON.parse(b.toString('utf8',20,20+b.readUInt32LE(12)))
for(const nome of md.grupos)assert(glb.nodes.some(n=>n.name===nome))
assert(glb.meshes.some(m=>m.name==='Mesa_Patrocinio'&&m.primitives[0].attributes.TEXCOORD_0!==undefined))
const rev=execFileSync(process.execPath,[join(root,'channels/hightechinseconds/revisar.mjs'),join(ep,'leitura.json'),'--conferir',join(ep,'audio.json')],{encoding:'utf8'})
assert(rev.includes('APROVADO'))
console.log(id,planos.length,'planos,',quadros,'quadros,',quadros/fps,'s. Leitura e voz conferidas.')
if(modo==='--validar')process.exit(0)
const modulos=Object.fromEntries(['cena','lente','arte','bancada','telas','laboratorio'].map(n=>[n+'.mjs',join(ep,n+'.mjs')]))
const p=await abrirPulso({modulos,entrada:'cena.mjs',formato:'16:9',largura:modo==='--previa'?1920:+w,dados,three:true,metal:true})
const inicio=performance.now()
try{
  if(modo==='--previa')await previa()
  else{
    const frames=modo==='--planos'?planos.flatMap(([n],i)=>{
      const fim=planos[i+1]?.[0]??quadros
      return [n,Math.floor((n+fim)/2),fim-1]
    }):ts.split(',').map(x=>Math.round(Number(x)*fps))
    for(const f of frames){
      assert(Number.isInteger(f)&&f>=0&&f<quadros)
      writeFileSync(join(dest,'f'+f+'.png'),await p.quadro('abertura',f))
    }
    console.log(frames.length,'quadros em',Math.round(performance.now()-inicio),'ms')
  }
}finally{await p.fechar()}

// Enquadramento e codificação independentes dos Shorts. A prévia ainda não
// recebe o encerramento, a rotação ou o registro de episódio produzido.
async function previa(){
  const {width,height}=p
  const frames=quadros,seconds=frames/fps
  assert.equal(width,1920);assert.equal(height,1080)
  assert.equal(Number(execFileSync('ffprobe',['-v','error','-of','csv=p=0','-show_entries','format=duration',som])),seconds)
  for(const path of [join(ep,'abertura.json'),join(ep,'mixar.py'),join(ep,'tomada','abertura.mp3')]){
    assert(statSync(som).mtimeMs>=statSync(path).mtimeMs,'Refaça a mixagem local')
  }
  const dir=mkdtempSync(join(cache,'work-'+process.pid+'-'))
  const mp4=join(dir,'preview.mp4')
  const ff=spawn('ffmpeg',[
    '-nostdin','-v','error','-xerror','-f','image2pipe','-c:v','png','-framerate',String(fps),'-i','pipe:0',
    '-i',som,'-map','0:v:0','-map','1:a:0',
    '-vf','scale=out_color_matrix=bt709:in_range=full:out_range=tv,format=yuv420p,noise=c0s=2:c0f=t+u',
    '-c:v','libx264','-preset','fast','-crf','16','-threads','6','-g','60',
    '-color_primaries','bt709','-color_trc','bt709','-colorspace','bt709',
    '-bsf:v','h264_metadata=colour_primaries=1:transfer_characteristics=1:matrix_coefficients=1:video_full_range_flag=0',
    '-c:a','aac','-ar','48000','-ac','2','-b:a','256k','-metadata:s:a:0','language=eng',
    '-movflags','+faststart','-metadata','title='+ler('projeto.json').title,mp4
  ],{stdio:['pipe','ignore','inherit']})
  const pronto=once(ff,'close')
  try{
    for(let f=0;f<frames;f++){
      const imagem=await p.quadro('abertura',f)
      if(!ff.stdin.write(imagem))await once(ff.stdin,'drain')
      if((f+1)%150===0||f===frames-1)console.log(f+1,'/',frames,'·',((performance.now()-inicio)/1000).toFixed(2),'s')
    }
  }finally{ff.stdin.end()}
  assert.equal((await pronto)[0],0)
  const duracaoRender=+((performance.now()-inicio)/1000).toFixed(2)
  validateVideo(mp4,{width,height,fps,seconds,frames})
  const medicao=await volume(mp4)
  const ffInfo=JSON.parse(execFileSync('ffprobe',['-v','error','-of','json','-show_entries',
    'format=size:stream=codec_name,pix_fmt,color_space,duration',mp4],{encoding:'utf8'}))
  const registro={episode:id,seconds,audio:true,format:{width,height,fps,frames,seconds},
    cenas:cfg.cenas,planos:planos.length,medicao,duracaoRender,voz:reg.voz,bytes:statSync(mp4).size,
    sha256:createHash('sha256').update(readFileSync(mp4)).digest('hex'),streams:ffInfo.streams}
  writeFileSync(join(dir,'preview.json'),JSON.stringify(registro,null,2)+'\n')
  for(const nome of ['preview.mp4','preview.json'])renameSync(join(dir,nome),join(cache,nome))
  rmdirSync(dir)
  console.log('Prévia verificada.',registro)
}

async function volume(mp4){
  const ff=spawn('ffmpeg',['-v','info','-nostats','-nostdin','-xerror','-i',mp4,
    '-vn','-af','loudnorm=print_format=json','-f','null','-'],{stdio:['ignore','ignore','pipe']})
  let result=''
  ff.stderr.on('data',x=>{result+=x})
  assert.equal((await once(ff,'close'))[0],0)
  const dados=JSON.parse(result.slice(result.lastIndexOf('\n{'),result.lastIndexOf('}')+1))
  const lufs=Number(dados.input_i),pico=Number(dados.input_tp)
  assert(lufs>=-18&&lufs<=-13&&pico< -1)
  return {lufs,pico}
}
