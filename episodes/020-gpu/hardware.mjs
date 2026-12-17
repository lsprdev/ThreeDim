// Peças em projeção ortográfica. O dissipador a ar identifica uma placa de jogos.
// No corte do protótipo, duas placas com blocos hidráulicos ocupam o módulo de cima.
import {g,t,grupo,alpha,circ,arco,linha,curva,rect,janela,grad,radial,parafuso,sinal,brilho,
  recortar,tracos,texto,PI,tau,cos,sin,lim,mix,V,W,S,K,A,B} from './pulso.mjs'
import {neve,prata,aco,frio,morno,rnd,fr,mono,palavra,ondas} from './arte.mjs'

export const cromado=(x,y,xx,yy)=>grad(x,y,xx,yy,'#242C33','#65727B','#E4EBED','#8E999F','#3E464F','#13191E','#424F57')
const inox=(x,y,xx,yy)=>grad(x,y,xx,yy,'#94A2A9','#525C63','#191F25','#303940','#58656B')
export function porca(x,y,r=13){
  grupo(x,y,r/13,.34,()=>{
    curva('M-14 0 L-7 -12 L7 -12 L14 0 L7 12 L-7 12Z',cromado(-12,-6,12,9),prata,1.25)
    circ(0,0,8,'#1F262A',K,1.4)
    circ(0,0,5.5,radial(1,2,7,'#070B0F','#16191D','#626A73'))
  })
}

// Lâminas curvas, pás de borda fina, cubo com colar, encaixe e aro de retenção.
export function ventoinha(x,y,r,vel=1,fase=0){
  grupo(x,y,r/97,0,()=>{
    circ(0,0,100,'#080C10','#8B979C',3)
    arco(0,0,96,-2.5,-.19,'#DFE3E4',1.9)
    arco(0,0,96,.58,2.51,prata,1.7)
    circ(0,0,92,radial(0,0,93,'#1B2226','#10161A','#030709'),aco,1.7)
    for(let i=0;i<4;i++)grupo(0,0,1,.18+i*PI/2,()=>{
      rect(-7,11,11,79,'#171C23',aco,.85)
    })
    grupo(0,0,1,fase+t*vel*3.54,()=>{
      const tom=grad(0,21,-36,92,'#46535B','#87949B','#49545B','#30363C','#20272A')
      for(let k=0;k<9;k++)grupo(0,0,1,k*tau/9,()=>{
        curva('M-8 22 C-35 35 -17 56 -60 67 Q-40 85 -11 89 Q8 64 3 45 Q0 29 11 23Z',tom,'#909BA0',1.35)
        curva('M1 37 C3 57 -5 75 -13 87 M-57 67 Q-40 68 -29 52',null,'#C3CBCD',1.1)
        curva('M-7 38 Q-7 69 -29 81',null,'#B0C0C357',1)
      })
      circ(0,0,27,radial(0,0,31,'#14191E','#32383D','#879198','#13191F'),S,1.4)
      circ(0,0,20,cromado(-16,-14,17,20),'#263239',1.8)
      circ(0,0,16,null,'#A9ADB3',.9)
      curva('M-7 -6 L7 -6 L1 0 H-3 L-4 5 H-9Z M-1 6 L7 -3 L3 6Z','#343A3D')
    })
    for(const k of [0,1,2,3])parafuso(92*cos((k+.5)*PI/2),92*sin((k+.5)*PI/2),4,.6+k)
  })
}

export function placa(vel=1){
  // Conector PCIe, saídas e câmaras das aletas visíveis por trás da carenagem.
  rect(-245,104,247,30,'#23322E',prata,1.3,3)
  for(let k=0;k<44;k++)if(k!==12&&k!==13)rect(-235+k*5.19,118,4,16,'#C6AB72')
  rect(-352,-125,11,257,cromado(-352,0,-341,0),prata,1.5,2)
  rect(-377,-131,36,6,S,K,1,2)
  rect(-351,130,7,19,'#899095')
  for(let k=0;k<4;k++){
    rect(-364,-75+k*42,20,31,'#222A2F',prata,1.55,2)
    rect(-361,-70+k*42,2,20,S)
  }
  rect(-336,-119,635,218,'#14191C',S,2,4)
  rect(-305,-126,586,9,'#242C32',prata,1.3,1.5)
  rect(21,-135,65,17,'#101519',S,1.6,2)
  for(let k=0;k<9;k++)rect(25+6.6*k,-134,3,10,aco)
  const cara='M-338 -111 L282 -111 L333 -67 L333 75 L296 111 L-341 111Z'
  curva(cara,inox(0,-118,0,116),'#D9E0E1',2.7)
  recortar(new Path2D(cara),()=>{
    for(let i=0;i<118;i++)linhaAleta(-338+i*5.9)
    for(let j=0;j<3;j++){
      const c=(j-1)*218
      grupo(c,0,1,0,()=>{
        curva('M-112 -77 L-76 -110 H72 L110 -73 V70 L71 111 H-74 L-111 67Z',
          grad(-99,-100,39,105,'#98A3A9','#333D43','#161E24','#35424A','#0B1013'),prata,1.9)
        curva('M-108 45 L-92 80 L-62 104 H50 M-71 -102 H41 L79 -95 L106 -70',null,'#C8D2D8',1.67)
        curva('M-106 -58 L-72 -100 L-38 -104 Q-102 -80 -106 -20Z','#26333D',K,1)
      })
      ventoinha(c,0,98,j===1?-vel:vel,j)
    }
    for(const x of [-110,109])grupo(x,0,1,0,()=>{
      curva('M-39 -110 L-10 -110 L31 -110 L6 -63 L3 -37 L-3 -27 L-12 -81Z',inox(0,-110,0,-42),prata,.92)
      curva('M-32 113 L-7 66 L-4 22 L2 20 L9 65 L38 110Z',inox(0,42,0,110),prata,1.5)
      for(const y of [-91,92])porca(0,y,5)
    })
  })
  linha(-335,-110,273,-110,W,2.4)
  linha(-335,112,265,112,aco,3.3)
  for(const y of [-98,97])parafuso(-325,y,4.6,.45)
  rect(161,-124,68,3,V)
}
function linhaAleta(x){
  linha(x,-111,x,107,'#06090B',3.7)
  linha(x+1.4,-103,x+1.4,107,'#929DA3',.9)
}

export function processador(s=1,calor=0,dados=true){
  grupo(0,0,s,0,()=>{
    rect(-144,-144,288,288,'#101C20','#9EA9AE',2.9,8)
    rect(-131,-131,262,262,'#263235',aco,1.8,3)
    for(let k=0;k<4;k++)grupo(0,0,1,k*PI/2,()=>{
      for(let j=0;j<13;j++){
        const x=-98+16*j
        rect(x-5,-122,9,17,j===2||j===8?'#A7A49A':'#151E20',prata,.95,1.4)
        linha(x-4,-113,x+3,-113,'#876C53',4)
        rect(x-4,-103,8,4,'#AB9571')
      }
      parafuso(127,127,5,.5)
    })
    rect(-92,-92,184,184,cromado(-104,-45,90,72),neve,1.6,4)
    rect(-84,-84,168,168,grad(-88,-55,71,90,'#081019','#29404A','#141323','#11212A'),K,2.3,3)
    for(let i=0;i<6;i++)for(let j=0;j<6;j++){
      const x=-81+i*27.5,y=-81+j*27.5
      const p=dados?.20+.72*fr(rnd(i*10+j)+t*1.8):.19
      rect(x,y,24,24,'#212B2F','#6F808A',.88,1)
      for(let n=0;n<4;n++)rect(x+2+n*5.3,y+2,3.3,19,n===2?'#455662':'#111919')
      if(dados)alpha(p*p*(.22+.63*calor),()=>rect(x+1,y+1,22,22,calor>.38?morno:frio))
    }
    alpha(calor,()=>{
      rect(-84,-84,168,168,radial(2,1,122,'#FFD0A8C8','#FA80547E','#E94A1736'),morno,2.1,2)
      brilho(0,0,216,'#FF965F',.43)
    })
  })
}

export function placaLiquida(q=.44,mostrar=true){
  const pcb='M-300 -102 L236 -102 L272 -79 V88 L245 103 H-300Z'
  curva(pcb,grad(0,-101,0,104,'#192329','#0F191C','#233237'),prata,2.6)
  for(let i=0;i<35;i++)if(i!==10)rect(-230+i*6.4,103,4.5,12,'#C8B174')
  rect(-315,-124,13,257,cromado(-316,0,-301,0),prata,1,2)
  rect(-328,-125,24,6,prata)
  for(let k=0;k<4;k++)rect(-323,-72+k*39,17,28,K,neve,1.2,2)
  for(let side of [-1,1])grupo(-14,0,1,side>0?0:PI,()=>{
    for(let i=0;i<8;i++){
      const y=i*13-45
      curva(`M40 ${y}h58l22 ${i<4?'-22':'22'}h97`,null,'#66726F',1.2)
    }
    for(let i=0;i<8;i++){
      const x=96+42*(i%4),y=i>3?40:-75
      rect(x,y,30,38,'#0B1214',aco,1.35,2)
      for(let l=0;l<4;l++)rect(x+4+l*6,y+11,3,12,'#38464A')
      if(i%2===1)rect(x+5,y+4,15,1.8,prata)
    }
    for(let i=0;i<6;i++)rect(223,-63+22*i,16,17,aco,S,1,2)
    for(let j=0;j<5;j++)circ(248,-60+30*j,11,radial(245,-61+30*j,13,'#DFE1E0','#718087','#1C252B'),aco,1)
  })
  processador(.61,q,false)
  if(mostrar){
    rect(-151,-86,298,172,grad(-160,-80,120,106,'#60747DB6','#0E1E26B3','#3A494FB1'),neve,2.8,17)
    for(let j=0;j<3;j++){
      const d=`M-121 -38 H${-58+12*j} l28 ${20+10*j} H95 v40 H-112`
      curva(d,null,'#7F909783',10)
      tracos([10,50],-t*119-j*4,()=>curva(d,null,j?frio:morno,4))
    }
    for(const x of [-113,109]){
      circ(x,0,26,cromado(x-22,0,x+24,11),W,1.65)
      circ(x,0,16,K,aco,1.5)
      circ(x,0,9,x<0?frio:morno)
    }
    for(const x of [-134,130])for(const y of [-70,71])parafuso(x,y,5.4,.8)
  }
}

// Os jatos saem da face inferior e ganham velocidade na queda.
export function ducha(intensidade=1,quente=0){
  // Ducha com braço curvo, porca estriada, difusor e fileiras de bicos.
  const arm='M-317 -192 H-51 Q0 -192 0 -140 V-62'
  curva(arm,null,K,49);curva(arm,null,neve,45)
  curva(arm,null,'#343F47',41)
  curva(arm,null,cromado(0,-213,0,-170),39)
  linha(-305,-201,-55,-201,neve,2)
  rect(-332,-232,19,80,cromado(-330,-218,-330,-165),prata,2,5)
  rect(-322,-223,37,62,cromado(-330,-220,-330,-163),prata,2,7)
  rect(-20,-150,40,93,cromado(-19,0,19,0),aco,1,4)
  for(const y of [-113,-80]){
    rect(-34,y,68,28,cromado(-30,0,34,0),neve,1.8,3)
    for(let j=1;j<=11;j++)linha(-33+5.7*j,y+4,-33+5.7*j,y+23,'#252D32',1.45)
  }
  curva('M-58 -39 L-32 -63 H32 L58 -39 Q173 -25 210 4 H-208 Q-177 -23 -58 -39Z',
    cromado(-207,0,207,0),neve,2.95)
  rect(-218,-7,436,37,cromado(-216,0,216,0),W,2.74,11)
  for(const y of [2,19])linha(-213,y,213,y,aco,1.54)
  grupo(0,27,1,0,()=>{
    circ(0,0,216,inox(-188,-51,164,194),neve,13)
    circ(0,0,199,'#101619',prata,5)
    for(let j=0;j<6;j++)circ(0,0,27+j*32,null,aco,3.5)
  },.162)
  for(let i=0;i<6;i++){
    const r=27+32*i
    const qtd=6*(i+1)
    for(let j=0;j<qtd;j++){
      const a=(j+i*.38)/qtd*tau
      const x=r*cos(a),y=27+sin(a)*r*.162
      circ(x,y,3.4,j%3?prata:neve)
    }
  }
  if(intensidade<=.01)return
  const cor=quente>.5?'#DCE5E9':frio
  for(let i=0;i<38;i++){
    const x=(i-18.5)*9.8,y=31+sin(i*5)*18
    const vx=(x/180)*(.09+.22*rnd(i+1)),k=rnd(3*i)
    const p=t*(1.88+k*.77)+k*13
    const len=448*intensidade
    const px=h=>x+vx*h+2.5*sin(h*.015+4*p)
    const py=h=>y+h*(.85+h*.00037)
    alpha(.6,()=>linha(x,y,px(106),py(106),grad(x,y,x,py(106),'#E9FDFF',cor+'00'),1.6+k*1.6))
    for(let j=0;j<6;j++){
      const q=fr((p+j)/6),h=455*q
      if(h>len)continue
      const u=h+6+25*rnd(3*i+j)
      alpha(.87*(1-q*q)*(.3+.63*rnd(i*18+j)),()=>{
        linha(px(h),py(h),px(u),py(u),cor,1.66+2.33*k)
        if((i+j)%3===0)circ(px(u),py(u),2.3+k,neve)
      })
    }
  }
  if(quente)alpha(.63*quente,()=>ondas(40,385,39,194,t))
}

// Corte do tanque. Durante a simulação, o nível permanece fixo e a cor indica a temperatura média.
export function tanque({nivel=1,q=0,aberto=1,placas=true,energia=0,detalhe=false}={}){
  for(const lado of [-1,1]){
    const x=lado*98
    rect(x-14,-409,28,114,cromado(x-14,0,x+14,0),prata,2,4)
    for(let i=0;i<4;i++)rect(x-16,-402+i*6,32,3,aco)
    rect(x-19,-378,38,13,neve,aco,2,3)
    rect(x-27,361,54,39,inox(x-22,361,x+22,361),prata,2,5)
    rect(x-30,392,60,10,K,prata,1,3)
  }
  rect(-160,-375,320,754,cromado(-160,0,160,0),neve,3,42)
  rect(-153,-371,306,742,inox(-160,30,155,-5),K,2,37)
  rect(-145,-349,290,704,grad(-151,0,154,0,'#181C21','#38414A','#181F22','#070A0D'),aco,2,24)
  const d=new Path2D()
  d.roundRect(-138,-158,276,505,[65,65,62,62])
  curva(d,'#101719',neve,2.7)
  recortar(d,()=>{
    const y0=349-505*nivel
    rect(-143,y0,290,510,grad(0,y0,0,350,'#526D7D','#2C495C','#233847','#182A33'))
    alpha(lim(q)*.85,()=>rect(-144,y0,292,525,grad(0,y0,0,350,'#AF7544','#86624D','#725042','#3A4040')))
    for(let j=0;j<3;j++){
      const p=new Path2D()
      p.moveTo(-148,359)
      for(let x=-148;x<=153;x+=8)p.lineTo(x,y0+6*sin(x*.048+t*3.7+j*3)+4*sin(x*.023-t*2.3+j))
      p.lineTo(154,362)
      alpha(.43,()=>curva(p,null,q>.4?'#FFD6AB':frio,3.6-j*.7))
    }
    rect(-145,-175,290,550,grad(-142,0,142,0,'#02091298','#D6F0FF12','#00030618','#050C1084'))
    for(let i=0;i<33;i++){
      const x=-131+263*rnd(i-5),y=350-fr(rnd(i*194)+t*(.024+.039*rnd(i-4)))*515
      if(y>y0+4)alpha(.22,()=>circ(x+5*cos(y*.06+i),y,1.7+2*rnd(i),null,neve,1.25))
    }
    if(detalhe)for(let j=0;j<7;j++){
      const p=new Path2D()
      for(let k=0;k<=20;k++)p.lineTo(-97+29*j+12*cos(k*.41+3*t+j),310-21*k)
      tracos([11,49],-68*t,()=>curva(p,null,'#DEE7E859',2.6))
    }
    for(let j=0;j<23;j++)linha(106,302-18*j,106+(j%5?12:23),302-18*j,prata,1.5)
  })
  rect(-140,-344,280,163,'#0B0E11',aco,2,10)
  for(let x=-133;x<135;x+=7)linha(x,-330,x,-193,'#343C41',2)
  if(placas)for(const k of [-1,1])grupo(14,-264+k*39,.34,0,()=>placaLiquida(.5))
  for(let i=0;i<2;i++){
    const x=100+i*20
    curva(`M${x} -237 V-178 Q${x} -152 ${x-30} -152 H72`,null,inox(0,-232,0,-155),11)
  }
  alpha(energia,()=>{
    brilho(0,-159,169,morno,.38)
    for(let j=0;j<3;j++){
      const z=fr(t*.75+j/3)
      alpha(1-z,()=>grupo(0,-141+z*380,.8+.2*z,0,()=>{
        curva('M-142 0 Q0 -46 142 0',null,morno,4)
      }))
    }
  })
  alpha(1-aberto,()=>{
    rect(-152,-362,304,727,grad(-150,0,150,0,'#161B20','#363E45','#242A32','#151A20','#0B1014'),prata,1.8,33)
    for(let i=0;i<37;i++)linha(-120,49+i*7,120,49+i*7,'#080A0E',3.4)
    for(let i=0;i<25;i++)rect(-113+i*9,-317,3,81,'#070B0F')
    rect(-72,-90,144,79,'#070B0D',aco,2,10)
    mono('I2C',0,-50,42,neve)
    for(const k of [-1,1])for(const z of [-116,329])parafuso(k*131,z,5,.6)
  })
  rect(-158,-179,316,16,K,prata,1.5,4)
  rect(-153,-175,306,6,grad(-155,0,155,0,'#69751C',V,'#C6D670','#798D1C'))
  for(const lado of [-1,1])linha(145*lado,-150,lado*145,315,aco,1.3)
  linha(-125,357,125,357,aco,1.4)
  linha(-113,368,113,368,prata,1.7)
}
