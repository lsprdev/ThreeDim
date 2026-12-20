import {rect,grupo,logo,t,W,V,B} from './pulso.mjs'
import {fundo,marca,legenda,sprint,mono,seta} from './arte.mjs'
import {iniciarModelo,filmar} from './modelo.mjs'
import {gancho,portao,origem,hipotese} from './painel.mjs'
import {demonstrar} from './corte.mjs'

export async function preparar(d){await iniciarModelo(d)}

function capa(){
  rect(0,0,1080,1920,V)
  logo(173,243,164,'preto')
  grupo(522,542,1,-.064,()=>{
    sprint('9 PINS',0,-92,833,168,B)
    sprint('450 PIXELS?',0,90,899,145,B)
  })
  grupo(0,434,1,0,()=>{
    const p=filmar({alvo:[18,0,-13],largura:109,x:530,y:636,alto:1.06,ang:.24,roll:.26,lente:2.17,
      painel:{linha:1,girar:.423,foco:1,livre:1},carreta:{x:0,pulso:1,soUm:true,corpo:false}})
    const [x,y]=p(-.65,3.66,-4.6)
    seta(x-142,y-183,x-18,y-34,B,12,35)
  })
  mono('HIGH TECH IN SECONDS',517,1503,37,B)
}

export function cena(chave,d){
  if(chave==='capa')return capa()
  fundo()
  if(t<5.433)gancho()
  else if(t<12.433)portao()
  else if(t<20.8)origem()
  else if(t<26.033)hipotese()
  else demonstrar()
  marca()
  legenda(d)
}
