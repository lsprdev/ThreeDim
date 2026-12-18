import {t,grupo,alpha,rect,grad,linha,circ,curva,recortar,V,W,sin,cos,PI,lim,mix,tracos,sinal,brilho,arco} from './pulso.mjs'
import {e,bat,m,fr,rnd,cx,mono,pista,seta,neve,prata,frio,aco} from './arte.mjs'
import {quadro} from './modelo.mjs'
import {paisagem,nuvem} from './vale.mjs'
import {espaco} from './efeitos.mjs'

function corteAgua(altura){
  const y=altura
  grupo(0,y,1,0,()=>{
    rect(0,0,1080,383,grad(0,0,0,353,'#205C75','#0D293F','#101921'))
    for(let i=0;i<134;i++){
      const a=rnd(i+130),w=7+rnd(12*i)*108
      const x=1200*fr(rnd(i+2)*.94+t*(.011+.026*a))-120
      alpha(.15+.20*sin(t*.84+i),()=>linha(x,a*225,x+w,a*225,frio,rnd(15*i)*2+.6))
    }
    linha(0,0,1080,0,frio,4)
    for(let j=0;j<60;j++)alpha(rnd(j+26)*.64,()=>{
      const l=7+rnd(j+31)*35, y=rnd(j+177)*87
      const x=cx+sin(j*14+t)*(41+y*1.27)
      linha(x-l,y,x+l,y,frio,1.5+rnd(j)*3)
    })
  })
}
function lavoura(y){
  grupo(0,y,1,0,()=>{
    let d='M-4 323'
    for(let j=0;j<=120;j++)d+=' L'+j*9+' '+((rnd(j+13)-.5)*22+sin(j)*7)
    const p=new Path2D(d+' L1081 370 Z')
    curva(p,grad(0,0,0,301,'#87643F','#352D24','#1A2224'),'#C3AC71',4)
    recortar(p,()=>{
      for(let j=0;j<400;j++){
        const r=rnd(22*j)
        rect(rnd(j*3+13)*1080,200*rnd(j+737),r*8+2,r*4+1,j%2?'#161A1A76':'#FFEECA47',null,0,2)
      }
      curva(new Path2D(d),null,'#A59048',23)
    })
    for(let i=0;i<160;i++){
      const x=rnd(i*8+24)*1080,h=4+rnd(i+242)*26
      linha(x,4,x+4+sin(t*3+i)*3,-h,'#DCB979',1+2*rnd(i+53))
    }
  })
}
function rastro(a,b,u,c,raio=8,cauda=.179){
  if(u<0||u>1.32)return
  const p=lim(u),q=lim(u-cauda)
  const x=u=>mix(a[0],b[0],u),y=u=>mix(a[1],b[1],u)
  if(q===p)return
  const cor=grad(x(q),y(q),x(p),y(p),c+'00',c+'E9',c)
  linha(x(q),y(q),x(p),y(p),cor,raio*.57)
  sinal(x(p),y(p),raio,c)
}
// Com terra irregular, parte da energia volta ao emissor. Na água lisa, a
// direção da reflexão é simétrica, afastando a maior parte do sinal.
function propagacao(agua,pulso){
  const t0=agua?68.47:57.86
  const k=e(t0,t0+.66),a=t-t0
  const x=agua?239:252,y=agua?501:502
  const tx=agua?534:636,ty=942
  const xx=tx+(tx-x),yy=y
  const p=quadro({x,y:y-23+23*k,ppm:agua?48:51,yaw:.093,alt:.031,roll:0,
    rot:[-.29,0,PI+Math.atan2(tx-x,ty-y)]})
  if(agua)corteAgua(ty)
  else lavoura(ty)
  const inicio=agua?.23:.64
  const saida=e(inicio,inicio+.34,a), entrada=e(inicio+.85,inicio+1.15,a)
  const base=[tx,ty], topo=p.centro
  if(!agua){
    nuvem(518+49*sin(t*1.33),693,929,201,.97)
    nuvem(222+62*cos(t),642,684,169,.84)
  }
  alpha(saida,()=>{
    pulso(...topo,...base,(a-inicio)*.76,frio,111)
    linha(...topo,...base,'#A4D6F9B3',2)
    for(let i=0;i<3;i++)rastro(topo,base,(a-inicio-i*.53)/.83,frio,8,.21)
  })
  if(entrada>0){
    alpha(entrada,()=>{
      if(agua){
        const q=e(1.03,2.27,a)
        const fin=[mix(tx,xx,q),mix(ty,yy,q)]
        linha(...base,...fin,frio,3)
        if(q>.06)seta(mix(tx,xx,q-.063),mix(ty,yy,q-.063),...fin,frio,3,17)
        for(let i=0;i<3;i++)rastro(base,[xx,yy],(a-1.06-.45*i)/1.04,frio,9,.30)
        tracos([9,12],0,()=>linha(tx,ty,tx,630,prata,1.5))
        arco(tx,ty,104,-2.15,-PI/2,W,3)
        arco(tx,ty,104,-PI/2,-.99,W,3)
        alpha(.37,()=>tracos([6,14],-t*42,()=>linha(...base,...topo,prata,2)))
      }else{
        for(let j=0;j<12;j++){
          const p0=[tx+(rnd(j+6)-.5)*88,ty-11]
          const pt=[tx+421*cos(-.34-j*.23),ty+343*sin(-.34-j*.23)]
          const z=fr((a-1.49)*1.05-.40*rnd(6*j))
          alpha(.64*sin(z*PI),()=>rastro(p0,pt,z,neve,4,.17))
        }
        for(let j=0;j<4;j++){
          const p0=[tx+15*(j-2),ty-4]
          const b=[x-58+j*32,y+110-j*26]
          const u=(a-1.51-j*.123)/.92
          alpha(.62,()=>tracos([7,10],-t*43,()=>linha(...p0,...b,V,1.45)))
          for(let k=0;k<2;k++)rastro(p0,b,u-k*.54,V,6.4,.134)
          brilho(...b,57,V,.59*(bat(1,.12,u)+bat(1.54,.12,u)))
        }
      }
      brilho(tx,ty,130,frio,.61+.26*cos(10*t))
      sinal(tx,ty,11,frio)
    })
  }
  pista(agua?'SMOOTH WATER':a<2.08?'RADAR PULSE':'RETURNING ECHOES',cx,298,neve,29)
  if(!agua)mono('ROUGH GROUND',cx,1078,26,neve)
}
function receber(){
  const u=e(61.19,61.95),a=t-61.12
  pista('RETURNING ECHOES',cx,299,neve)
  for(const [x,big] of [[273,false],[747,true]]){
    const l=big?191:86,h=big?136:60
    const p=quadro({x,y:546,roll:0,yaw:.034,alt:.09,ppm:l/3.13,rot:[-.23,0,PI]})
    mono(big?'LARGER':'SMALLER',x,394,30,big?V:prata)
    const cor=big?V:frio
    for(let i=-3;i<=3;i++){
      const xx=x+i*52
      const j=big||Math.abs(i)<2
      const up=j?559+h*(i/3)**2*.38:400
      const start=[xx,1010],end=[xx,up]
      alpha(.44,()=>tracos([4,14],t*45,()=>linha(...start,...end,j?cor:prata,1.3)))
      const dt=(1010-up)/452
      for(let k=0;k<4;k++){
        const z=(a-.07-.067*Math.abs(i)-k*.717)/dt
        alpha(!j&&z>.74?.36:.96,()=>rastro(start,end,z,j?cor:prata,6.6,.17))
        if(j&&z>.90&&z<1.33){
          const q=bat(1,.137,z)
          brilho(xx,up,41,cor,q*.79)
          alpha(q,()=>circ(xx,up,8.5,cor))
          rastro(end,p.topo,(z-1)*3.4,neve,3,.28)
        }
      }
    }
    alpha(u,()=>{
      for(let j=-3;j<=3;j++){
        const h=7+e(61.8,62.57)*(big?60:17)*(.34+.61*Math.abs(sin(6.2*t+j*.55)))
        rect(x-9+23*j,1112-h,17,h,cor,null,0,4)
      }
    })
  }
  linha(cx,410,cx,1111,aco,1.5)
}

function reconstruir(){
  const v=e(64.83,67.87),k=e(64.84,66.74),r=e(66.74,68.47)
  const w=851,h=427+201*r,y=822-75*r
  const f=.97+.15*k
  pista('RADAR IMAGE',cx,301,neve)
  alpha(1-r,()=>{
    const xa=104,xb=913,ym=468
    linha(xa,ym,xb,ym,aco,2)
    for(let j=0;j<147;j++){
      const u=j/147
      const a=3+Math.abs(sin(j*.61+11*t))*(.26+.73*ruidoLento(j,t))*mix(18,77,k)*sin(u*PI)
      const c=grad(0,ym-a,0,ym+a,V,neve,V)
      linha(xa+806*u,ym-a,xa+806*u,ym+a,c,3)
    }
  })
  paisagem({x:cx,y,w,h,s:f,radar:1,limite:.5+w*(v-.5)/(1440*f),desenhar:false,medir:true})
  const b=cx+w*(v-.5)
  for(let j=0;j<90;j++){
    const u=fr(j*.33+t*(.38+rnd(j+34)))
    const xx=mix(86+846*rnd(j),b,u), yy=mix(474,y-h*.5,u)
    alpha(k*(1-r)*sin(u*PI),()=>circ(xx,yy,1+2*rnd(j*3+9),V))
  }
  if(b>cx-w/2&&b<cx+w/2){
    rect(b-65,y-h/2,65,h,grad(b-65,y,b,y,V+'00',V+'4D'))
    linha(b,y-h/2,b,y+h/2,V,4)
    for(let j=0;j<111;j++)alpha(rnd(j*39+4),()=>rect(b-54*fr(rnd(j)+t*1.4),y-h/2+h*rnd(j*37),4,4,neve))
  }
  mono('SIMULATION',cx,1133,27,prata)
}
function ruidoLento(j,a){return .5+.29*sin(j*.45-a*10.5)+.21*cos(j*.25+5*a)}
function pixel(){
  const u=e(71.29,72.78)
  pista('WEAK RETURN',cx,312,neve,30)
  const y=608
  paisagem({x:cx,y,w:814,h:457,s:1.14,radar:1,pixel:true,medir:true})
  const [x0,y0]=[cx-132*1.14,y+111*1.14]
  const yy=973
  for(const k of [-1,1])linha(x0+36*k,y0+36,cx+k*75,yy-75,frio,2)
  rect(cx-75,yy-75,150,150,'#10161A',frio,3,5)
  for(let i=0;i<10;i++)for(let j=0;j<10;j++){
    const k=Math.round(mix(93+118*rnd(j+17*i),5+12*rnd(i+17*j),u))
    rect(cx-71+i*14.2,yy-71+14.2*j,14.1,14.1,`rgb(${k},${k},${k+2})`)
  }
  mono('WATER',cx,1110,29,frio)
}
export function radar(pulso){
  if(t<61.12)propagacao(false,pulso)
  else if(t<64.8)receber()
  else if(t<68.47)reconstruir()
  else if(t<71.26)propagacao(true,pulso)
  else pixel()
}

export function final(){
  const v=e(82.72,84.44), k=e(83.86,86.36)
  espaco({h:760+256*k,rot:.07*t-6,r:.186-.35*k,sol:.78})
  const p=quadro({ppm:52+83*k,roll:.31-.56*k,x:835-318*k,y:515+156*k,yaw:-.23-.10*k,
    alt:.18+.27*k,rot:[-.27*(1-k),0,2.21*(1-k)],onda:m(85.39,86.46,-.16,1.44)})
  const x=511-91*v,y=699+68*v
  if(t<84.78){
    alpha(1-e(84.03,84.62),()=>{
      const w=866-570*v,h=700-489*v
      paisagem({x,y,w,h,s:1.27-.91*v,dy:43*(1-v),coberto:e(82.74,83.8),
        inundacao:1,destaque:1-e(82.9,83.7),medir:true})
      alpha(1-e(83.14,83.59),()=>pista('FLOOD SIMULATION',cx,313,neve))
      alpha(e(83.7,84.17),()=>{
        tracos([10,13],-t*43,()=>linha(...p.centro,x+122,y-h/2,frio,3))
        sinal(x,y,8,V)
      })
    })
  }
  alpha(e(84.13,84.92),()=>nuvem(686+79*sin(.85*t),826+222*k,751,141,.78))
}
