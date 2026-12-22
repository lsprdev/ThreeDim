// Roteiro e letreiros amarrados à mesma palavra. A versão sem voz é uma prévia.
import assert from 'node:assert/strict'
import {readFileSync,mkdirSync,writeFileSync,existsSync} from 'node:fs'
import {join,resolve,basename} from 'node:path'
import {createHash} from 'node:crypto'
import {execFileSync} from 'node:child_process'
import {revisar} from '../../channels/hightechinseconds/revisar.mjs'
export const pasta=import.meta.dirname,id=basename(pasta),raiz=resolve(pasta,'../..')
export const cache=join(raiz,'.cache/threedim',id),saida=join(raiz,'exports',id)
export const ler=nome=>JSON.parse(readFileSync(join(pasta,nome),'utf8'))
export const hash=b=>createHash('sha256').update(b).digest('hex')
const audio=ler('audio.json'), leitura=ler('leitura.json')
const fps=30, atraso=.12, perto=n=>Math.round(n*fps)/fps
const dec=n=>Number(n.toFixed(6))
const cortes=[
  ['Why is this watch','easier to read\nin the sun?', "The backlight's\noff."],
  ['Keep your eye\non the eight.','See it fade\nunder my hand?', "That's the clue."],
  ['Pebble designed its\nTime 2 smartwatch','so you can check\nthe time outdoors','without turning\non a light.'],
  ['Up close, that eight','is a pattern of\ntiny squares.','Each pixel in this','liquid crystal\ndisplay','controls how much\nlight you see.'],
  ['Sunlight goes in\nthrough the front','and bounces back.','The background\nsends a lot','back to your eyes.','The eight sends\nmuch less.'],
  ['Now, lights out.',"Where'd the\neight go?"],
  ["The battery's still\npowering the watch.","The pattern's\nstill there.","There's just no light\nto reflect."],
  ['Switch on\nthe backlight.','Now light passes\nthrough those same','pixels from behind.',"There's our eight."],
  ['Pass a hand\nover it again.','This time, you can\nstill read it.'],
  ["That's a\ntransflective screen.",'It can transmit\nlight from behind,','or reflect light\nfrom outside.','In the sun,','daylight does the\nlighting for you.']
]
const guia=[4.26,5.04,6.15,7.45,7.88,3.1,5.46,5.7,4.5,8.26]
const nomes=['Sol','Sombra','Caixa','Pixels','Reflexão','Escuro','Memória','Transmissão','Contraprova','Dois caminhos']
const alinhar=v=>v.replace(/\n/g,' ').replace('Time 2','Time Two')
const ouvir=leitura.cenas.map(c=>c.fala).join(' ')
export function calcular(ensaio=false){
  const aprovado=revisar(leitura,{conferir:true,audio})
  assert.equal(aprovado.parecer.veredito,'APROVADO')
  assert.equal(cortes.length,leitura.cenas.length)
  assert.equal(ouvir,audio.items[0].text)
  const reais=!ensaio, loc=reais?ler('tomada/tempos.json'):null
  let segundos=0,voz
  if(reais){
    assert.equal(loc.characters.join(''),ouvir)
    const mp3=join(pasta,'tomada/voz.mp3')
    voz=hash(readFileSync(mp3))
    segundos=Number(execFileSync('ffprobe',['-v','error','-show_entries','format=duration','-of','csv=p=0',mp3]))
    assert(segundos>0)
  }
  const legendas=[], palavras=[], cenas=[], intervalos=[]
  let pos=0, relogio=0
  for(const [i,bloco] of cortes.entries()){
    assert.equal(alinhar(bloco.join(' ')),leitura.cenas[i].fala)
    const peso=s=>s.split(' ').reduce((a,w)=>a+1.2+.21*w.length+(/[.?!,]/.test(w)?.9:0),0)
    const soma=peso(leitura.cenas[i].fala)
    const ini=legendas.length
    for(const txt of bloco){
      const palavrasDaFala=alinhar(txt).split(' ')
      const marcas=[]
      for(const w of palavrasDaFala){
        assert.equal(ouvir.slice(pos,pos+w.length),w)
        const t=loc?atraso+loc.character_start_times_seconds[pos]:relogio
        marcas.push(dec(t))
        relogio+=guia[i]*peso(w)/soma
        pos+=w.length+1
      }
      assert.equal(marcas.length,txt.split(/\s+/).length)
      const inicio=legendas.length?perto(marcas[0]-.03):0
      if(legendas.length)legendas.at(-1)[1]=dec(inicio)
      legendas.push([dec(inicio),null,txt])
      palavras.push(marcas)
    }
    intervalos.push([ini,legendas.length-1])
  }
  const quadros=reais?Math.ceil(30*(atraso+segundos+.28)):Math.round(relogio*fps)
  legendas.at(-1)[1]=dec(quadros/fps)
  for(const [i,[a,b]] of intervalos.entries()){
    const ini=Math.round(legendas[a][0]*fps), fim=Math.round(legendas[b][1]*fps)
    cenas.push({nome:nomes[i],ini,fim,primeira:a,ultima:b})
  }
  assert.equal(pos,ouvir.length+1)
  assert(legendas.every(([a,b,txt])=>b-a>.49&&txt.split('\n').length<=2))
  assert(quadros+66>=45*fps && quadros+66<=180*fps)
  const cfg={id,channel:audio.channel,format:audio.format,estilo:'pulso',fps,quadros,
    finalizacao:{corpo:'pebble',temporario:true,quadros,limiteSegundos:180},
    revisao:aprovado.hash,...(reais?{voz:[{corte:0,deslocamento:atraso,sha256:voz}]}:{ensaio:true}),
    cenas,legendas,palavras}
  return cfg
}
export function obter(){
  const ensaio=!existsSync(join(pasta,'tomada/tempos.json'))
  const cfg=calcular(ensaio)
  return cfg
}
if(import.meta.main){
  const cfg=obter()
  mkdirSync(cache,{recursive:true})
  const path=cfg.ensaio?join(cache,'guia.json'):join(pasta,'edicao.json')
  writeFileSync(path,JSON.stringify(cfg,null,2)+'\n')
  console.log(cfg.ensaio?'Guia sem voz':'Voz alinhada',cfg.quadros,'quadros antes do final',cfg.legendas.length,'legendas')
  console.log(cfg.cenas.map(c=>c.nome+' '+(c.ini/fps).toFixed(2)+'–'+(c.fim/fps).toFixed(2)).join(' · '))
}
