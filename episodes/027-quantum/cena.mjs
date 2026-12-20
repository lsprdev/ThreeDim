import { montar,esconder,por,fotografar } from './lente.mjs'
import { f,t,g,rect,alpha } from './pulso.mjs'
import { A } from './arte.mjs'
import { abrirBancada,bancadaPlano } from './bancada.mjs'
import { abrirLaboratorio,laboratorio } from './laboratorio.mjs'
import { computador } from './telas.mjs'
export async function preparar(d){
  await montar(d);abrirBancada();abrirLaboratorio()
}
export function cena(chave,{cfg}){
  const [n,c,s]=cfg.planos.findLast(a=>a[0]<=f)
  const fim=cfg.planos.find(a=>a[0]>n)?.[0]??cfg.quadros
  const p=(f-n)/(fim-n),q=p*p*(3-2*p),u=(p+q)*.5
  esconder()
  if(c<=4&&s!=='envio'&&s!=='resultado'||['retorno','lembrar'].includes(s))bancadaPlano(s,u)
  else if(c<=7)computador(s,u)
  else laboratorio(s,u,c)
  alpha(A(145.92,146.97),()=>rect(0,0,1920,1080,'#080b0c'))
}
