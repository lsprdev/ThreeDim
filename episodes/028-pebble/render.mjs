// O diretório de produção só recebe a montagem depois da conferência do áudio.
import {mkdirSync,readFileSync,writeFileSync,existsSync,statSync} from 'node:fs'
import {join} from 'node:path'
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {abrirPulso,exportar} from '../../channels/hightechinseconds/motion/render.mjs'
import {finalizar,legendas} from '../../channels/hightechinseconds/motion/finalizar.mjs'
import {cache,saida,id,raiz,pasta,obter,ler,hash} from './cronologia.mjs'
const [modo='--validar',param,lado]=process.argv.slice(2)
assert(['--validar','--capa','--planos','--prova','--previa','--corpo','--finalizar'].includes(modo))
const cfg=obter(),{quadros,fps}=cfg
const md=ler('modelos.json')
const glb=readFileSync(join(pasta,md.modelo))
assert.equal(hash(glb),md.sha256)
const m=JSON.parse(glb.subarray(20,20+glb.readUInt32LE(12)))
assert(md.grupos.every(k=>m.nodes.find(n=>n.name===k)))
for(const k of ['Visor_LCD','Patrocinio_Neutro']){
  const mat=m.meshes.find(mesh=>mesh.name===k).primitives[0]
  assert(Number.isInteger(mat.attributes.TEXCOORD_0))
}
const quadro=s=>Math.max(0,Math.min(quadros-1,Math.round(s*fps)))
if(!cfg.ensaio)assert.deepEqual(ler('edicao.json'),cfg,'Recalcule os tempos com cronologia.mjs.')
console.log(id, cfg.ensaio?'Estudo sem voz':'Liam',quadros,'quadros',cfg.cenas.length,'cenas',cfg.legendas.length,'legendas')
if(modo==='--validar')process.exit(0)
mkdirSync(cache,{recursive:true})
const jpeg=(png,dim)=>execFileSync('ffmpeg',['-v','error','-f','image2pipe','-i','pipe:0','-vf','scale='+dim+':-1:flags=lanczos',
  '-frames:v','1','-c:v','mjpeg','-q:v','1','-pix_fmt','yuvj444p','-f','image2pipe','pipe:1'],{input:png,maxBuffer:8*1024*1024})
if(['--finalizar','--corpo'].includes(modo))assert(!cfg.ensaio,'Uma prévia sem narração não entra na rotação.')
if(modo==='--finalizar'){
  const r=finalizar(raiz,id)
  console.log(r)
  // Montar a prancha a partir dos quadros entregues, inclusive o convite sorteado.
  const instante=(c,q)=>Math.round(c.ini+q*(c.fim-c.ini-1))
  const cortes=[[0,.49],[1,.60],[2,.47],[3,.56],[4,.84],[6,.53],[8,.60],[9,.18]]
  const indices=cortes.map(([i,q])=>instante(cfg.cenas[i],q)).concat(quadros+47)
  const lista=indices.map(i=>'eq(n,'+i+')').join('+')
  const arquivo=execFileSync('ffmpeg',['-nostdin','-v','error','-xerror','-i',join(saida,'reel.mp4'),
    '-an','-vf',"select='"+lista+"',scale=360:640:flags=lanczos,tile=3x3:padding=3:color=0x36404A",
    '-frames:v','1','-c:v','mjpeg','-q:v','1','-pix_fmt','yuvj444p','-f','image2pipe','pipe:1'],
    {maxBuffer:8*1024*1024})
  assert(arquivo.length)
  writeFileSync(join(saida,'previa.jpg'),arquivo)
  process.exit(0)
}
const provas=modo==='--planos'||modo==='--prova'
const largura=provas?Number(lado||360):modo==='--previa'?Number(param||540):1080
const modulos=['cena','arte','relogio','mostrador','optica'].map(nome=>nome+'.mjs')
const pintor=await abrirPulso({
  modulos:Object.fromEntries(modulos.map(n=>[n,join(pasta,n)])),
  entrada:'cena.mjs',formato:'9:16',largura,three:true,metal:process.env.THREEDIM_METAL!=='0',
  dados:{cfg,md,glb:glb.toString('base64')}
})
const inicio=performance.now()
try{
  if(modo==='--capa'){
    const png=await pintor.quadro('capa',0)
    const dir=cfg.ensaio?cache:saida
    mkdirSync(dir,{recursive:true})
    writeFileSync(join(dir,'capa.jpg'),jpeg(png,1080))
    writeFileSync(join(pasta,'poster.jpg'),jpeg(png,360))
  }else if(provas){
    const provasDaCena=cfg.cenas.flatMap(c=>[c.ini,Math.floor((c.ini+c.fim)/2),c.fim-1])
    const frames=modo==='--planos'?provasDaCena:param.split(',').map(v=>v.startsWith('f')?Number(v.slice(1)):quadro(Number(v)))
    const dir=join(cache,modo==='--planos'?'planos':'provas')
    mkdirSync(dir,{recursive:true})
    for(const n of frames){
      assert(Number.isInteger(n)&&n>=0&&n<quadros)
      writeFileSync(join(dir,String(n).padStart(4,'0')+'.png'),await pintor.quadro(id,n))
    }
    console.log(frames.length,'provas')
  }else{
    const mix=join(cache,'mix.wav')
    assert(existsSync(mix)&&statSync(mix).size>quadros*1600*4)
    const metadados=JSON.parse(readFileSync(join(cache,'mix.json')))
    assert.equal(metadados.guia,hash(readFileSync(cfg.ensaio?join(cache,'guia.json'):join(pasta,'edicao.json'))))
    await exportar(pintor,{cache,out:cache,chave:id,frames:quadros,mix,arquivo:modo==='--previa'?'preview':cfg.finalizacao.corpo,maxKbps:8800})
    if(modo==='--previa'){
      writeFileSync(join(cache,'preview.srt'),legendas(cfg,{quadros:0},{legendagem:[]}))
      const dados={episode:id,seconds:quadros/fps,format:{width:pintor.width,height:pintor.height,fps},
        audio:true,narracao:!cfg.ensaio,quadros,guia:metadados.guia}
      writeFileSync(join(cache,'preview.json'),JSON.stringify(dados,null,2)+'\n')
    }
  }
}finally{
  await pintor.fechar()
  console.log('Desenho e validação em segundos',((performance.now()-inicio)/1000).toFixed(2))
}
