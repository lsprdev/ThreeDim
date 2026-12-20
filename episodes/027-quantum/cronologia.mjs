// Os tempos da pauta servem de régua de animação, sem retimar a voz.
// A régua da imagem interpola entre os pontos de sincronização de cada cena.
import {readFileSync,existsSync} from 'node:fs'
import {join} from 'node:path'
import assert from 'node:assert/strict'
export const ep=import.meta.dirname,raiz=join(ep,'../..')
export const ler=f=>JSON.parse(readFileSync(join(ep,f+'.json'),'utf8'))
export const cfg=ler('edicao'),abertura=ler('abertura'),roteiro=ler('leitura').cenas
export const cache=join(raiz,'.cache/threedim',cfg.id),out=join(raiz,'exports',cfg.id)
export const fps=cfg.fps
export function grade(mapa){
  const planos=[],cenas=[],capitulos=[]
  const inicio=cfg.abertura
  let q=inicio
  for(const [i,c] of roteiro.entries()){
    const id=i+1
    const parte=cfg.capitulos.findLastIndex(([a])=>id>=a)+1
    const titulo=cfg.capitulos[parte-1][1]
    const primeiro=id<12?abertura.planos.find(p=>p[1]===id)[0]:q
    if(cfg.capitulos[parte-1][0]===id)capitulos.push([primeiro,titulo])
    if(id<12){
      const fim=abertura.planos.find(p=>p[1]>id)?.[0]??inicio
      cenas.push({id,parte,inicio:primeiro,fim})
      continue
    }
    const reg=mapa?.cenas[id]
    const dur=c.segundos
    const fim=reg?reg.fim:primeiro+Math.round(dur*fps)
    const pontos=reg?.pontos??[[0,0],[dur,fim-primeiro]]
    assert.equal(pontos.at(-1)[1],fim-primeiro)
    assert.equal(pontos.at(-1)[0],dur)
    assert(pontos.every(([a,b],i)=>i?a>pontos[i-1][0]&&b>pontos[i-1][1]:a===0&&b===0))
    const quadro=v=>{
      const j=Math.min(pontos.length-2,pontos.findLastIndex(([a])=>a<=v))
      const [x,a]=pontos[j],[y,b]=pontos[j+1]
      return primeiro+Math.round(a+(v-x)/(y-x)*(b-a))
    }
    const planosCena=cfg.planos[id]
    assert.equal(planosCena[0][0],0)
    for(const [k,[a,nome]] of planosCena.entries()){
      const b=planosCena[k+1]?.[0]??dur
      const n=quadro(a),m=quadro(b)
      assert(m>n&&n===(planos.at(-1)?.fim??inicio))
      planos.push({id,parte,nome,inicio:n,fim:m,a,b})
    }
    cenas.push({id,parte,inicio:primeiro,fim,pontos})
    q=fim
  }
  assert.equal(new Set(planos.map(p=>p.nome)).size,planos.length)
  const total=q+66
  assert(total<=fps*600)
  return {planos,cenas,capitulos,inicio,fim:q,total}
}
export const trilha=existsSync(join(ep,'sincronia.json'))?ler('sincronia'):null
export const filme=grade(trilha)
