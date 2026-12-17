import {g,t,V,W,S,D,B,K,PI,TAU,sin,cos,abs,max,min,clamp,mix,suave,ease,exp,pop,sino,
        grupo,alpha,box,paint,circ,arc,line,path,dash,rad,grad,glow,txt,mono,cruz,onda,
        ganho,marca,grade,legenda,insercao} from './desenho.mjs'
import {fone,lateral,mic,altoFalante,ouvido,canal} from './fone.mjs'

import {mira,cota,base} from './grafismos.mjs'

const mid=510
function fundo(){
  box(0,0,1080,1920,rad(mid,795,990,'#191D1F','#0B0C0E'))
  grade(.19,36,t*5)
  for(const x of [88,938])for(const y of [326,1257])cruz(x,y,9,'#71777D',1.8)
  for(const x of [88,938]) {
    for(let i=-8;i<=8;i++){
      const y=790+i*41
      const h=i%4===0?13:6
      line(x-h/2,y,x+h/2,y,'#646870',1.6)
    }
  }
}
function titulo(str,y,s=66,c=W){
  txt(str,mid,y,s,c,'Sprint','center',799)
}

function abertura(z){
  const p=ease(0,.48,z)
  const zoom=exp(1.49,1.91,z)
  const tremer=sin(z*TAU*3.4)
  grupo(mid,806-119*zoom,1+.069*p+.027*z+zoom*3.7,-.036*(1-p),()=>{
    fone({sinal:1,pulso:tremer})
    for(let k=0;k<8;k++){
      const x=-145+k*41.4
      line(x,235,x,235+(k%2?9:15),'#B6BBC199',2)
    }
  })
  alpha(1-zoom,()=>{
    mono('STEADY HUM',mid,626,30,S)
    txt('240',mid-41,721,107,V,'Grotesk')
    mono('Hz',mid+92,744,36,W,'left')
    for(let i=0;i<3;i++){
      const p=(z*.9+i/3)%1
      alpha(.78*(1-p),()=>{
        for(const x of [1,-1]){
          line(mid+x*(222+135*p),375,mid+x*(268+135*p),375,S,2)
          line(mid+x*(210+135*p),388,mid+x*(235+135*p),388,V,3)
        }
      })
    }
  })
}

function experimento(){
  const entra=ease(1.67,2.02)
  const vai=suave(2.82,3.44)
  const anti=ease(3.19,3.77)
  const colapso=exp(3.83,4.50)
  const amp=ganho[0]-ganho[1]
  const y=778
  const d=185*vai*(1-colapso)
  const ph=-8*t
  const w=820
  const h=mix(153,112,vai)
  alpha(entra,()=>{
    alpha(1-colapso,()=>{
      mono('HUM',mid,y-d-h-82,32,W)
      base(mid,y-d,w)
      if(anti>0)base(mid,y+d,w)
      onda(mid-410,mid+410,y-d,h,2.5,ph,W,7,true)
      alpha(anti,()=>{
        mono('INVERTED COPY',mid,y+d+h+80,32,V)
        cruz(mid,y,23*(1-colapso),V,6)
        onda(mid-410,mid+410,y+d,-h*anti,2.5,ph,V,7,true)
      })
      for(const j of [-1,1]){
        const x=mid+j*360
        const y0=y-d-h-28
        const y1=y+d+h+28
        line(x,y0,x+j*30,y0,S,3)
        line(x+j*30,y0,x+j*30,y0+25,S,3)
        line(x,y1,x+j*30,y1,S,3)
        line(x+j*30,y1,x+j*30,y1-25,S,3)
      }
      alpha(1-vai,()=>{
        mono('240 Hz',mid,y+239,30,V)
        for(let i=0;i<56;i++){
          const x=mid-343+i*12.5
          line(x,1116,x,1116+sin(i*.27-t*7)*22,V,5)
        }
      })
    })
    alpha(colapso,()=>{
      onda(mid-404,mid+404,y,h*amp,2.5,ph,V,7,true)
      glow(mid,y,360,V,.18*sino(4.48,.11))
      const p=ease(4.35,4.67)
      alpha(p,()=>{
        mono('AT YOUR EAR',mid,y-99,32,S)
        titulo('QUIET',y+157+25*(1-p),106,V)
        const x=mix(114,908,suave(4.43,5.38))
        glow(x,y,55,V)
        circ(x,y,10,W)
      })
    })
  })
}

function carcaca(){
  const p=ease(5.31,5.98)
  const q=exp(6.08,6.77), z=exp(6.86,7.59)
  if(q<1)alpha((1-q)*p,()=>grupo(mid,800,1.22-.2*p,-.19*(1-p),()=>{
    fone({sinal:0,abrir:135*q})
  }))
  if(q>0)alpha(q,()=>{
    grupo(mid+36+z*790,818, .65+q*.33+z*2.38, (1-q)*-.5,()=>{
      mira(0,0,355,t*.2)
      lateral(q)
    })
    alpha(1-z,()=>cota(ease(6.27,6.67),mid-206,818,mid-341,490,'MIC'))
  })
}
function microfone(){
  const ini=exp(7.11,7.59)
  const pulso=sin(t*13.7)
  const x=mix(507,669,ease(7.55,8.16))
  grupo(x,761,.93+.10*ini,0,()=>{
    alpha(.47,()=>mira(0,0,291, -t*.185))
    mic(1)
  })
  const a=ease(7.49,7.97)
  alpha(a,()=>{
    for(let i=0;i<3;i++){
      const s=(t*1.25+i/3)%1
      alpha((1-s)*.9,()=>arc(335,742,47+s*146,-.87,.87,V,4))
    }
    onda(86,406,745,63+pulso*17,2.65,-t*12,W,6,true)
  })
  const op=ease(7.27,7.89)
  cota(op,x-99,614,x-160,477,'MIC')
  alpha(op,()=>{
    mono('240 Hz',254,891,29,W)
    const p=ease(8.23,9.04)
    path(`M${x} 1057v76q0 37 -37 37H240`, null,'#515A5F',3)
    for(let i=0;i<4;i++) {
      const k=(t*1.42+i*.25)%1
      alpha(p,circ.bind(null,x-420*k,1170,6,V))
    }
    box(147,1123,117,89,B,V,3,12)
    for(let i=-2;i<3;i++){
      line(205+i*19,1112,205+i*19,1123,S,3)
      line(205+i*19,1212,205+i*19,1223,S,3)
    }
    mono('CHIP',205,1168,32,V)
  })
}
function driver(){
  const k=ease(9.27,9.82)
  const q=exp(10.12,10.81)
  const pulso=sin(TAU*3.35*t)
  if(q<1){
    grupo(mid,822,.8+.21*k+q*1.07,.07*(1-k),()=>{
      mira(0,0,368,t*-.32)
      for(let i=0;i<3;i++){
        const p=(t*1.27+i/3)%1
        alpha((1-p)*.7,()=>circ(0,0,268+155*p,null,V,3))
      }
      altoFalante(pulso)
    })
    alpha(1-q,()=>cota(k,mid+91,659,mid-5,426,'SPEAKER'))
  }
}
function copia(){
  const p=exp(10.43,11.25)
  const ph=-t*6
  const x=mid
  for(const lado of [-1,1]){
    const a=lado<0?1:p
    const y=790+lado*183
    const cor=lado<0?W:V
    alpha(a,()=>{
      base(mid,y,768)
      onda(126,894,y,119*(lado<0?1:cos(PI*p)),2.1,ph,cor,7,true)
      mono(lado<0?'HUM':'INVERTED COPY',x,y+176*lado,32,cor)
    })
  }
  alpha(p,()=>{
    for(const z of [-1,1]){
      const x=mid+330*z
      arc(x,790,48,z>0?-.99:PI-.99,z>0?1.13:PI+1.13,S,4)
    }
    txt('180°',mid,791,64,V)
  })
}

function soma(){
  const earIn=ease(12,12.56),earOut=exp(12.86,13.46)
  const col=suave(14.21,14.59),d=148*(1-col)
  const y=824, x=mix(336,mid,earOut)
  const w=mix(484,782,earOut),h=mix(65,119,earOut)*(1-col)
  const ph= (1-suave(12.97,13.61))*(13.55-t)*5.9
  if(earOut<1)alpha(1-earOut,()=>{
    grupo(764+76*(1-earIn),795,.9,-.18,()=>{
      path(ouvido,grad(0,-212,0,214,'#303538','#14181A'),W,6)
      path(canal,null,S,7)
      circ(-79,54,12,V)
      glow(-79,54,90,V,.47)
    })
    cota(earIn,684,868,557,1150,'EAR')
  })
  alpha(1-col,()=>{
    for(const lado of [-1,1]){
      const sy=y+d*lado,cor=lado<0?W:V
      base(x,sy,w)
      onda(x-w/2,x+w/2,sy,-h*lado,2.15,ph,cor,7,true)
      const foco=lado===-1?ease(13.23,13.54):ease(13.44,13.73)
      alpha(foco,()=>{
        const cy=sy+lado*h
        dash([6,10],()=>line(mid,y,mid,cy,cor,2.4))
        glow(mid,cy,83,cor,.28+.53*sino(lado===-1?13.59:14.27,.11))
        circ(mid,cy,12,cor)
        circ(mid,cy,23,null,cor,3)
        mono(lado===-1?'PEAK':'DIP',mid,cy+lado*68,37,cor)
      })
    }
  })
  const p=exp(15.35,15.99)
  alpha(col,()=>{
    const sy=809+244*p
    base(mid,sy,800)
    line(115,sy,905,sy,V,7)
    circ(115+790*((t-14.47)*1.09%1),sy,9,W)
    glow(mid,sy,320,V,.16*sino(14.55,.135))
    if(p<1)alpha((1-p)*suave(14.51,14.71),()=>{
      titulo('CANCELED',687,86,V)
      mono('ONE TONE   /   IDEAL DEMO',mid,938,33,S)
    })
    alpha(p,()=>{
      for(const [y,sign,cor,str] of [[513,1,W,'HUM'],[752,-1,V,'INVERTED COPY']]){
        mono(str,mid,y-108,29,cor)
        base(mid,y,694)
        onda(mid-347,mid+347,y,sign*68,2.6,-7.1*t,cor,6,true)
      }
      mono('AT YOUR EAR',mid,972,32,S)
      titulo('QUIET',1178,78,V)
    })
  })
}
function troca(lim,desenhoAntes,desenhoDepois) {
  const s=exp(lim-.19,lim+.19)
  if(s<1)grupo(-1080*s,0,1,0,desenhoAntes)
  if(s>0)grupo(1080-1080*s,0,1,0,desenhoDepois)
  if(s>0&&s<1)alpha(sin(s*PI),()=>{
    const x=1080*(1-s)
    box(x-90,385,180,839,grad(x-90,0,x+90,0,V+'00',V+'49',V+'00'))
    line(x,385,x,1224,V,4)
  })
}
export function cena(){
  fundo()
  g.save()
  if(t<1.99){
    alpha(1-suave(1.59,1.93),()=>abertura(t))
    if(t>=1.67)experimento()
  }else if(t<5.55){
    alpha(1-suave(5.22,5.51),experimento)
    if(t>5.31)carcaca()
  }else if(t<7.46){
    alpha(1-suave(7.1,7.46),carcaca)
    alpha(suave(7.1,7.46),microfone)
  }else if(t<9.78)troca(9.46,microfone,driver)
  else if(t<10.85){
    alpha(1-suave(10.29,10.72),driver)
    alpha(suave(10.3,10.71),copia)
  }else if(t<12.37)troca(12.12,copia,soma)
  else {
    soma()
    if(t>17.66){
      const r=exp(17.66,18)*869
      g.save()
      g.beginPath()
      g.arc(mid,936,r,0,TAU)
      g.clip()
      fundo()
      abertura(0)
      g.restore()
      circ(mid,936,r,null,V,3)
    }
  }
  g.restore()
  // Protege o respiro da marca e o texto quando a câmera entra na concha.
  box(0,0,1080,350,grad(0,0,0,350,'#0B0C0EFF','#0B0C0EFF','#0B0C0EEC','#0B0C0E00'))
  box(0,1242,1080,678,grad(0,1242,0,1576,'#0B0C0E00','#0B0C0ED9','#0B0C0E'))
  marca()
  insercao()
  legenda()
}
