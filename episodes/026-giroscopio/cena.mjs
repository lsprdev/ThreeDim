import {rect,circ,grupo,logo,t,V,B} from './pulso.mjs'
import {fundo,marca,legenda,sprint,mono,seta} from './arte.mjs'
import {iniciarModelo,filmar} from './modelo.mjs'
import {telefone} from './telefone.mjs'
import {mesa} from './disco.mjs'
import {interior} from './micro.mjs'

export async function preparar(d){await iniciarModelo(d)}

function capa(){
  rect(0,0,1080,1920,V)
  logo(177,240,175,'preto')
  grupo(529,470,1,-.064,()=>{
    sprint('HOW A GYRO',0,-72,901,150,B)
    sprint('WORKS',0,96,887,180,B)
  })
  grupo(0,394,1,0,()=>{
    filmar({telefone:{giro:1.02},x:513,y:689,largura:202,alto:.21,ang:-.22,lente:2.64})
    grupo(262,926,1,0,()=>{
      circ(0,0,192,B,V,11)
      grupo(-504,-685,1,0,()=>filmar({chip:{x:0,y:-3.25},x:504,y:685,largura:835,alto:.24,ang:-.24,roll:.12,lente:1.6}))
    })
    seta(626,757,447,881,V,20,54)
    seta(626,757,447,881,B,10,36)
    circ(626,757,15,B,V,6)
  })
  mono('HIGH TECH IN SECONDS',536,1551,36,B)
}
export function cena(chave,d){
  if(chave==='capa')return capa()
  fundo()
  if(t<13+2/3||t>=51+25/30)telefone()
  else if(t<24+2/3)mesa()
  else interior()
  marca()
  legenda(d)
}
