import {g,t,rect,circ,linha,curva,arco,alpha,grupo,tracos,grad,radial,brilho,texto,
  V,W,B,PI,sin,cos,mix,lim} from './pulso.mjs'
import {cx,gelo,prata,aco,sombra,e,pulso,mono,titulo,ligar,mira,seta,impacto} from './arte.mjs'
import {filmar} from './modelo.mjs'
import {leitura,ida,replay,volta,rad,vibrar} from './giro.mjs'

function guia(x,y,r,angulo,p=1){
  const a=-PI/2-angulo*rad
  alpha(p,()=>{
    circ(x,y,r+36,radial(x,y,r+36,'#2B4B5B','#1F3541','#30475100'),aco+'66',1.5)
    for(let i=-58;i<59;i++){
      const b=i*PI/60,j=i%5===0?11:4
      linha(x+(r+1)*cos(b),y+(r+1)*sin(b),x+(r+j)*cos(b),y+(r+j)*sin(b),i%5===0?'#9AACB9':'#506672',i%5?1.7:2.8)
    }
    tracos([8,10],0,()=>linha(x,y-r-5,x,y+r+3,aco,2.4))
    arco(x,y,r+1,-PI,-PI/2,'#57707C',3)
    arco(x,y,r+1,a,-PI/2,gelo,6.2)
    grupo(x+(r+1)*cos(a),y+(r+1)*sin(a),1,a,()=>{
      curva('M-14 0L14 -12V12Z',W)
    })
  })
}

function valor(v){return Math.abs(Math.round(v))===0?'0':String(Math.round(v)).replace('-','−')}
function tracar(x,y,w,h,trecho,agora,gyro,cor,sombraFutura=false){
  const [a,b]=trecho,inicio=a-.4,fim=b+.77
  const ay=gyro?y+h*.53:y+h*.91
  const k=gyro?(trecho===volta?22:97):90
  const ponto=u=>{
    const {angulo,velocidade}=leitura(u,trecho)
    return [x+w*(u-inicio)/(fim-inicio),ay-h*(gyro?.477*velocidade:.81*angulo)/k]
  }
  const curvar=ate=>{
    const curva=new Path2D()
    for(let i=0;i<=114;i++){
      const [a,b]=ponto(mix(inicio,ate,i/114))
      i?curva.lineTo(a,b):curva.moveTo(a,b)
    }
    return curva
  }
  for(let j=0;j<=8;j++){
    const x0=x+w*j/8
    linha(x0,y,x0,y+h,'#203440',1.9)
  }
  for(let j=0;j<=4;j++)linha(x,y+h*j/4,x+w,y+h*j/4,'#223644',1.8)
  linha(x,ay,x+w,ay,'#6D8999',2.4)
  if(sombraFutura)curva(curvar(fim),null,cor+'55',4)
  const s=mix(inicio,fim,lim((agora-inicio)/(fim-inicio)))
  const path=curvar(s),[px,py]=ponto(s)
  const fill=new Path2D(path)
  fill.lineTo(px,ay);fill.lineTo(x,ay);fill.closePath()
  curva(fill,grad(x,gyro?ay+.54*h*Math.sign(trecho[2]-trecho[3]):y,x,ay,cor+'4A',cor+'0A'))
  curva(path,null,cor,w>440?9:6.3)
  brilho(px,py,35,cor,.56)
  circ(px,py,10.5,cor,sombra,3.1)
  return [px,py]
}

function leituras(trecho,agora,q=0,p=0){
  const {angulo,velocidade}=leitura(agora,trecho)
  for(let gyro=0;gyro<=1;gyro++){
    const x=cx+(gyro?218:-218),y=833+q
    const cor=gyro?V:W
    const v=gyro?velocidade:angulo
    const z=gyro?p:0
    grupo(x,y,1+z*.035,0,()=>{
      rect(-204,0,408,277,'#091117EB',gyro?'#536936':'#455766',2.3,21)
      rect(-203,1,405,68,grad(-160,0,170,0,cor+'15',cor+'00'),null,0,20)
      mono(gyro?'GYRO':'ANGLE',0,35,32,cor)
      tracar(-173,74,346,98,trecho,agora,gyro,cor)
      texto(valor(v)+(gyro?'°/s':'°'),0,223,gyro&&Math.abs(v)>99?68:81,cor,'Grotesk',700)
      if(z>.001)alpha(z,()=>mira(0,222,267,84,V,20,4.4))
    })
  }
}

function abertura(){
  const {angulo}=leitura(t)
  const q=e(.75,1.59),p=e(2.16,3.38)
  const y=555+16*q
  const escala=362-148*q-11*p
  guia(cx,y,245+18*q,angulo,.76)
  filmar({telefone:{giro:angulo*rad},largura:escala,x:cx,y,alto:.066*(1-q)+.022*sin(2*t),ang:.16*(1-q)-.04*p,lente:2.7})
  titulo('SIMULATION  /  ONE AXIS',268,29)
  leituras(ida,t,0,e(2.7,3.5))
  impacto(722,1052,3.49,87)
}

function foto(){
  const {angulo}=leitura(t,replay)
  const zoom=e(5.51,6.51), c=e(7.76,8.49)
  const y=699+33*zoom
  guia(cx,y,350+45*zoom,angulo,1)
  filmar({telefone:{giro:angulo*rad},largura:237-33*zoom+11*c,y,
    alto:.04+.11*(1-zoom),ang:-.11+.19*zoom,lente:2.85})
  titulo('REPLAY',278,30)
  alpha(e(5.61,6.45),()=>{
    grupo(cx,1041,1+.055*pulso(6.51),0,()=>{
      mono('ANGLE',-100,0,33,prata)
      texto(valor(angulo)+'°',74,0,105,W)
    })
  })
  alpha(e(6.45,6.7)*(1-e(7.5,7.92)),()=>{
    for(const i of [-1,1])mira(cx+i*194,662,81,179,W,15,3.1)
  })
}

function curvaDoGiro(){
  const s=lim((t-9.34)/2.18)
  const momento=mix(ida[0]-.25,ida[1]+.42,s)
  const {angulo,velocidade}=leitura(momento)
  const q=e(9.9,11.63)
  const y=534-9*q
  guia(cx,y,229,angulo,.61)
  filmar({telefone:{giro:angulo*rad},largura:402-117*e(10.26,11.08),
    y,alto:.24,ang:.12-.26*q,lente:2.21})
  rect(94,794,825,311,'#0A121BFA','#566C37',2.5,24)
  mono('GYRO',201,857,38,V)
  texto(valor(velocidade)+'°/s',667,854,78,V)
  tracar(136,916,741,159,ida,momento,true,V,true)
}

function abrirTelefone(){
  const levanta=e(11.864,12.84),chega=e(12.18,13.66)
  const p=filmar({telefone:{giro:PI/2,abrir:levanta,realce:chega},alvo:[-34*chega,17*chega,4.8*chega],
    largura:203*(1-chega)+62*chega,x:cx+62*chega,y:685+24*chega,alto:.49-.14*chega,ang:.32-.68*chega,roll:.15-.18*chega,lente:2.24})
  const [x,y]=p(-34,17,5.44)
  alpha(e(12.57,12.85),()=>{
    mira(x,y,38+218*chega,37+210*chega,V,26,5)
    ligar('GYROSCOPE',[x-23,y+47],363,1007,V,38)
    impacto(x,y,13.07,92)
  })
}

function final(){
  const {angulo}=leitura(t,volta)
  const corte=e(53.89,54.39)*(1-e(57.32,57.78)), fim=e(57.53,58.14)
  const y=548-7*fim
  const x=cx-177*corte, esc=368+161*corte+12*fim
  guia(x,y,235-49*corte,angulo,.92)
  filmar({telefone:{giro:angulo*rad},largura:esc,x,y,alto:.035,ang:-.026,lente:3.21})
  if(corte>.001)alpha(corte,()=>{
    linha(399,541,594,541,W,3)
    circ(399,541,7,V,B,2)
    circ(710,547,183,sombra,aco,4)
    g.save()
    g.beginPath();g.arc(710,547,181,0,PI*2);g.clip()
    const p=vibrar(t,0)
    filmar({chip:p,x:710,y:547,largura:249,alto:.035,sombra:false})
    g.restore()
    seta(710+p.x*4.3,707,710+Math.sign(p.vx)*86,707,V,5,15)
    circ(710,547,182,null,prata,3.5)
  })
  titulo('SIMULATION',271,30)
  leituras(volta,t,-44*fim,e(59.15,59.4))
  alpha(fim,()=>mono('REAL READINGS CAN VARY NEAR ZERO',cx,1116,29,gelo))
}

export function telefone(){
  if(t<4.533)abertura()
  else if(t<9.3)foto()
  else if(t<11.833)curvaDoGiro()
  else if(t<13.667)abrirTelefone()
  else final()
}
