import {t,grupo,alpha,rect,radial,linha,circ,curva,arco,V,W,PI,cos,sin,lim,mix,tracos,sinal,brilho} from './pulso.mjs'
import {e,solta,rnd,m,cx,alvo,mono,pista,palavra,seta,neve,prata,frio,morno} from './arte.mjs'
import {quadro,recorte} from './modelo.mjs'
import {jato,vapor,poeira,ceu,clarão,baseFixa} from './efeitos.mjs'

const solto={navio:false,mar:false,plataforma:false,nota:false}
const sozinho={...solto,propulsor:false}
export function satelite(x,y,w,rot=.18){
  // As asas solares têm 10,62 m no espaço de trabalho do modelo, escaladas para a composição.
  quadro({...sozinho,alvo:[0,0,0],dist:10,satelite:true,tamanho:w/1930,rot:[1.08+.22*sin(t*1.31),.3*cos(t*.84),rot],
    offset:540-x,offy:648-y})
}
function globo(x,y,r,spin){
  const dist=Math.sqrt(1+(648/Math.tan(PI/10)/r)**2)
  brilho(x,y,1.25*r,'#6BD8FF',.5)
  quadro({...sozinho,alvo:[0,0,0],dist,yaw:0,alt:0,globo:true,spin,offset:540-x,offy:648-y})
  circ(x,y,r+1,null,'#94DAF49A',2.6)
}
function planeta(){
  ceu(t-.024*t)
  const k=e(20.52,22.47),b=e(24.22,26.83)
  const r=223+73*k+25*b,y=728+140*(1-k)+2*b,x=cx-97*b
  const R=r*1.395
  const theta=-.636+.077*b
  function pos(a){
    const u=R*cos(a),v=R*.42*sin(a)
    return [x+u*cos(theta)-v*sin(theta),y+u*sin(theta)+v*cos(theta)]
  }
  const a=m(20.53,26.83,PI-.1,-.22)
  function el(a,b,c,width=3){
    const p=new Path2D()
    for(let i=0;i<=100;i++)p[i===0?'moveTo':'lineTo'](...pos(mix(a,b,i*.01)))
    curva(p,null,c,width)
  }
  alpha(k,()=>tracos([9,10],t*14,()=>el(0,-PI,prata,2.5)))
  const spin=-1.76+.119*(t-20.52)
  globo(x,y,r,spin)
  alpha(k,()=>{
    el(0,PI,'#D7DAE987',3)
    el(PI,Math.max(.0,a),V,5)
    sinal(...pos(Math.max(0,a)),9)
    const c=pos(1.14),d=pos(.97)
    if(a<.9)seta(...c,...d,V,3,15)
  })
  const [u,v]=pos(a)
  const sx=mix(492,u,k),sy=mix(540,v,k)
  satelite(sx,sy,mix(504,194,k),theta*.8+sin(t)*.1)
  alpha(1-k,()=>pista('SATELLITE',cx,296))
  alpha(e(21.75,22.41)*(1-e(24.2,24.6)),()=>pista('TARGET ORBIT',cx,296))
  alpha(e(24.6,24.96),()=>{
    pista('LAUNCH DIRECTION',cx,296)
    const c=pos(.82)
    seta(c[0]-139,c[1]+105,c[0]+27,c[1]-21,V,9,26)
  })
}
function companhia(){
  if(t>=16.17){
    ceu(t)
    globo(511,1097,482+(t-16)*75,-1.74+t*.065)
    const u=solta(16.17,17.76)
    satelite(344+312*u,513-135*u,372-107*u,-.27)
    return
  }
  const k=e(13.98,15.24),pulso=e(14.55,15.94)
  const x=12.8+9.3*k
  const p=quadro({...solto,foguete:[0,0,0],alvo:[0,x,0],dist:80-42*k,alt:.018,
    yaw:-.42+(t-13.06)*.27,offset:202,capuz:[-.98*k,7.12*k,0]})
  const o=p.ombro
  const a=e(13.08,13.46)
  alpha(a*(1-e(14.44,14.93)),()=>{
    pista('ROCKET BUILDER',708,494,neve,27)
    palavra('CAS SPACE',704,593,445,93,W)
    linha(480,675,480+438*a,675,V,4)
    mono('CHINA',697,733,35,frio)
  })
  alpha(e(14.92,15.39),()=>{
    const x=mix(o[0]+132,706,pulso),y=mix(o[1]-36,632,pulso)
    tracos([9,13],-96*t,()=>linha(o[0],o[1]-147,x-76,y,prata,2.8))
    alvo(x,y,439,258,prata,16)
    satelite(x,y,353,.19)
    mono('PAYLOAD',x,y+198,33,W)
  })
  alpha(1-e(14.03,14.36),()=>mono('KINETICA-1',342,1101,29,neve))
}

function terra(){
  const dt=baseFixa(),subida=dt>0?6*dt**2:0
  const ignite=e(-.18,.12,dt)
  const p=quadro({...solto,plataforma:true,alvo:[-47,25.28+subida*.76,0],yaw:.12,alt:-.12,
    dist:83+6*e(17.53,20.53),subida,motor:ignite,offset:41})
  if(dt>.12)jato(p.bocal,p.topo,Math.min(540,Math.max(50,p.base[1]-p.bocal[1]+39)),1.33,ignite)
  vapor(...p.base,dt,1.13)
  clarão(18.36,...p.base,.65,680)
}
export function orbital(i){
  if(i<=10)companhia()
  else if(i===11)terra()
  else if(i<=15)planeta()
  else voo()
}
function voo(){
  const u=e(27.3,32.89)
  const sep=e(33.06,36.67)
  const q=lim((t-33.13)/4.15)
  ceu((t-27.3)*.45)
  const kk=e(27.3,31.7)
  grupo(1040,2480+453*u,1,-.31,()=>{
    brilho(0,-833,1337,'#72CAFF',.27)
    circ(0,0,1672,radial(0,-111,1680,'#111823','#1B3447','#27608A','#447FA3','#84C0D5'),frio,6)
    for(let j=0;j<26;j++){
      const z=1546+j*4.8
      arco(0,0,z,-2.41,-.98,'#B1E1FF28',1+rnd(j)*3)
    }
  })
  poeira(565,410,-342,424,162,1-sep)
  const ang=.29+.6*kk,sa=sin(ang),ca=cos(ang)
  const dist=77.3+8.3*kk+12.2*q
  const d=q*23+36*q*q+1.91*solta(33.13,33.96)
  const giro=.16*q+2.38*q*q
  // O centro de massa mantém a velocidade horizontal enquanto o estágio gira.
  const pos=k=>[-8*sa+14.25*k,-8*ca+10.4*k-17.55*k*k]
  const [x,eixoY]=pos(q),sx=sa*(d-14),sy=ca*(d-14)
  const dx=x-6*sin(ang-giro)-sx,dy=eixoY-6*cos(ang-giro)-sy
  const razao=648/Math.tan(PI/10)/dist
  alpha(e(33.3,34.34),()=>{
    for(let j=0;j<33;j++){
      const a=pos(j*q/33)
      circ(513+a[0]*razao,630-a[1]*razao,2.7,prata)
    }
  })
  const p=quadro({...solto,nota:true,dist,alvo:[0,0,0],yaw:0,alt:0,foguete:[sx,sy,0],
    angulo:ang,etapa:[dx*ca-dy*sa,dx*sa+dy*ca,0],queda:giro,offset:27,offy:18})
  const k=e(31.82,33.07)
  jato(p.bocal,p.topo,372,1.13,1-k)
  const livre=Math.hypot(p.baseSuperior[0]-p.topo[0],p.baseSuperior[1]-p.topo[1])
  if(t>33.34)jato(p.baseSuperior,p.ogiva,Math.max(10,Math.min(230,livre-11)),.77,e(33.42,34.04),false)
  clarão(33.31,...p.topo,.33,185)
  const {x:xx,y,h,a:rot}=recorte(p)
  const k1=e(27.3,27.67)
  alpha(k1*(1-e(30.2,30.65)),()=>{
    grupo(xx,y,1,rot,()=>alvo(0,0,h*.32+23,h+25,V,21))
    grupo(823,874,1,0,()=>{
      linha(xx-823+73,y-874,0,-72,prata,2)
      rect(-111,-66,223,132,'#11191DF5',prata,1.7,12)
      mono('STAGE',0,-27,26,neve)
      mono('01',0,25,59,V)
    })
  })
  if(t>31.79&&t<33.55){
    const n=1-e(31.8,33.04)
    alpha(e(31.78,31.96)*(1-e(33.1,33.53)),()=>{
      mono('FUEL',212,432,34,W)
      for(let i=0;i<9;i++)rect(123+i*20,475,14,38,i/9<n?morno:'#263646',prata,1.5)
    })
  }
  alpha(e(34.2,34.97),()=>{
    const r=Math.max(110,h*.69)
    circ(xx,y,r,null,V,3)
    sinal(xx+r,y,5)
    const x=Math.min(900,xx+r+38+129*e(34.9,36.29))
    if(x-xx>r+18)seta(xx+r+10,y,x,y,V,6,20)
    pista('FORWARD MOTION',cx,292,neve,29)
  })
}
