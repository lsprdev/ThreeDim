// Sonho natalino e leitura do modelo. O brilho segue os pesos calculados em molecula.py.
import {g,t,grupo,alpha,grad,radial,rect,arco,circ,linha,curva,brilho,lim,mix,cos,sin,PI,W} from './pulso.mjs'
import {cx,fr,rnd,neve,e,bat} from './arte.mjs'
import {mol} from './modelo.mjs'
export const ouro='#FFC66B',gelo='#80E5FF',fita='#FF6B6B',menta='#68F5CC'
export function estrela(x,y,r,c=ouro,ang=0){
  if(r<1)return
  grupo(x,y,r/90,ang,()=>{
    brilho(0,0,165,c,.28)
    brilho(0,0,94,c,.54)
    for(let i=0;i<8;i++){
      grupo(0,0,i%2?.54:1,i*PI/4,()=>{
        curva('M-19 0 Q-3 -11 0 -88 Q5 -9 15 0 Z',grad(0,-88,0,0,c+'5C',c,'#FFFFEA'))
        curva('M-3 0 L0 -110 L2 0 Z','#FFF9BC')
      })
    }
    circ(0,0,23,radial(0,0,23,'#FFFFFF','#FFFAE4F0',c+'00'))
    circ(0,0,10,'#FFFEEE')
  })
}
export function festa(a=1){
  alpha(a,()=>{
    g.save()
    g.globalCompositeOperation='screen'
    brilho(cx,612,551,'#147D6F',.36)
    for(let i=0;i<35;i++){
      const k=rnd(i*.23),x=(i%2?783:-9)+rnd(i*7+2)*284+16*sin(.43*t+i)
      const y=224+fr(rnd(-i*.741)-t*(.012+.008*k))*981
      const r=7+k*k*61
      const cor=[ouro,menta,'#FDA774',fita][i%4]
      alpha((.13+.042*cos(t*3+i))*sin(PI*(y-224)/981),()=>{
        circ(x,y,r*1.32,radial(x,y,r*1.32,cor+'66',cor+'A4',cor+'00'))
        circ(x,y,r*.81,null,cor+'33',2.5)
      })
    }
    for(let j=0;j<48;j++){
      const b=fr(t*(.036+.021*rnd(j*.1))+rnd(45+j))
      const x=rnd(28*j)*984+31+11*cos(j+1.27*t), y=203+b*983
      const c=j%2?ouro:neve
      alpha((.25+.51*rnd(j))*sin(b*PI),()=>{
        if(!(j%9))estrela(x,y,8+3*sin(j+3*t),c,t*.49+j)
        else circ(x,y,.73+2.08*rnd(j),c)
      })
    }
    g.restore()
  })
}
export function flash(x,y,tempo,cor=ouro,k=.4,d=.15){
  alpha(bat(tempo,d)*k,()=>{
    brilho(x,y,664,cor,.48)
    brilho(x,y,318,cor,.5)
    grupo(x,y,1,-.025,()=>rect(-730,-3,1460,6,grad(-730,0,730,0,cor+'00',cor+'5D',W,cor+'5D',cor+'00')))
  })
}
export function halo(x,y,r,c,valor=1){
  alpha(valor,()=>{
    circ(x,y,r*3.7,radial(x,y,r*3.7,c+'F6',c+'7B',c+'2D',c+'0B',c+'00'))
    circ(x,y,r*1.23,radial(x,y,r*1.23,'#FFFEFA',c,c+'8C',c+'00'))
    circ(x,y,r*.27,'#FFFCEE')
  })
}
export function pesoRelativo(estado,n){
  const p=mol.estados[estado].prob
  return p[n]/Math.max(...p)
}
export function luzes(p,{a='A',b=a,k=0,br=1,color=1,estrelaVisivel=true,multicor=false,estrelaK=1}={}){
  if(br<=.001)return
  g.save()
  g.globalCompositeOperation='screen'
  for(let i=0;i<p.c.length;i++){
    const [x,y]=p.c[i],peso=mix(pesoRelativo(a,i),pesoRelativo(b,i),k)
    if(peso<.0001)continue
    const [u,v]=mol.c[i]
    const cor=i===0?ouro:multicor?['#04F495','#FF2136','#FFB334','#15DDFB'][(Math.round((5-v)*2)+Math.round(Math.abs(u)*1.1547))%4]:a==='A'?ouro:a==='B'?gelo:a==='C'?menta:fita
    const r=p.ppm*(.17+.32*Math.sqrt(peso))
    const alphaMax=br*Math.pow(peso,.65)
    if(color<1)halo(x,y,r,neve,(1-color)*alphaMax)
    if(color>0)halo(x,y,r,cor,color*alphaMax)
    if(multicor && i && color>0){
      g.save()
      g.globalCompositeOperation='source-over'
      alpha(color*br*Math.pow(peso,.52),()=>{
        const d=.79*r
        circ(x,y,d,radial(x,y,d,'#FFFEED',cor,cor+'C0',cor+'00'))
        circ(x,y,d*.205,'#FFFDF2')
      })
      g.restore()
    }
    if(!i&&estrelaVisivel)alpha(alphaMax*estrelaK,()=>estrela(x,y,Math.min(98,p.ppm*1.02)*(1+.079*sin(t*5)),ouro,.052*sin(t*3)))
  }
  g.restore()
}
export function anel(p,idx,c,espessura=6,passos=1,fill=null){
  const ids=mol.aneis[idx]
  const q=ids.map(id=>p.c[id])
  const caminho=new Path2D()
  caminho.moveTo(...q[0])
  for(let j=1;j<=q.length;j++){
    const [x,y]=q[j-1],[u,v]=q[j%q.length]
    const z=lim(passos*q.length-j+1)
    caminho.lineTo(mix(x,u,z),mix(y,v,z))
    if(z<1)break
  }
  curva(caminho,fill,c,espessura)
}
export function mirar(x,y,r,c=ouro){
  for(let i=0;i<4;i++)arco(x,y,r,i*PI/2+.136,.5*PI*(i+1)-.136,c,3.1)
  for(let i=0;i<4;i++)grupo(x,y,1,i*PI/2,()=>linha(r-4,0,r+10,0,c,3))
}
