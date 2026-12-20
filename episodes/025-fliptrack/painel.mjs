import {g,t,grupo,alpha,rect,circ,linha,curva,grad,radial,brilho,PI,sin,cos,mix,V,W,B,lim,texto,tracos} from './pulso.mjs'
import {e,vai,sai,pulso,cx,prata,gelo,frio,cobre,aco,verde,sombra,mono,sprint,mira,seta,faixa,
        titulo,impacto,rn,ligar,trajetoria} from './arte.mjs'
import {X,Y,centro,alvo,pixel} from './mecanica.mjs'
import {filmar} from './modelo.mjs'

function aviao(x,y,tamanho,ang=0,cor=W){
  grupo(x,y,tamanho/164,ang,()=>{
    curva('M81 0 Q78 -8 58 -9 L18 -10 L-19 -69 Q-21 -74 -29 -74 L-35 -74 L-19 -11 L-58 -8 L-75 -26 L-84 -26 L-78 -2 L-78 2 L-84 26 L-75 26 L-58 8 L-19 11 L-35 74 L-29 74 Q-21 74 -19 69 L18 10 L58 9 Q78 8 81 0 Z',cor)
    for(const s of [-1,1]){
      rect(-14,s*38-4,23,8,cor,null,0,3)
      curva('M55 0 l-3 '+(s*5)+' l6 '+(-s)+' l1 '+(-4*s)+' Z',sombra)
    }
  })
}
function pinos(x,y,k=1){
  grupo(x,y,k,0,()=>{
    for(let i=-4;i<=4;i++){
      const h=pulso(.14+.084*(i+4),.11)
      const u=.82+.18*sai(.028*(i+4),.14+.04*(i+4))
      if(u<.03)continue
      grupo(i*57,0,u,0,()=>{
        rect(-6,-51-h*28,12,84,grad(-6,0,6,0,aco,gelo,prata,aco),null,0,4)
        rect(-15,-23,30,49,grad(-15,0,15,0,'#344955','#8092A0','#283640'),null,0,4)
        for(let j=0;j<6;j++)rect(-15,-16+6*j,30,4,h>.42?V:grad(-15,0,15,0,'#9B3E1A','#FFBD83','#DE753C'),null,0,1)
        rect(-9,-55-h*28,18,8,h>.12?W:V,null,0,2)
      })
    }
  })
}

function dimensoes(p,entrada=0,saida=1,vertical=1){
  const [x,y]=p(X(1)-8,Y(1)+8,4),[a,b]=p(X(50)+8,Y(1)+8,4)
  const [,z]=p(X(1)-8,Y(9)-8,4)
  const l=x+26,r=a-23,q=Math.min(y,b)-60
  alpha(entrada*saida,()=>{
    for(const i of [l,r])linha(i,q-23,i,q+25,prata,2.5)
    seta(cx-79,q,l,q,prata,3,12)
    seta(cx+79,q,r,q,prata,3,12)
    mono('50',cx,q,50,W)
  })
  alpha(vertical*saida,()=>{
    const u=Math.min(910,a+52)
    const h=(y+z)/2
    seta(u,h-35,u,y,prata,3,11)
    seta(u,h+35,u,z,prata,3,11)
    mono('9',u,h,45,W)
  })
}
function alvoDoQuadro(p,c=V,abertura=0,r=1){
  const [x,y]=p(...alvo),[a,b]=p(alvo[0]+8,alvo[1],alvo[2])
  const l=(Math.hypot(x-a,y-b)*1.96+abertura)*r
  mira(x,y,l,l,c,Math.min(35,l*.23),5)
  return [x,y,l]
}

export function gancho(){
  const giro=e(-.173,.317),salto=pulso(.32,.101)
  const longe=e(1.02,2.04),perto=e(3.26,4.29)
  const peso=longe*(1-perto)
  const w=Math.exp(mix(Math.log(mix(41+11*sai(0,1.06),112-8*e(4.28,5.54),perto)),Math.log(1198),peso))
  const dx=centro[0]*peso+(1-peso)*mix(1.44,-4.6,perto)
  const dh=centro[1]*peso
  const p=filmar({alvo:[dx,dh,7*(1-peso)],largura:w,x:cx-25*peso,y:696-24*salto+31*peso,
      ang:(.18-.19*sai(.1,1.47))*(1-perto)-.11*perto,alto:.075+.26*(1-longe)+.075*perto,
      roll:-.093*(1-longe)+.038*perto,lente:2.21,
      painel:{girar:giro+.017*salto,detalhe:1,trilho:false,base:.72+.28*longe,foco:1}})
  const [x,y]=p(...alvo)
  alpha(1-e(1.1,1.45),()=>{
    impacto(x,y,.26,193,V)
    rect(0,857,1080,493,grad(0,857,0,1240,B+'00',B+'E9',B))
    pinos(cx,1054,1.13)
  })
  alpha(1-e(3.27,3.65),()=>{
    alpha(1-longe,()=>rect(0,100,1080,343,grad(0,234,0,443,B,B+'DA',B+'00')))
    titulo('OUR 3D MODEL',317,37,gelo)
    alpha(e(1.74,2.1),()=>{
      dimensoes(p,1,1-e(3.22,3.47))
      mono('50 × 9',cx,971,58,V)
      pinos(cx,1095,.58)
    })
  })
  alpha(e(3.8,4.11),()=>{
    const [a,b,l]=alvoDoQuadro(p,W,16+27*pulso(4.55))
    const sx=a+.5*l+76,sy=b-.5*l-93
    seta(sx,sy,a+l*.5+12,b-l*.5-12,V,6,20)
    circ(sx,sy,9,V)
  })
}

function glifo(num,x,y,k,marca=true){
  grupo(x,y,k,0,()=>{
    for(let i=0;i<3;i++)for(let j=0;j<5;j++){
      const especial=i===2&&j===1,ativo=pixel(i+33,j+3,num)
      rect(i*31-44,j*31-75,26,26,ativo?V:'#354450',null,0,3)
      if(especial&&marca)mira(31,-31,32,32,W,9,2.9)
    }
  })
}
export function portao(){
  const voa=e(5.433,8.56),volta=e(5.74,6.27)
  const muda=e(8.89,9.63)
  const p=filmar({alvo:[X(32)+.8+6*muda,Y(5),6.2],largura:183-23*muda,
    ang:.19-.23*e(5.433,9.19),alto:.078+.024*sin(1.9*t),roll:-.047+.047*muda,
    y:794+12*muda,painel:{girar:1-volta,detalhe:1,trilho:false}})
  rect(0,191,1080,383,grad(0,345,0,574,B,B+'F8',B+'00'))
  alpha(1-muda,()=>{
    titulo('GATE CHANGE',300,34,gelo)
    const yy=434
    for(const i of [-1,1]){
      const a=i===-1?1-e(7.4,7.93):e(7.4,7.93)
      sprint(i===-1?'16':'18',cx+i*228,yy,192,93+11*a,a>.5?V:gelo)
    }
    tracos([9,12],-24*t,()=>linha(cx-116,yy,cx+116,yy,prata,3))
    const x=mix(cx-98,cx+98,voa)
    aviao(x,yy-sin(PI*voa)*22,87,-.18*cos(PI*voa))
  })
  alpha(e(5.53,5.76)*(1-e(6.18,6.43)),()=>{
    const [mx,my]=p(...alvo)
    mira(mx,my,95,95,W,19,3.2)
    grupo(mx+101-21*volta,my,1,0,()=>{
      for(const i of [0,1])curva('M'+(i*31)+' 0 l28 -20 v40 Z',W)
    })
  })
  alpha(muda,()=>{
    const [x,y,l]=alvoDoQuadro(p,W,9+17*pulso(10.77))
    const k=e(9.69,10.2)
    alpha(k,()=>{
      for(const i of [-1,1])glifo(i===-1?16:18,cx+i*191,380,1.19)
      seta(cx-56,380,cx+56,380,W,6,22)
      const a=x+l*.5+9
      linha(a,y-l*.46,a+41,y-l*.46-41,W,3)
      circ(a+41,y-l*.46-41,6,W)
    })
  })
}

export function origem(){
  if(t<14.567){
    const k=sai(12.43,13.86)
    filmar({alvo:[-141,-19,0],largura:931+125*k,ang:-.49+.29*k,alto:.36-.12*k,
      roll:-.153+.062*k,y:773,painel:{seis:16},carreta:{x:X(7)+32*k}})
    grupo(cx,461-31*k,.84+.16*k,-.05,()=>{
      sprint('FLIPTRACK',0,0,746,140,W)
      mono('BY GRIFFOTRON',1,128,34,V)
    })
    titulo('OUR 3D MODEL',1055,31)
  }else if(t<17.467){
    const a=e(14.567,15.27),b=e(16.57,17.467),giro=e(15.03,16.48)
    const w=94-53*a+36*b
    const p=filmar({alvo:[.91,0,14.3*(a-b)],largura:w,y:702+29*(a-b),lente:2.7,alto:.29+.2*(a-b),
      roll:-.115*sin(PI*giro),ang:-.11+.27*sin(PI*giro),
      painel:{girar:giro,extrai:14.3*(a-b),separa:8.86*(a-b),detalhe:1,
        base:1-.79*(a-b),foco:1,livre:1,trilho:false}})
    alpha((a-b),()=>faixa('FlipTrack',263,340,V,35))
  }else{
    const k=sai(17.46,18.47)
    const p=filmar({alvo:centro,largura:1020+132*k,x:480,y:712,
      alto:.24-.201*k,ang:.27-.27*k,roll:.074*(1-k),painel:{trilho:false}})
    titulo('OUR 3D MODEL',343,36,gelo)
    dimensoes(p,e(18.14,18.48),1,e(19.24,19.69))
    alpha(k,()=>{
      const u=e(19.04,19.53)
      mono('50',cx-81*u,965,68,V)
      alpha(u,()=>mono('× 9',cx+59,965,68,V))
    })
  }
}

// Diagrama da alternativa hipotética. Uma bobina, dois terminais e uma face por posição.
function bobina2D(x,y,tam){
  grupo(x,y,tam/132,0,()=>{
    rect(-65,-62,127,127,'#050B0E',null,0,13)
    rect(-63,-63,126,122,grad(-59,-62,54,62,'#617481','#2A3947','#0D1319'),null,0,12)
    rect(-59,-59,118,115,grad(-50,-57,52,49,'#1A252E','#27323C'),null,0,9)
    if(tam>61){
      for(const j of [-1,1])for(const i of [-1,1]){
        circ(51*i,50*j,4.6,'#10191F')
        circ(51*i,50*j,3.4,prata)
        linha(51*i-1.4,50*j+1.4,51*i+1.4,50*j-1.4,B,1.55)
      }
    }
    rect(-53,-13,109,24,grad(0,-13,0,11,aco,W,aco),null,0,6)
    rect(-38,-41,76,82,'#682619',null,0,6)
    const cobreFio=grad(0,-44,0,43,'#9F361A','#FFD6A1','#F59651','#C0501A','#732D1B','#F3924E')
    const n=tam>50?12:4
    for(let i=0;i<n;i++)rect(-34+68*i/n,-40,63/n,80,cobreFio,null,0,3)
    for(const i of [-1,1]){
      rect(36*i-5,-46,10,92,grad(0,-45,0,46,'#AEBAC5',W,'#465764','#8CA1B1'),null,0,3)
      rect(24*i-4,38,8,15,'#EAAC6C',null,0,1.8)
    }
  })
}
export function hipotese(){
  const recuo=e(22.11,24.44),solta=e(20.8,21.58)
  const lado=Math.exp(mix(Math.log(321-23*solta),Math.log(18.04),recuo))
  const mx=cx-lado*.5*recuo,my=677-30*recuo
  const saiTela=e(25.68,26.033)
  alpha(1-saiTela,()=>{
    const pecas=[]
    for(let i=0;i<50;i++)for(let j=0;j<9;j++){
      const x=mx+(i-24)*lado,y=my+(j-4)*lado
      if(x<-lado||x>1080+lado||y<0||y>1370)continue
      const n=i*9+j,d=Math.max(Math.abs(i-24),Math.abs(j-4))
      const liga=d===0?solta:sai(21.95+d*.062,22.27+d*.062+rn(n)*.3)
      if(liga<.005)continue
      const w=lado*(.1+.87*liga)
      pecas.push([x,y,w,n])
      for(const h of [-1,1]){
        const a=x+h*.178*w,b=y+w*.33
        const fx=cx+551*(rn(n+h*315)-.5)
        const dx=(rn(n+3)-.5)*(.47+.33*recuo)*530
        const c=h===-1?'#DE6A38':'#7F9CA9'
        const curvaFio='M'+a+' '+b+' C'+a+' '+(b+232)+' '+(fx+dx)+' '+(b+187+rn(48+n)*284)+' '+fx+' 1192'
        if(w>53)curva(curvaFio,null,sombra,Math.max(w*.079,2))
        alpha(.93-.43*recuo,()=>curva(curvaFio,null,c,Math.max(w*.05,1.2)))
      }
    }
    for(const [x,y,w] of pecas)bobina2D(x,y,w)
    alpha(1-solta,()=>{
      filmar({alvo:[0,0,2],largura:48,ang:-.23-.31*solta,alto:.26,roll:-.083,y:686-73*solta,
        x:cx-321*solta,painel:{isolado:true,girar:1}})
    })
    rect(0,144,1080,387,grad(0,244,0,531,B,B+'DF',B+'00'))
    titulo('WHAT IF?',310,40,W)
    alpha(1-e(22.49,22.87),()=>faixa('1 PER TILE',cx,421,cobre))
    const k=e(23.56,24.15)
    alpha(k,()=>{
      sprint('450',cx,413,287,91,W)
      rect(0,761,1080,451,grad(0,761,0,1212,B+'00',B+'E3',B+'00'))
      mono('ELECTROMAGNETS',cx,912,42,cobre)
    })
  })
}
