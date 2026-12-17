// Elementos do diagrama de A e da montagem tipográfica de B reutilizados em D.
import {g,t,PI,TAU,V,W,S,B,sin,cos,max,mix,pop,sino,grupo,alpha,box,circ,
        arc,line,path,dash,mono,fonte} from './desenho.mjs'

function mira(x,y,r,fase=0){
  grupo(x,y,1,fase,()=>{
    for(let i=0;i<4;i++) {
      const a=i*PI/2
      arc(0,0,r,a+.12,a+1.12,'#676E73',1.8)
      arc(0,0,r,a+1.22,a+1.267,V,4)
    }
    for(let i=0;i<80;i++){
      const a=TAU*i/80
      line((r-14)*cos(a),(r-14)*sin(a),(r-(i%5===0?4:10))*cos(a),(r-(i%5===0?4:10))*sin(a),'#767F84',2)
    }
  })
}
function cota(p,xc,yc,x,y,str,al='left'){
  alpha(p*3,()=>{
    const d=al==='left'?1:-1
    const a=mix(xc,x,p),b=mix(yc,y,p)
    circ(xc,yc,7,V)
    circ(xc,yc,17,null,V+'B0',2)
    path(`M${xc} ${yc} L${a} ${b} l${d*p*57} 0`,null,V,3)
    alpha((p-.4)*2,()=>{
      const w=str.length*21+28
      box(x+d*60-(d<0?w:0),y-26,w,52,B,null,0,5)
      mono(str,x+d*74,y,35,V,al)
    })
  })
}
function base(x,y,w){
  dash([6,11],()=>line(x-w/2,y,x+w/2,y,'#858B91A0',2))
  line(x-w/2,y-14,x-w/2,y+14,S,3)
  line(x+w/2,y-14,x+w/2,y+14,S,3)
}

const cheios=[0,.85,1.67,2.27,3.23,3.68,4.03,5.53,6.45,7.3,8.1,8.55,9.45,10.55,11.33,12.19,13.14,13.59,14.23,15.57,16.53,17.04]
const pulso=()=>cheios.reduce((m,k)=>max(m,sino(k,.103)),0)

function palavra(str,x,y,w,h,cor,{borda=0,giro=0,espelho=false,fon='Sprint'}={}){
  if(w<1 || h<.45)return
  grupo(x,y,1,giro,()=>{
    fonte(150,fon)
    g.textAlign='center'
    g.textBaseline='alphabetic'
    const m=g.measureText(str)
    const tw=m.actualBoundingBoxLeft+m.actualBoundingBoxRight
    const th=m.actualBoundingBoxAscent+m.actualBoundingBoxDescent
    g.scale(w/tw,h/th*(espelho?-1:1))
    g.translate((m.actualBoundingBoxLeft-m.actualBoundingBoxRight)*.5,
      (m.actualBoundingBoxAscent-m.actualBoundingBoxDescent)*.5)
    if(borda){
      g.lineWidth=borda*th/h
      g.strokeStyle=cor
      g.strokeText(str,0,0)
    }else{
      g.fillStyle=cor
      g.fillText(str,0,0)
    }
  })
}
function corta(x,y,w,h,fn){
  g.save()
  g.beginPath()
  g.rect(x,y,w,h)
  g.clip()
  fn()
  g.restore()
}
function entrada(str,x,y,w,h,c,ini,z=t){
  const p=pop(ini,ini+.30,z)
  palavra(str,x+72*(1-p),y,w*(.89+.11*p),h*(.72+.28*p),c)
}

export {mira,cota,base,pulso,palavra,corta,entrada}
