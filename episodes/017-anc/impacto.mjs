// Tipografia cinética. As palavras fazem a própria função das legendas.
import {g,t,V,W,S,B,K,PI,TAU,sin,cos,abs,max,min,mix,suave,ease,exp,pop,sino,u,ruido,
        grupo,alpha,box,paint,circ,arc,line,path,dash,grad,glow,txt,mono,cruz,onda,
        fonte,marca,insercao} from './desenho.mjs'
import {fone,ouvido,canal} from './fone.mjs'
import {pulso,palavra,corta,entrada} from './grafismos.mjs'

const centro=508
const bate=(pos,amp=.048)=>1+amp*sino(pos,.06)
function quadro(cor){
  box(0,0,1080,1920,cor)
}
function meioTom(x,y,r,step,cor){
  g.fillStyle=cor
  g.beginPath()
  for(let a=-r;a<=r;a+=step)for(let b=-r;b<=r;b+=step){
    const m=1-Math.sqrt(a*a+b*b)/r
    if(m<.02)continue
    const tam=step*.73*m
    g.moveTo(x+a+tam,y+b)
    g.arc(x+a,y+b,tam,0,TAU)
  }
  g.fill()
}
function falante(x,y,escala,luz,cor,vel=1){
  grupo(x,y,escala,0,()=>{
    const k=1+sin(23*t)*.04+.096*pulso()
    circ(0,0,360,cor)
    circ(0,0,336,luz)
    circ(0,0,324,cor)
    for(let i=0;i<8;i++){
      const a=TAU*i/8+.4
      circ(305*cos(a),305*sin(a),9,luz)
    }
    circ(0,0,274,luz)
    circ(0,0,256,cor)
    grupo(0,0,k,vel*t*.32,()=>{
      for(let j=0;j<95;j++){
        const a=TAU*j/95
        line(116*cos(a+.17),116*sin(a+.17),217*cos(a),217*sin(a),luz,j%4===0?9:4)
      }
      circ(0,0,134,cor,luz,7)
      circ(0,0,100,luz)
      for(let j=0;j<8;j++){
        const a=TAU*j/8
        arc(0,0,74,.12+a,.29+a,cor,5)
      }
      circ(0,0,54,cor)
    })
  })
}
function fita(y,h,ang,cor,luz,lw=22){
  grupo(540,y,1,ang,()=>{
    box(-890,-h*.5,1780,h,cor)
    onda(-861,861,0,h*.27,6.75,t*-11,luz,lw)
  })
}

function intro(z=t) {
  quadro(V)
  const k=exp(1.43,1.72,z)
  const solta=ease(.0,.38,z)
  meioTom(550,1410,780,19,'#11140345')
  for(let j=0;j<5;j++){
    const p=(z*.97+j/5)%1
    circ(519,1181,319+445*p,null,K+'52',3+12*(1-p)**3)
  }
  falante(519,1181+26*(1-solta),1.04+2.46*k,K,V)
  const y=530-950*k
  grupo(centro,y,1,-.07+.044*solta,()=>{
    box(-780,-260,1560,518,V)
    entrada('HEAR THAT',0,-78,782,115,K,-.09,z)
    const shake=(6+12*sino(.98,.12))*sin(z*32)
    for(let i=3;i>=1;i--)alpha(.24/i,()=>palavra('HUM?',shake*i,142+28*i,816,225,K,{borda:3}))
    palavra('HUM?',shake,142,816,225* (1+sin(z*22)*.034),K)
  })
  if(z<1.47){
    for(const x of [99,978]){
      grupo(x,1182,.84,x===99?PI:0,()=>{
        for(let i=0;i<3;i++)arc(0,0,44+25*i+sin(z*24)*9,2.25,4.06,K,9)
      })
    }
    onda(-20,1100,1181,62+18*sin(z*13),5.5,-z*12,B,18)
    onda(-20,1100,1181,62+18*sin(z*13),5.5,-z*12,V,8)
  }
}
function desaparecer(){
  quadro(K)
  const p=ease(1.60,1.90)
  const q=exp(2.65,3.18)
  const y=784+342*(1-p)
  grupo(centro,y,1,-.045,()=>{
    palavra("LET'S MAKE IT",0,-188,782,103*(1-q),W)
    for(let j=6;j>=1;j--){
      const k=(j*.131)
      const s=ease(1.85+k,2.23+k)
      const h=123*(1-.105*j)*(1-q)
      alpha((.94-.103*j)*s,()=>palavra('DISAPPEAR...',0,(43+j*116)*(1-q),796-j*25,h,V,{borda:3}))
    }
    const linhas=14
    for(let j=0;j<linhas;j++){
      const delay=j*.014
      const r=exp(2.64+delay,3.02+delay)
      const dir=j%2===0?-1:1
      corta(-680,-37+j*12,1360,12.35,()=>{
        palavra('DISAPPEAR...',dir*(1210*r+42*(1-p)),35,828,137,V)
      })
    }
    if(q>0)cruz(0,28,q*192,V,64*q)
  })
}
function adicionar(){
  quadro(K)
  const op=exp(4.15,4.48)
  const p=ease(3.15,3.6)
  const mais=pop(3.59,3.93)
  const y=878
  grupo(centro,y,1,0,()=>{
    grupo(0,0,1,(1-p)*PI/4,()=>{
      const h=188+p*474
      const w=163*p
      box(-h,-w/2,2*h,w,'#252A21')
      box(-w/2,-h,w,2*h,'#252A21')
    },1-op)
    for(let i=0;i<2;i++){
      const dir=i===0?-1:1
      onda(-680,680,(1-op)*dir*434,(1-op)*dir*84,3.3,-t*10,i?V:W,21)
    }
    grupo(0,0,1,0,()=>{
      palavra('BY ADDING',0,-255,752,102,W)
      palavra('MORE',0,-14,809*(1+.036*mais),211*(1+.09*mais),V)
      const som=pop(3.70,4.04)
      palavra('SOUND.',0,204,819,158*(.85+.15*som),W,{borda:som<.67?4:0})
    },1-op)
  })
}
function silencio(a){
  quadro(K)
  const p=ease(a,a+.31)
  const ang=(1-p)*.13
  grupo(518,873,1,ang,()=>{
    alpha(p,()=>{
      for(let i=1;i<=6;i++)alpha(.36/i,()=>{
        palavra('SHH.',0,-170-37*i,750,210,W,{borda:3})
      })
      palavra('SHH.',0,-170,750,210*p,W)
    })
    line(-640,0,640,0,V,8)
    circ(1020*u(a,a+.91)-513,0,16,V)
    mono('HUM CANCELED',0,117,38,V)
  })
}
function headphones(){
  quadro(V)
  const p=pop(5.33,5.89), q=exp(6.87,7.25)
  grupo(centro,714,.88*(.42+.58*p)*(1+.016*pulso())+1.33*q,(1-p)*.28+q*.31,()=>{
    fone({sinal:1,estampa:true,escuro:false,pulso:sin(t*17)})
  })
  grupo(centro,1238+714*q,1,-.072,()=>{
    box(-800,-188,1600,402,K)
    entrada('IN NOISE-',0,-100,663,102,W,5.33)
    entrada('CANCELING',0,14,774,105,W,5.51)
    entrada('HEADPHONES,',0,133,806,110,V,6.18)
  })
}
function captacao(){
  quadro(K)
  const p=ease(7.12,7.64), fim=exp(9.14,9.51)
  const x=519, y=765
  const ang=-.24* (1-fim)
  meioTom(x+122,y-40,699,21,'#D6FB0444')
  for(let i=0;i<4;i++){
    const p=(t*1.35+i/4)%1
    corta(0,288,1080,1440,()=>alpha(1-p,()=>circ(x,y,300+p*500,null,V,10)))
  }
  grupo(x,y,.83+.23*p+.41*fim,ang,()=>{
    path('M-235-25V21A235 235 0 0 0 235 21V-25 M0 256V336 M-129 336H129',null,W,40)
    box(-163,-347,326,532,V,B,11,163)
    for(let i=0;i<6;i++){
      const y=-215+i*56
      const l=42+29*(.5+.5*sin(t*15+i))
      for(let d of [-1,1])line(d*166,y,d*(166-l),y,B,20)
    }
    circ(0,77,46,K)
    circ(0,77,16,V)
  })
  grupo(centro,1337+fim*306,1,-.057,()=>{
    box(-800,-172,1600,356,V)
    entrada('A TINY MIC',0,-64,776,132,K,7.13)
    const ler=ease(7.86,8.2)
    alpha(ler,()=>palavra('PICKS UP THE HUM.',80*(1-ler),75,823,81,K))
  })
}
function toca(){
  quadro(V)
  grupo(centro,1072,1,0,()=>{
    for(let i=1;i<=8;i++)circ(0,0,438+i*41+t*5,null,K,2.8)
    falante(0,0,1.15+.08*pulso(),V,K,-1)
  })
  grupo(centro,509,1,-.061,()=>{
    box(-825,-224,1650,423,V)
    palavra('THE SPEAKER',0,-98,812,109,K)
    palavra('PLAYS',0,68,822,184*bate(10.09),K)
  })
}
function inversao(){
  const z=suave(10.4,10.65)
  quadro(K)
  const p=exp(10.44,11.16)
  const q=pop(11.29,11.64)
  const y=902
  box(0,y,1080,1920-y,V)
  grupo(centro,y,1,0,()=>{
    palavra('AN UPSIDE-DOWN',0,-461,808,87,W)
    palavra('COPY.',0,-228,818,236,V)
    const k=cos(PI*p)
    palavra('COPY.',0,228,818,236*abs(k),K,{espelho:k<0})
    const fase=-7*t
    onda(-620,620,-37,32,4.4,fase,W,7)
    onda(-620,620,37,32*k,4.4,fase,K,7)
    if(q>0){
      grupo(0,480,q,0,()=>txt('180°',0,0,128,B))
    }
  })
  if(z<1)alpha(1-z,()=>fita(920,270*(1-z),-.11,V,K))
}
function orelha(){
  quadro(K)
  for(let i=0;i<9;i++){
    const p=(t*.72+i/9)%1
    corta(0,291,1080,1275,()=>alpha(1-p,()=>arc(-121,753,254+680*p,-1.08,1.08,V,30-13*p)))
  }
  grupo(630,757,1.64+.045*pulso(),-.14,()=>{
    path(ouvido,V,K,18)
    path(canal,null,K,27)
    circ(-65,53,27,K)
    circ(-65,53,11,W)
  })
  grupo(centro,1295,1,-.07,()=>{
    box(-820,-189,1640,397,K)
    palavra('AT YOUR',0,-99,599,106,W)
    palavra('EAR,',0,77,752,197,V)
  })
}
function pico(){
  quadro(K)
  const p=suave(13.19,13.65)
  const q=suave(14.35,14.58)
  const h=148*(1-q)
  const ph=(1-p)*1.13
  grupo(centro,858,1,0,()=>{
    for(const sign of [-1,1]){
      const cor=sign<0?W:V
      onda(-660,660,sign*163*(1-q),-sign*h,1.88,ph,cor,31)
      if(q<1)circ(0,sign*(163+148*cos(ph))*(1-q),44,K,cor,14)
    }
    if(p>0)alpha(p*(1-q),()=>dash([9,24],()=>line(0,-248,0,248,W,6)))
    const a=pop(13.23,13.61)
    const b=ease(13.19,13.47)
    grupo(0,0,1,0,()=>{
      palavra('EVERY PEAK',0,-465,784,111*(.92+.08*a),W)
      alpha(b,()=>palavra('MEETS A DIP.',0,475,790,116*b*bate(14.26),V))
    },1-q)
  })
}
function fim(){
  quadro(K)
  const q=exp(17.71,18)
  grupo(centro,766,1,-.066,()=>{
    box(-820,316,1630,1290,V)
    entrada('BOTH',0,-329,730,182,W,15.45)
    entrada('SOUNDS',0,-131,798,164,V,15.72)
    const a=pop(16.03,16.31)
    const b=pop(16.44,16.81)
    palavra('ARE STILL',0,37,783,128*(.86+.14*a),W,{borda:a<.68?3:0})
    palavra('PLAYING.',0,204,811,147*(.83+.17*b),V,{borda:b<.68?3:0})
  })
  grupo(centro,1292,1,0,()=>{
    const ph=-8*t
    for(const dir of [-1,1]){
      onda(-387,387,dir*70,dir*49,2.6,ph,K,12)
    }
    line(-414,214,414,214,K,9)
    circ(-405+818*((t-15.45)*.83%1),214,16,K)
  })
  if(q>0)corta(0,1920*(1-q),1080,1920*q,()=>intro(0))
}

export function cena(){
  let escuro=false
  if(t<1.61){intro();escuro=true}
  else if(t<3.18)desaparecer()
  else if(t<4.47)adicionar()
  else if(t<5.38)silencio(4.47)
  else if(t<7.18){headphones();escuro=true}
  else if(t<9.42)captacao()
  else if(t<10.4){toca();escuro=true}
  else if(t<12.13)inversao()
  else if(t<13.16)orelha()
  else if(t<14.56)pico()
  else if(t<15.48)silencio(14.56)
  else {fim();escuro=t>17.90}
  insercao()
  const transicao=(t>1.48&&t<1.61)||(t>6.97&&t<7.18)||(t>17.79&&t<17.98)
  marca(escuro,false,transicao?0:1)
}
