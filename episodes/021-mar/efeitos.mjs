import {g,t,f,grupo,alpha,rect,grad,linha,circ,curva,W,K,PI,cos,sin,lim,sinal,brilho} from './pulso.mjs'
import {e,solta,fr,rnd,bat,cx,mono,neve,morno} from './arte.mjs'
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
export function poeira(x,y,dx,dy,n,k){
  grupo(x,y,1,0,()=>{
    for(let j=0;j<n;j++){
      const h=fr(rnd(j*4+19)+t*(.18+rnd(j)*.66))
      const a=dx*h+(rnd(j+6)-.5)*1140,b=dy*h+(rnd(j+21)-.5)*1090
      alpha(k*.67*sin(h*PI)*rnd(32*j),()=>linha(a,b,a+dx*.056,b+dy*.056,neve,1.1))
    }
  })
}
export function ceu(z=0,estrelas=1){
  rect(0,0,1080,1310,grad(0,0,0,1300,'#080D15','#101F2E','#1A333F','#121D26'))
  for(let i=0;i<175;i++){
    const x=fr(rnd(i*16)+z*.029)*1080, y=fr(rnd(i+18)+z*.024)*1280
    alpha(estrelas*(.22+.44*rnd(11*i+21))*(.7+.25*sin(i*63.2+t*3.72)),()=>circ(x,y,.6+1.7*rnd(448+i),neve))
  }
}
export function clarão(instante,x=cx,y=655,forca=.58,tam=660){
  const a=bat(instante,.099)
  if(a>.008)brilho(x,y,tam,'#fff7e8',forca*a)
}
export function baseFixa(){
  const dt=t-18.31
  rect(0,0,1080,1297,grad(0,0,0,1200,'#101E2B','#38617E','#94B0B9','#ECBA8E','#754C39'))
  brilho(245,814,528,'#F9D49C',.69)
  circ(245,814,36,'#FFF5D7')
  for(let j=0;j<4;j++){
    const mont=new Path2D()
    mont.moveTo(0,1212)
    for(let i=0;i<=115;i++){
      const p=i*.098+t*.13*j
      mont.lineTo(i*10,875+j*61+32*cos(p*1.91+j*3)+16*sin(p*3.53)+14*rnd(i+j))
    }
    mont.lineTo(1130,1280);mont.closePath()
    curva(mont,['#947564','#695852','#2B3540','#222930'][j])
  }
  for(let j=0;j<8;j++){
    const x=63+j*155
    rect(x,991,112,98,'#18212D')
    rect(x+4,1004,104,16,'#B09472')
  }
  for(const j of [-1,1]){
    const x=518+360*j
    for(let i=0;i<19;i++){
      const a=982-i*23,r=20-.7*i
      for(const k of [-1,1]){
        linha(x+k*r,a,x+k*(r-.7),a-23,'#323946',2.7)
        linha(x+k*r,a,x-k*(r-.7),a-23,'#374A57',1.5)
      }
      linha(x-r,a,x+r,a,'#2C343F',2)
    }
    linha(x,543,x,462,'#3A444F',2.8)
    sinal(x,461,4,'#FF624E')
  }
  alpha(1-e(18.53,18.91),()=>{
    rect(94,308,274,105,K+'C7',null,0,9)
    mono('JIUQUAN',231,340,35,W)
    mono('LAND LAUNCH',231,383,29,neve)
  })
  return dt
}
