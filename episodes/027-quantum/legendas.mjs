// Cortes por sintagma na leitura aprovada. Contagem cumulativa por cena,
// pares como [fim da primeira linha, fim da legenda]. O tempo segue a voz.
import assert from 'node:assert/strict'
import {join} from 'node:path'
import {readFileSync} from 'node:fs'
import {filme,cache,roteiro,fps,ler} from './cronologia.mjs'

const cortes={
  12: [4,[7,8],[12,14],18,19,25,31],
  13: [6,10,14,18,24,29,[35,39]],
  14: [[5,8],11,[16,23],26,30,[34,39],42],
  15: [5,10,[14,20],22,28,30],
  16: [7,16,22,[25,29],32],
  17: [1,6,9,15,19,22,24],
  18: [1,7,11,17,[21,25],30,33],
  19: [[3,6],9,[13,17],21,[24,28],35,37],
  20: [4,10,[14,18],21,[23,26],30,[32,35],38],
  21: [[3,8],12,[17,20],[23,28],[31,34]],
  22: [3,[6,11],[17,19],[22,26],32],
  23: [[3,7],12,17,[20,24],29,30,31,32,[37,40]],
  24: [6,[11,14],20,[23,27],[29,32],37],
  25: [5,[10,13],15,20,25,30],
  26: [[3,8],12,18,23,[28,31]],
  27: [4,[9,13],16,[20,22]],
  28: [4,9,[13,16],21],
  29: [6,10,16,20,26,[31,33]],
  30: [5,9,15,[18,21],25,[29,32],38],
  31: [3,[7,9],[12,14],19,22,[26,29],[34,39]],
  32: [3,[6,9],12,[16,19],[24,27],[32,35],38],
  33: [[4,6],10,15,20,[23,26],30],
  34: [3,[7,11],[15,17],[21,25],[29,32],36],
  35: [5,8,15,18,[22,25],29,34,39],
  36: [4,[8,11],15,19,23,29,34],
  37: [1,[4,8],11,14,18,[21,25],32]
}
export function lerSrt(srt){
  const de=stamp=>stamp.split(/[:,]/).reduce((x,n,j)=>x*(j===3?1000:60)+Number(n),0)/1000
  return srt.trim().split(/\r?\n\r?\n/).map((item,j)=>{
    const [n,t,...linhas]=item.split(/\r?\n/)
    assert.equal(+n,j+1)
    return [...t.split(' --> ').map(de),linhas.join('\n')]
  })
}
export function srt(cc){
  const de=s=>new Date(Math.round(s*1000)).toISOString().slice(11,23).replace('.',',')
  return cc.map(([a,b,txt],i)=>(i+1)+'\n'+de(a)+' --> '+de(b)+'\n'+txt+'\n').join('\n')
}
export function legendar(opcao){
  const cc=lerSrt(readFileSync(join(cache,'preview.srt'),'utf8'))
  assert.equal(cc.length,60)
  const falas=JSON.parse(readFileSync(join(cache,'palavras.json')))
  const fila=[]
  for(const [n,lista] of Object.entries(cortes)){
    const palavras=falas[n]
    let anterior=0
    for(const fim of lista){
      const [quebra,ate]=Array.isArray(fim)?fim:[0,fim]
      const linha=(a,b)=>palavras.slice(a,b).map(([p])=>p).join(' ')
      const txt=(quebra?[linha(anterior,quebra),linha(quebra,ate)]:[linha(anterior,ate)]).join('\n')
      fila.push([palavras[anterior][1],palavras[ate-1][2],txt.replace('P Q three','PQ3'),+n])
      anterior=ate
    }
    assert.equal(anterior,palavras.length)
  }
  for(const [j,[a,b,txt,n]] of fila.entries()){
    const prox=fila[j+1]?.[0]??filme.fim/fps
    const normal=a-.067
    const curto=txt.length/19.95-(prox-.101-normal)
    const folga=Math.max(0,normal-cc.at(-1)[1]-.035)
    const ini=normal-Math.min(.25,folga,Math.max(0,curto))
    const alvo=Math.max(1.05,txt.length/16.8)
    const fim=Math.min(prox-.101,Math.max(ini+alvo,b+.26),b+.58)
    if(process.argv.includes('--ritmo')&&(fim-ini<.8||txt.length/(fim-ini)>20.5))console.log(n,txt,(fim-ini).toFixed(2),(txt.length/(fim-ini)).toFixed(1))
    cc.push([+ini.toFixed(3),+fim.toFixed(3),txt])
  }
  assert.equal(cc.map(c=>c[2]).join(' ').replaceAll('\n',' '),roteiro.map(c=>c.fala).join(' ').replace('P Q three','PQ3'))
  for(const [a,b,txt] of opcao.legendagem)cc.push([+((filme.fim+a)/fps).toFixed(3),+((filme.fim+b)/fps).toFixed(3),txt])
  for(const [j,[ini,fim,txt]] of cc.entries()){
    assert(ini>=(cc[j-1]?.[1]??0)&&fim>ini+.59,txt)
    assert(txt.split('\n').length<=2&&txt.split('\n').every(l=>l.length&&l.length<=37),txt)
  }
  assert(Math.abs(cc.at(-1)[1]-filme.total/fps)<.001)
  assert.deepEqual(lerSrt(srt(cc)),cc)
  return cc
}
if(process.argv.includes('--ritmo'))console.log(legendar(ler('../018-htis-finais/edicao').opcoes[1]).length,'entradas')
