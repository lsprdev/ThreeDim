// A usina nasce da gravura em relevo. A passagem da luz liga a pesquisa ao uso da energia.
import {g,t,grupo,alpha,rect,grad,radial,linha,circ,curva,arco,brilho,sinal,V,B,sin,PI,tau,mix,janela,tracos,parafuso,texto} from './pulso.mjs'
import {cx,prata,verde,neve,morno,ouro,frio,aco,bat,solta,e,rnd,fr,pista} from './arte.mjs'
import {filmar} from './modelo.mjs'

function torre(x,y,k,acesa){
  grupo(x,y,k,0,()=>{
    // O vapor muda de direção ao passar acima da torre.
    for(let j=0;j<31;j++){
      const a=fr(t*.4+rnd(j+6)),r=11+26*a
      const u=37*(rnd(j*11)-.5)+74*a*a+17*sin(a*6+j)
      const v=-179-150*a
      alpha(.28*acesa*(1-a),()=>{
        circ(u,v,r,radial(u,v,r,neve,prata,prata+'00'))
      })
    }
    curva('M-80 0 Q-30 -106 -51 -184 L51 -184 Q30 -106 80 0 Z',
      grad(-71,0,83,0,'#395460','#92AAB0','#364E59','#132931','#274853'),neve,2.8)
    for(let j=-6;j<=6;j++){
      const x=7.4*j
      curva(`M${x} -179 Q${x*.64} -100 ${1.6*x} -16`,null, j<-1?'#EDFFFC80':'#92C0C790',1.3)
    }
    for(let y of [-176,-153,-25,-16]){
      let w=y< -40?48:73
      linha(-w,y,w,y,prata,3)
    }
    rect(-78,-16,156,17,'#0D1820',prata,2)
    for(let i=-67;i<76;i+=19){
      linha(i-7,0,i,-16,aco,3);linha(i+8,0,i,-16,prata,3)
    }
    rect(-56,-190,112,11,'#38525B',neve,2)
    for(let s of [-1,1])sinal(s*51,-190,3.3,acesa>.44?morno:aco)
  })
}
function cidade(x,y,esc,l){
  grupo(x,y,esc,0,()=>{
    for(let j=0;j<7;j++){
      const h=38+rnd(j*17)*86,x=-97+j*27
      rect(x,-h,26,h,grad(x,0,x+26,0,'#203A44','#11232D'),prata,1.7)
      rect(x+4,-h-7,14,6,aco)
      if(j===3||j===6)linha(x+7,-h-6,x+7,-h-30,prata,2)
      for(let p=0;p<(h-12)/13;p++)for(let m=0;m<2;m++){
        const x0=x+6+m*9,y0=-h+8+13*p
        const on=rnd(p+10*j+m)<l*.88
        rect(x0,y0,5,7,on?ouro:aco)
        if(on)brilho(x0+3,y0,13,ouro,.29)
      }
    }
  })
}
function rede(k){
  for(let i of [-1,0,1]){
    const x=99+129*i,y=-86-19*i
    grupo(x,y+93,1,0,()=>{
      curva('M-22 -3 L-7 -128 L0 -142 L7 -128 L22 -3 M-27 -104 H27 M-36 -77 H36',null,prata,2)
      for(let j=1;j<=5;j++){
        const a=j*3+3,b=(j-1)*3+3
        for(let u of [-1,1])linha(u*a,-110+20*j,-u*b,-130+20*j,aco,1.5)
      }
      for(let u of [-1,1])for(let b of [0,1])sinal(u*(b?34:26),b?-77:-104,2.9,k>=(i+1)/2?V:prata)
    })
  }
  for(let j=0;j<=3;j++){
    const x=-30+j*129,y=26-j*19
    g.save()
    if(j===3){g.translate(-16,0);g.scale(1.07,1)}
    for(let l=0;l<2;l++){
      const a=x-[0,26][l],b=y-[78,105][l]
      const d=`M${a-129} ${b+19} q65 42 129 -19`
      curva(d,null,'#92A8AF',1.8)
      alpha(k,()=>tracos([15,111],-t*163,()=>curva(d,null,V,3.2)))
    }
    g.restore()
  }
}
function paisagem(q,redeAtiva){
  for(let i=0;i<3;i++){
    const base=61-i*28
    g.beginPath();g.moveTo(-460,79)
    for(let j=0;j<=90;j++){
      let x=-456+j*10.1
      g.lineTo(x,base-64+sin(j/6+i*6.3)*21+22*sin(j/3+i*.6)+5*rnd(i+4*j))
    }
    g.lineTo(460,80)
    g.fillStyle=['#1C3A42','#1A333E','#213942'][i];g.fill()
  }
  for(let i=0;i<3;i++){
    const x=-280+i*104,y=-280-i*21+47*sin(2*i)
    curva(`M${x} ${y} q50 -5 63 3 h56`,null,'#ADDBF039',2)
  }
  if(q>0)brilho(-204,-97,210,verde,.21*q)
  grupo(0,51,1,0,()=>{
    rede(redeAtiva)
    cidade(344,-25,1.06,redeAtiva)
    torre(-260,-21,.92,q)
    torre(-135,-21,1.28,q)
    curva('M-387 -21 V-73 Q-385 -132 -343 -133 Q-301 -132 -301 -73 V-21 Z',
          grad(-387,0,-301,0,'#80A3AB','#364753','#132933'),prata,2)
    rect(-398,-84,88,9,aco,neve,1)
    for(let i=0;i<6;i++)rect(-405+i*56,-59+i%2*11,57,40,grad(0,-50,0,-20,aco,'#1E3740'),prata,1.3)
    for(let i=0;i<30;i++)rect(-401+11*i,-41,7,9,rnd(i)<q*.7?ouro:prata)
    linhaTerreno(-425,425,-18)
    for(let i=0;i<45;i++){
      const x=-420+17*idx(i)
      const vel=.8*kfr(i)
      const l=14+68*rnd(i+58)
      const u=x+7*sin(t*vel+i)
      const y=-8+i*1.075
      linhaTerreno(u,Math.min(424,u+l),y)
    }
  })
}
function linhaTerreno(i,f,y){linha(i,y,f,y,y===-18?neve:'#84B3BE70',y===-18?3:1.35)}
function idx(i){return rnd(i*31)*45}
function kfr(i){return .67+rnd(i)}
function laser(l){
  grupo(-231,-16,1,-.07,()=>{
    rect(-149,43,242,14,'#0A151D',prata,2)
    for(let x of [-119,63])rect(x,32,22,19,aco,neve,2)
    rect(-145,-47,221,87,grad(0,-52,0,48,prata,aco,'#193340','#0E242D'),neve,3,11)
    for(let j=0;j<9;j++)rect(-124+j*16,-32,7,54,'#102533',aco,1,1)
    rect(31,-56,63,104,grad(0,-62,0,42,aco,neve,'#486573','#132B39'),prata,2,7)
    for(let j=0;j<4;j++)linha(40+j*13,-53,40+j*13,45,'#122632',3)
    for(let j=0;j<2;j++){
      rect(94+19*j,-34+j*7,19,66-14*j,grad(0,-39,0,43,ouro,'#D69047','#4C3020'),ouro,1.4,3)
    }
    parafuso(-126,31,6,1);parafuso(9,-29,6,1)
    const xf=132+384*l
    if(l>0){
      for(let j=0;j<3;j++)linha(129,0,xf,0,['#55E6CE36','#57FFF189',neve][j],[27,10,4][j])
      for(let a of [129,xf])sinal(a,0,8,frio)
      for(let a of [129,xf])brilho(a,0,103,'#7EFFF1',.54)
    }
    const r=solta(12.16,12.68)
    alpha(r,()=>{
      arco(513,0,41,0,tau,neve,2)
      arco(513,0,67,-.91,2.5,verde,3)
      arco(513,0,67,2.8,5,prata,2)
      for(let j=0;j<12;j++)grupo(513,0,1,t*.31+j*PI/6,()=>linha(77,0,87,0,aco,2))
    })
  })
}
export function empresa(){
  // Da vinheta gravada à ilustração em tela cheia.
  if(t<9.78){
    const k=e(8.85,9.74)
    const z=1.55+2.84*k
    const x=cx+mix(96,160*z,k)
    filmar({x,y:619+71*k,s:z,rx:-.13*(1-k),ry:PI*2+.21*(1-k),rz:.012*(1-k),folhas:[{}]})
    alpha(e(9.15,9.76),()=>rect(0,186,1080,1011,radial(cx,683,580,'#213942','#112028',B)))
  }
  const q=solta(9.32,10.31),r=e(12.53,13.2),abertura=e(15.33,16.43)
  alpha(q,()=>{
    const z=1-.045*abertura
    grupo(cx,698+29*(1-q),z,0,()=>{
      texto('LIS Technologies',0,-331,76,neve,'Grotesk',700)
      alpha(1-r,()=>{
        pista('LASER RESEARCH',0,-197,verde,32)
        laser(e(11.68,12.22))
      })
      const luz=e(12.66,13.87),cidadeAcesa=e(13.58,14.68)
      grupo(3,206-62*r,.75+r*.25-.08*abertura,0,()=>{
        alpha(.22+.78*r,()=>{
          janela(-416,-328,838,451,()=>paisagem(luz,cidadeAcesa))
          if(r>.35)alpha(1-e(13.12,13.92),()=>sinal(-204,-173,20,frio))
        })
      })
      alpha(r,()=>pista('NUCLEAR POWER',0,302,neve,32))
    })
    alpha(bat(12.82,.19),()=>circ(cx-90,632,590,radial(cx-90,632,590,'#CCFFFAB0','#C4FDE600')))
  })
  if(t>=15.33){
    const k=solta(15.33,16.14)
    alpha(k,()=>{
      grupo(cx,505,1,0,()=>{
        for(let i=0;i<6;i++){
          const x=-230+i*92
          financiamento(x,i)
        }
      })
    })
  }
}
function financiamento(x,i){
  const r=solta(15.44+i*.126,15.93+i*.126)
  grupo(x,24*(1-r)-8*sin(t*4+i),r,0,()=>{
    circ(0,0,32,'#0D3931',verde,3)
    texto('$',0,0,46,verde)
  })
}
