import {g,t,grupo,alpha,rect,grad,janela,linha,circ,curva,imagens,V,W,K,B,sin,lim,mix,tracos,sinal,brilho} from './pulso.mjs'
import {e,solta,fr,cx,fundo,alvo,mono,pista,palavra,seta,marca,legenda,neve,prata,frio,morno} from './arte.mjs'
import {inicializar,quadro,recorte} from './modelo.mjs'

import {orbital} from './orbita.mjs'
import {exemplo,missoes} from './mapa.mjs'
import {jato,vapor,clarão} from './efeitos.mjs'
export async function preparar(d){await inicializar(d)}
export function cena(chave,d){
  const i=d.cfg.planos.findLastIndex(([a])=>a<=t+.00001)
  fundo(cx+70*sin(t),640)
  if(chave==='capa')return capa(d)
  if(i<4)abertura(i)
  else if(i<=7)arquivo(d,i<=5?0:1)
  else if(i<=22)orbital(i)
  else if(i<=29)exemplo(d)
  else if(i<=33)balanco()
  else if(i<=35)decolagem()
  else if(i<=39)missoes(d)
  else if(i<=41)exemplo(d,true)
  else decolagem(true)
  marca()
  legenda(d)
}

function marcar(p,k=1){
  const {x,y,h,a}=recorte(p)
  const w=h*.31+26
  grupo(x,y,1,a,()=>{
    brilho(0,0,h*.72,V,.116*k)
    alvo(0,0,w+25*(1-k),h*1.096,V,15)
    const z=lim(1.35*k)
    linha(w/2+7,0,w/2+7+z*90,-51*z,V,3)
    linha(w/2+7+z*90,-51*z,w/2+7+z*139,-51*z,V,3)
    sinal(w/2+7+z*139,-51*z,5.4)
    alpha(k,()=>{
      rect(w/2+154,-78,84,54,K+'CC',V,2,10)
      mono('01',w/2+196,-51,32,V)
    })
  })
}
function abertura(i){
  if(i<2){
    const u=e(.73,2.41),u2=e(0,2.91)
    quadro({alvo:[mix(-47,-12,u),mix(23.4,8.5,u),0],dist:69-5*u2+212*u,
      alt:mix(-.295,.342,u),yaw:mix(.36,-.98,u2),nota:false,base:.005*sin(t*2)})
    alpha(e(1.8,2.26),()=>{rect(cx-245,277,490,66,K+'B7',null,0,8); pista('OFFSHORE LAUNCH',cx,311,neve,33)})
  }else{
    const k=solta(2.91,3.44), z=e(2.91,5.85)
    const p=quadro({alvo:[-47,17+1.7*(1-z),0],alt:.107+.12*z,dist:66-18*z,yaw:-.27-.42*z,base:.01*sin(t*2)})
    alpha(k,()=>marcar(p,k))
    alpha(e(4.39,4.66),()=>{
      const [x,y]=p.meio
      for(let j=0;j<3;j++)grupo(x-121,y+83+39*j+38*fr((t-4.4)*1.36),1,0,()=>{
        curva('M-16 -8 L0 5 L16 -8',null,V,5)
      })
    })
  }
}
function arquivo({cfg},i){
  const item=cfg.arquivo[i],im=imagens[item.id]
  const a=i?9.57:5.85
  const k=solta(a,a+.35),s=e(a,i?13.05:9.57)
  const w=i?492:848,h=701,yy=322
  // Janela editorial sobre o original intacto. Os registros conservam nome e data distintos.
  grupo(cx,0,1,0,()=>{
    const cor=i?morno:frio
    rect(-w/2-6,yy-5,w+12,h+10,'#14202C',prata,1.6,4)
    janela(-w/2,yy,w,h,()=>{
      const sc=i?.855+.077*s:.805+.058*s
      g.drawImage(im,-im.width*sc*(i?.500:.467),yy+(i?-13-22*s:h-im.height*sc),im.width*sc,im.height*sc)
      rect(-w/2,yy,w,h,grad(0,yy,0,yy+h,'#06112100','#06112100','#06112100','#06112100','#0611212D'))
      alpha((1-k)*.73,()=>rect(-w/2,yy,w,h,W))
    })
    alvo(0,yy+h/2,w+17,h+15,cor,33)
    const b=yy-43
    circ(-w/2+3,b,8,cor)
    mono('ARCHIVE',-w/2+98,b,32,W)
    mono(i?'JUL 27, 2022':'DEC 09, 2022',w/2-113,b,31,W)
    grupo(0,yy+h+50,1,0,()=>{
      const l=i?485:548
      rect(-l/2,-29,l,58,'#10181FE8',null,0,6)
      mono(i?'KINETICA-1   /   LAND':'JIELONG-3   /   AT SEA',0,0,34,W)
    })
    mono(item.credito+'   ·   '+item.licenca,0,yy+h+103,31,neve)
  })
}
function balanco(){
  const k=e(48.43,50.37)
  const a=e(51.41,52.40)
  const base=(.036+.076*k)*sin((t-48.45)*2.43-.31)
  const p=quadro({alvo:[-41-6*a,16+5*a,0],yaw:-1.26-.311*k,alt:.134-.122*k,
    dist:168-48*k-25*a,base,offset:31})
  alpha(e(49.75,50.12)*(1-e(51.16,51.41)),()=>{
    rect(640,272,262,62,K+'BB',null,0,7)
    mono('DECK ROLL',771,303,33,neve)
    const [x,y]=p.base
    tracos([11,13],0,()=>linha(93,y,913,y,neve,3))
    grupo(x,y,1,-base,()=>{
      for(const j of [-1,1])linha(112*j,0,376*j,0,V,5.5)
    })
  })
  alpha(a,()=>{
    const [x,y]=p.bocal,[xf,yf]=p.ogiva
    const r=Math.hypot(x-xf,y-yf)
    const ang=Math.atan2(xf-x,y-yf)
    for(const j of [-1,1]){
      const b=x+367*j
      for(let i=0;i<9;i++)linha(b,y-224-27*i,b+(i%4===0?21:10)*j,y-224-27*i,neve,2)
      const h=y-332+370*j*sin(ang)
      curva(`M${b-17*j} ${h}l${-22*j} -14v28Z`,V)
    }
    tracos([13,14],0,()=>linha(x,y,x,y-r-62,neve,3))
    grupo(x,y,1,ang,()=>{
      linha(0,-r+6,0,-r-81,V,5)
      for(const j of [-1,1]){
        linha(56*j,-66,56*j,-r+33,V,2.7)
        linha(28*j,-r+22,57*j,-r+22,V,3)
      }
      sinal(0,-r-81,5)
      circ(0,0,18,'#0A1219B7',V,3)
    })
    rect(90,275,242,56,K+'C7',null,1,7)
    mono('ROCKET AXIS',211,303,30,V)
    rect(686,275,241,56,K+'C7',null,1,7)
    mono('VERTICAL',806,303,30,W)
  })
  mono('ILLUSTRATION',cx,1103,27,neve)
}

function chamas(p,dt,s){
  const h=Math.max(23,p.base[1]-p.bocal[1]+28)
  jato(p.bocal,p.topo,Math.min(352,h),s,e(-.13,.13,dt))
  vapor(...p.base,dt,s*.81)
}
function decolagem(fim=false){
  const ignicao=fim?70.31:57.19,dt=t-ignicao
  const a=fim?e(70.34,72.52):e(55.92,60.21)
  const subida=dt>0?6*dt**2:0
  const p=quadro({alvo:[fim?-45:-35-a*11,(fim?19:12)+a*(fim?6:7)+subida*(fim?.81:.87),0],
    yaw:fim?-.06-.45*a:-1.3+.51*a,alt:fim?-.105:.237-.3*a,
    dist:fim?91+7*a:219-88*a,subida,motor:e(-.18,.12,dt),base:.003*sin(t*2.3),
    offset:fim?24:5})
  chamas(p,dt,fim?1.26:.85)
  clarão(ignicao+.055,...p.base,.61,700)
  if(fim){
    const k=1-e(70.65,71.55)
    alpha(k,()=>marcar(p,k))
  }else{
    rect(92,277,275,106,K+'CF',null,0,9)
    mono('DEC 01, 2026',230,307,31,W)
    mono('ANIMATION',230,351,27,neve)
  }
}
function capa(){
  const p=quadro({alvo:[-26,19,0],yaw:-1.08,alt:.174,dist:224,motor:1,subida:22})
  jato(p.bocal,p.topo,227,.72)
  vapor(...p.base,1.34,.52)
  marca()
  rect(0,968,1080,952,grad(0,968,0,1420,B+'00',B,B))
  grupo(cx,1284,1,-.046,()=>{
    palavra('WHY LAUNCH',0,-72,878,137)
    palavra('FROM A SHIP?',0,91,886,142)
    seta(-385,217,355,217,V,9,31)
  })
}
