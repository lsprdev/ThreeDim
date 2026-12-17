// Ilustração técnica em elevação. Origem no anel entre os estágios, nariz para cima.
// As partes internas, luminosidade dos motores e volumes são esquemáticos.
import {g,t,grupo,alpha,circ,rect,curva,linha,grad,radial,recortar,sinal,brilho,W,S,
  V,K,B,A,PI,sin,cos,lim} from './pulso.mjs'
const contorno='#CFD7DA', grafite='#1E2429', met='#829298'
const aço=(x,w)=>grad(x,0,x+w,0,'#262B31','#576066','#ABB6B9','#ECF1EE','#939EA3','#646E77','#424B53','#262E35','#414950','#6C777C')
const aro=(y,h,c=K)=>{
  rect(-50,y,100,h,aço(-50,100),c,.83)
  linha(-48,y+.7,48,y+.7,'#FFFFFF8A',.7)
}
function casco(y,h,n){
  rect(-50,y,100,h,aço(-50,100),contorno,1)
  for(let i=0;i<n;i++){
    const yy=y+i*h/n
    rect(-49.5,yy,99,h/n,(i%3===0?'#BCCCD012':'#151B2312'))
    linha(-49,yy,49,yy,'#161D2499',.81)
    linha(-48,yy+1.2,48,yy+1.2,'#F7FFFF94',.68)
    const xx=34*sin(i*5.9)
    linha(xx,yy+1,xx,yy+h/n,'#232E3655',.66)
  }
  for(let i=0;i<35;i++){
    const x=49*sin(i*3.783)
    linha(x,y,x,y+h,'#D3DCE011',.6+sin(i*3)*.33)
  }
  rect(-48,y,3,h,'#FFFFFF20')
  rect(47,y,2,h,'#0C111372')
}
function aleta(x,y,s,alta){
  grupo(x,y,s,0,()=>{
    const cont=alta?'M0 0 Q10 7 15 23 L39 87 Q42 94 36 104 L11 133 L-4 128Z':
      'M-2 0 L12 16 L58 139 L58 178 L-4 167Z'
    curva(cont,grad(0,40,50,94,'#6F7B80','#20292F','#343C40','#101519'),contorno,1.36)
    recortar(new Path2D(cont),()=>{
      for(let i=0;i<24;i++)linha(-7,i*8,66,i*8+7,'#878F98',.54)
      curva(alta?'M3 11 L34 88 L27 109 L7 123':'M4 18 L51 142 L51 169 L5 161',null,'#C5D5DB',1.4)
      rect(-2,0,7,177,aço(-2,7))
      for(let i=0;i<10;i++)rect(3,16*i+15,4,5,K)
    })
    rect(-4,alta?16:12,7,alta?112:149,aço(-4,7),K,1.1,3)
  },1)
}
function malha(x,y,lado){
  grupo(x,y,lado,-.08*lado,()=>{
    const d='M-7 -7 L13 -16 L61 -14 Q68 -14 67 -6 L63 14 Q62 19 53 19 L14 21 L-4 12Z'
    curva(d,'#111619',W,1.7)
    recortar(new Path2D(d),()=>{
      for(let k=-5;k<12;k++){
        linha(k*10,-24,k*10+25,28,'#929DA5',1.4)
        linha(k*10,-24,k*10-24,28,'#61727B',1.7)
      }
      for(let i=-1;i<2;i++)linha(-5,3+i*10,66,i*10,contorno,1.2)
    })
    linha(10,19,61,16,met,3)
    rect(-7,-13,13,31,aço(-7,13),K,1,2)
  },1)
}
function bocal(x,y,s){
  grupo(x,y,s,0,()=>{
    curva('M-4 -9 Q-3 -3 -8 5 L-10 13 Q0 16 10 13 L8 5 Q3 -3 4 -9Z',
      grad(-10,1,10,1,'#11191F','#8C9595','#2A3036','#535C61','#101519'),contorno,.72)
    for(let i=0;i<3;i++)linha(-5-i*1.5,-1+i*5,5+i*1.5,-1+i*5,K,1)
    curva('M-10 13 Q0 10 10 13 Q0 16 -10 13Z',K,S,.55)
  })
}
// Jato animado pela sobreposição de faixas de luz.
export function jato(x,y,w,h,p=1,seed=1){
  if(p<.015)return
  const fase=t*26+seed*13.7
  grupo(x,y,1,0,()=>{
    const altura=h*(.98+.032*sin(fase)+.023*sin(fase*2.1))
    const largura=w*(.98+.04*cos(fase*.82))
    alpha(.31*p,()=>{
      grupo(0,altura*.27,largura*2.7,0,()=>circ(0,0,1,radial(0,0,1,'#ECF9FF','#BACFD958','#A1B4C000')),altura*.86)
    })
    for(let i=0;i<5;i++){
      const l=altura*(1-.107*i),r=largura*(.61-.089*i),a=fase+i*3.1417
      const cont=new Path2D()
      for(let k=0;k<=2*20;k++){
        const lado=k<=20?-1:1,q=1-Math.abs(k/20-1)
        const osc=sin(4*q+a*.2)*.09+sin(a*1.51+q*48)*.067+cos(a-q*32)*.058
        const perfil=1-q**1.3+.13*sin(q*11)+.1*sin(q*22)+osc
        const dx=q*(cos(fase*.32+q*14+i)*largura*.065+sin(fase*.13)*largura*.27)
        cont.lineTo(dx+lado*r*Math.max(.016,perfil),q*l)
      }
      const gelo=i<2?'#ABCAE1':'#F7FFFF'
      alpha((.23+i*.15)*p,()=>curva(cont,grad(0,0,0,l,W,gelo,gelo+'A6',gelo+'42',gelo+'00')))
    }
    alpha(p*.65,()=>{
      const r=largura*.36
      for(let j=0;j<4;j++){
        const ini=altura*(.02+.113*j)
        alpha(.7-j*.14,()=>curva(`M0 ${ini} l${r} ${altura*.054} l${-r} ${altura*.085} l${-r} ${-altura*.085}Z`,'#F2FFFF'))
      }
      for(let j=0;j<13;j++){
        const z=((t*(1.7+.03*j)+j*.381+seed*.71)%1)
        const xx=sin(j*23+seed)*largura*.62
        linha(xx,z*altura,xx*(1+z*.21),z*altura+altura*.11,grad(0,z*altura,0,z*altura+altura*.11,'#D6EBEF90','#D6EBEF00'),.65+.3*sin(j))
      }
    })
    alpha(p,()=>brilho(0,0,w*.69,'#F5FFFF',.62))
  })
}
export function propulsor({potencia=0,coroa=1,aberto=0,nivel=.36,traco=0,grade=1,comprimento=360}={}){
  if(potencia>.02){
    const outer=lim(coroa)*potencia
    if(outer>.01)jato(0,777,87,comprimento*1.3,outer*.61,1)
    for(const j of [-2,-1,1,2,0]){
      const intensidade=j?outer:potencia
      if(intensidade>.01)jato(j*18,778,19,comprimento*(j?.84:1)*(.95+.06*sin(j*4)),intensidade,8+j)
    }
  }
  for(let i=-2;i<=2;i++)bocal(i*18.4,769,.91)
  casco(42,718,35)
  // Anel ventilado fixo, linhas externas e soldas da saia.
  aro(0,58)
  for(let j=0;j<13;j++){
    const x=-49*cos(j*PI/13),xx=-49*cos((j+1)*PI/13)
    rect(x+1,6,Math.max(.6,xx-x-2),40,B,met,.8,1)
    linha(x+.35,7,xx-1,46,'#7B8991',1)
    linha(x+.35,46,xx-1,7,'#9AA5AD',1)
    rect(x,49,Math.max(1,xx-x-2),3,K)
  }
  for(const j of [0,54,59,107,300,619,733,750,758])aro(j,j===758?8:3.4)
  for(const x of [-36,34]){
    rect(x-1.8,85,4.6,638,aço(x-2,4.5),K,.72,1.6)
    for(let j=0;j<24;j++)rect(x-2,102+j*26,5.5,2,'#485157',contorno,.37)
  }
  rect(-6,111,10,599,aço(-6,10),grafite,.95,3)
  for(let j=0;j<16;j++)rect(-6,120+38*j,10,4,'#3C4952','#8B9494',.6,1)
  for(const x of [-51,43]){
    rect(x,100,8,10,aço(x,8),K,.5)
    rect(x,643,9,84,aço(x,9),K,.7,4)
    rect(x-2,733,10,16,'#313940',S,.7,1)
  }
  for(let j=0;j<20;j++){
    const xx=-49.4*cos(j*PI/20)
    rect(xx,724,1.1,30,'#1F2A31')
    rect(xx+.8,724,1,31,'#FFFFFF85')
    rect(xx,743,1.7,7,K)
  }
  rect(23,538,14,152,aço(23,14),K,.86,5)
  rect(19,684,23,39,aço(19,23),K,.86,4)
  for(const x of [-24,24])rect(x-4,120,8,22,grafite,S,.8,3)
  for(const x of [-1,1])alpha(grade,()=>malha(47*x,86,x))
  // A terceira aleta aparece de perfil atrás do corpo.
  rect(-8,65,17,40,aço(-8,17),grafite,1,3)
  for(let i=0;i<6;i++)linha(-6,70+i*5,6,70+i*5,K,1)
  if(aberto>0)alpha(aberto,()=>{
    for(const [yy,h,p,c] of [[132,208,nivel,V],[348,332,nivel*.95,'#B9D5E5']]){
      const path=new Path2D()
      path.roundRect(-40,yy,80,h,27)
      curva(path,grad(-40,0,40,0,'#101820','#16212A','#0A0E11'),W,1.42)
      recortar(path,()=>{
        const y0=yy+h*(1-p)
        rect(-40,y0,80,yy+h-y0+2,grad(-40,0,40,0,c+'69',c+'D2',c+'70'))
        for(let j=0;j<5;j++){
          const aa=sin(t*6+j)*2.4
          curva(`M-42 ${y0} q16 ${-6+aa} 39 ${aa} t48 -1`,null,c,1.07)
        }
        for(let i=0;i<18;i++){
          circ(sin(i*2.72)*35+sin(t*2+i*2),y0+((i*6.3+36-t*7)%19+19)%19,.68,W+'B3')
        }
        for(let i=0;i<h/8;i++)reguaTanque(yy+i*8,i%5?6:12)
        function reguaTanque(y,len){linha(-40,y,-40+len,y,'#D7E3EC8A',.8)}
      })
    }
    rect(-4.7,335,9.4,352,aço(-4.7,9.4),K,.96,4)
    for(let i=0;i<10;i++)sinal(0,340+((t*80+35*i)%345),1,V)
  })
  alpha(traco,()=>{
    rect(-51,1,102,762,null,V,2.5,1)
    for(const x of [-1,1])linha(56*x,115,56*x,704,V,1.4)
  })
  if(potencia>.02)for(let i=-2;i<=2;i++){
    alpha(i?potencia*coroa:potencia,()=>grupo(i*18.5,781,1,0,()=>{
      brilho(0,0,18,W,.82)
      rect(-7,-.6,14,2,W)
    }))
  }
}
const nariz='M-50 -6 L-50 -392 C-50 -466 -30 -530 -4 -570 Q0 -577 5 -570 C30 -528 50 -464 50 -391 L50 -6Z'
export function nave({potencia=0,destaque=0}={}){
  if(potencia>.01){
    for(const x of [-27,27,0])jato(x,-5,26,175+38*cos(x),potencia,9+x)
  }
  for(const x of [-28,0,28])bocal(x,-20,1.3)
  aleta(-46,-182,-1,false)
  aleta(46,-182,1,false)
  aleta(-36,-518,-1,true)
  aleta(36,-518,1,true)
  recortar(new Path2D(nariz),()=>{
    casco(-586,580,28)
    rect(-54,-546,110,149,aço(-50,100))
    for(let j=1;j<6;j++)linhaNariz(-528+j*24,j)
    function linhaNariz(y,j){
      linha(-50,y,50,y,'#293036',1)
      linha(-50,y+.89,50,y+.89,'#FBFFFF99',.67)
      linha(17*sin(j*2.5),y-24,17*sin(j*2.5),y,'#21303A5A',.98)
    }
    const p=new Path2D('M-60 -582 L10 -582 C-7 -547 -16 -490 -18 -423 L-18 -5 L-63 -5Z')
    curva(p,grad(-56,0,-18,0,'#090F12','#2B3539','#0F141B'))
    recortar(p,()=>{
      for(let j=0;j<108;j++){
        const y=-571+5.2*j
        linha(-53,y,-16,y,'#50606A',.44)
        for(let k=0;k<6;k++){
          const x=-54+7.1*k+(j%2)*3.52
          linha(x,y,x+1.7,y+5.2,'#414A4C',.48)
        }
      }
    })
    rect(33,-396,3,363,aço(33,3),K,.67)
    rect(-12,-386,43,10,grafite,K,.7,2)
    linha(-11,-381,30,-381,met,1)
    for(const y of [-340,-307,-240,-170,-158,-57])circ(25,y,1.4,K,W,.55)
    for(let j=0;j<11;j++)rect(-27+j*6,-25,2,12,B)
    rect(-48,-13,100,9,grafite,W,.89)
  })
  curva(nariz,null,destaque?V:W,1.25)
  for(let j=0;j<3;j++)rect(-3+j*3,-574,1.4,9,grafite)
}
export function conjunto(opcoes={}){
  propulsor(opcoes)
  nave()
}
export function pilha(fn,x,y,h,r=0,opcoes={}){
  grupo(x,y,h/1355,r,()=>{g.translate(0,-103);fn(opcoes)})
}
