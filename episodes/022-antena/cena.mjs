import {t,grupo,alpha,rect,grad,linha,circ,curva,V,W,B,sin,cos,PI,tau,mix,tracos,sinal,arco} from './pulso.mjs'
import {e,solta,m,fr,rnd,cx,fundo,alvo,mono,pista,palavra,seta,marca,legenda,neve,prata,frio,aco,morno} from './arte.mjs'
import {pisoFt2} from './antena.mjs'
import {inicializar,quadro} from './modelo.mjs'
import {espaco,ponta,jato,vapor,flash} from './efeitos.mjs'
import {radar,final} from './radar.mjs'
import {campo,cheia,nuvem} from './vale.mjs'
import {explicacao,dobrar,alturas} from './dobra.mjs'
export async function preparar(d){await inicializar(d)}
export function cena(chave,d){
  const i=d.cfg.planos.findLastIndex(([a])=>a<=t+.00001)
  fundo(cx+66*sin(t*.77),650)
  if(chave==='capa')return capa()
  if(i<3)abertura()
  else if(i<6)sala()
  else if(i<9)missao()
  else if(i<11)campo()
  else if(i<17)explicacao(carenagem)
  else if(i<19)dobrar()
  else if(i<21)alturas()
  else if(i<24)lancar()
  else if(i<27)orbita()
  else if(i===27)campo()
  else if(i<35)radar(pulso)
  else if(i<40)cheia()
  else final()
  marca()
  legenda(d)
}

// Corte ilustrado da carenagem, em duas metades. A discrepância de largura
// é visual. Nenhuma cota da coifa ou diâmetro do prato é inferida da área.
function carenagem(x,y,k,folga=0,preenchida=true){
  grupo(x,y,k,0,()=>{
    for(const lado of [-1,1])grupo(lado*folga,0,lado,0,()=>{
      const d='M0 -433 C59 -379 155 -244 155 -115 L155 257 L123 305 L123 368 H0'
      curva(d,preenchida?grad(0,-421,0,318,'#2C343E','#141E25','#12212A'):null,'#CAD6DE',5)
      curva('M3 -419 Q120 -292 142 -157 L142 248 L111 292 L111 365',null,'#637585',3)
      curva('M1 -423 C79 -332 152 -217 150 -119 V251 L116 306 V368',null,
        grad(0,-426,0,369,'#B3C0C7','#4D5964','#829099'),6)
      for(const i of [0,1,2,3,4,5])rect(120+i*4,-112,2,13,prata)
      for(const z of [-116,252,260])linha(117,z,155,z,neve,4)
      for(let j=-80;j<228;j+=33)rect(142,j,10,3,aco)
      if(preenchida){
        rect(0,213,80,38,'#27353D',prata,4)
        rect(0,249,122,13,'#445361',neve,3)
        rect(0,269,112,14,'#263744',aco,2)
        for(let z=296;z<369;z+=14)linha(0,z,107,z,aco,1.4)
      }
    },1)
    if(!folga)tracos([10,14],t*-16,()=>linha(0,-485,0,405,aco,2))
  })
}

function abertura(){
  const sai=e(1.44,2.28),u=e(-.26,1.38)
  espaco({h:1033-83*u,r:-.31+.18*u,rot:.062*t-.12,op:1-sai,sol:.83})
  const w=solta(1.59,2.6)
  alpha(sai,()=>{
    carenagem(cx,741+(1-w)*254,.938)
    const xx=146*sai+55*(1-w)
    tracos([12,15],-27*t,()=>{
      for(let k of [-1,1])linha(cx+k*xx,361,cx+k*xx,1039,morno,2.4)
    })
  })
  const p=quadro({x:cx+21*(1-u),y:762-49*u+25*sai,ppm:221-89*u-7*sai,
    yaw:-.36+.23*u+.19*sai,roll:-.28+.077*u+.202*sai,alt:.57-.165*u-.20*sai,
    painel:1-e(1.65,2.45),onda:m(-.2,1.28,-.14,1.46)})
  if(sai>0){
    alpha(sai,()=>{
      const u=e(2.15,2.72)
      for(let k of [-1,1]){
        const pt=p.extremo(k>0?0:PI)
        const a=cx+149*k,b=cx+k*(151+239*u)
        const y=pt[1]+52
        rect(Math.min(a,b),y-49,Math.abs(a-b),98,grad(a,y,b,y,'#FB83384D','#FF834811'))
        linha(a,y-66,a,y+61,morno,4)
        seta(a+k*7,y,b,y,morno,5,20)
        ponta(pt,u,morno)
      }
      pista('ILLUSTRATION',cx,1150,prata,25)
    })
  }else{
    alpha(e(.2,.53)*(1-e(1.12,1.5)),()=>pista('ILLUSTRATION',cx,302,prata,24))
  }
  flash(2.32,cx,704,.19,morno)
}

function capa(){
  espaco({h:955,r:-.13,rot:-.06,sol:.89})
  carenagem(196,734,.842)
  quadro({x:196,y:765,ppm:109,abertura:0,painel:0,alt:.05,yaw:-.22,roll:0})
  quadro({x:667,y:710,ppm:103,alt:.46,yaw:-.32,roll:-.32,painel:1})
  tracos([7,12],0,()=>curva('M196 559 V461 Q196 431 228 431 H473 Q497 431 522 456 L587 521',null,V,4))
  seta(558,492,610,544,V,5,20)
  sinal(196,559,9,V)
  marca()
  rect(0,955,1080,963,grad(0,955,0,1461,B+'00',B,B))
  grupo(cx,1232,1,-.053,()=>{
    palavra('HOW DID',0,-77,744,117)
    palavra('THAT FIT?',0,95,889,168,V)
    alvo(0,94,933,214,W,33)
  })
}


function sala(){
  const p=e(4.34,5.67), q=e(6.37,7.34), k=e(7.02,8.09), r=e(8.85,9.22)
  const cc=m(6.4,7.28,cx,294)-294*r
  const central=m(4.21,5.52,683,702)-63*q
  const fill=e(5.24,7.06)
  const z=.82-.31*q
  const h=m(3.7,4.67,118,139)
  alpha(p,()=>{
    grupo(cc-37*(1-p),central,z,.071*(1-p)-.043*(1-q),()=>{
      rect(-386,-311,772,622,'#12191D',prata,6)
      for(let i=0;i<320;i++){
        const x=i%20,y=Math.floor(i/20)
        const u=e(i-.2,i+2,fill*322)
        const color=u>.01?((x+y)%2?'#596738':'#526033'):'#1C282F'
        rect(-375+37.5*x,-300+37.5*y,36.5,36.5,color,'#85969759',.9)
        if(u>0&&u<1)alpha(sin(u*PI),()=>rect(-375+37.5*x,-300+37.5*y,36,36,V))
      }
      for(let i of [-1,1]){
        linha(375*i,-319,375*i,-427,prata,4)
        linha(-397,300*i,-479,300*i,prata,4)
        seta(i*105,-382,i*373,-382,W,4,20)
        seta(-434,i*98,-434,i*300,W,4,20)
      }
      mono('20 ft',0,-380,38+q*14,W)
      grupo(-435,0,1,-PI/2,()=>mono('16 ft',0,0,38+q*14,W))
      // Sofá, tapete, mesas, luminária, mesa de jantar e porta.
      const tampo=(x,y,w,h,c='#344048',r=10)=>{
        rect(x+6,y+9,w,h,'#02080C66',null,0,r)
        rect(x,y,w,h,c,neve,3,r)
      }
      rect(-340,-218,379,343,'#24353D48',prata,4,3)
      rect(-330,-209,360,325,null,prata,2,4)
      tampo(-316,-260,349,132)
      for(let j=0;j<3;j++)tampo(-286+97*j,-231,93,98,'#50626A',13)
      for(const x of [-318,10])tampo(x,-252,28,121)
      tampo(-245,-69,184,99,'#1C292E',24)
      rect(-119,-47,28,44,prata)
      circ(-212,-18,11,aco,neve,2)
      for(let j=0;j<5;j++){
        const a=tau*j/5
        grupo(210+112*sin(a),-98-112*cos(a),1,a,()=>tampo(-29,-22,58,47,'#35414B'))
      }
      circ(212,-92,99,'#15232B8F')
      circ(210,-98,94,'#4D6066',neve,3)
      circ(210,-98,24,'#26353A',prata,3)
      for(let j=0;j<8;j++){
        grupo(210,-98,1,tau*j/8,()=>curva('M0 0 Q-19 17 0 42 Q19 17 0 0','#9AB075',neve,2))
      }
      tampo(-266,211,256,57,'#263039')
      rect(-202,228,122,15,prata,null,0,6)
      for(let a of [-1,1])rect(384*a-9,-51,17,137,frio,B,2)
      rect(146,291,128,29,'#16212A')
      linha(148,303,148,178,neve,7)
      arco(148,303,124,-PI/2,0,prata,2)
    })
  })
  const xx=m(4.34,5.67,cx,1273)-529*q-164*r
  if(p<1||q>0){
    quadro({x:xx,y:711-69*q,ppm:mix(h,63+4*k,q)+21*r,alt:.23+.84*e(3.75,5.4)-.15*q,
      yaw:-.27+.34*(t-4)-1.25*q,roll:-.159-.076*cos(t*2),opacidade:Math.max(1-p,q),onda:(t-6.76)*1.3})
  }
  alpha(1-p,()=>pista('REFLECTOR AREA',cx,312,neve))
  alpha(p*(1-r),()=>{
    const y=1089-q*56
    mono('FLOOR AREA',cc,y-74,31,prata)
    palavra(Math.floor(pisoFt2*fill)+' ft²',cc,y,326,74,neve)
  })
  alpha(e(7.04,7.32)*(1-r),()=>{
    pista('SURFACE AREA',cx,312,neve,27)
    mono('ANTENNA',744,959,31,prata)
    palavra('> '+pisoFt2+' ft²',744,1033,364,74,V)
    mono('> 30 m²',744,1122,32,W)
    linha(500,927,500,1123,aco,1.5)
  })
}


function missao(){
  const r=e(9.14,11.97), v=e(11.68,14.74), k=e(14.13,16.8)
  espaco({h:1064-r*107-363*k,r:-.28+.16*v+.27*k,rot:(t-12)*.083,sol:.83})
  const p=quadro({x:cx-19+51*r+223*k,y:685-64*v-188*k,ppm:139-r*12+10*v-78*k,yaw:.29-.75*r-.12*v+.38*k,alt:.595-.34*r+.22*v-.27*k,
    roll:-.225+.236*r+.112*v+.41*k,rot:[-.27*k,.03*v,.06*r+2.18*k],onda:(t-9.65)*.97})
  const y=1041
  alpha(1-e(14,14.7),()=>{
    grupo(cx,y+77*(1-solta(9.25,9.81)),1,0,()=>{
      rect(-274,-78,548,149,'#081119DE',aco,1.7,9)
      palavra('TAIJING-6',0,-16,391,57)
      mono('BUILT BY MINOSPACE',0,40,28,V)
    })
  })
  if(k>0){
    const u=e(15.36,16.27)
    alpha(u,()=>{
      const [x,y]=p.centro
      curva(`M${x} ${y} L330 749 Q461 796 578 719 Z`,grad(x,y,436,768,'#82CDFF15','#61D5FF54'))
      for(let i=0;i<3;i++){
        const q=fr((t-15.33)*1.48+i/3)
        const xx=mix(x,454,q),yy=mix(y,740,q)
        alpha(sin(q*PI),()=>arco(xx,yy-112*q,115*q,.39*PI,.79*PI,frio,3))
      }
      nuvem(470+61*sin(t),724,507,112,.95)
    })
    flash(16.93,cx,729)
  }
}

function cartela(x,y){
  rect(x-125,y-24,250,48,'#0A121BEA',null,0,5)
  mono('ILLUSTRATION',x,y,26,neve)
}
function lancar(){
  if(t<45.97){
    const u=e(44.68,45.73),j=e(43.86,45.91)
    const p=quadro({rocket:true,dentro:true,abertura:0,painel:0,alvo:[0,25.14+j*1.25,0],
      ppm:169-69*j,yaw:-.25+.37*j,roll:-.067+.07*j,alt:.147-.154*j,abrir:.56*(1-u),fov:24})
    const [x,y]=p.centro
    alpha(1-e(44.67,44.97),()=>alvo(x,y-164,198,360,V,29))
    cartela(789,302)
    flash(45.73,cx,y,.47)
    return
  }
  if(t<48.11){
    const dt=t-46.56,subir=10.81*Math.max(0,dt-.14)**2
    const u=e(45.97,48.11)
    const p=quadro({rocket:true,sat:false,plataforma:true,subir,ignicao:e(-.07,.16,dt),
      alvo:[-47,19.9+subir*.79,0],x:496+34*u,y:711,alt:.12-.24*u,
      yaw:-.63+.38*u,roll:.014*sin(t*12)*e(46.47,46.64),ppm:17.3+3.21*u,fov:31})
    const q=e(46.53,46.66)
    jato(p.bocal,p.ogiva,288,1.08,q)
    vapor(...p.plataforma,dt,1.22)
    flash(46.69,...p.plataforma,.49,morno)
    rect(74,253,315,138,'#0B1219E6',null,0,7)
    mono('KINETICA-1',232,283,33,W)
    mono('DEC 16, 2026',232,331,28,neve)
    mono('ILLUSTRATION',232,368,24,prata)
    return
  }
  const u=e(48.18,49.45), v=e(48.09,49.57)
  espaco({h:1035+116*v,rot:.17*v,r:.13+.18*v})
  for(let i=0;i<53;i++){
    let a=rnd(i+86),b=fr(t*1.02+rnd(i)*.46+i*.27)
    alpha(.22*sin(PI*b),()=>linha(1202*a-151*b,1280*b,1202*a-151*b-16,1280*b+71,frio,2))
  }
  quadro({rocket:true,dentro:true,abertura:0,painel:0,alvo:[0,26.72-2*v,0],
    ppm:119+11*v,yaw:.15-.32*v,roll:.266-.071*v,alt:.018,abrir:u})
  flash(48.33,cx,620,.5)
  cartela(784,1085)
}
function pulso(x,y,x1,y1,p,c=frio,w=145){
  const r=Math.hypot(x-x1,y-y1)
  grupo(x,y,1,Math.atan2(y1-y,x1-x),()=>{
    curva(`M0 -5 L${r} ${-w*.5} q34 ${w*.5} 0 ${w} L0 5 Z`,grad(0,0,r,0,c+'09',c+'26'))
    for(let j=0;j<3;j++){
      const a=fr(p+j/3)
      alpha(sin(PI*a),()=>{
        const xx=r*a,yy=w*.5*a
        curva(`M${xx} ${-yy} q${41*a} ${yy} 0 ${yy*2}`,null,c,4)
      })
    }
  })
}
function orbita(){
  const v=e(49.61,50.86), u=e(50.83,53.23),k=e(53.97,56.36)
  const volta=e(52.77,54.45)
  espaco({h:975+51*volta-352*k,r:-.24+.26*volta+.06*k,rot:(t-51)*.065,sol:.83})
  const z=.66*sin(u*PI)
  const p=quadro({x:cx+115*k,y:688+31*u-192*k,abertura:u,painel:e(49.62,50.86),
    ppm:199-80*v+14*u-24*volta-52*k,alt:.21+.08*v+.19*u+z*.31-.13*k,yaw:.21-.51*v-.13*u+.24*volta,
    roll:.17-.36*v-.046*u+.15*volta+.20*k,onda:m(52.41,53.77,-.35,1.43),
    rot:[-.25*k,0,2.23*k]})
  ponta(p.ponta,e(50.52,51.05)*(1-e(53.07,53.56)))
  alpha(1-e(53.66,54.3),()=>{
    pista('IN ORBIT',cx,295,V,29)
    rect(cx-205,1089,410,52,'#0A121BD1',null,0,5)
    mono('DEPLOYMENT ILLUSTRATION',cx,1116,26,neve)
  })
  alpha(e(55.09,55.66),()=>{
    pulso(...p.centro,419,781,t*.7,frio,246)
    nuvem(468+61*cos(t),754,552,129,1)
    sinal(419,790,9)
  })
  flash(53.26,...p.centro,.21,V)
  flash(56.37,423,755,.56)
}
