// Câmera solidária ao chip. A miniatura repete a orientação vista de fora.
import {t,grupo,tracos,circ,linha,rect,arco,curva,alpha,PI,V,W,B,cos,sin,lim,grad,texto} from './pulso.mjs'
import {cx,aco,prata,gelo,sombra,cobre,frio,e,titulo,faixa,mono,seta,impacto,mira,pulso,ligar} from './arte.mjs'
import {vibrar,dentes,referencia,periodo,leitura,volta,rad} from './giro.mjs'
import {filmar} from './modelo.mjs'

const cy=729

function miniatura(a,velocidade=0,x=802,y=404){
  grupo(x,y,1,0,()=>{
    circ(0,0,110,'#0A111BF5',aco,3)
    for(let i=0;i<32;i++)grupo(0,0,1,i*PI/16,()=>{
      linha(91,0,100,0,i%4===0?W:aco,i%4===0?3:1.6)
    })
    tracos([5,6],0,()=>linha(0,-98,0,91,prata,2))
    const ang=-a*rad-PI/2
    arco(0,0,101,ang,-PI/2,V,5)
    circ(101*cos(ang),101*sin(ang),6,V)
    if(velocidade){
      const arcoReal=Math.sign(velocidade)*.57
      grupo(0,0,1,-.14+t*.064,()=>{
        arco(0,0,117,PI-Math.abs(arcoReal),PI+Math.abs(arcoReal),V,5.1)
        seta(117*cos(PI+arcoReal*.83),117*sin(PI+arcoReal*.83),
          117*cos(PI+arcoReal*1.19),117*sin(PI+arcoReal*1.19),V,4.2,18)
      })
    }
  })
  filmar({telefone:{giro:a*rad},x,y,largura:1120,alto:.02,lente:2.1,sombra:false})
}

function movimento(p,po,forca=1){
  const [x,y]=p(po.x,po.y,6)
  const lado=Math.sign(po.vx),A=Math.abs(po.vx)
  // A seta branca dá o sentido do arraste. O trecho Volt revela o eixo de leitura.
  const k=lim(A*4)
  const l=34+68*A
  alpha(forca,()=>{
    tracos([9,9],-13*t,()=>linha(x-128,y,x+128,y,sombra+'DB',3))
    tracos([9,9],-13*t,()=>linha(x-128,y,x+128,y,prata,1.4))
    alpha(k,()=>{
      seta(x-lado*l*.81,y,x+lado*l,y,B,16,31)
      seta(x-lado*l*.81,y,x+lado*l,y,W,8.4,26)
    })
    if(Math.abs(po.giro)>.005){
      const yy=Math.sign(-po.y),r=28+Math.abs(po.y)*21.5
      alpha(k,()=>{
        seta(x,y,x,y+yy*r,B,16,30)
        seta(x,y,x,y+yy*r,V,9,25)
      })
    }
    circ(x,y,9,W,sombra,4)
  })
}

function rastroDaMassa(p){
  const r=e(33.1,33.64)*(1-e(35.6,35.97))
  if(r<.005)return
  alpha(r,()=>{
    const d=new Path2D()
    for(let j=0;j<=66;j++){
      const instante=t-periodo*.775*(1-j/66)
      const a=vibrar(instante,referencia(instante).ganho)
      const xy=p(a.x,a.y,6)
      j?d.lineTo(...xy):d.moveTo(...xy)
    }
    curva(d,null,B,14);curva(d,null,V,6.1)
  })
}

function maquina(){
  const giro=referencia(t), abre=e(24.74,25.67), vaiDentro=e(25.19,27.21)
  const pausa=e(27.46,28.3),busca=e(30.31,31.45),perto=e(32.34,35.92)
  const q=vibrar(t,giro.ganho)
  const escala=275-83*vaiDentro-21*pausa+39*busca-95*perto
  const y=cy+67*perto
  const roll=.35*(1-vaiDentro)+.067*pausa*(1-busca)
  const p=filmar({chip:{...q,tampa:abre},largura:escala,y,
    ang:-.41+.24*vaiDentro+.17*busca,alto:.64-.28*vaiDentro-.28*busca-.08*perto,roll,lente:2.4})
  const [x0,y0]=p(q.x,q.y,5.7)
  if(t<28.3){
    alpha(e(25.45,25.99)*(1-e(27.8,28.25)),()=>{
      ligar('SILICON',p(q.x-11,q.y-8,5.66),321,1026,cobre,34)
    })
    const ref=e(26.83,27.25)*(1-e(27.64,28.28))
    alpha(ref,()=>{
      circ(x0,y0,63,'#FE7739',W,6.5)
      circ(x0,y0,47,null,'#C05231',3)
      circ(x0,y0,17,'#FFBA78')
      for(let j=0;j<4;j++)grupo(x0,y0,1,PI/4+j*PI/2,()=>rect(24,-5,21,10,sombra))
    })
    impacto(x0,y0,27.16,73,cobre)
  }
  alpha(e(27.98,28.32),()=>{
    rastroDaMassa(p)
    movimento(p,q,1-.6*pulso(34.73,.72))
  })
  if(t>=31.23){
    // Referências fixas na base, além das quais a moldura oscila.
    alpha(e(31.23,31.62),()=>{
      for(const s of [-1,1]){
        const [x,y]=p(s*41,0,5.8)
        const [,yy]=p(s*41,q.y,5.8)
        linha(x-26,y,x+26,y,sombra,7)
        linha(x-26,y,x+26,y,prata,2.4)
        circ(x,yy,8.8,V,sombra,2.5)
      }
    })
  }
  if(t<35.93){
    rect(0,225,1080,148,grad(0,225,0,373,B+'F9',B+'BF',B+'00'))
    titulo(t<30.27?'3D MODEL  /  SLOWED DOWN':'MOTION EXAGGERATED',281,30,gelo)
  }else{
    const direita=t<37.4
    const x=cx-109
    rect(0,228,1080,242,grad(0,279,0,470,B+'F2',B+'00'))
    const cor=direita?V:frio, s=direita?1:-1
    grupo(x,359,1+.044*pulso(direita?36.45:37.89,.25),0,()=>{
      faixa(direita?'RIGHT':'LEFT',0,0,cor,47)
      seta(s*104,0,s*198,0,cor,7.5,22)
    })
  }
  alpha(e(25.47,25.82),()=>miniatura(giro.angulo,giro.ganho))
}

function carga(q,largura=304){
  const max=2.5
  for(const [rotulo,nivel,cor,lado] of [['A',q.qa,V,-1],['B',q.qb,frio,1]]){
    const x=cx+lado*214
    rect(x-198,975,396,124,'#081018F9',aco,2,19)
    mono(rotulo,x-150,1038,48,cor)
    if(t>=45.9&&t<47.5)alpha(pulso(lado===-1?46.43:46.97,.19),()=>mira(x,1037,401,132,cor,27,5))
    rect(x-106,1016,largura-33,43,'#223847',null,0,6)
    rect(x-106,1016,(largura-33)*nivel/max,43,cor,null,0,6)
    for(let i=1;i<10;i++){
      const a=x-106+i*(largura-33)/10
      linha(a,1016,a,1059,sombra+'B2',2.2)
    }
  }
}

function cotas(p,q,progresso){
  alpha(progresso,()=>{
    for(const s of [-1,1]){
      const cor=s>0?V:frio
      const [x,y]=p(s>0?52:59.3,8*s,5.39)
      const [xx,yy]=p(s>0?52:59.3,s*2+q.y,5.39)
      const x0=(x+xx)/2
      linha(x0,y,x0,yy,cor,5)
      for(const [a,b] of [[x,y],[xx,yy]]){
        linha(a-24,b,a+24,b,B,12)
        linha(a-22,b,a+22,b,cor,6)
      }
      const [tx,ty]=p(63.1,s*10,5.42)
      circ(tx,ty,30,sombra,cor,3)
      mono(s>0?'A':'B',tx,ty,42,cor)
    }
  })
}

function leituraDosDentes(){
  const seguir=e(38.87,39.97),cargas=e(42.21,42.92)
  const amostra=t>=45.9, voltaAtiva=t>=49.9
  const regresso=leitura(t,volta)
  const q=dentes(t)
  const focoX=54.3*seguir
  const larg=116*(1-seguir)+49.7*seguir
  const y=cy-94*cargas
  const p=filmar({chip:{...q,foco:seguir},largura:larg,y,alto:.108*(1-cargas),ang:-.107*seguir*(1-cargas),
      alvo:[focoX,0,4.67],lente:3.9})
  const ref=p(54.3,0,5.38)
  alpha(1-seguir,()=>mira(ref[0],ref[1],239,322,V,24,4.6))
  cotas(p,q,e(39.58,40.14))
  if(!amostra){
    rect(0,228,1080,183,grad(0,228,0,411,B,B+'E2',B+'00'))
    titulo(t<42.633?'MOTION EXAGGERATED':'SAME VOLTAGE',290,32,W)
    alpha(e(42.65,43.05),()=>{
      faixa('CHARGE',cx,931,W,31)
      carga(q)
    })
  }else{
    // Mesmo ponto em uma passagem para a direita. As velocidades são
    // expressas em unidades relativas para a comparação em câmera lenta.
    rect(0,227,1080,186,grad(0,227,0,413,B,B+'ED',B+'00'))
    const xf=voltaAtiva?cx-108:cx
    mono('RIGHTWARD PASS',xf-37,314,32,W)
    seta(xf+123,314,xf+212,314,W,4.8,14)
    const [xx,yy]=p(64,0,5.5),[,ym]=p(64,q.y,5.5)
    tracos([8,9],0,()=>linha(xx-392,yy,xx+159,yy,W+'E7',3.7))
    const xa=xx+65
    seta(xa,yy,xa,ym,W,7,19)
    circ(xa,yy,6,W)
    if(voltaAtiva){
      grupo(837,314,.76,0,()=>grupo(-837,-314,1,0,()=>miniatura(regresso.angulo,-1,837,314)))
      rect(208,937,599,125,sombra,aco,3,20)
      mono('GYRO',327,1001,39,V)
      texto(String(Math.round(regresso.velocidade)).replace('-','−')+'°/s',596,1001,80,V)
    }else{
      faixa(t<47.5?'SLOW TURN':'FAST TURN',cx,931,W,31)
      carga(q)
    }
  }
}

export function interior(){
  if(t<38+26/30)maquina()
  else leituraDosDentes()
}
