// Direção da continuação. O Pulso entrega o quadro absoluto do filme.
import {f} from './pulso.mjs'
import {montar,esconder} from './lente.mjs'
import {abrirBancada} from './bancada.mjs'
import {abrirLaboratorio} from './laboratorio.mjs'
import {repetir} from './arte.mjs'
import {frio} from './frio.mjs'
import {ondas} from './ondas.mjs'
import {pesquisa} from './pesquisa.mjs'
import {mensagem} from './mensagem.mjs'
import {fim} from './convite.mjs'
export async function preparar(d){
  if(d.somenteFim)return
  await montar(d)
  abrirBancada();abrirLaboratorio()
  repetir('LampadaBit',['Zero','Um'])
  repetir('Lobulos',Array.from({length:13},(_,i)=>'Onda'+i))
  repetir('Dado',Array.from({length:49},(_,i)=>'Q'+i))
  repetir('Teste',Array.from({length:48},(_,i)=>'X'+i))
}
export function cena(chave,{filme,geo,finais}){
  if(chave!=='filme')return fim(finais[op(chave)])
  const pl=filme.planos.find(x=>f>=x.inicio&&f<x.fim)
  if(!pl)throw Error('Quadro fora da montagem '+f)
  const {id,parte,nome}=pl
  const p=(f-pl.inicio)/(pl.fim-pl.inicio)
  const u=p*(.47+.53*p*(3-2*p))
  const {inicio,pontos}=filme.cenas[id-1]
  const q=f-inicio
  const j=pontos.findLastIndex(([,k])=>k<=q)
  const [a,x]=pontos[j],[b,y]=pontos[j+1]
  const t=a+(q-x)/(y-x)*(b-a)
  esconder()
  const rotina=parte===4?frio:parte===5?ondas:parte<8?pesquisa:mensagem
  rotina({id,nome,u,t,p,geo,pl,filme})
}
function op(chave){return chave.split('/').at(-1)}
