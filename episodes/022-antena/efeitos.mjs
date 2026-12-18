import {g,t,f,grupo,radial,mais,V,mix,arco,alpha,rect,grad,linha,circ,curva,W,PI,cos,sin,lim,sinal,brilho} from './pulso.mjs'
import {e,solta,fr,rnd,bat,cx,neve,morno,frio} from './arte.mjs'
// Turbulência e vapor do episódio 021 adaptados para a montagem da Kinetica-1.
const halos=new Map()
function glifo(x,y,r,key){
  if(!halos.has(key)){
    const cvs=document.createElement('canvas')
    cvs.width=cvs.height=248
    const can=cvs.getContext('2d')
    const tons={fria:['#AEB8BA','#8493A0','#64727C'],sombra:['#77828B','#515E6D','#444955'],
      clara:['#FFFAED','#DDCEC3','#8193A5'],quente:['#FFFAD9','#FFC389','#AF755E']}[key]
    const p=can.createRadialGradient(119,117,1,124,124,124)
    p.addColorStop(0,tons[0])
    p.addColorStop(.44,tons[1]+'E8')
    p.addColorStop(.77,tons[2]+'78')
    p.addColorStop(1,tons[2]+'00')
    can.fillStyle=p;can.fillRect(0,0,248,248)
    for(let j=0;j<54;j++){
      const a=j*2.4,b=19+61*rnd(j*13),x=124+b*cos(a),y=124+b*sin(a)
      const v=can.createRadialGradient(x,y,0,x,y,15+29*rnd(j*9))
      v.addColorStop(0,tons[y>125?2:0]+'7C');v.addColorStop(1,tons[1]+'00')
      can.fillStyle=v;can.fillRect(0,0,248,248)
    }
    halos.set(key,cvs)
  }
  g.drawImage(halos.get(key),x-r,y-r,r*2,r*2)
}

// Turbulência do jato em camadas. A direção vem dos bocais projetados do GLB.
export function jato(p,q,h=300,z=1,acender=1,amarelo=true){
  if(acender<=0)return
  const [x,y]=p
  const a=Math.atan2(q[1]-y,q[0]-x)+PI/2
  const v=amarelo?'#FF9545':'#8ADEFF'
  alpha(Math.min(1,acender*3),()=>grupo(x,y,1,a,()=>{
    const l=h*acender*(.931+.069*rnd(f)),r=z*(15.3+3.7*rnd(f+5))
    brilho(0,12*z,174*z,v,.47*acender)
    brilho(0,83*z,223*z,v,.25*acender)
    g.save();g.globalCompositeOperation='lighter'
    for(let j=0;j<4;j++){
      const raio=r*(2.64-j*.53)
      const k=new Path2D()
      k.moveTo(-r,0)
      for(let k1=1;k1<18;k1++){
        const u=k1/18
        k.lineTo(-(r*(1-u)+raio*Math.pow(sin(u*PI),.9))*(.72+rnd(19*f+j+100*k1)*.35),l*u)
      }
      k.lineTo(0,l)
      for(let i=17;i>=1;i--){
        const u=i/18
        k.lineTo((r*(1-u)+raio*Math.pow(sin(u*PI),.85))*(.82+rnd(9*f+j+33*i)*.28),l*u)
      }
      k.lineTo(r,0);k.closePath()
      curva(k,grad(0,0,0,l,W+'AC',v+'A0',v+'36',v+'00'))
    }
    for(let i=0;i<80;i++){
      const u=fr(rnd(23*i+5)+t*(2+rnd(i)))
      const x=(rnd(17*i+8)-.5)*(u*4.6+.7)*r
      alpha(.57*(1-u),()=>linha(x,u*l,x*1.23,u*l+l*.07,morno,1.15*z))
    }
    g.restore()
  }))
}
export function vapor(x,y,dt,s=1){
  if(dt<0)return
  const k=solta(0,.29,dt)
  for(let j=0;j<133;j++){
    const q=dt-1.66*rnd(j+19)
    if(q<0)continue
    const lado=j%2===0?1:-1, v=rnd(j*41+42)
    const u=1-Math.exp(-q*.98), b=(j/133)
    const dx=s*lado*(u*(206+497*v))*(.5+.66*rnd(13*j)) + 18*s*sin(t+j)
    const dy=s*(q**1.4*(55+64*rnd(j*3+2))*v + u*(20+116*(1-b)) - 40*b)
    const d=s*(.32+u)*(.72+v*.28)*(61+151*rnd(j*7))
    const cor=q<.34&&v<.49?'quente':b>.79?'fria':j%3===0?'sombra':'clara'
    alpha(k*lim(q*5)*(.88-.3*v)*(1-e(2,4.8,q)),()=>glifo(x+dx,y-dy,d,cor))
  }
  brilho(x,y-22*s,s*(256+50*rnd(f)),morno,.86*k*(1-e(.24,1.08,dt)))
  brilho(x,y,170*s,W,.92*k*(1-e(.32,.93,dt)))
}

// Textura em projeção rasante. O litoral é fictício, assim como o vale.
const banco=Float32Array.from({length:65536},(_,i)=>rnd(i+713.84))
const r=(x,y)=>banco[((y&255)<<8)+(x&255)]
export function ruido(x,y){
  const i=Math.floor(x),j=Math.floor(y),a=x-i,b=y-j
  const u=a*a*(3-2*a),v=b*b*(3-2*b)
  return mix(mix(r(i,j),r(i+1,j),u),mix(r(i,j+1),r(i+1,j+1),u),v)
}
export function fractal(x,y,n=6){
  let sum=0,q=.52
  for(let i=0;i<n;i++){
    sum+=q*ruido(x,y)
    const s=1.64*x-1.22*y
    y=1.22*x+1.64*y
    x=s
    q*=.49
  }
  return sum
}
export function mapaPixels(w,h,cor){
  const c=document.createElement('canvas')
  c.width=w
  c.height=h
  const ctx=c.getContext('2d'),pix=ctx.createImageData(w,h)
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    const i=(y*w+x)*4
    const [a,b,d,k=255]=cor(x,y)
    pix.data[i]=a;pix.data[i+1]=b;pix.data[i+2]=d;pix.data[i+3]=k
  }
  ctx.putImageData(pix,0,0)
  return c
}
let horizonte
function faixaTerra(){
  return mapaPixels(1800,675,(x,y)=>{
    const c=(x-900)/2270
    const h=y-2270*(1-Math.sqrt(1-c*c))-46
    if(h<0)return [20,126,232,118*Math.exp(h/11)]
    const a=x/175+.28,b=Math.sqrt(h+1)*.47
    const v=fractal(a*.9,b-.73,6),n=fractal(a*2.7-.62,b*1.7+v*1.8)
    const bosque=e(.494,.58,v-.057*n)
    const sombra=fractal(4*a,b*3.4,5)
    const nube=fractal(a*1.62+v*.79,b*1.2-n*.50+.41,7)
    const p=e(.43,.67,nube+.25*sombra-.15)
    const luz=(.6+.95*e(.23,.8,sombra))*(.86+.35*(1-x/1800))
    const capa=Math.exp(-h/46),halo=Math.exp(-h/8)
    const tierra=[20+22*bosque,72+16*bosque,106-31*bosque]
    return tierra.map((valor,i)=>{
      const fondo=mix(valor*luz,[194,221,233][i]*(.55+n*.66),p)
      return mix(fondo,[64,158,226][i],capa)+halo*[146,82,34][i]
    })
  })
}
export function espaco({h=964,r=-.12,rot=0,d=1,op=1,sol=.40,s=1}={}){
  alpha(op,()=>{
    rect(0,0,1080,1320,radial(329,876,1020,'#1D303B','#101822','#080C12'))
    for(let i=1;i<=280;i++){
      const x=fr(rnd(i+853)-rot*(1+rnd(i+156)))*1100-12
      const y=rnd(i*3+152)*1240
      const l=i%35===0?2.1:.32+1.12*rnd(2*i+4)
      alpha((.24+.58*rnd(i-13))*(.8+.2*sin(t*2+i*4)),()=>{
        circ(x,y,l,neve)
        if(l>2){mais(x,y,6,frio,1);brilho(x,y,16,frio,.3)}
      })
    }
    if(!d)return
    if(!horizonte)horizonte=faixaTerra()
    grupo(540,h,s,r,()=>{
      const a=Math.min(.075,Math.max(-.075,rot*.2))+.02*sin(t*.6)
      grupo(0,2270,1,a,()=>{
        g.drawImage(horizonte,-900,-2316)
        rect(-900,-2271,1800,1056,grad(0,-2271,0,-1878,'#07121A00','#091C33A0','#070F1C'))
      })
      arco(0,2270,2270,PI*1.379,PI*1.62,'#CBF3FF',2.1)
      const x=-320+rot*280, y=2270-Math.sqrt(2270**2-x*x)
      if(sol>0){
        brilho(x,y,452,'#75BFFF',.45*sol)
        brilho(x,y,201,'#FFF1C2',.55*sol)
        brilho(x,y,74,W,.91*sol)
        alpha(.65*sol,()=>rect(x-312,y-2,624,4,grad(x-312,y,x+312,y,'#FFFFFF00',W,'#FFFFFF00')))
      }
    })
  })
}
export function flash(a,x=cx,y=691,n=.62,color=frio){
  const u=bat(a,.081)
  if(u<.01)return
  brilho(x,y,845,color,u*n)
  alpha(n*u,()=>rect(0,y-4,1080,8,grad(0,0,1080,0,color+'00',W,color+'00')))
}
export function ponta([x,y],n=1,c=V){
  alpha(n,()=>{
    sinal(x,y,12,c)
    circ(x,y,22,null,c,3)
    const k=fr(t*1.8)
    alpha(1-k,()=>circ(x,y,24+k*34,null,c,2))
  })
}
