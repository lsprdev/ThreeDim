import {t,grupo,alpha,rect,grad,linha,circ,curva,brilho,sinal,V,W,B,sin,PI} from './pulso.mjs'
import {e,solta,bat,cx,fundo,palavra,marca,legenda,neve,verde,prata,morno,alvo} from './arte.mjs'
import {inicializar,filmar} from './modelo.mjs'
import {umaPilha,muitas,comissao,recibo} from './economia.mjs'
import {empresa} from './origem.mjs'
import {marcadores,perfil,oferta,primeira,revenda} from './troca.mjs'
export async function preparar(d){await inicializar(d)}
export function cena(chave,d){
  fundo(cx+50*sin(t*.87),670)
  if(chave==='capa')return capa()
  if(t<8.85)abertura()
  else if(t<17.06)empresa()
  else if(t<23.76)oferta()
  else if(t<28.87)primeira()
  else if(t<35.41)umaPilha(d.cfg.oferta)
  else if(t<49.06)muitas(d.cfg.oferta)
  else if(t<53.91)comissao(d.cfg.oferta)
  else if(t<60.44)recibo(d.cfg.oferta)
  else revenda(d.cfg.oferta)
  marca()
  legenda(d)
}
function capa(){
  brilho(cx,632,553,'#7CCAAD',.17)
  filmar({x:cx-3,y:538,s:.921,rx:-.18,ry:.184,rz:-.067,maquina:{visor:'$18,600,000?'},
    folhas:[{y:327,z:16,s:1.15,dobra:-.014,rz:-.058}]})
  marca()
  rect(0,1100,1080,820,grad(0,1100,0,1360,B+'00',B,B))
  grupo(cx,1314,1,-.057,()=>{
    palavra('SIX BUCKS',0,-81,793,133,W)
    grupo(0,112,1,0,()=>{
      curva('M-412 -102 H452 L412 102 H-452 Z',V)
      palavra('AT A TIME?',0,0,768,134,B)
    })
  })
}
function abertura(){
  brilho(cx,681,511,verde,.093)
  if(t<3.47){
    const k=solta(0,1.02),b=e(.84,1.61),a=e(2.81,3.51),salto=bat(1.68,.13)
    const papel=202+62*k+39*b+14*a,balanco=bat(1.24,.55)
    const escala=.94+.073*(1-k)+.013*salto+.061*a
    filmar({x:cx-8-19*a,y:563-26*k+7*salto,s:escala,
      rx:-.142-.18*(1-k)-.05*a,ry:-.22+.299*k+.076*t,rz:-.039+.12*(1-k)-.011*t,
      maquina:{visor:t<.78?'$6':'$18,600,000?',k:t<.78?1:e(.78,1.93),volta:(papel-178)/32,corte:bat(1.67,.059)},
      folhas:[{y:papel,dobra:.081*balanco-.017*a,rz:-.062*e(1.63,3.47),sombra:1-b}]})
    if(t>1.7){
      const k=e(1.7,2.1)*(1-e(2.89,3.27))
      alpha(k,()=>{for(const i of [-1,1]){
        for(let j=-1;j<=1;j++){
          const x=cx+i*(312+16*k+j*6),y=365+59*j-i*17
          linha(x,y,x+i*(j===0?48:28),y+14*j,V,4.2)
        }
      }})
    }
  }else if(t<5.03){
    const k=solta(3.47,4.22),j=e(4.49,5.03)
    filmar({x:cx-3,y:777+24*k,s:1.26+.15*(1-k)+j*.075,rx:.19-.39*k,ry:.5-.62*k-.14*j,
      rz:-.09+.143*(1-k)-.042*j,folhas:[{dobra:.207*(1-k)-.054}]})
    grupo(cx,412,.79+.21*k+.08*bat(3.66),-.048,()=>{
      precoEmDestaque()
    })
  }else{
    const a=e(5.03,5.91),v=e(6.78,8.25),salto=bat(6.26,.171)
    const mx=solta(5.03,6.07),c=e(8.36,8.85)
    for(const j of [-1,1]){
      const entrada=solta(5.03+(j+1)*.07,5.53+(j+1)*.07)*(1-e(5.94,6.32))
      alpha((.74+.26*bat(j===-1?5.59:5.9,.24))*entrada,()=>{
        perfil(cx+305*j,722-38*entrada,.77, j===1?morno:verde, j===1)
      })
    }
    const p=filmar({x:cx-135*sin(a*PI*2)+95*c,y:692-41*sin(PI*a)-67*v+16*c,
      s:.70+.49*mx-.13*sin(a*PI)+.09*v+.18*c,rx:.14-.27*mx,ry:-.22+PI*2*a+.43*v,
      rz:-.14+.081*mx-.16*sin(a*PI)+.07*v,folhas:[{dobra:.071*sin(a*PI)+.021*sin(t*2)}]})
    const [x,y]=p(0,180,0)
    alpha(e(5.8,6.02)*(1-e(7.23,7.72)),()=>{
      grupo(x,y,1+salto*.115,-.056,()=>{
        brilhoFaixa()
      })
    })
    alpha(e(6.75,7.11),()=>marcadores(0,361))
  }
}
function brilhoFaixa(){
  brilho(0,0,116,morno,.32)
  alvo(0,0,103,382,morno,22)
  for(const j of [-1,1]){
    sinal(0,j*209,6,morno)
    linha(0,j*209,0,j*244,morno,4)
  }
}
function precoEmDestaque(){
  palavra('$6',0,0,288,166,V)
  for(const j of [-1,1]){
    linha(182*j,0,267*j,0,prata,2.3)
    circ(182*j,0,6,neve)
  }
}
