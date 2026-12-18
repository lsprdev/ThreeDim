import {t,grupo,alpha,rect,grad,linha,circ,curva,V,W,K,B,sin,cos,PI,mix,tracos,sinal,arco} from './pulso.mjs'
import {e,bat,m,cx,alvo,mono,pista,palavra,seta,neve,prata,frio,aco,morno} from './arte.mjs'
import {quadro} from './modelo.mjs'
import {alturaRelativa} from './antena.mjs'
import {ponta,flash} from './efeitos.mjs'
const prataEscura='#485662'
function haste(x,y,a,l,cor=V,peso=1){
  grupo(x,y,1,a,()=>{
    rect(0,-10*peso,l,20*peso,grad(0,-11*peso,0,12*peso,neve,aco,prataEscura,'#26333B'),neve,1.3*peso,3)
    rect(0,-7*peso,l,3*peso,cor)
    rect(0,1*peso,l,4*peso,'#121B21AD')
    for(const base of [13,l-39]){
      rect(base,-11*peso,26,22*peso,grad(0,-11*peso,0,11*peso,neve,aco,prata,prataEscura),neve,1.5,2*peso)
      for(const k of [5,10,15,20])linha(base+k,-7*peso,base+k,8*peso,prataEscura,1)
    }
  })
}
function pino(x,y,r,ang=0){
  grupo(x,y,r/28,ang,()=>{
    circ(0,0,33,K,prataEscura,2)
    circ(0,0,27,grad(-21,-22,21,22,neve,aco,'#2D3337',prata),neve,2)
    circ(0,0,22,null,neve,1)
    circ(0,0,17,K,morno,3)
    circ(0,0,9,prata)
    linha(-6,1,6,1,K,3)
    for(let k of [-1,1])circ(0,20*k,2.5,neve)
  })
}
function cabo(x,y,h,k=1){
  grupo(x,y,k,0,()=>{
    rect(-6,-20,12,h+32,grad(-6,0,6,0,prata,neve,aco),neve,1.1,3)
    rect(-8,-22,16,26,neve,aco,1.7,3)
    const d=`M0 ${h} v75 a44 44 0 0 1 -88 0 v-12`
    curva(d,null,neve,34)
    curva(d,null,'#202E39',30)
    curva(d,null,aco,16)
    curva(`M-6 ${h} v73 a37 37 0 0 1 -75 0`,null,prata,3)
    rect(-18,h+9,36,13,V,aco,2,4)
    rect(-105,h+49,34,15,prata,aco,1.5,4)
    for(let i=0;i<5;i++)rect(-14,h+30+7*i,28,3,'#212A30')
  })
}
// A vareta acompanha o fechamento e sai do guarda-chuva com o mesmo comprimento.
export function explicacao(carenagem){
  const u=e(22.49,23.75), q=e(24.63,25.85), v=e(26.78,27.8), abrir=e(20.04,20.9)
  const a=mix(.35,1.427,u)
  const raio=403,l=raio*cos(a),b=raio*sin(a)
  const x=m(21.51,22.65,651,493)-128*q
  const y=432+41*(1-abrir)-27*u
  alpha(1-e(21.55,22.34),()=>{
    carenagem(202,745+92*(1-abrir),.775)
    tracos([8,13],-24*t,()=>linha(313,742,441,742,prata,3))
    seta(369,742,311,742,frio,3.5,13)
  })
  const z=.796+.204*e(21.51,22.65)
  alpha(1-v,()=>grupo(x,y,z,0,()=>{
    cabo(0,0,466)
    const c=b*.54+Math.sqrt(Math.max(0,227**2-(.54*l)**2))
    for(let j=-4;j<=4;j++){
      const dx=l*sin(j/4*PI/2)
      linha(0,c,dx*.54,b*.54,prata,j%2?2:3)
      circ(dx*.54,b*.54,4,neve)
    }
    rect(-15,c-6,30,57,grad(-15,0,15,0,aco,neve,aco),prata,2,7)
    for(let j=-4;j<4;j++){
      const x1=l*sin(j/4*PI/2),x2=l*sin((j+1)/4*PI/2)
      const y1=b+(1-Math.abs(j/4))*31*(1-u),y2=b+(1-Math.abs((j+1)/4))*31*(1-u)
      const c=34*(1-.72*u)
      const d=`M0 0 Q${x1*.79} ${y1*.28} ${x1} ${y1} Q${(x1+x2)/2} ${(y1+y2)*.5-c} ${x2} ${y2} Q${x2*.79} ${y2*.28} 0 0`
      curva(d,j%2?grad(0,0,0,b,'#5B7A90','#304959','#142732'):grad(0,0,0,b,'#7E9BB0','#476478','#223C51'),neve,2)
      circ(x1,y1,4.7,prata,neve,1.5)
    }
    rect(-15,-7,30,13,prata,neve,2,4)
    linha(-l,b,0,0,prata,3)
    if(q>0)alpha(q,()=>tracos([8,9],0,()=>linha(0,0,l,b,prata,4)))
    if(t>22.72&&q<1)alpha(e(22.7,23.25)*(1-q),()=>{
      for(let i of [-1,1])seta(i*(l+148),282,i*(l+25),282,V,5)
    })
  }))
  const xx=mix(x+q*240,202,v), yy=mix(y-12*q,567,v)
  const r=mix(a,.008,v)
  const len=mix(z*raio+123*q,620,v),h=len/2
  const hinge=e(29.34,30.02)
  const volta=e(31.42,33.11)
  const incl=r+volta*(PI-.146)
  const jx=xx+h*cos(r),jy=yy+h*sin(r)
  const px=jx+h*cos(incl),py=jy+h*sin(incl)
  if(v>0)alpha(v,()=>{
    cabo(xx,yy,236)
    rect(xx-10,yy+8,20,62,prata,neve,1.8,4)
    pino(xx,yy,19)
    pista('FOLDING EXAMPLE',cx,310,neve,28)
    alpha(hinge,()=>mono('SLOW MOTION',cx,1116,27,prata))
  })
  if(q>0&&v<1)alpha(q*(1-v),()=>{
    grupo(xx,yy,1,r,()=>{
      for(const k of [0,len])linha(k,-13,k,-85,prata,2)
      for(const k of [-1,1]){
        const b1=len/2+k*19
        seta(b1,-69,k<0?1:len-1,-69,V,3,17)
      }
      mono('RIB',len*.5,-109,30,W)
    })
  })
  if(hinge>0){
    alpha(hinge,()=>{
      tracos([11,11],6*t,()=>{
        linha(jx,jy,jx+h,jy,prata,3)
        circ(jx+h,jy,16,null,prata,2.4)
        arco(jx,jy,h,0,PI-.146,'#758793',2.6)
      })
      arco(jx,jy,h,0,incl,V,4.1)
    })
  }
  if(v===0){
    haste(xx,yy,r,len,V,.45+.32*q)
  }else{
    haste(xx,yy,r,h,neve,.9)
    haste(jx,jy,incl,h,V,.9)
  }
  if(hinge>0){
    alpha(hinge,()=>{
      const z=1+1.12*bat(29.96,.34)
      pino(jx,jy,29*z,incl)
      const u=e(29.5,30.24)*(1-e(31.11,31.54))
      alpha(u,()=>{
        linha(cx,jy-37,cx,459,prata,2)
        rect(cx-76,402,152,57,B,prata,1.5,6)
        mono('HINGE',cx,431,31,W)
      })
    })
  }
  const foco=e(27.46,28.42)
  if(t<27.45)sinal(px,py,5+4*q)
  else{
    ponta([px,py],.53+.47*foco)
    alpha(foco*(1-e(29.14,29.75)),()=>{
      linha(px-16,py-25,px-94,py-107,V,2)
      mono('TIP',px-123,py-128,33,V)
    })
  }
  flash(29.93,jx,jy,.32)
  flash(33.08,px,py,.24)
}

export function dobrar(){
  const s=e(33.72,35.09)
  if(t<35.10){
    const u=m(33.98,35.12,0,1)
    const p=quadro({x:201+124*s,y:565+66*s,alvo:[.27,.04,0],yaw:-.018,alt:.022,roll:1.523-1.21*u,ppm:205-45*s,
      isolada:true,abertura:u})
    linha(...p.inicio,...p.junta,neve,10-5*s)
    linha(...p.junta,...p.ponta,V,10-5*s)
    pino(...p.junta,26-11*s,PI*u)
    ponta(p.ponta)
    tracos([9,15],0,()=>linha(210,940,818,940,aco,2))
    pista('ONE RIB',cx,392,prata,31)
    flash(35.08,...p.junta,.66)
    return
  }
  const u=1-e(35.94,37.76),k=e(35.16,37.95)
  const p=quadro({yaw:m(35.13,37.96,-.18,.37),alt:.35+.29*sin(k*PI)-k*.19,
    roll:-.18+.18*k,abertura:u,painel:1-e(35.66,37.47),
    ppm:138+91*(1-u),y:727,x:cx,onda:m(35.59,37.06,1.31,-.31)})
  ponta(p.ponta,1-e(37.45,37.93))
  pista('SIMPLIFIED DESIGN',cx,310,neve,28)
  flash(35.08,cx,625,.45)
  flash(37.76,cx,591,.12)
}

function cilindro(x,y,r,h,padrao){
  const met=padrao?prata:V
  grupo(x,y,1,0,()=>{
    rect(-r,0,r*2,h,grad(-r,0,r,0,'#1A292F',padrao?'#596D78':'#738E1A','#142126'),met,1.8,8)
    for(let i=0;i<24;i++){
      const a=PI*(i+.5)/24,x=cos(a)*r
      alpha(.25+.71*sin(a),()=>linha(x,9,x,h-7,i%2?met:W,2.7))
    }
    for(const z of [4,h-5]){
      rect(-r-3,z-7,2*r+6,14,grad(-r,0,r,0,aco,neve,aco),neve,1.2,3)
      for(let i=0;i<11;i++)circ(-r+9+11.6*i,z,2.8,prataEscura)
    }
    for(let i=0;i<2;i++)rect(-r-2,h*.14+i*13,2*r+4,7,aco,prata,1)
  })
}
export function alturas(){
  const u=e(37.95,39.25), k=e(39.64,41.71)
  const y=926,h=502,a=235,b=684
  pista('FOLDED HEIGHT',cx,309,neve,30)
  const inicio=1-e(37.95,38.64)
  if(inicio>0)quadro({yaw:.37,alt:.16,roll:0,abertura:0,painel:0,ppm:229,y:727,opacidade:inicio})
  alpha(u,()=>{
    linha(92,y,931,y,neve,3)
    const yy=y-h*u
    cilindro(a,yy,68,h*u,true)
    tracos([10,10],-34*t,()=>linha(a+73,yy,904,yy,prata,2))
    for(let i=0;i<21;i++){
      const yy=y-h*u*(i/20)
      linha(113,yy,i%5===0?140:126,yy,i%5?aco:neve,i%5?1.5:2)
    }
    mono('CONVENTIONAL',a+10,y+59,29,neve)
    mono('RADIAL RIBS',a+10,y+103,27,prata)
  })
  const w=e(38.33,39.55)
  alpha(w,()=>{
    const y1=y-alturaRelativa*h*w
    quadro({x:b,y:933,ppm:178*w,yaw:-.15+.15*sin(t*.93),alt:.018,fov:12,roll:0,
      abertura:0,painel:0,recorte:[b-115,y1-27,230,28+(y-y1)]})
    linha(b-82,y1,b+198,y1,V,3)
    linha(b-82,y-2,b+83,y-2,V,3)
    mono('TAIJING-6',b,y+59,32,V)
    mono('MINOSPACE',b,y+103,27,prata)
    mono('100',a,y-h-47,37,W)
    mono('≈55',b+145,y1+41,35,V)
  })
  alpha(k,()=>{
    const yy=y-h,medio=yy+h*.225
    seta(872,medio,872,yy+3,V,3.6,16)
    seta(872,medio,872,y-h*alturaRelativa-3,V,3.6,16)
    palavra('45%',602,medio-34,328,83,V)
    mono('≈',422,medio-31,54,V)
    mono('SHORTER',608,medio+52,34,neve)
  })
}
