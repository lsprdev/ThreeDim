import {g,t,f,PI,tau,sin,cos,lim,rect,linha,curva,janela,grupo,alpha,circ,
  arco,sinal,brilho,escala,parafuso,tracos,grad,radial,texto,W,V,S,B,A,K} from './pulso.mjs'
import {e,m,cx,torre,trilha,claro,cinza,solta,golpe,rnd,mono,fundo,planeta,costa,nuvem,
  pista,marca,tempo,palavra,alvo,legenda,seta} from './arte.mjs'
import {nave,conjunto,propulsor,pilha} from './veiculo.mjs'

function inicio(){
  const a=solta(0,.79),z=e(1.96,2.42)
  fundo(t,.19)
  planeta(877+202*a+45*t,.16,29*t)
  const x=470+37*a+9*t,y=vibrar(731-29*a-4*t+z*68)
  grupo(358,581,.92,-.053,()=>{
    alpha(.53*(1-z),()=>{
      arco(0,0,282,-2.58,1.21,'#91ACBD65',1.6)
      for(let j=0;j<60;j++){
        const k=-2.57+j*tau/60
        const r=j%5===0?250:266
        linha(r*cos(k),r*sin(k),280*cos(k),280*sin(k),cinza,j%5?1.8:3.2)
      }
      arco(0,0,282,-PI/2,-PI/2+tau*lim(t),V,5)
    })
    alpha(1-z,()=>{
      mono('STARSHIP',-43,-125,29,W)
      palavra('1',-106,8,160,163,W)
      palavra('SEC',4,29,136,66,V)
      for(let j=0;j<6;j++)linha(-139+j*37,140,-123+j*37,140,j<=t*5?V:cinza,3)
    })
  })
  const r=.24+.20*a-.10*z
  grupo(x+135-215*z,y,1,r,()=>{
    for(let i=-1;i<=1;i+=2){
      const xx=i*83
      const len=270+81*sin(7*t+i)
      linha(xx,-230,xx,len,grad(0,-230,0,len,'#EFF9FC00','#C5DAE06B','#B3DBED00'),1.9)
    }
  })
  pilha(conjunto,x+135-205*z,y+90-450*z,950+64*a+60*t+1070*z,r,{potencia:1})
}
function vibrar(y){return y+sin(142*t)*1.68+cos(68*t)*1.23}
function par(cfg,repetir=false){
  const dt=repetir?t-46.78:t-2.4
  fundo(dt,.14)
  const c=cfg.demonstracoes
  const corte=repetir?f-1404+95:f
  const saida=repetir?0:e(5.07,5.36)
  for(let lado=0;lado<2;lado++){
    const queda=lado?c.primeiroCorte:c.segundoCorte
    const rel=(corte-queda)/30
    const v=1-e(0,.084,rel)
    const x=lado?754:273, y=655+27*(1-solta(0,.42,dt))-32*dt-131*saida
    const s=2.31+.11*dt
    grupo(x,vibrar(y),s,0,()=>{
      g.translate(0,-783)
      propulsor({potencia:.30+.7*v,coroa:v,comprimento:58+161*v})
    })
    alpha(1-v,()=>grupo(x,y+216,.98,0,()=>{
      alvo(0,0,259,103,V,18)
      mono(tempo(lado?cfg.voo16.cortePlanejado:cfg.voo15.cortePlanejado),0,0,63,W)
    }))
    if(!repetir){
      alpha(1-e(.01,.33,rel),()=>brilho(x,y+5,170,V,golpe(0,.088,rel)*.39))
    }
    rect(x-195,192,390,195,grad(0,192,0,387,B,B+'E6',B+'00'))
    rect(x-138,252,276,62,B,cinza,1.55,4)
    mono('FLIGHT '+(15+lado),x,283,32,lado?V:W)
  }
  linha(cx,274,cx,1080,grad(0,270,0,1090,A,'#8296A049'),1.5)
  if(!repetir){
    const u=lim((f-c.primeiroCorte)/(c.segundoCorte-c.primeiroCorte))
    alpha(solta(3.5,3.8),()=>{
      rect(cx-254,961,508,102,'#0C1014EF')
      linha(cx-196,1046,cx+196,1046,cinza,2)
      linha(cx-196,1046,cx-196+392*u,1046,V,5)
      sinal(cx-196+392*u,1046,5)
      mono(u.toFixed(2)+' s',cx,1000,55,V)
    })
  }
}
function diferenca(){
  fundo(t,.015)
  planeta(1165,-.07,t*10)
  grupo(cx,740,1+.055*e(5.35,8.42),0,()=>{
    for(let j=0;j<2;j++){
      const x=j?174:-174, h=(j?-67:67)*e(5.53,6.3)
      const v=solta(5.35+j*.035,5.86+j*.035)
      pilha(conjunto,x,h+(1-v)*115-10*(t-6),633,.0,{potencia:.48,coroa:.15,comprimento:133})
      mono('FLIGHT '+(15+j),x,-407,29,j?V:claro)
      const a=j?1:-1
      linha(x+a*62,h+139,x+a*164,h+139,cinza,1.7)
      mono(tempo(139-j),x+a*142,h+98,39,W)
      linha(x-a*46,h,x-a*135,h,S,2)
    }
    linha(0,-67,0,67,V,4)
    for(let j of [-1,1]){
      linha(-44,j*67,44,j*67,V,3)
      sinal(0,j*67,5)
    }
    rect(-95,-38,190,76,B)
    mono('1 SEC',0,0,46+5*golpe(6.28),V)
  })
}
export function cena(_chave,dados){
  const {cfg}=dados
  if(t<2.4)inicio()
  else if(t<5.35)par(cfg)
  else if(t<8.45)diferenca()
  else if(t<13)captura()
  else if(t<14.9)falta()
  else if(t<16.32)voltar()
  else if(t<20.97)subida()
  else if(t<25.17)separar()
  else if(t<34.48)inercia()
  else if(t<38.53)tanques()
  else if(t<40.62)desvio()
  else if(t<42.59)oceano()
  else if(t<44)plano16()
  else if(t<46.78)motores()
  else if(t<48.82)par(cfg,true)
  else if(t<52.10)relogio(cfg)
  else if(t<56.04)segundo(cfg)
  else if(t<58.5)motores(true)
  else if(t<61.77)massa()
  else if(t<64.76)potencia()
  else if(t<66.66)reserva()
  else if(t<68.43)retorno()
  else if(t<70.65)freio()
  else destino()
  legenda(dados)
  marca()
}

function captura(){
  const desce=1-(1-lim((t-8.43)/1.05))**2
  const trava=e(9.28,9.54)
  const zoom=e(10.56,10.95)-e(11.76,12.19)
  const sc=1+zoom*1.02+.05*e(8.45,10.55)
  fundo(t,.001)
  const sx=532, sy=995-(1-desce)*175
  grupo(cx+5*golpe(9.54),720,sc,0,()=>{
    g.translate(-cx-zoom*121,-690+zoom*223)
    costa(1138,245)
    const torreY=1135
    torre(241,torreY,.816,491,trava)
    grupo(sx,sy,1.07,0,()=>nave({potencia:1-e(9.36,9.66)}))
    torre(241,torreY,.816,491,trava,true)
    alpha(1-zoom,()=>{
      for(const d of [-1,1])nuvem(sx+68*d+110*d*(t-8.47),1104,90+(t-8.45)*18,.53*(1-e(9.6,11.55)),1.55)
      const q=golpe(9.59,.207)
      alpha(q,()=>circ(sx,726,74+e(9.48,9.94)*155,null,V,3))
      mono('FLIGHT 15',789,449,31,W)
      mono('ILLUSTRATION',789,493,28,cinza)
      linha(702,535,887,535,cinza,1.6)
      alpha(trava,()=>{mono('CAUGHT',789,589,32,V);sinal(699,590,5);mono('~22.5 H LATER',789,653,27,claro)})
    })
  })
  alpha(zoom,()=>{
    alvo(303,677,262,376,V,30)
    linha(300,535,563,419,V,2.7)
    linha(563,419,734,419,V,2.7)
    sinal(300,535,5)
    mono('NOSE',680,373,36,W)
  })
}
function falta(){
  fundo(t,.015)
  planeta(1152,-.095,t*12)
  const z=solta(12.97,13.53)
  const y=648+118*(1-z)
  grupo(cx-37,y,.656,0,()=>{
    nave({})
    alpha(.2,()=>propulsor({}))
    tracos([15,12],-t*51,()=>rect(-52,1,104,769,null,claro,3))
    for(const j of [-1,1])linha(63*j,12,195*j,12,A,2.2)
  })
  const p=solta(13.16,13.64)
  alpha(p,()=>{
    mono('SHIP',695,447,31,W)
    linha(528,474,740,474,claro,1.6)
    sinal(529,474,4)
    mono('BOOSTER',740,822,33,V)
    linha(522,850,823,850,S,1.7)
    sinal(521,850,4)
    palavra('?',739,964+7*sin(t*5),151,162*p,W)
  })
}
function voltar(){
  const u=e(14.94,16.25)
  fundo(-t,.19)
  for(let j=0;j<7;j++){
    const h=((j*163+2130*u)%1010)+175
    rect(51,h,960,7,grad(51,0,1010,0,'#A2BFD600','#B2C3CA35','#B1D3D600'))
  }
  grupo(cx,688,.92+.11*sin(u*PI),0,()=>{
    escala(399,90,5,'#647984',19,-u*2.38)
    arco(0,0,379,-PI*.5,1.5*PI-tau*u,V,5)
    for(const j of [-1,0,1])alpha(j? .22:1,()=>grupo(j*48-u*61,-20,1,0,()=>{
      for(let p=0;p<2;p++)grupo(-35+p*182,0,1,0,()=>curva('M0 -114L-175 0L0 114Z',j?S:W))
    }))
    // Aproximadamente 22 horas e meia entre lançamento e captura da nave no voo 15.
    const segundos=Math.round(81000*(1-u))
    const horas=String(Math.floor(segundos/3600)).padStart(2,'0')
    mono('T+ '+horas+':'+tempo(segundos%3600),0,208,43,V)
  })
}
function subida(){
  const a=solta(16.29,16.97),b=e(17.81,20.96),acc=e(17.61,19.91)
  fundo(t,.003+b*.14)
  const y=1168+880*b
  alpha(1-e(18.97,20.82),()=>{
    costa(y,221)
    torre(230-260*b,y,.81,540,0,false,.45-.29*e(16.8,17.94))
  })
  alpha(e(18.47,20.48),()=>planeta(1475-489*b,.235*b,t*28))
  const altura=840+106*a+80*b, x=508+31*b,y0=711-62*b
  const r=.72*b
  pilha(conjunto,x,vibrar(y0),altura,r,{potencia:acc,traco:a*(1-e(18,18.25))})
  alpha(1-e(18.04,18.63),()=>{
    torre(230-260*b,y,.81,540,0,true,.45-.29*e(16.8,17.94))
    alpha(a,()=>{
      const yy=659
      linha(565,yy,676,yy,claro,2.6)
      linha(676,yy,690,yy-45,claro,2.6)
      sinal(566,yy,6)
      mono('BOOSTER',802,yy-51,35,W)
      alvo(508,842,114,537,V,26)
    })
  })
  alpha(e(17.75,18.12)*(1-e(18.83,19.68)),()=>{
    for(const lado of [-1,1])nuvem(520+lado*(73+208*acc),1163+381*b,100+150*acc,.68,1.74)
  })
  alpha(e(19.31,19.92),()=>{
    mono('GULF',820,997,31,W)
    linha(743,1040,897,1040,'#B8C4CD',2.1)
    sinal(742,1040,4)
  })
}
function separar(){
  const a=e(21.27,22.92),b=e(22.1,23.58),v=e(23.50,25.07)
  const rot=.72+.59*e(21,23.71)
  const sc=1.97-1.19*e(21.02,23.72)+.067*v
  fundo(t,.06)
  planeta(1152,-.13+.198*b,t*31)
  const X=501-99*a,Y=658+88*a
  // Os motores da nave acendem antes de os estágios se afastarem.
  const p=e(21.27,21.49)
  const z=e(22,23.6)
  const sx=X+(a*386+b*628+z*205)*sin(rot)
  const sy=Y-(a*386+b*628+z*205)*cos(rot)
  grupo(sx,sy,sc,rot,()=>nave({potencia:p}))
  grupo(X+64*b+135*v,Y-36*b,sc,rot,()=>giro(b,v))
  function giro(b,v){
    g.translate(0,390*(1-b))
    g.rotate(-2.882*v)
    g.translate(0,-390)
    propulsor({potencia:.36*(1-a),coroa:0})
  }
  alpha(golpe(21.62,.264),()=>{
    brilho(X,Y,237,W,.93)
    for(let k=0;k<14;k++){
      const q=21+k*59+184*a
      raio(X,Y,q,rot,k)
    }
    function raio(x,y,r,angulo,k){
      const l=angulo+PI*.5*(k%2?-1:1)+.11*sin(k*3.41)
      const dx=sin(l)*r*.45,dy=-cos(l)*r*.45
      linha(x+dx*.7,y+dy*.7,x+dx,y+dy,'#C8DDECEB',3.4)
    }
  })
  alpha(e(21,21.29)*(1-e(22.13,22.38)),()=>{
    pista('STAGE SEPARATION',cx,301)
  })
  alpha(e(23.52,23.88)*(1-e(24.81,25.19)),()=>{
    const xa=466+135*v, ya=710
    arco(xa,ya,359,-PI*.5,-PI*.5+v*PI,cinza,2.6)
    const ang=v*PI-PI*.5
    sinal(xa+359*cos(ang),ya+359*sin(ang),7)
  })
}


function inercia(){
  if(t>=30.73&&t<31.53){
    const zoom=3.13-.27*e(30.73,31.53)
    fundo(t,.051)
    const fogo=e(30.83,30.95)
    pista('ENGINE RELIGHT',cx,320)
    grupo(459+sin(t*167)*fogo*4-91*fogo,vibrar(718),zoom,-PI*.5,()=>{
      g.translate(0,-781)
      propulsor({potencia:fogo,coroa:1,comprimento:182})
    })
    alpha(golpe(30.99,.128),()=>brilho(395,710,324,W,.53))
    return
  }
  const vis=e(25.16,25.62), desac=e(30.89,32.36)
  const ligado=e(30.84,31.01)
  const p=1-e(32.33,34.6)
  const dist=lim((t-25.17)/6.1)
  const x=600-66*vis+124*dist-240*(1-p)
  const h=710+14*vis
  const s=.847-.238*vis-.08*ligado
  fundo(t,.001)
  planeta(1158,.068,-(t-25)*22+180*(1-p))
  alpha(vis,()=>{
    const pos=177-72*dist+129*(1-p)
    torre(pos,1109,.282,419,0)
    mono('HOME',pos+27,760,31,V)
    linha(pos-5,790,pos+56,790,V,2)
  })
  grupo(x,h,s,-PI*.5,()=>{
    g.translate(0,-390)
    propulsor({potencia:ligado,coroa:.75,comprimento:229})
  })
  alpha(vis,()=>{
    const veloc=1-2*desac
    const inicio=503-133*veloc
    const largura=392*veloc
    const mx=inicio+largura
    const y=513
    mono('DIRECTION OF TRAVEL',cx,358,29,claro)
    for(let i=0;i<31;i++){
      const px=cx-322+i*21
      linha(px,y+69,px,y+69+(i%5?10:19),i%5?'#596771':S,i%5?1.3:2)
    }
    seta(inicio,y,mx,y,V,12,37)
    const k=lim(1-Math.abs(veloc)*5)
    alpha(k,()=>sinal(cx,y,13))
    if(Math.abs(veloc)>.33){
      const dir=Math.sign(veloc)
      for(let j=0;j<3;j++)alpha((j+1)/4,()=>{
        const xx=inicio-dir*(31+(2-j)*28)
        curva(`M${xx} ${y-16} l${dir*17} 16 l${-dir*17} 16`,null,claro,5.6)
      })
    }
    const pul=e(25.18,25.47)*(1-e(25.98,26.47))
    alpha(pul,()=>alvo(cx+45,y,563,117,S))
    for(let i=0;i<25;i++){
      const xx=120+((i*1523-119*(t-26)+337*(1-p)+14154)%770)
      const yy=650+rnd(2*i)*161
      alpha(.17,()=>linha(xx,yy,xx+20*veloc,yy,claro,1.9))
    }
  })
}

function tanques(){
  const dz=solta(34.46,35.09),p=e(35.26,37.02)
  const nivel=.31-.187*p,v=1-e(37.58,37.75)
  fundo(t,.011)
  if(t<37.04){
    const s=1.02+dz*.51+e(35.16,37.04)*.59
    const posX=365
    grupo(posX,670,s,0,()=>{
      g.translate(0,-382+139*dz)
      propulsor({potencia:v,aberto:dz,nivel})
    })
    rect(0,0,1080,322,grad(0,0,0,322,B,B+'FB',B+'00'))
    mono('FLIGHT 15',741,344,32,W)
    mono('FUEL LEVEL',700,508,32,claro)
    mono('ILLUSTRATION',699,915,29,claro)
    const x=432+s*10
    const yy=670+(132+208*(1-nivel)-382+139*dz)*s
    alpha(dz,()=>{
      for(let i=0;i<11;i++){
        const y=841-i*24.8
        rect(605,y,191,14.5,'#202C31','#819098',1.8,3)
        if(nivel*11>i)rect(607,y+2,187,10.5,V)
      }
      linha(x,yy,545,yy,claro,2)
      linha(545,yy,594,845-235*nivel,claro,2)
      sinal(x,yy,6)
      alpha(e(35.79,36.17),()=>palavra('LOW',692,1037,223,87,V))
    })
  }else{
    grupo(470,715,2.41,-PI*.5,()=>{
      g.translate(0,-742)
      propulsor({potencia:v,comprimento:154})
    })
    pista('BOOSTBACK',cx,333)
    const k=e(37.27,37.66)
    linha(195,1027,832,1027,A,3)
    tracos([7,12],0,()=>linha(661,1027,841,1027,claro,3.2))
    linha(195,1027,195+451*k,1027,V,6)
    sinal(195+451*k,1027,7)
    alpha(1-v,()=>{
      linha(646,1003,646,1051,V,5)
      mono('EARLY CUTOFF',cx,948,34,V)
    })
  }
}
function desvio(){
  fundo(t,.002)
  costa(1037,161)
  torre(141,1037,.338,524,.23)
  const path='M881 440 C579 397 252 544 251 873'
  tracos([14,13],-t*25,()=>curva(path,null,'#ABB9C6',3.3))
  mono('FLIGHT 15',cx,280,30,W)
  const traj=new Path2D('M881 440 C631 391 505 502 616 959')
  curva(traj,null,'#D6FB0461',3.5)
  const p=solta(38.51,40.68)
  tracos([845*p,1200],0,()=>curva(traj,null,V,5))
  const q=lim((t-38.53)/2.38)
  const b=1-q,x=b**3*881+3*b*b*q*631+3*b*q*q*505+q**3*616
  const y=b**3*440+3*b*b*q*391+3*b*q*q*502+q**3*959
  grupo(x,y,.24,-.91+q,()=>{
    g.translate(0,-390)
    propulsor()
  })
  alpha(e(39.16,39.46),()=>{
    const r=47+15*golpe(39.47,.16)
    circ(247,864,r,B,S,2.4)
    linha(247-r*.46,864-r*.46,247+r*.46,864+r*.46,W,6)
    linha(247+r*.46,864-r*.46,247-r*.46,864+r*.46,W,6)
    mono('ABORT',245,617,32,W)
    alvo(615,987,102,55,V,15)
  })
}
function oceano(){
  const p=1-(1-lim((t-40.56)/2.04))**2
  fundo(t,.002)
  costa(1053,-440)
  const x=533+51*(1-p)
  const altura=978-229*(1-p)
  grupo(x,altura,.781,.04*(1-p),()=>{
    g.translate(0,-784)
    propulsor({potencia:.75+.24*(1-p),coroa:.23,comprimento:210-77*p})
  })
  alpha(e(40.79,41.21),()=>{
    mono('OFFSHORE',778,673,31,W)
    linha(617,706,869,706,S,2.4)
    sinal(616,706,5)
    trilha(x,1045,144,82)
  })
  for(const lado of [-1,1])nuvem(x+lado*(57+40*p),1038,66*p,.69,2.34)
}
function plano16(){
  fundo(t,.18)
  const a=solta(42.57,43.05)
  planeta(996+.1*t,.119,t*27)
  const k=(t-42.59)
  pilha(conjunto,299,842-112*a-55*k,837+.6*k,.18+.13*a,{potencia:1})
  grupo(720,637+(1-a)*182,1,0,()=>{
    mono('FLIGHT PLAN',0,-177,30,claro)
    palavra('16',0,0,292,257,W)
    linha(-146,175,149,175,V,7)
    mono('SUPER HEAVY',0,245,31,V)
  })
}
// Vista inferior. 20 motores externos, 10 intermediários e 3 centrais.
function boca(x,y,r,p=0,detalhe=true){
  grupo(x,y,r/41,0,()=>{
    circ(0,0,43,grad(-34,-29,36,29,'#E8EEF1','#59666D','#D5DADF','#464F59'),K,1.6)
    circ(0,0,39,radial(1,1,38,'#090E13','#151A1F','#47515A','#161D21','#0E1216'),claro,.96)
    if(detalhe){
      for(let i=0;i<24;i++){
        const a=tau*i/24
        linha(cos(a)*16,sin(a)*16,cos(a)*36,sin(a)*36,'#89979D5B',.9)
      }
      for(const q of [18,28,37])circ(0,0,q,null,'#DBE3E445',.9)
    }
    circ(0,0,13,K,cinza,1.4)
    alpha(p,()=>{
      const r=33+sin(t*55+x*.047+y*.58)*3
      brilho(0,0,r*1.55,'#ADCBDD',.54)
      circ(0,0,r,radial(-2,-1,r,W,'#FBFFFC','#E6F7FF','#C3E0F4CA','#A7CCE353'))
      circ(0,0,r*.54,W)
    })
  })
}
function matriz(x,y,r,a,k){
  grupo(x,y,r/365,a,()=>{
    const gradiente=grad(-327,-161,319,223,'#495661','#DAE2E6','#778388','#253138','#83919A')
    circ(0,0,376,gradiente,claro,1.57)
    circ(0,0,369,'#202B32',K,3)
    circ(0,0,357,radial(0,0,354,'#3B4C58','#0B1114','#293438','#141C23'),S,2)
    escala(369,180,5,claro,10)
    for(let j=0;j<20;j++){
      const rot=(j+.5)*tau/20
      grupo(0,0,1,rot,()=>{
        rect(-7,151,14,164,grad(-6,0,6,0,'#667581','#232C2D','#707F82'),K,1.5)
        parafuso(0,329,5,j*.17)
        for(let j=0;j<3;j++)rect(-11,268+12*j,22,5,K,A,1)
      })
    }
    for(const q of [105,221,231,348])circ(0,0,q,null,'#B4CBD688',4)
    let i=0
    for(const [n,radio,base] of [[20,296,0],[10,169,PI/20],[3,62,-PI/2]]){
      for(let j=0;j<n;j++,i++){
        const ang=tau*j/n+base
        boca(cos(ang)*radio,sin(ang)*radio,n===20?41:44,k(i),true)
      }
    }
  })
}
function motores(todos=false){
  fundo(t,.01)
  const u=t-(todos?56.04:44),r=m(0,.42,405,339,u)
  const k=e(45.53,46.59)
  grupo(cx,706,1,0,()=>{
    arco(0,0,r+42,-PI/2,tau*lim(u/1.03)-PI/2,V,3)
    escala(r+37,60,5,cinza,12)
    matriz(0,0,r,.068*u,i=>todos ? .17+.83*solta(i*.022,i*.022+.15,u) : 1-k*((i>=30||i===22||i===27) ? .03 : 1))
  })
  if(todos){
    mono('FULL THRUST',cx,269,28,claro)
    mono('33 RAPTORS',cx,1149,36,V)
  }else{
    mono('SUPER HEAVY',cx,263,30,W)
    alpha(k,()=>mono('MOST ENGINES OFF',cx,1149,30,V))
  }
}

function relogio(cfg){
  const passa=e(50.38,50.92)
  fundo(t,.018)
  planeta(1415+50*passa,-.15,t*60)
  grupo(cx,758,1-.044*golpe(50.72,.134),0,()=>{
    const tit=passa<.5?'FLIGHT 15':'FLIGHT 16'
    mono('PLANNED ENGINE CUTOFF',0,-391,35,claro)
    palavra(tit,0,-226,604,112,passa<.5?W:V)
    const antes=tempo(cfg.voo15.cortePlanejado),depois=tempo(cfg.voo16.cortePlanejado)
    for(let j=0;j<5;j++){
      const x=(j-2)*183-(j>2?38:j<2?-38:0)
      if(j===2){
        for(const i of [-1,1])circ(x,i*45,13,W)
        continue
      }
      const troca=antes[j]!==depois[j]
      const bat=golpe(50.92,.16)
      const c=troca&&passa>.5?V:claro
      grupo(x,69,1,0,()=>{
        rect(-84,-157,168,314,'#080A0D','#7D8C94',2.6,13)
        rect(-76,-147,152,294,grad(0,-147,0,147,'#242D34','#11161E','#171E25'),null,0,10)
        janela(-80,-143,160,286,()=>{
          mono(antes[j],0,troca?-298*passa:0,249,c)
          if(troca)mono(depois[j],0,298*(1-passa),249,V)
        })
        linha(-83,0,83,0,K,5)
        for(const i of [-1,1])rect(i*77-6,-15,12,30,'#475159',K,1.1,4)
        if(troca){
          alpha(.6,()=>alvo(0,0,174,318,V,21))
          alpha(bat,()=>brilho(0,0,193,V,.13))
        }
      })
    }
    mono('MINUTES',-235,283,27,cinza)
    mono('SECONDS',235,283,27,cinza)
    for(let i=0;i<=40;i++)linha(-390+i*19.5,386,-390+i*19.5,386+(i%5?15:34),i%5?A:claro,2.4)
    sinal(195-197*passa,383,11)
    alpha(solta(50.58,50.96),()=>{
      palavra('1 SECOND',0,589,645,123,W)
      palavra('EARLIER',0,745,558,111,V)
    })
    alpha(1-e(50.22,50.47),()=>palavra('ON ASCENT',0,637,628,102,W))
  })
}
function segundo(cfg){
  const {pulsoInicio,pulsoFim}=cfg.demonstracoes
  const u=lim((f-pulsoInicio)/(pulsoFim-pulsoInicio)),flash=f>=pulsoInicio&&f<pulsoFim
  const rr=solta(52.04,53.85)
  fundo(t,.012)
  grupo(cx,689,1,0,()=>{
    alpha(1-e(53.1,53.6),()=>{
      grupo(0,0,1,-.08*(t-52),()=>{
        for(let i=0;i<6;i++)boca(cos(i*tau/6)*703,sin(i*tau/6)*703,338,.04,false)
      })
    })
    const r=315+29*rr-58*e(53.41,54.35)
    boca(0,0,r,flash?.96:.08,true)
    const k=e(52.19,53.5)
    alpha(k,()=>{
      escala(r+119,60,5,S,24,0)
      arco(0,0,r+79,-PI*.5,-PI*.5+tau*u,V,11)
      sinal(cos(-PI*.5+tau*u)*(r+79),sin(-PI*.5+tau*u)*(r+79),8)
    })
    alpha(e(53.31,53.63),()=>{
      const c=flash?K:W
      mono((u).toFixed(2),0,-16,139,c)
      mono('SEC',0,94,35,flash?K:V)
    })
  })
}
function peso(x,y,s=1){
  grupo(x,y,s,0,()=>{
    rect(-13,-38,26,15,B,S,2.7,5)
    curva('M-23 -28 L22 -28 L37 29 L-37 29Z',grad(-30,-4,32,0,'#9AA8AD','#C6CDCC','#919EA3','#5B6C75'),W,1.65)
    curva('M22 -28 L37 29 L43 21 L29 -31Z','#445660',S,1.25)
    linha(-31,20,32,20,'#273842',1)
    texto('1 t',0,-1,22,K)
  })
}
function massa(){
  fundo(t,0)
  pista('FULL THRUST',cx,305)
  for(let j=0;j<25;j++){
    const x=cx+(j%5-2)*117, y=452+(4-Math.floor(j/5))*91
    const v=solta(58.47+.041*j,58.82+.041*j)
    alpha(v,()=>peso(x,y-176*(1-v),1.10+.14*golpe(58.77+j*.041)))
  }
  linha(194,892,830,892,claro,2.5)
  const valor=Math.round(25*lim((t-58.47)/1.024))
  alpha(e(58.46,58.78),()=>{
    mono(String(valor).padStart(2,'0')+' t/s',cx,1018,115,V)
    mono('ESTIMATED FLOW',cx,1115,31,claro)
  })
}
function potencia(){
  fundo(t,.003)
  const a=e(62.2,63.84)
  grupo(cx,626,1,0,()=>{
    const ang=-PI*.8
    const n=1.6*PI
    for(let j=0;j<=72;j++){
      const theta=ang+n*j/72, r=j%6?314:285
      const cor=j/72<1-.54*a?(j%6?claro:W):'#465058'
      linha(sin(theta)*r,-cos(theta)*r,sin(theta)*335,-cos(theta)*335,cor,j%6?3:6)
    }
    const theta=ang+n*(1-.54*a)
    arco(0,0,351,ang-PI/2,theta-PI/2,V,4)
    grupo(0,0,1,theta,()=>{
      curva('M-17 17 L-4 -273 L4 -273 L17 17Z',V)
      sinal(0,-269,8,W)
    })
    circ(0,0,47,'#202B30',W,3)
    circ(0,0,29,'#59676F',B,5)
    parafuso(0,0,17,theta)
    mono('LOW',-269,306,26,S)
    mono('FULL',272,306,26,S)
    palavra('THRUST',0,148,241,59,claro)
  })
  for(let i=0;i<3;i++)boca(cx+(i-1)*140,1044,55,1-.8*a)
}
function reserva(){
  fundo(t,.018)
  grupo(cx,694,.99,0,()=>{
    grupo(0,-387,1,0,()=>propulsor({aberto:.91,nivel:.36,traco:.6}))
    for(let i=0;i<2;i++){
      const z=solta(65.08+i*.49,65.5+i*.49)
      const x=i?264:-264,y=i?70:-76
      alpha(z,()=>{
        const k=i?1:-1
        linha(k*44,y,x-k*69,y,cinza,2)
        sinal(k*44,y,5)
        circ(x,y,70,K,V,2.6)
        mono('0'+(i+1),x,y,61,W)
        mono(i?'LANDING':'BOOSTBACK',x,y+133,30,claro)
      })
    }
  })
  pista('RETURN RESERVE',cx,261)
}

function retorno(){
  const a=e(66.68,68.52)
  fundo(t,.02)
  planeta(1052,.069,-t*24-169*a)
  pista('01   /   BOOSTBACK',cx,301)
  const trail='M850 823 C895 478 574 433 166 737'
  tracos([8,14],t*26,()=>curva(trail,null,'#92A2AE',2.3))
  const z=lim((t-66.65)/1.945)
  const b=1-z,x=b**3*850+3*b*b*z*895+3*b*z*z*574+z**3*166
  const y=b**3*823+3*b*b*z*478+3*b*z*z*433+z**3*737
  grupo(x,y,.365,-1.56+.09*cos(z*3.2),()=>{
    g.translate(0,-390)
    propulsor({potencia:1,comprimento:185})
  })
  const ex=e(66.9,67.85)
  seta(469,945,469+258-530*ex,945,V,9,35)
  mono('HOME',173,1019,27,V)
  linha(171,926,171,961,V,3)
}
function freio(){
  fundo(t,.082)
  const z=lim((t-68.43)/2.27),mover=1-(1-z)**2.47
  const h=676+219*mover
  costa(1470-362*mover,-359)
  grupo(412,h,1,0,()=>{
    g.translate(0,-774)
    propulsor({potencia:1,coroa:1-.74*mover,comprimento:185+52*(1-mover)})
  })
  for(let j=0;j<=17;j++){
    const y=416+j*35
    linha(748,y,748+(j%3?23:51),y,cinza,2)
  }
  mono('SPEED',739,363,30,W)
  seta(672,428,672,999-494*mover,V,10,35)
  pista('02   /   LANDING',734,269,false)
  alpha(e(69.43,70.31),()=>{
    for(const k of [-1,1])nuvem(411+k*145,1113,105,.6,2)
  })
}
function destino(){
  const p=e(70.7,73.98),s=.89-.09*p
  const h=1-(1-lim((t-70.65)/3.49))**2
  const c=e(72.78,73.74),x=525,y=1131
  fundo(t,0)
  costa(1141,231)
  const yh=249+153*h
  const pin=y-(yh+105*s)
  torre(241,y,.815,pin/.815,c)
  grupo(x,yh,s,0,()=>propulsor({potencia:1-e(73.36,73.99),coroa:.29,comprimento:148}))
  for(const l of [-1,1])nuvem(x+(78+145*p)*l,1099,79+34*p,.35*(1-e(73.8,74.8)),2.19)
  torre(241,y,.815,pin/.815,c,true)
  alpha(1-e(72.11,72.46),()=>{
    mono('FLIGHT 16 GOAL',792,563,28,claro)
    grupo(792,755,.75,0,()=>{
      escala(182,30,5,S,21)
      arco(0,0,195,-PI/2,-PI/2+tau*lim(t-70.9),V,7)
      palavra('1 SEC',0,0,251,89,W)
    })
  })
  alpha(e(72.06,72.41),()=>{
    mono('FLIGHT 16',806,648,33,claro)
    palavra('GOAL',807,742,221,78,V)
    mono('ILLUSTRATION',807,838,28,claro)
  })
  alpha(golpe(73.62,.39),()=>{
    const r=85+101*e(73.23,74.1)
    circ(x,y-pin,r,null,V,3)
    sinal(x+70,y-pin,7)
  })
}
