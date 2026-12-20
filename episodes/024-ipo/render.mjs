// Apenas arquivos locais. As palavras mantêm a marcação de Liam durante as pausas de edição.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { createHash } from 'node:crypto'
import { execFileSync } from 'node:child_process'
import assert from 'node:assert/strict'
import { abrirPulso, exportar } from '../../channels/hightechinseconds/motion/render.mjs'
import { finalizar } from '../../channels/hightechinseconds/motion/finalizar.mjs'
function nomes(s){
  return s.replaceAll('\n',' ').replace('LIS','L I S')
    .replace('$18.6 million','eighteen point six million dollars')
    .replace('$16.4 million','sixteen point four million dollars')
    .replace('$600,000','six hundred thousand dollars').replace('$6','six dollars')
    .replace('100,000','a hundred thousand').replace('31','thirty-one')
    .replace('3.1','three point one').replace('39','thirty-nine')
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
const {acoes,porPilha,precoCentavos,comissaoCentavos,bruto,liquidoEstimado,revendaHipotetica}=cfg.oferta
assert.equal(acoes,md.instancias*porPilha)
assert.equal(acoes*precoCentavos,bruto*100)
assert.equal(porPilha*precoCentavos,60000000)
assert.equal(acoes*comissaoCentavos,120900000)
assert.equal(bruto-liquidoEstimado,2200000)
assert.equal(revendaHipotetica,10)
assert.deepEqual(md.folha,[600,300])
assert.deepEqual(md.grupos,['Prensa','Rolo','Lamina','Acao','Pilha'])
if(modo==='--validar'){
  console.log(cfg.id,dura,'s ·',legendas.length,'legendas no corpo ·',termos.length,'palavras')
  console.log(cfg.planos.length,"planos · modelos e áudio verificados")
  process.exit(0)
}
if(modo==='--finalizar'){
  console.log(finalizar(raiz,id))
  // A prévia vem da edição comprimida. A capa reúne a pergunta num único quadro.
  const pasta=join(raiz,'exports',id)
  const quadrosDaPrevia=[1.97,6.24,14.55,22.99,25.97,30.96,41.66,47.91,53.49,59.23,70.69,74.50]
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
  modulos:Object.fromEntries(['cena','arte','modelo','gravura','origem','economia','troca'].map(n=>[n+'.mjs',join(dir,n+'.mjs')])),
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
