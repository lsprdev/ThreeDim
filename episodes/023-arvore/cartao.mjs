// A ilustração é nossa. Os vértices do esboço vêm da mesma lista do modelo espacial.
import {t,grupo,alpha,grad,radial,rect,arco,circ,linha,curva,brilho,tracos,sinal,lim,mix,cos,sin,PI,tau,W,B,V,texto} from './pulso.mjs'
import {cx,fr,rnd,e,solta,m,bat,alvo,palavra,mono,pista,neve,prata,aco} from './arte.mjs'
import {quadro,mol} from './modelo.mjs'
import {estrela,flash,festa,anel,halo,ouro,gelo,menta,fita} from './luz.mjs'
const verde='#0B584D',telha='#A12C2F',bronze='#AA661D'
export function desenho(p,s,cy=0){
  return {c:mol.c.map(([x,y])=>p.pt(x*s,cy+y*s,.052))}
}
function pinheiro(p,k,esp=6){
  for(let j=0;j<12;j++){
    const parte=lim(11.9*k-j*.988)
    if(!parte)continue
    anel(p,j,j===10?telha:verde,esp,parte)
  }
  for(const [i,[x,y]] of p.c.entries()){
    const z=lim((k-.8)*8-i*.013)
    circ(x,y,z*esp*.88,i===0?telha:verde)
  }
}
function folhas(p,q){
  const s=.529, rr=Math.sqrt(3)
  const coord=(x,y)=>p.pt(x*s,y*s,.051)
  for(let i=-1;i<=4;i++)for(let j=-3;j<=3;j++){
    const x=rr*(j-(Math.abs(i)%2)*.5),y=3.586-i*1.5
    if(Math.abs(x)>4||y>3.8||y< -3.5)continue
    const a=e(15.65,16.72,t-.089*i-.039*j)
    if(!a)continue
    const c=[]
    for(let k=0;k<6;k++)c.push(coord(x+cos(PI/2+k*PI/3),y+sin(PI/2+k*PI/3)))
    alpha(q,()=>{
      anel({c},0,'#638E86',3.5,a)
      for(const [u,v] of c)circ(u,v,3.8*a,'#477A6F')
    })
  }
}
function enfeites(p,tam){
  for(const k of [-1,1]){
    for(let i=0;i<4;i++){
      const [a,b]=p.pt(k*(2+sin(3*i+.2)*.25),1.9-i*.56,.04)
      estrela(a,b,(i%2?11:18)*tam,bronze,.18*sin(i))
    }
  }
}
export function postal(fim=false){
  const u=fim?1:e(13.04,14.18)
  const k=fim?1:solta(11.89,12.74)
  const j=fim?0:e(15.45,16.35)-e(17.87,19.29)
  const voltar=fim?e(85.68,86.86):1
  const fechar=fim?.16*e(87.38,88):0
  const rz=-.27+.38*k-.17*u+.082*j
  const ppm=fim?101+28*(1-voltar):107-12*k+7*u+18*j
  festa(.91)
  const p=quadro({cartao:u-fechar,x:cx+355*(1-k)+33*sin(PI*u),y:696+168*(1-k),
    ppm,rx:-.43+.32*k+.084*u,ry:.68-.83*k+.17*u+.17*sin(u*PI),rz,alpha:voltar})
  if(u<.6){
    const [x,y]=p.pt(0,0,.65)
    flash(x,y,12.56,ouro,.17)
    return
  }
  const op=(fim?voltar:e(13.89,14.31))
  alpha(op,()=>{
    const z=desenho(p,.529)
    const s=ppm/103
    grupo(...p.pt(0,3.31,.035),s,rz,()=>{
      texto('PORTUGAL',0,0,43,verde,'Grotesk',700)
      mono('INL  /  2025',0,48,27,telha)
    })
    if(!fim)folhas(p,1-e(17.88,18.8))
    alpha(fim?1:1-e(15.39,15.92)+e(18.77,19.42),()=>enfeites(p,s))
    const tr=fim?1:e(17.43,19.19)
    pinheiro(z,tr,6*s)
    const a=fim?1:e(18.53,19.19)
    alpha(a,()=>{
      const [x,y]=z.c[0]
      estrela(x,y,31*s,bronze)
      grupo(...p.pt(0,-2.99,.05),s,rz,()=>mono('CHRISTMASCENE',0,0,27,verde))
    })
    if(!fim)alpha(1-e(15.44,16.01),()=>{
      const [x,y]=p.pt(0,0,.06)
      grupo(x,y,s,rz,()=>{
        const a=solta(14.03,14.91)
        for(const l of [-1,1])grupo(l*89,0,a,0,()=>{
          const papel='#FFF4DD'
          circ(0,0,77,verde)
          circ(0,0,69,null,papel,2)
          // Figuras anônimas, como carimbos em tinta verde no cartão.
          curva('M-42 42 Q-38 19 -12 17 L0 53 L12 17 Q38 19 42 42 Q9 70 -42 42 Z',papel)
          curva('M-10 20 L0 24 L10 20 L0 46 Z',papel)
          curva('M-29 21 L-16 34 L-22 38 L-10 52 M29 21 L16 34 L22 38 L10 52',null,verde,2)
          circ(0,-11,24,papel)
          if(l===1){
            for(let i=-2;i<=2;i++)circ(10*i,-32+1.5*i*i,9,papel)
            curva('M-19 -37 Q-4 -55 20 -34 L23 -24 L-18 -26 Z',papel)
          }else curva('M-26 -11 Q-32 -51 7 -47 L29 -44 L18 -26 Z',papel)
          for(const j of [-1,1])circ(11*j,-11,8.7,papel,verde,3)
          linha(-2,-11,2,-11,verde,2)
          linha(-5,2,5,2,verde,2)
        })
        texto('Carbon research',0,133,34,verde,'Grotesk',700)
      })
    })
  })
  if(!fim)flash(cx,635,19.63,ouro,.42)
}

function frasco(){
  curva('M-31 -91 H31 V-74 H21 V-29 L82 76 Q95 105 66 105 H-66 Q-95 105 -82 76 L-21 -29 V-74 H-31 Z',
    grad(-63,0,89,0,'#8EB6BE67','#96CEDD11','#A4BEE088'),neve,4)
  curva('M-54 38 Q-23 21 12 35 Q28 43 51 32 L77 80 Q85 97 63 97 H-63 Q-82 97 -77 80 Z',
    grad(0,36,0,97,'#8DF8DA','#248B76'))
  for(let j=0;j<9;j++){
    const y=fr(rnd(j)+.47*t)
    alpha(1-y,()=>circ(30*sin(j*15)*(1-y),76-y*160,4+5*rnd(3+j),null,neve,2))
  }
  for(let j=0;j<4;j++)linha(-12-11*j,-10+20*j,6-11*j,-10+20*j,neve,3)
  linha(-13,-65,-13,-36,W,4)
}
function sonda(){
  for(let j=0;j<6;j++)circ(-85+34*j,79,16,radial(-89+34*j,70,29,'#FFF7CF','#E0A248','#88542D'),ouro,1)
  grupo(58*sin(t*4.36),-26,1,0,()=>{
    rect(-44,-65,88,67,grad(-44,0,44,0,aco,neve,aco),prata,3,3)
    rect(-49,-26,98,22,'#253743',prata,2)
    linha(-47,-16,47,-16,V,4)
    curva('M-33 2 H33 L5 65 H-5 Z',grad(-31,0,33,0,aco,neve,aco),neve,2)
    sinal(0,72,8,ouro)
  })
}
export function parceiros(){
  const u=solta(19.63,20.35),k=solta(20.03,20.91),q=solta(20.65,21.48)
  const v=e(22.54,23.29)
  festa(.31)
  grupo(cx,295+314*(1-u),1.4-.4*u,0,()=>{
    mono('PORTUGAL   /   INL',0,0,32,menta)
    linha(-296,44,296,44,aco,2)
    circ(-296,44,5,menta)
    circ(296,44,5,menta)
  })
  const x=252
  tracos([7,15],-t*59,()=>linha(x,345,x,345+579*q,prata,3))
  for(const [s,y,local,lab,cor,icone] of [[k,561,'GERMANY','TU DRESDEN + MAX PLANCK',menta,frasco],[q,942,'SWITZERLAND','EMPA',ouro,sonda]]){
    alpha(s,()=>{
      grupo(x,y+71*(1-s),.57+.43*s,0,()=>{
        circ(0,0,137,'#101C22','#64777D',2)
        arco(0,0,148,t*1.8,t*1.8+1.83,cor,4)
        arco(0,0,148,t*1.8+PI,t*1.8+PI+1.83,cor,4)
        icone()
      })
      grupo(672+110*(1-s),y,1,0,()=>{
        palavra(local,0,-34,489,72,W)
        mono(lab,0,59,lab==='EMPA'?36:29,cor)
      })
    })
  }
  grupo(x,942,1,0,()=>{
    alpha(v,()=>{
      for(let j=0;j<6;j++)halo(-85+34*j,79,6+v*108,ouro,.3*v)
    })
  })
  flash(x,1000,23.29,ouro,.62,.22)
}
export function ouroQuente(){
  const u=e(23.29,24.94),z=e(24.88,26.63),resultado=e(26.28,27.99)
  const q=quadro({x:cx,y:734+99*(1-u),ppm:133-15*z-44*resultado,rx:-1.18+.35*z+.76*resultado,
    ry:.13-.26*u+.17*resultado,rz:-.2+.35*resultado,base:.6-.34*resultado,calor:u*(1-resultado),
    estrutura:false})
  // O precursor aparece como uma localização difusa. Não atribuímos ligações intermediárias.
  alpha(1-resultado,()=>{
    const [x,y]=q.pt(.1,.2,.33)
    const w=e(23.84,24.99)
    alpha(w,()=>{
      grupo(x,y,.86+.13*w,-.17,()=>{
        for(let i=0;i<18;i++){
          const v=i*.646
          const px=cos(v)*(104+53*sin(i*3.3))+(5+6*z)*sin(t*19+i)
          const py=sin(v)*(74+24*cos(i))+(6+2*z)*cos(t*16+i)
          circ(px,py,91,radial(px,py,91,'#66CBB9E6','#10473FCC','#16382C00'))
        }
        brilho(0,0,241,menta,.24)
        for(let j=0;j<6;j++){
          const caminho=new Path2D()
          for(let i=0;i<=110;i++){
            const a=tau*i/110
            const d=1+.07*sin(4*a-t*3)+.036*cos(7*a+t*5)+.065*j
            const x=cos(a)*152*d,y=sin(a)*94*d
            if(i===0)caminho.moveTo(x,y)
            else caminho.lineTo(x,y)
          }
          curva(caminho,null,j%2?'#87FFDF44':'#CDF9D270',1.9)
        }
        for(let i=0;i<104;i++){
          const a=i*1.11+t*(.124+1.45*rnd(i+1)),r=Math.sqrt(rnd(i))
          circ(cos(a)*145*r,sin(a)*90*r,1+1.66*rnd(i*91),'#CFFFE0AC')
        }
        alvo(0,0,436,310,menta,26)
      })
    })
    rect(0,0,1080,560,grad(0,232,0,543,B+'F2',B+'00'))
    pista(t<25.35?'HEATING':'GOLD SURFACE',cx,339,neve,35)
    const g1=grad(234,0,787,0,ouro,fita)
    for(let k=0;k<31;k++){
      const x=cx-255+k*17
      const s=lim((.07+u*.93)*31-k)
      const h=9+16*(k/30)+4*sin(k*.3+t*6)*s
      linha(x,421,x,421-h,s>0?g1:aco,8)
    }
    alpha(w,()=>{
      rect(cx-197,1038,394,66,'#0B1119E1',null,0,12)
      mono('STARTING MOLECULE',cx,1071,31,neve)
    })
  })
  if(resultado>0){
    quadro({x:cx,y:688,ppm:67+25*(1-resultado),rx:-.27-.5*(1-resultado),ry:-.32*(1-resultado),rz:.35*(1-resultado),
      alpha:resultado})
    alpha(resultado,()=>{
      rect(cx-267,1065,534,85,'#0B171DF7',null,0,7)
      texto('Christmascene',cx,1108,54,W)
      rect(cx-113,260,226,59,'#0B171DFA',null,0,9)
      mono('MODEL',cx,289,30,menta)
    })
  }
  flash(cx,692,26.56,ouro,.82,.205)
}

export function contagem(){
  const h=e(30.71,31.33), c=e(28.36,29.57), n=e(30.93,32.19)
  const p=quadro({x:438,y:746,ppm:65.5,rx:-.25*(1-c),ry:.37*(c-h),rz:.08*(1-c)})
  for(const [i,[x,y]] of p.c.entries())alpha(lim(c*39-i)*(1-h),()=>{
    const k=bat(i+.61,2.5,c*39)
    if(k>.05)brilho(x,y,68,menta,k*.8)
    circ(x,y,21+k*11,null,menta,2.3+1.82*k)
  })
  for(const [i,[x,y]] of p.h.entries())alpha(lim(n*17-i),()=>{
    const k=bat(i+.51,1.8,n*17)
    brilho(x,y,55,gelo,k*.81)
    circ(x,y,17+k*13,null,W,3.1)
  })
  const contar=(x,u,total,tag,cor,ativo)=>{
    const num=total
    alpha(.64+.36*ativo,()=>{
      grupo(x,307,1+.062*bat(.93,.09,u),0,()=>{
        palavra(String(num),-103,0,119,74,cor)
        texto(tag,64,0,36,W)
        linha(-159,52,163,52,aco,2)
        linha(-159,52,-159+322*u,52,cor,4)
      })
    })
  }
  contar(330,c,39,'CARBON',menta,1-h)
  alpha(h,()=>contar(713,n,17,'HYDROGEN',gelo,h))
  alpha(e(29.43,30.01),()=>{
    const top=p.c[0][1],bottom=p.c[37][1]
    for(const [j,y] of [top,bottom].entries()){
      tracos([5,9],t*12,()=>linha(j?537:488,y,818,y,prata,2))
      linha(818,y,863,y,neve,3)
    }
    const z=(top+bottom)/2
    linha(841,top,841,z-83,neve,3)
    linha(841,z+83,841,bottom,neve,3)
    palavra('1.3',850,z-26,122,71,ouro)
    mono('nm',849,z+45,37,neve)
  })
}
function mini(x,y,w,cor=menta){
  if(w<.18)return
  grupo(x,y,w,0,()=>{
    curva('M0 -5 L1.7 -1.6 H1 L3 .5 H2.3 L4 2.5 H.56 V4.59 H-.56 V2.5 H-4 L-2.3 .5 H-3 L-1 -1.6 H-1.7 Z',cor)
  })
}
export function fio(){
  const u=e(33.54,34.61),a=e(34.51,35.62),s=1-e(34.13,34.71)
  quadro({x:cx,y:691,ppm:72-65*u,alpha:s,rx:-.08})
  if(t<35.66){
    const w=7*(1-.82*a)
    alpha(e(34.04,34.45)*(1-e(35.11,35.41)),()=>{
      for(const l of [-1,1]){
        const y=691+l*92
        linha(125,y,897,y,prata,2)
        for(let i=0;i<33;i++){
          const x=125+i*24.125
          linha(x,y,x,y+l*(i%4?8:20),i%4?aco:prata,2)
        }
      }
      mono('MOLECULES',cx,883,33,neve)
    })
    for(let j=-Math.min(83,Math.ceil(u*456/(w*10)));j<=Math.min(83,Math.ceil(u*456/(w*10)));j++){
      if(j===0 && s>.999)continue
      alpha((j===0?1-s:1)*e(33.66,34.27,t-Math.abs(j)*.018*w/7)*(1-e(35.25,35.52)),()=>{
        grupo(cx+10*j*w,691,w,PI/2*e(34.68,35.37),()=>{
          mini(0,0,1,Math.abs(j)%2?menta:neve)
        })
      })
    }
  }
  const hair=e(35.16,35.78),end=e(37.29,37.82)
  if(hair>0){
    const r=238+513*(1-hair)+41*end
    quadro({cabelo:true,ppm:r,alpha:hair,rz:.09*(1-hair)+.025*sin(4*t),ry:.14*sin(t*2.7),y:669})
    rect(0,0,1080,576,grad(0,232,0,576,B,B+'D9',B+'00'))
    alpha(e(35.29,35.74),()=>{
      mono('MOLECULES',cx,550,37,neve)
      const x1=cx-r,x2=cx+r
      for(let j=0;j<22;j++)grupo(mix(x1,x2,(j+.5)/22),762,1,PI/2,()=>mini(0,0,2.08,V))
      for(const x of [x1,x2])linha(x,691,x,831,W,4)
      linha(x1,729,x2,729,W,3)
      for(const [x,k] of [[x1,1],[x2,-1]])for(const l of [-1,1])linha(x,729,x+k*19,729+l*10,W,4)
      rect(cx-199,978,398,74,'#091317DE',null,0,11)
      mono('ONE HAIR',cx,1016,38,neve)
      mono('SCHEMATIC',cx,1117,26,neve)
    })
  }
  alpha(e(34.19,34.69),()=>{
    const peso=solta(34.19,34.86)
    palavra('50,000',cx,486-58*hair,488+60*peso,133+11*bat(35.52),W)
    pista('ABOUT',cx,365-62*hair,neve,29)
  })
}
export function desafio(){
  const k=solta(37.83,38.69),s=e(38.73,39.89)
  const p=quadro({cartao:1,ppm:85+25*k+128*s,y:680,foco:[0,-1.69*s],rz:.13*(1-k),ry:-.24*(1-k)})
  const q=desenho(p,.585)
  pinheiro(q,1,6+6*s)
  const [x,y]=p.pt(0,-1.77,.04)
  alpha(k,()=>{
    const w=168+208*s,h=233+321*s
    rect(x-w/2,y-h/2,w,h,'#D947350D',telha,2.8,14)
    alvo(x,y,w,h,telha,22+20*s)
    linha(x+w*.5,y,x+w*.5+61,y,telha,4)
    palavra('?',x+w*.5+130,y,75,112,telha)
    mono('THE TRUNK',x,y+h/2+54,34,telha)
  })
  flash(cx,728,40.47,neve,.53)
}

export function regresso(){
  const k=e(85.68,86.86)
  postal(true)
  if(k<1)quadro({x:cx,y:695,ppm:80-27*k,ry:.49*(1-k),rx:-.1,rz:-.06,alpha:1-k})
  alpha(e(86.19,86.88),()=>{
    rect(cx-230,1077,460,78,'#0D181EF5',null,0,7)
    mono('REAL MOLECULE',cx,1116,35,neve)
  })
}
