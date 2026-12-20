// Pulso. Mesmas escalas da assinatura 9:16, com o cobre da prensa e a faixa da ação.
import {g,t,grupo,alpha,rect,circ,linha,curva,grad,radial,mais,texto,letreiro,logo,sinal,W,V,S,B,PI,sin,suavizar,lim,mix,marcaCanal} from './pulso.mjs'

export const cx=511, neve='#E1EAED', prata='#9FB1BD', aco='#556572', frio='#A1D5EC', morno='#FF924F', verde='#77E3BD', ouro='#FBCE85'
export const fr=z=>z-Math.floor(z), rnd=z=>fr(46354.37*sin(461.58*z+198.3))
export const e=(a,b,x=t)=>suavizar(a,b,x), solta=(a,b,x=t)=>1-(1-lim((x-a)/(b-a)))**4
export const m=(a,b,inicio,fim,x=t)=>mix(inicio,fim,e(a,b,x))
export const bat=(a,h=.104,x=t)=>Math.exp(-(((x-a)/h)**2))
export const mono=(s,x,y,h=30,c=S)=>texto(s,x,y,h,c,'Mono',400)

export function alvo(x,y,w,h,c=V,l=22){
  for(const i of [-1,1]) for(const j of [-1,1]){
    const a=x+w*i/2,b=y+h*j/2
    linha(a,b,a-i*l,b,c,3)
    linha(a,b,a,b-j*l,c,3)
  }
}
export function seta(x,y,xf,yf,c=V,l=6,r=20){
  const h=Math.hypot(xf-x,yf-y)
  if(h<3)return
  r=Math.min(h*.5,r)
  grupo(x,y,1,Math.atan2(yf-y,xf-x),()=>{
    linha(0,0,h-r,0,c,l)
    curva(`M${h} 0 l${-r*1.48} ${r*.66} l${r*.31} ${-r*.66} l${-r*.31} ${-r*.66} Z`,c)
  })
}
export function palavra(s,x,y,w,h,c=W,linha=0){
  if(h<=1||w<1)return
  g.save()
  g.font='400 160px Sprint'
  if(s.includes('$')){
    // Sprint não tem o cifrão. Incline o glifo da Grotesk na direção dos algarismos.
    const [a,b]=s.split('$'),wa=g.measureText(a).width,wb=g.measureText(b).width
    const altura=Math.min(h,w*133/(wa+wb+108)), l=altura/133
    grupo(x-(wa+wb+108)*l/2,y,l,0,()=>{
      if(a)letreiro(a,wa/2,0,wa,133,c,linha)
      grupo(wa+51,1,1,0,()=>{
        g.transform(1,0,-.2,1,0,0)
        g.font='700 177px Grotesk'
        g.textAlign='center'
        g.textBaseline='alphabetic'
        const m=g.measureText('$'),dy=(m.actualBoundingBoxAscent-m.actualBoundingBoxDescent)*.5
        g.strokeStyle=c;g.lineWidth=linha||5.4
        g.strokeText('$',0,dy,101)
        if(!linha){g.fillStyle=c;g.fillText('$',0,dy,101)}
      })
      if(b)letreiro(b,wa+108+wb/2,0,wb,133,c,linha)
    })
    g.restore()
    return
  }
  const med=g.measureText(s)
  const razao=(med.actualBoundingBoxLeft+med.actualBoundingBoxRight)/(med.actualBoundingBoxAscent+med.actualBoundingBoxDescent)
  letreiro(s,x,y,Math.min(w,h*razao*1.08),Math.min(h,w/razao*1.30),c,linha)
  g.restore()
}
export function pista(s,x,y,c=neve,h=28){
  const l=s.length*h*.303+21
  mono(s,x,y,h,c)
  for(const k of [-1,1]){
    linha(x+l*k,y,x+(l+33)*k,y,aco,2)
    circ(x+l*k,y,3.4,V)
  }
}
export function fundo(x=cx,y=686){
  rect(0,0,1080,1920,radial(x,y,945,'#213A42','#13242A','#0D1418','#090C0E'))
  alpha(.155,()=>{
    for(let i=0;i<29;i++)for(let j=0;j<36;j++)
      rect(12+i*38,14+j*38,2.4,2.4,prata)
  })
  alpha(.68,()=>{
    for(const x of [78,944])for(const y of [289,1116])mais(x,y,11,aco,1.8)
    for(let i=0;i<=48;i++){
      const y=329+i*15.6
      for(const x of [35,989])linha(x,y,x+(i%6?4:11),y,i%6?'#344048':aco,1.25)
    }
  })
  for(let j=0;j<41;j++){
    const x=48+rnd(j*3+6)*920, y=214+fr(rnd(j-3)-t*(.003+.011*rnd(j+4)))*987
    alpha(.23*rnd(52+j),()=>circ(x,y,1.48+.77*rnd(j*7),neve))
  }
}
export function marca(){
  rect(0,0,1080,270,grad(0,135,0,270,B,B+'EC',B+'00'))
  logo(148,182,116)
  texto(marcaCanal,785,183,27,'#E0E5E8','Grotesk',400)
}
export function legenda(d){
  const i=d.cfg.legendas.findLastIndex(x=>x[0]<=t+.0001)
  const [a,b,s]=d.cfg.legendas[i], [l1,l2]=s.toUpperCase().split('\n')
  const j=l2?l1.split(' ').length+(l1.includes('3.1')?2:0):0
  const foco=Math.min(d.falas[i][j]??a,a+.73*(b-a))
  const u=1-solta(a,Math.min(a+.23,b)),dir=i%2?1:-1
  const forte=[0,1,2,3,4,5,7,9,11,13,16,17,18,19,21,22,23,24,25,27,29,31,32,33,35,37,39,40,41,42,44,45,46,47,49,50].includes(i)
  const enfase=[1,4,9,13,16,19,23,27,31,32,35,39,45,47,50].includes(i)
  const onda=[0,2,7,11,15,18,22,26,29,36,41,44,48].includes(i)
  const escala=1+.034*bat(foco+.055,.099)
  const h=forte?(l2?136:135):107
  const cor=[3,40].includes(i)?morno:enfase?V:W
  rect(0,1086,1080,530,grad(0,1086,0,1616,B+'00',B+'FA',B,B))
  rect(0,1615,1080,305,B)
  grupo(cx+28*dir*u,1342+23*u,1,(forte?-.048:-.017)+u*dir*.021,()=>{
    const frente=l2||l1, yy=l2?56:0, xx=-dir*29*u
    if(l2)palavra(l1,0,-86,781,81,neve)
    const k=solta(foco-.08,foco+.15)
    if((forte||onda)&&t<foco+.25){
      alpha(.20*(1-e(foco,foco+.22)),()=>{
        for(let j=1;j<3;j++){
          palavra(frente,xx-dir*9*j,yy+13*j,795,h,prata,1.7)
        }
      })
    }
    grupo(xx,yy,escala,0,()=>palavra(frente,0,0,797,h,cor))
    const w=Math.min(320,65+frente.length*15.7)
    const p=yy+Math.min(89,h/2+21)
    if([4,16,21,27,32,39,45,50].includes(i))alvo(0,yy,847,h+24,V,15+k*13)
    else if(onda){
      const pa=new Path2D()
      for(let j=0;j<=50;j++){
        const x=-w+2*w*(j/50)*(.07+.93*k)
        const y=p+6.8*sin((x/w)*PI*1.7-6*t)*sin(j/50*PI)
        if(!j)pa.moveTo(x,y)
        else pa.lineTo(x,y)
      }
      curva(pa,null,V,4.6)
    }else if(i===24){
      seta(-w,p,-w+w*(.39+1.61*k),p,V,5.7,18)
    }else if(forte||i%3===0){
      const ex=w*(.12+.88*k)
      linha(-w,p,ex,p-2,V,5)
      if(k<1||t<foco+.30)sinal(ex,p-2,5,V)
    }
  })
  if(d.campanha)texto(d.campanha,cx,1568,26,S)
}
