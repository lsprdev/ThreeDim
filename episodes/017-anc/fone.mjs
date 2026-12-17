import {g,t, PI, TAU, V,W,S,D,B,K, sin,cos,grupo,alpha,circ,arc,line,path,box,glow,
        grad,rad,dash,mono,onda,cruz} from './desenho.mjs'

// Desenhos vetoriais originais. Origem no centro da ilustração, vista frontal.
export const arco='M-333 65V-29C-333-226-202-372 0-372S333-226 333-29V65'
export const topo='M-310-171 C-265-311-144-390 0-390 S265-311 310-171 L269-153 C222-283 118-325 0-325 S-222-283-269-153 Z'
export const concha='M-351 74 Q-381 85-381 123 V259 Q-381 300-342 309 L-308 318 V63Z'
export const couro='M-299 25 Q-267 13-239 22 L-221 27 Q-201 34-201 69 V313 Q-201 346-225 352 L-261 358 Q-305 362-311 336 V53 Q-311 34-299 25 Z'
export const ouvido='M-55 215C-137 205-136 115-170 44C-197-10-201-90-147-162C-96-229 21-270 109-217C190-169 191-80 164-11C151 19 125 43 103 64C75 92 83 141 63 181C40 227-15 244-55 215Z'
export const canal='M-125-42C-116-157 9-208 78-163C132-127 131-66 94-28 M-66 41C-103 22-103-25-61-59C-13-98 54-68 52-12C50 31 10 23 7 75Q-1 135-60 135 M-65-58 Q-36-101-44-132 M-69 42 C-11 28-30 103-75 86'

export function fone({sinal=1,pulso=0,abrir=0,escuro=true,estampa=false}={}){
  const claro=escuro?W:B
  const fundo=escuro?B:V
  const detalhe=escuro?V:B
  if(estampa){
    path(arco,null,claro,50)
    path(topo,claro,claro,16)
    path(arco,null,fundo,4)
  }else{
    path(arco,null,S,37)
    path(arco,null,B,32)
    path(arco,null,'#626872',17)
    path(arco,null,'#171A1D',11)
    path(topo,grad(0,-389,0,-168,'#41464A','#191B1D','#0E1114'),W,4)
    path('M-282-201 C-224-327-107-350 0-350 S224-327 282-201',null,'#92989D',2)
    dash([5,9],()=>path('M-288-196 C-240-315-124-368 0-368 S240-315 288-196',null,S,2.1))
    for(let i=-3;i<=3;i++)line(i*14,-381,i*14,-371,i===0?V:S,2)
  }
  for(const lado of [1,-1]){
    grupo(-lado*abrir,0,lado,0,()=>{
      if(!estampa){
        grupo(-313,-150,1,.345,()=>{
          box(-26,-32,52,64,B,S,4,10)
          box(-25,9,50,8,V)
          for(let p=-1;p<=1;p++)line(-13,-12+6*p,13,-12+6*p,S,2)
        })
        for(let i=0;i<4;i++) line(-348,-67+15*i,-337,-67+15*i,S,2.1)
        path('M-334-108 C-376-60-303 24-385 116',null,'#727A7D',5)
        path('M-335-109 C-378-60-305 24-387 115',null,B,2)
      }
      grupo(-323,98,1,-.225+.016*pulso,()=>grupo(323,-98,1,0,()=>{
        path(concha,estampa?claro:grad(-381,0,-306,0,'#101216','#444950','#111418'),claro,estampa?12:4)
        if(!estampa){
          box(-370,105,18,162,'#101316',S,2,9)
          for(let k=0;k<13;k++)line(-365,120+11*k,-357,120+11*k,'#757B80',2)
          box(-340,68,21,253,B,S,2.6,8)
          line(-329,167,-329,257,V,4)
          box(-347,-12,32,149,'#272C32',S,3,12)
          box(-339,6,16,76,K,'#727880',2,8)
          circ(-331,120,18,B,W,3)
          circ(-331,120,10,V)
          line(-336,120,-326,120,B,3)
          circ(-326,284,4,V)
          glow(-327,284,24,V,.47)
        }else{
          line(-342,82,-342,297,fundo,6)
          circ(-350,113,15,fundo)
        }
        path(couro,estampa?claro:grad(-300,0,-198,0,'#161A1C','#383E43','#1D2125','#0B0E10'),claro,estampa?12:4)
        if(estampa){
          line(-303,54,-303,327,fundo,7)
          line(-222,62,-222,308,fundo,4)
        }else{
          path('M-260 30 C-288 111-286 268-263 351 M-246 34 C-273 99-271 273-250 344',null,'#757E84',1.7)
          dash([4,7],()=>path('M-244 30 C-262 112-259 273-236 348',null,'#A5ABB0',2))
          path('M-219 42Q-227 189-218 333',null,'#4C5459',2)
          for(let j=0;j<23;j++){
            const y=41+j*13
            const x=-290+13*cos((y-32)*.019)
            line(x,y,x+11+(j%3)*3,y+5*sin(j*3+2),'#71777B',1.7)
          }
          path('M-199 83 L-191 91 L-191 297 L-199 303 Z',V,detalhe,2)
        }
      }))
    },1)
  }
  if(sinal){
    alpha(sinal,()=>{
      for(let j=0;j<4;j++){
        const k=(t*1.05+j/4)%1
        alpha(.64*(1-k)**2,()=>circ(0,121,113+k*130,null,detalhe,2.8))
      }
      onda(-180,180,121,69+pulso*21,3.5,t*-8,detalhe,8,true)
    })
  }
}

// Lado externo da concha. O ponto da entrada de som vira a âncora do close.
export function lateral(ativo){
  path('M-133 -221L-121-390H121L133-221Z',D,S,4)
  box(-84,-443,168,185,grad(-84,0,84,0,D,'#52595E',D),S,3,17)
  box(-57,-413,114,110,B,S,2,8)
  for(let i=0;i<6;i++)line(-50,-400+i*15,50,-400+i*15,'#606871',2)
  circ(0,0,318,grad(-190,-310,210,305,'#666B72',D,B),W,4)
  for(let i=0;i<112;i++){
    const a=i*TAU/112
    line(300*cos(a),300*sin(a),310*cos(a+.009),310*sin(a+.009),'#6F777B',2)
  }
  circ(0,0,293,B,S,4)
  circ(0,0,278,grad(-110,-255,112,262,'#222628',B,'#1E2226'),S,2)
  circ(0,0,207,null,'#62676A',3)
  circ(0,0,195,null,'#52575A',2)
  for(let j=-12;j<=12;j++)for(let i=-13;i<=13;i++){
    const x=14*i+(j%2)*7, y=14*j
    if(x*x+y*y<177*177)circ(x,y,3.5,'#495053')
  }
  for(let i=0;i<6;i++)grupo(0,0,1,(i+.5)*TAU/6,()=>{
    circ(0,-249,9,K,S,2)
    line(-4,-249,4,-249,S,2)
  })
  for(let i=-2;i<=2;i++) box(i*19-4,220,8,35,B,S,1.5,5)
  circ(0,0,115,rad(-29,-36,143,'#343A3D',B),S,3)
  arc(0,0,100,-2,1.9,V,4)
  for(let k=-3;k<=3;k++){
    const h=19+30*(1-abs(k)/4)+8*sin(t*14+k*1.03)
    line(k*15,-h,k*15,h,V,7)
  }
  grupo(-247,0,1,0,()=>{
    circ(0,0,22,K,S,2.8)
    circ(0,0,14,B,V,3)
    for(let i=-1;i<=1;i++)line(-6,i*5,6,i*5,V,1.6)
    glow(0,0,67,V,.12+ativo*.53)
  })
}
const abs=Math.abs


export function mic(ativo=1){
  box(-131,-204,262,388,grad(-133,0,130,0,'#121419','#3E454A','#1A1E22'),W,5,131)
  box(-109,-181,218,328,B,S,2,109)
  for(let y=-152;y<122;y+=14){
    const dy=Math.max(0,Math.abs(y+18)-54)
    const k=Math.sqrt(Math.max(0,87**2-dy**2))
    line(-k,y,k,y,'#626A70',5)
  }
  for(let i=0;i<10;i++){
    const y=-87+i*14
    const k=26+54*(.5+.5*sin(t*14+i*.83))*ativo
    line(-k,y,k,y,V,6)
  }
  path('M-173 14V62 A173 173 0 0 0 173 62V14 M0 235V285 M-86 285H86',null,S,12)
  for(const x of [-170,170])circ(x,14,15,B,W,4)
}

export function altoFalante(impulso=0){
  circ(0,0,315,grad(-240,-226,120,287,'#42464D','#15181B',B),W,4)
  circ(0,0,300,B,S,3)
  for(let j=0;j<8;j++){
    const a=(j+.5)*PI/4
    grupo(cos(a)*280,sin(a)*280,1,a,()=>{
      circ(0,0,11,B,S,2.5)
      line(-6,0,6,0,W,2)
    })
  }
  circ(0,0,253,rad(0,0,253,B,'#374043'),S,4)
  for(let i=0;i<4;i++)circ(0,0,244-i*7,null,'#687175',2)
  grupo(0,0,1+impulso*.04,0,()=>{
    circ(0,0,207,rad(0,0,211,'#626F2A','#1B2015'),V,4)
    for(let i=0;i<72;i++){
      const a=TAU*i/72
      line(112*cos(a),112*sin(a),201*cos(a),201*sin(a),'#D6FB0440',2.5)
    }
    for(let i=0;i<3;i++)circ(0,0,116+i*8,null,'#D6FB04A0',2.5)
    circ(0,0,106,rad(-47,-52,155,'#555E45','#111511'),V,5)
    arc(0,0,93,-2.82,-1.34,W,3)
    circ(0,0,39,B,V,2)
    cruz(0,0,17,V,4)
    glow(0,0,300,V,.06*impulso+.06)
  })
}
