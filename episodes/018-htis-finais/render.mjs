import { readFileSync, mkdirSync, writeFileSync } from 'node:fs'
import { join,resolve } from 'node:path'
import { createHash } from 'node:crypto'
import assert from 'node:assert/strict'
import { abrirPulso,exportar } from '../../channels/hightechinseconds/motion/render.mjs'

const base=import.meta.dirname
const raiz=resolve(base,'../..')
const ler=p=>JSON.parse(readFileSync(join(base,p),'utf8'))
const cfg=ler('edicao.json')
const cache=join(raiz,'.cache/threedim',cfg.id), out=join(raiz,'exports',cfg.id)
const falas=ler('audio.json')
const [selecao='todos',prova,quadros,escala]=process.argv.slice(2)
const lista=cfg.opcoes.filter(o=>selecao==='todos'||o.id===selecao)
assert(lista.length,'Escolha curious, click, seconds ou todos')
const ensaio=prova==='--prova'
assert(!prova||ensaio,'Somente --prova aceita argumentos adicionais')
const frames=ensaio?quadros.split(',').map(Number):[]
assert(frames.every(x=>Number.isInteger(x)&&x>=0&&x<cfg.quadros))
const ms=x=>new Date(Math.round(1000*x/cfg.fps)).toISOString().slice(11,23).replace('.',',')
const dados={}
for(const op of lista){
  const {id}=op
  const {text}=falas.items.find(x=>x.id===id)
  const raw=readFileSync(join(base,'tomada',id+'.mp3'))
  assert.equal(createHash('sha256').update(raw).digest('hex'),op.voz)
  const tempos=ler('tomada/tempos-'+id+'.json')
  assert.equal(tempos.characters.join(''),text)
  assert.equal(op.legendagem.map(x=>x[2]).join(' '),text)
  const blocos=op.legendagem.map(([a,b,txt],i)=>{
    assert(a===(i===0?0:op.legendagem[i-1][1])&&a<b)
    return `${i+1}\n${ms(a)} --> ${ms(b)}\n${txt}\n`
  })
  assert.equal(op.legendagem.at(-1)[1],cfg.quadros)
  assert(Object.values(op.marcas).every(n=>Number.isInteger(n)&&n>=0&&n<cfg.quadros))
  const srt=blocos.join('\n')
  mkdirSync(cache,{recursive:true})
  writeFileSync(join(cache,id+'.srt'),srt)
  dados[id]={...op,frases:op.legendagem.map(x=>x[2].toUpperCase())}
}
const pintor=await abrirPulso({
  modulos:{'cena.mjs':join(base,'cena.mjs')}, entrada:'cena.mjs',
  formato:cfg.format, largura:ensaio?Number(escala||360):1080, dados
})
try{
  assert.equal(pintor.fps,cfg.fps)
  for(const {id,arquivo} of lista){
    const inicio=performance.now()
    if(ensaio){
      for(const [i,f] of frames.entries()){
        writeFileSync(join(cache,id+'-'+String(i).padStart(3,'0')+'.png'),await pintor.quadro(id,f))
      }
    }else{
      await exportar(pintor,{cache,out,arquivo,chave:id,frames:cfg.quadros,mix:join(cache,id+'-mix.wav')})
      writeFileSync(join(base,id+'.srt'),readFileSync(join(cache,id+'.srt')))
    }
    console.log(arquivo,((performance.now()-inicio)/1000).toFixed(2),'s')
  }
}finally{await pintor.fechar()}
