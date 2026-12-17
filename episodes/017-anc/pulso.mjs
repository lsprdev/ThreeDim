// D · Pulso. O mesmo traço liga o fone, a onda, a cápsula e o diafragma.
// O relógio é o da montagem B. O desenho acompanha o som, inclusive nas pausas.
import {g,t,V,W,S,B,K,PI,TAU,sin,cos,abs,max,mix,suave,ease,exp,pop,sino,
  grupo,alpha,box,circ,arc,line,path,dash,rad,grad,glow,txt,mono,cruz,onda,serie,
  marca,grade,insercao} from './desenho.mjs'
import {fone,lateral,altoFalante,ouvido,canal} from './fone.mjs'
import {mira,cota,base,pulso,palavra,corta,entrada} from './grafismos.mjs'

const cx=510, cy=872
const aco='#69727A', prata='#CCD1D4', fundo='#0B0D0F'
const corte=(a,b,fn)=>corta(-600,a,2300,b-a,fn)
function papel(){
  box(0,0,1080,1920,rad(500,776,990,'#1C2124',fundo))
  grade(.20,36,t*4)
  for(const x of [88,932])for(const y of [306,1530])cruz(x,y,8,'#80888C',2)
}
// Uma régua acústica, com o traço de leitura acima da onda.
function regua(x,y,w,op=1){
  alpha(op,()=>{
    base(x,y,w)
    for(let i=-25;i<=25;i++){
      const xx=x+i*w/52, h=i%5?4:10
      line(xx,y-h,xx,y+h,'#70797F',1.8)
    }
  })
}
function cursor(x,y,cor=V,r=9){
  glow(x,y,r*5,cor,.30)
  circ(x,y,r,cor)
  circ(x,y,r*.36,W)
}
function eco(str,x,y,w,h,cor,dy,desl=0){
  for(let i=3;i>=1;i--)alpha(.38/i,()=>{
    palavra(str,x+desl*i,y+i*dy,w,h,cor,{borda:2.6})
  })
}
// As ondas que saem das duas conchas se tornam o oscilograma seguinte.
function abertura(z=t){
  const zoom=exp(1.40,1.76,z)
  const batida=max(sino(.03,.11,z),sino(.85,.105,z))
  const foco=ease(0,.43,z)
  const tam=1+.055*foco+.042*z+.029*batida+1.84*zoom
  const vibra=sin(z*TAU*3.5)
  const rot=-.055*(1-foco)+.016*sin(4*z)*(1-zoom)
  grupo(cx,cy,tam,rot,()=>{
    alpha(.75*(1-zoom),()=>{
      for(const lado of [-1,1])for(let i=0;i<3;i++){
        const p=(z*1.26+i/3)%1
        alpha(.78*(1-p),()=>{
          const a=lado>0?0:PI
          arc(lado*303,0,77+66*p,a-.83,a+.83,i===0?V:prata,4.2-p)
        })
      }
      // Os índices abraçam a costura da haste.
      for(let i=-18;i<=18;i++){
        const a=i*.047-PI*.5
        line(370*cos(a),-155+370*sin(a),(i%3?377:385)*cos(a),-155+(i%3?377:385)*sin(a),i?aco:V,2.4)
      }
    })
    grupo(0,-121,1,0,()=>fone({sinal:0,pulso:vibra}))
    alpha(1-zoom,()=>{
      mono('STEADY HUM',0,-274,27,prata)
      txt('240',-36,-186,109+3*batida,W)
      mono('Hz',87,-167,37,V,'left')
      regua(0,0,334,.82)
    })
    const w=175+17*zoom, ph=-z*TAU*1.16
    const amp=(69+vibra*9+batida*11)*(1-.32*zoom)
    for(let i=1;i<3;i++)alpha(.21/i,()=>onda(-w,w,0,amp,3,ph+i*.23,V,3,true))
    onda(-w,w,0,amp,3,ph,grad(-w,0,w,0,V,V,W,V,V),7.5-zoom*4,true)
    for(const lado of [-1,1])cursor(lado*w,0,V,6)
  })
  alpha(1-suave(1.40,1.57,z),()=>grupo(cx,1345+590*zoom,1,-.044,()=>{
    entrada('HEAR THAT',0,-134,594,82,W,-.08,z)
    const vib=(4+7*batida)*sin(z*32)
    const h=209+9*vibra+15*batida
    eco('HUM?',vib,42,768,h,S,14,vib*.77)
    palavra('HUM',vib-77,42,613,h,W)
    palavra('?',vib+303,42,139,h,V)
  }))
}
function desaparecer(){
  const abre=ease(1.57,1.89)
  const janela=exp(2.72,3.18)
  const x=cx, y=cy+110*abre-562*janela
  const fase=-t*TAU*1.16
  const w=872+74*(1-abre)
  const h=111+20*pulso()-43*janela
  regua(x,y,w,.96*abre)
  for(const i of [2,1,0])alpha(i?.14/i:1,()=>{
    onda(x-w/2,x+w/2,y,h,3,fase+i*.33,i?S:grad(83,0,870,0,prata,W,W,prata),i?3:10,true)
  })
  alpha(abre*(1-janela),()=>{
    for(const lado of [-1,1])cursor(x+lado*w/2,y,V,8)
    mono('240 Hz',x,y+202,38,V)
  })
  const sai=exp(2.65,3.03),entra=ease(1.58,1.94)
  grupo(x,605-139*(1-entra),1,-.056,()=>{
    alpha(entra*(1-sai),()=>palavra("LET'S MAKE IT",0,-116,704,91*(1-sai),prata))
    const k=ease(1.94,2.2)
    // A palavra some de verdade. As lâminas acompanham a caixa da bateria.
    for(let j=3;j>=1;j--){
      const p=ease(2.07+j*.072,2.31+j*.072)
      alpha(p*(1-sai)*.52/j,()=>palavra('DISAPPEAR...',0,45+48*j*p,822-j*5,145,V,{borda:2.8}))
    }
    if(t<2.6){
      alpha(k,()=>palavra('DISAPPEAR...',0,46,834,(143+6*pulso())*k,W))
      return
    }
    for(let j=0;j<12;j++){
      const p=exp(2.64+j*.012,2.96+j*.012)
      const dir=j%2?1:-1
      corta(-740,-35+j*13.5,1480,13.8,()=>{
        palavra('DISAPPEAR...',dir*1140*p,46,834,143+6*pulso(),W)
      })
    }
  })
  if(janela>.30)grupo(x,cy,(janela-.3)/.7,PI*.5*(1-janela),()=>cruz(0,0,118,V,37))
}
function adicionar(){
  const junta=exp(4.08,4.49)
  const p=ease(3.13,3.53),q=pop(3.55,3.85)
  const d=(1-junta)*452
  const ph=-t*TAU*1.16
  grupo(cx,cy,1,0,()=>{
    for(const lado of [-1,1]){
      const cor=lado<0?W:V
      const a=lado<0?1:p
      const y=lado*d
      regua(0,y,854,(1-junta)*a)
      onda(-427,427,y,-lado*(77+pulso()*18)*a*(1-junta),3,ph,cor,9,true)
      cursor(-427*lado,y,cor,7)
    }
    if(junta>=1)return
    grupo(0,0,1,0,()=>{
      alpha(.75,()=>cruz(0,0,337*p,'#303639',124*p))
      const entra=exp(3.18,3.48)
      alpha(1-entra,()=>cruz(0,0,118,V,38))
      alpha(entra,()=>{
        palavra('BY ADDING',0,-235,623,87,prata)
        const h=206+q*16
        eco('MORE',0,-50,745,h,S,13,0)
        palavra('MORE',0,-50,745+19*pulso(),h,W)
        const s=pop(3.64,4.07)
        palavra('SOUND.',0,177,747,158*(.87+.13*s),s>.68?W:prata,{borda:s>.68?0:4})
        for(const lado of [-1,1])cruz(375*lado,-237,19+5*pulso(),V,8)
      })
    },1-junta)
  })
}
function silencio(ini,segunda=false){
  const p=ease(ini,ini+.245)
  const q=exp(ini+.72,ini+1.025)
  const x=mix(82,938,suave(ini,ini+.907))
  const w=segunda?793:628
  const h=segunda?129:197
  const str=segunda?'CANCELED.':'SHH.'
  grupo(cx,cy,1,0,()=>{
    alpha(p*(1-q),()=>{
      const y=-55-h*.5-16*p
      for(let i=1;i<=5;i++)alpha(.26/i,()=>palavra(str,0,y-33*i, w,h*p,prata,{borda:2.4}))
      palavra(str,0,y,w,h*p,W)
      mono(segunda?'AT YOUR EAR':'HUM CANCELED',0,107,35,prata)
    })
    regua(0,0,854,.6)
    line(-427,0,427,0,V,7)
    cursor(x-cx,0,W,11)
    glow(0,0,330,V,.13*sino(ini,.09))
  })
}

// A máscara circular segue o ponto de entrada do som até a cápsula.
function iris(x,y,r,fn){
  if(r<=0)return
  g.save()
  g.beginPath()
  g.arc(x,y,r,0,TAU)
  g.clip()
  fn()
  g.restore()
  alpha(1-suave(377,548,r),()=>{
    circ(x,y,r,null,prata,3)
    circ(x,y,r+8,null,V,2)
  })
}
function concha(){
  const entradaFone=pop(5.32,5.85)
  const abre=exp(6.07,6.59)
  const fecha=exp(6.89,7.235)
  const altura=715
  const batida=pulso()
  if(abre<1){
    grupo(cx,altura+150*(1-entradaFone),.49+.443*entradaFone+.018*batida+.32*abre,
      -.33*(1-entradaFone)+.076*abre,()=>{
        fone({sinal:.92,pulso:sin(t*17),abrir:90*(1-entradaFone)+70*abre})
      })
  }
  if(abre>0){
    const s=.975+.035*batida+fecha*3.55
    const x=536+247*(s-1)+(cx-536)*fecha+221*fecha
    const y=741-19*fecha
    const ang=-.28*(1-abre)
    iris(cx+134*(1-abre),747,1330*abre,()=>{
      papel()
      grupo(x,y,s,ang,()=>{
        mira(0,0,355,t*.22)
        lateral(1)
      })
      const m=ease(6.38,6.68)
      alpha(1-suave(6.94,7.046),()=>cota(m,x-247*s,y,139,463,'MIC'))
    })
  }
  const esconde=suave(6.927,7.07)
  grupo(cx,1275+199*esconde,1,-.051,()=>{
    const aparece=ease(5.37,5.72)
    alpha(aparece*(1-esconde),()=>{
      entrada('IN NOISE-',0,-102,570,82,prata,5.40)
      entrada('CANCELING',0,9,743,106,W,5.65)
      const k=ease(6.20,6.49)
      const h=106+6*batida
      palavra('HEADPHONES,',0,130,815,h,prata,{borda:2.8})
      corta(-470,66,929*k,153,()=>palavra('HEADPHONES,',0,130,815,h,W))
      if(k>0&&k<1)line(-470+k*929,68,-470+k*929,196,V,6)
    })
  })
}
// Vista ampliada do microfone do fone. A cápsula, a malha da entrada
// acústica e as conexões são uma ilustração funcional da passagem do sinal.
function capsula(){
  const k=ease(7.17,7.73)
  const a=pulso()
  const h=216
  grupo(0,0,1,-.52*(1-k),()=>{
    box(-h,-h,2*h,2*h,grad(-h,-h,h,h,'#32393C','#171B1F','#292E32'),S,3,46)
    box(-h+13,-h+13,2*h-26,2*h-26,null,aco,2,38)
    for(const i of [-1,1])for(const j of [-1,1]){
      const x=i*176,y=j*176
      circ(x,y,10,K,prata,2)
      line(x-4,y,x+4,y,prata,2)
    }
    for(let i=-3;i<=3;i++)for(const j of [-1,1]){
      box(j*212-12,i*39-10,24,20,'#515B62',S,2,3)
      box(i*39-10,j*212-12,20,24,'#515B62',S,2,3)
    }
    circ(0,0,188,grad(-125,-161,140,157,'#899299','#212629','#4D575D',B),W,4)
    circ(0,0,173,B,S,2)
    for(let i=0;i<80;i++){
      const f=TAU*i/80
      line(153*cos(f),153*sin(f),166*cos(f),166*sin(f),i%5?aco:W,i%5?2:3)
    }
    circ(0,0,144,rad(-52,-64,194,'#495056',B),S,3)
    circ(0,0,132,null,aco,1.9)
    for(let j=-6;j<=6;j++)for(let i=-6;i<=6;i++){
      const x=19*i+9*(j%2),y=17*j
      if(x*x+y*y<113*113)circ(x,y,5.6,K,'#666E73',1.4)
    }
    glow(0,0,165,V,.08+.15*a)
    arc(0,0,142,-1.5,-1.5+k*TAU*.68,V,4)
    for(let j=0;j<3;j++){
      const p=(t*1.52+j/3)%1
      alpha(.80*(1-p),()=>circ(0,0,23+89*p,null,V,3.6))
    }
    // O símbolo no centro distingue a captação do falante que vem a seguir.
    const sinal=ease(7.26,7.72)
    circ(0,0,31+45*sinal,K,aco,2)
    alpha(1-sinal,()=>cursor(0,0,V,10+4*a))
    alpha(sinal,()=>grupo(0,0,.6+.40*sinal+.05*a,0,()=>{
      box(-20,-52,40,74,'#25292C',W,6,20)
      for(let i=-1;i<2;i++){
        const w=9+3*sin(t*17+i)
        line(-w,-14+i*12,w,-14+i*12,V,5)
      }
      path('M-35 -9V2 A35 35 0 0 0 35 2V-9 M0 37V52 M-19 52H19',null,W,6)
    }))
  })
}
function chip(p){
  const w=93,h=56
  box(-w,-h,2*w,2*h,grad(0,-h,0,h,'#394248','#0F1214'),W,3.3,13)
  box(-w+10,-h+10,2*w-20,2*h-20,B,aco,2,6)
  for(const lado of [-1,1])for(let i=-3;i<=3;i++){
    box(i*20-4,lado*61-6,8,12,S)
  }
  mono('CHIP',0,0,37,V)
  cursor(-w+20,-h+20,V,3.6+2*p)
}
function captacao(){
  const abre=ease(7.16,7.68)
  const pega=exp(7.67,8.16)
  const fecha=exp(9.09,9.47)
  const x=cx+157*pega
  const y=722-67*pega
  const batida=pulso()
  grupo(-1090*fecha,0,1,0,()=>{
    grupo(x,y,1.04+.95*(1-abre)+.018*batida,0,()=>{
      alpha(abre*.60,()=>mira(0,0,320,t*-.33))
      capsula()
    })
    const mostra=ease(7.68,8.12)
    alpha(mostra,()=>{
      // O pulso percorre um caminho contínuo até a saída do chip.
      const w=x-341
      regua(90+w/2,y,w,.85)
      onda(90,90+w,y,71+12*batida,2.25,-t*10,W,8.5,true)
      for(let i=0;i<3;i++){
        const p=(t*1.57+i/3)%1
        alpha(1-p,()=>arc(x-329,y,47+p*73,-1.07,1.07,V,5))
      }
      mono('240 Hz',90+w/2,y-130,36,prata)
      const f=ease(8.06,8.68)
      for(const j of [-1,0,1]){
        const d=new Path2D(`M${x+39*j} ${y+227} V${976+27*j} L${x-54+39*j} ${1030+27*j} H392`)
        path(d,null,j===0?S:aco,j?2.7:4.5)
        if(!j)alpha(f,()=>dash([14,106],()=>path(d,null,V,9),-529*t))
      }
      for(const j of [-1,0,1]){
        const d=new Path2D(`M204 ${1030+j*27} H${149+j*18} l-34 34 v279`)
        path(d,null,j?aco:S,3)
        if(!j)alpha(ease(8.46,8.77),()=>dash([14,101],()=>path(d,null,V,9),-529*t))
      }
      grupo(298,1030,1+.044*sino(8.55,.09),0,()=>chip(f))
    })
  })
  const p=pop(7.23,7.63)
  grupo(cx-1090*fecha,1288,1,-.041,()=>alpha(1-suave(9.15,9.295),()=>{
    box(-810,-161,1620,468,grad(0,-161,0,269,'#0B0D0F00',fundo,fundo,'#0B0D0F00'))
    const r=pop(7.62,7.97)
    alpha(abre,()=>{
      palavra('A TINY',-148,-24,443,118*(.84+.16*p),prata)
      palavra('MIC',223,-24,265,118+15*r,W,{borda:r<.63?3:0})
      line(92,56,92+273*r,56,V,7)
    })
    const q=ease(8.02,8.26)
    alpha(q,()=>palavra('PICKS UP THE HUM.',60*(1-q),126,796,84,W))
  }))
  if(fecha>0){
    corta(1080*(1-fecha),0,1080,1920,()=>grupo(1100*(1-fecha),0,1,0,()=>diafragma(1-fecha)))
    const a=1080*(1-fecha)
    alpha(sin(PI*fecha),()=>{
      box(a-100,289,200,1260,grad(a-100,0,a+100,0,V+'00',V+'2A',V+'00'))
      line(a,289,a,1549,V,4)
    })
  }
}
// Na passagem para a inversão, o centro do falante se abre como uma íris.
function diafragma(giro=0){
  const k=pulso(),retira=exp(10.14,10.58)
  const tam=.998+.085*k+.033*sin(t*17)+2.74*retira
  grupo(cx,1077-205*retira,tam,.52*giro-.15*(t-9.45),()=>{
    mira(0,0,364,t*.28)
    for(let j=0;j<4;j++){
      const p=(t*1.4+j/4)%1
      alpha((1-p)*.6,()=>circ(0,0,310+p*179,null,j%2?S:V,3.7))
    }
    altoFalante(sin(t*28)+1.4*k)
  })
}
function falante(){
  diafragma()
  const p=pop(9.66,10.07)
  const q=exp(10.14,10.52)
  grupo(cx,502-168*q,1,-.05,()=>alpha(1-suave(10.14,10.31),()=>{
    entrada('THE SPEAKER',0,-92,735,92,prata,9.36)
    const h=162*(.9+.1*p)+10*sino(10.09,.08)
    eco('PLAYS',0,64,714,h,S,13,3)
    palavra('PLAYS',0,64,714,h,W)
  }))
  if(q>0)iris(cx,1077-205*q,1110*q*q,()=>{papel();inversao()})
}

function inversao(){
  const k=exp(10.58,11.15)
  const z=pop(11.22,11.56)
  const troca=suave(11.895,12.12)
  const giro=cos(k*PI)
  const y=cy+12
  grupo(cx,0,1,0,()=>{
    const fase=(13.54-t)*6.1
    const h=190+11*pulso()
    alpha(1-suave(11.86,11.98),()=>{
      palavra('AN UPSIDE-DOWN',0,422,819,88,prata)
      entrada('COPY.',0,618,719,h,W,10.37)
      // A palavra e a segunda onda invertem a polaridade no mesmo quadro.
      palavra('COPY.',0,y+272,719,abs(giro)*h,prata,{espelho:giro<0,borda:4.5})
      const complemento=suave(10.82,11.21)
      alpha(complemento,()=>{
        for(let i=0;i<2;i++){
          const lado=i?1:-1
          const a=i?0:PI
          arc(0,1407,103,a+.22,a+.22+2.29*complemento,aco,3)
          grupo(0,1407,1,a+.22+2.29*complemento,()=>{
            path('M94 -8 L103 8 L112 -8 Z',V)
          })
        }
        grupo(0,1407,.95+.10*z,0,()=>txt('180°',0,0,69,V))
      })
    })
    if(troca>0)return
    for(const lado of [-1,1]){
      const cor=lado<0?W:V
      const amp=lado<0?1:giro
      const yy=y+lado*90
      regua(0,yy,820,.83)
      onda(-410,410,yy,62*amp,2.42,fase,cor,9,true)
      cursor(lado*410,yy,cor,8)
    }
  })
  if(troca>0)escuta(troca)
}
function orelha(){
  path(ouvido,grad(-146,-194,31,227,'#343B40','#191D1F','#111417'),W,5)
  path(canal,null,prata,6)
  path('M-163 -63C-154 -143 -93 -204 5 -207Q124 -214 150 -118M99 -4C87 30 41 52 36 92Q32 144 8 155',null,aco,2.6)
  path('M-124 25 Q-90 68 -96 115 T-22 194',null,aco,2.8)
  for(let i=0;i<14;i++){
    const a=3.61+i*.095
    line(3+144*cos(a),-43+147*sin(a),3+151*cos(a),-43+154*sin(a),aco,2)
  }
  circ(-65,53,24,B,V,3)
  cursor(-65,53,V,11)
}
function escuta(troca=1){
  const p=ease(12.04,12.41),zoom=exp(12.90,13.23)
  const fase=(13.54-t)*6.1
  const x=704+71*(1-p)+710*zoom, y=724
  const escala=1.425+.055*pulso()
  const rot=-.185
  const alvo=x+(-65*cos(rot)-53*sin(rot))*escala
  const meio=y+(-65*sin(rot)+53*cos(rot))*escala
  alpha(suave(.22,1,troca),()=>grupo(x+240*(1-troca),y,escala,rot,orelha))
  const a=1-zoom
  alpha(a*troca,()=>{
    for(let j=0;j<4;j++){
      const p=(t*1.55+j/4)%1
      alpha((1-p)*.89,()=>arc(alvo,meio,31+p*123,-.86,.86,V,5))
    }
    glow(alvo,meio,113,V,.22+.22*pulso())
  })
  const w=mix(820,mix(alvo-70,870,zoom),troca)
  const ax=mix(cx,mix(alvo-(alvo-70)/2,cx,zoom),troca)
  const ay=mix(cy+12,mix(meio,cy,zoom),troca)
  for(const lado of [-1,1]){
    const cor=lado<0?W:V
    const altura=mix(90,mix(112,156,zoom),troca)
    const ciclos=mix(2.42,2.12,troca)
    const amplitude=mix(62,65+61*zoom,troca)
    const yy=p=>{
      // O canal é o ponto comum das duas pressões.
      const fecha=troca*a*suave(.64,1,p)
      return ay+lado*(altura*(1-fecha)+amplitude*cos(fase+TAU*ciclos*(p-.5))*sin(PI*p)**.8)
    }
    alpha(1-troca+zoom,()=>regua(ax,ay+lado*altura,w,.78))
    serie(ax-w/2,ax+w/2,yy,B,17)
    serie(ax-w/2,ax+w/2,yy,cor,9)
  }
  alpha(a*troca,()=>{
    cursor(alvo,meio,V,11)
    if(t<12.0)return
    grupo(cx,1249+201*zoom+120*(1-troca),1,-.057,()=>{
      entrada('AT YOUR',0,-68,551,93,prata,12.11)
      const h=183+19*sino(12.66,.097)
      eco('EAR,',0,94,589,h,S,13)
      palavra('EAR,',0,94,589,h,W)
    })
  })
}
function pico(){
  const fixar=suave(13.23,13.56)
  const junta=suave(14.30,14.56)
  const tam=1-junta
  const d=156*tam,h=126*tam
  const ph=(13.54-t)*6.1*(1-fixar)
  grupo(cx,cy,1,0,()=>{
    const atribui=ease(13.26,13.61),recebe=ease(13.53,13.98)
    alpha(atribui*tam,()=>dash([5,13],()=>line(0,-d-h,0,d+h,prata,3)))
    for(const lado of [-1,1]){
      const cor=lado<0?W:V
      const k=lado<0?atribui:recebe
      const a=lado<0?sino(13.59,.092):sino(14.23,.092)
      const y=lado*(d+h*cos(ph))
      regua(0,lado*d,870,tam*.79)
      onda(-435,435,lado*d,-lado*h,2.12,ph,cor,10,true)
      alpha(k*tam,()=>{
        const r=24+7*a
        glow(0,y,103,cor,.24+.19*a)
        circ(0,y,r,B,cor,5)
        circ(0,y,10,cor)
        grupo(0,y-lado*73,1,lado>0?PI:0,()=>{
          path('M-11 6 L0 -6 L11 6',null,cor,4)
        })
      })
    }
    alpha(tam,()=>{
      const k=pop(13.20,13.51)
      palavra('EVERY PEAK',0,-435*tam,790,(106+9*sino(13.59,.1))*tam*k,W)
      const l=pop(13.46,13.86)
      palavra('MEETS A DIP.',0,445*tam,814,(112+9*sino(14.23,.1))*tam*l,W)
      line(140,523*tam,140+251*l,523*tam,V,7*tam)
    })
  })
}
// A soma permanece imóvel e as duas fontes continuam oscilando.
function fecho(){
  const p=ease(15.47,15.88)
  const volta=exp(17.63,18)
  grupo(cx,0,1,0,()=>{
    const amp=63*p
    const ph=-TAU*t*1.17
    const y=cy-252*p
    for(const lado of [-1,1]){
      const h=y+105*lado*p
      const cor=lado<0?W:V
      const a=ease(lado<0?15.49:15.66,lado<0?15.77:15.94)
      alpha(a,()=>{
        regua(42,h,729,.76)
        onda(-322,406,h,-lado*amp,2.52,ph,cor,8,true)
        cursor(406,h,cor,7)
      })
    }
    const sy=cy+39*p
    alpha(p,()=>{
      cruz(-383,y,20,W,6)
      for(const j of [-1,1])line(-406,sy+j*8,-360,sy+j*8,W,6)
    })
    regua(42*p,sy,854-125*p,.79)
    line(-427+105*p,sy,427-21*p,sy,V,7)
    cursor(mix(-322,406,((t-15.5)*1.11)%1),sy,W,9)
    alpha(p,()=>mono('AT YOUR EAR',42,sy+74,34,prata))
    grupo(0,1294,1,-.048,()=>{
      const a=ease(15.49,15.79)
      const b=ease(15.96,16.32)
      const c=pop(16.39,16.81)
      const d=pop(16.67,17.08)
      alpha(a,()=>entrada('BOTH SOUNDS',0,-145,792,99,W,15.50))
      alpha(b,()=>{
        palavra('ARE',-253,-20,239,110,prata)
        palavra('STILL',130,-20,438,116+5*c,W,{borda:c<.77?3:0})
        line(-98,52,-98+c*434,52,V,7)
      })
      alpha(ease(16.45,16.88),()=>{
        const h=135*(.90+.1*d)+7*pulso()
        eco('PLAYING.',0,139,771,h,aco,10,-3)
        palavra('PLAYING.',0,139,771,h,W)
      })
    })
  })
  if(volta>0){
    // A leitura recomeça na posição do primeiro quadro, com a mesma luz.
    const bord=1920*(1-volta)
    corte(bord,1920,()=>{papel();abertura(0)})
    if(volta<.98)line(0,bord,1080,bord,V,3)
  }
}

export function cena(){
  papel()
  if(t<1.63)abertura()
  else if(t<3.2)desaparecer()
  else if(t<4.49)adicionar()
  else if(t<5.38)silencio(4.49)
  else if(t<7.18)concha()
  else if(t<9.4)captacao()
  else if(t<10.51)falante()
  else if(t<12.12)inversao()
  else if(t<13.23)escuta()
  else if(t<14.56)pico()
  else if(t<15.51)silencio(14.56,true)
  else fecho()
  box(0,0,1080,315,grad(0,0,0,315,fundo,fundo,fundo+'FA',fundo+'00'))
  box(0,1560,1080,360,grad(0,1560,0,1800,fundo+'00',fundo))
  marca()
  insercao()
}
