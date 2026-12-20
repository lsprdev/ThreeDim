// Letreiros e desenho de leitura em pixels de entrega. As palavras seguem os tempos da tomada.
import {g,t,grupo,alpha,rect,circ,linha,curva,grad,radial,mais,texto,letreiro,logo,sinal,
        W,V,S,B,PI,sin,cos,suavizar,lim,mix,marcaCanal,tracos,brilho} from './pulso.mjs'

export const cx=505, gelo='#E5EEF1', prata='#ADC3D1', aco='#546775', frio='#80D1EF',
             cobre='#FF934F', verde='#93E6C8', sombra='#0A1015'
export const e=(a,b,x=t)=>suavizar(a,b,x), sai=(a,b,x=t)=>1-(1-lim((x-a)/(b-a)))**4
export const vai=(a,b,x,y,v=t)=>mix(x,y,e(a,b,v))
export const pulso=(a,d=.115,x=t)=>Math.exp(-(((x-a)/d)**2))
export const fr=z=>z-Math.floor(z), rn=z=>fr(25349.1*sin(675.13*z+1.193))
export const mono=(s,x,y,h=31,c=gelo)=>texto(s,x,y,h,c,'Mono',400)
export function sprint(s,x,y,w,h,c=W,traco=0){
  g.save()
  g.font='400 160px Sprint'
  const m=g.measureText(s)
  const r=(m.actualBoundingBoxLeft+m.actualBoundingBoxRight)/(m.actualBoundingBoxAscent+m.actualBoundingBoxDescent)
  letreiro(s,x,y,Math.min(w,h*r*1.06),Math.min(h,w/r*1.32),c,traco)
  g.restore()
}
export function fundo(){
  const a=90*sin(.94*t),b=80*cos(.61*t)
  rect(0,0,1080,1920,radial(516+a,688+b,969,'#243D49','#182733','#10171C','#090D11'))
  alpha(.24,()=>{
    for(let i=0;i<28;i++)for(let j=0;j<32;j++)
      rect(3+i*40,10+40*j,2.2,2.2,'#8195A1')
    for(let i=0;i<8;i++)for(let j=0;j<7;j++)
      mais(44+160*i,250+160*j,5,aco,1.6)
  })
  for(let i=0;i<=46;i++)for(const j of [-1,1]){
    const x=cx+j*477,y=324+i*16.5
    linha(x,y,x-j*(i%5?6:13),y,i%5?'#31404B':'#687985',1.65)
  }
}
export function marca(){
  rect(0,0,1080,308,grad(0,114,0,308,B,B+'E2',B+'00'))
  logo(144,181,117)
  texto(marcaCanal,784,184,27,'#D9E4E8','Grotesk',400)
}
export function mira(x,y,w,h=w,c=V,l=22,espessura=4){
  for(const i of [-1,1])for(const j of [-1,1]){
    const a=x+i*w/2,b=y+j*h/2
    linha(a,b,a-i*l,b,c,espessura)
    linha(a,b,a,b-j*l,c,espessura)
  }
}
export function seta(x,y,a,b,c=V,l=5,r=16){
  const h=Math.hypot(a-x,b-y)
  if(h<2)return
  r=Math.min(h*.4,r)
  grupo(x,y,1,Math.atan2(b-y,a-x),()=>{
    linha(0,0,h-r,0,c,l)
    curva('M'+h+' 0 l'+(-r*1.58)+' '+r*.65+' l'+r*.32+' '+(-r*.65)+' l'+(-r*.32)+' '+(-r*.65)+' Z',c)
  })
}
export function faixa(s,x,y,c=V,h=36){
  const w=28+s.length*h*.61
  grupo(x,y,1,0,()=>{
    rect(-w/2,-h*.77,w,h*1.54,c)
    mono(s,0,-1,h,sombra)
  })
}
export function titulo(s,y=322,h=35,c=prata){
  mono(s,cx,y,h,c)
  const a=s.length*h*.3+24
  for(const i of [-1,1]){
    linha(cx+i*a,y,cx+i*(a+41),y,aco,2)
    circ(cx+i*a,y,3.4,V)
  }
}
export function ligar(s,p,x,y,c=V,h=35){
  const [a,b]=p
  const k=(a>x?1:-1),w=28+s.length*h*.61, ponta=x+k*w/2
  const cx1=ponta+k*21
  g.save()
  g.shadowColor='#080C13'
  g.shadowBlur=6*g.canvas.width/1080
  linha(ponta,y,cx1,y,c,2.9)
  linha(cx1,y,a,b,c,2.9)
  circ(a,b,8,sombra,c,3)
  circ(a,b,3,c)
  g.restore()
  faixa(s,x,y,c,h)
}
export function trajetoria(x,y,a,b,p=1,c=V){
  alpha(p,()=>{
    tracos([12,10],-t*46,()=>linha(x,y,a,b,c,3))
    sinal(a,b,6,c)
  })
}
export function impacto(x,y,inicio,r,c=V){
  const p=e(inicio,inicio+.36),u=sai(inicio,inicio+.32)
  if(t<inicio||p>=1)return
  alpha(1-p,()=>{
    for(let i=0;i<12;i++){
      const a=i*PI/6+.24,z=r*(.86+u*(.27+rn(i)*.42)),q=z+.36*r*(1-p)
      linha(x+z*cos(a),y+z*sin(a),x+q*cos(a),y+q*sin(a),c,i%2?3:5)
    }
  })
}
function pequena(s,y,tam,limite,cor){
  g.font='700 '+tam+'px Grotesk'
  const w=g.measureText(s).width
  texto(s,0,y,tam*Math.min(limite/w,1),cor)
}
export function legenda(d){
  const i=d.cfg.legendas.findLastIndex(x=>x[0]<=t+.0005)
  const [a,b,s]=d.cfg.legendas[i], [l1,l2]=s.split('\n')
  const n=l2?l1.replace(/450/g,'four hundred and fifty').split(' ').length:0
  const foco=Math.min(d.falas[i][n]??a,a+.71*(b-a))
  const u=1-sai(a,Math.min(a+.212,b)),j=i%2?1:-1
  const forte=[0,1,2,4,5,6,7,8,10,12,13,14,17,18,19,24,25,26,27,29,30,31,32,34,35,36,37,39,41,44,45,46,48].includes(i)
  const acento=[0,1,2,4,6,8,12,13,17,19,24,25,27,29,34,35,36,39,41,44,45,46,48].includes(i)
  const cor=i===31||i===32?cobre:acento?V:W
  const ataque=pulso(foco+.047,.095)
  const fim=l2||l1
  const yy=l2?52:0
  const h=i===36?171:l2?119:127
  rect(0,1075,1080,465,grad(0,1075,0,1437,B+'00',B+'DF',B,B))
  rect(0,1538,1080,382,B)
  grupo(cx+22*j*u,1342+19*u,1,forte?-.033:-.008,()=>{
    if(l2)pequena(l1,-83,75,785,gelo)
    if(forte){
      if(acento&&t<foco+.22)alpha(.39*(1-e(foco,foco+.2)),()=>{
        sprint(fim.toUpperCase(),-j*12,yy+14,788,h,cor,2)
      })
      grupo(-19*j*u,yy,1+.032*ataque,0,()=>sprint(fim.toUpperCase(),0,0,787,h,cor))
    }else pequena(fim,yy,89,781,W)
    if([2,17,27,34,35,36,48].includes(i))mira(0,yy,845,h+42,cor,19+10*ataque,3.1)
  })
}
