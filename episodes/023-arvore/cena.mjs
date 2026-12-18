import {t,grupo,alpha,rect,grad,linha,circ,curva,V,W,B,sin} from './pulso.mjs'
import {e,solta,bat,cx,fundo,alvo,mono,pista,palavra,marca,legenda,neve,prata} from './arte.mjs'
import {inicializar,quadro} from './modelo.mjs'
import {festa,flash,luzes,mirar,ouro,menta} from './luz.mjs'

import {instrumentos,simulacao} from './laboratorio.mjs'
import {regresso,postal,parceiros,ouroQuente,contagem,fio,desafio} from './cartao.mjs'
export async function preparar(d){await inicializar(d)}
export function cena(chave,d){
  fundo(cx+42*sin(t*.79),650)
  if(chave==='capa')return capa()
  if(t<11.89)abertura()
  else if(t<19.63)postal()
  else if(t<23.29)parceiros()
  else if(t<28.35)ouroQuente()
  else if(t<33.54)contagem()
  else if(t<37.83)fio()
  else if(t<40.48)desafio()
  else if(t<63.57)instrumentos()
  else if(t<85.68)simulacao()
  else regresso()
  marca()
  legenda(d)
}
function capa(){
  festa()
  const p=quadro({y:688,ppm:84.7,rx:-.125,ry:.19,rz:-.128})
  luzes(p,{multicor:true})
  marca()
  rect(0,1100,1080,820,grad(0,1100,0,1360,B+'00',B,B))
  grupo(cx,1321,1,-.053,()=>{
    palavra('WHICH PART',0,-78,806,113,W)
    grupo(0,99,1,0,()=>{
      curva('M-411 -102 H453 L411 102 H-453 Z',V)
      palavra('IS REAL?',0,0,752,148,B)
    })
  })
}
function abertura(){
  festa(1-.68*e(5.39,5.85))
  if(t<5.56){
    const abre=solta(0,1.33),va=e(1.43,2.66),pula=bat(4.47,.184)
    const p=quadro({y:724-60*va,ppm:83+12*(1-abre)-10*va+2*pula,
      rx:-.13-.37*(1-abre)+.12*va,ry:.75-.45*abre-.56*va+.07*(t-2.65),rz:-.11+.035*t})
    luzes(p,{multicor:true,br:1-.65*bat(2.91,.2),estrelaK:1})
    flash(...p.c[0],.28,ouro,.21,.23)
    if(t>2.52){
      for(let j=0;j<3;j++){
        const tempo=2.64+.8*j
        const ativo=t>=tempo && (j===2||t<tempo+.8)
        const k=solta(tempo,tempo+.23)
        alpha(k,()=>{
          const x=cx+(j-1)*270
          const c=ativo?V:prata
          grupo(x,1118,1+.09*bat(tempo+.12),0,()=>{
            mono(['TREE','LIGHTS','BOTH'][j],0,0,41,c)
            if(ativo)alvo(0,0,222,64,V,14)
          })
        })
      }
    }
  }else if(t<8.23){
    const k=solta(5.56,6.31),v=e(6.41,7.68)
    const p=quadro({y:667,ppm:73+4*k,rx:-.01-v*.29,ry:-.04+1.17*v,rz:.08-.29*v})
    luzes(p,{multicor:true,br:1-k})
    flash(cx,635,5.59,menta,.44)
    alpha(k,()=>{
      if(t<6.44){
        pista('THE TREE',cx,1136,neve,35)
        sinalCorreto(cx+175,1130)
      }else pista('MOLECULAR MODEL',cx,1137,menta,29)
    })
  }else{
    const k=solta(8.23,9.15),v=e(9.76,10.04),w=e(11.15,11.89)
    const escala=88+89*k-93*w
    const p=quadro({x:cx-93*k,y:658+48*w,ppm:escala,foco:[0,(4.586-(218+152*w)/escala)*k],
      rx:-.28+.19*k,ry:1.14-.89*k-.31*w,rz:-.21+.24*k})
    luzes(p,{multicor:true,br:e(8.23,8.82)*(1-w),a:'A',b:'B',k:v})
    flash(...p.c[0],9.17,ouro,.48)
    alpha(k*(1-w),()=>{
      const [x,y]=p.c[0]
      mirar(x,y,90+23*(1-v),v>.5?ouro:neve)
      duvida(x,y,v)
      rect(cx-179,1087,358,60,'#0A151CF4',null,0,8)
      mono('OUR ANIMATION',cx,1117,29,neve)
    })
  }
}
function sinalCorreto(x,y){
  grupo(x,y,solta(5.58,5.91),0,()=>{
    linha(-14,0,-4,12,V,6)
    linha(-4,12,19,-11,V,6)
  })
}
function duvida(x,y,v){
  const c=v<.5?ouro:neve
  linha(x+124,y-40,691,y-40,c,2.8)
  circ(691,y-40,6,c)
  palavra('?',780,y-40,92,130,c)
}
