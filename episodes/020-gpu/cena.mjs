import {g,f,t,grupo,alpha,circ,arco,linha,curva,rect,janela,grad,radial,escala,tracos,texto,
  parafuso,sinal,brilho,PI,tau,cos,sin,lim,mix,V,W,S,K,A,B} from './pulso.mjs'
import {neve,prata,aco,frio,morno,cx,rnd,fr,e,solta,m,bat,mono,palavra,pista,marca,legenda,
  alvo,seta,fundo,ondas} from './arte.mjs'
import {placa,placaLiquida,processador,ventoinha,cromado,ducha,tanque} from './hardware.mjs'

import {circuito} from './fluido.mjs'
import {painel} from './painel.mjs'

export function cena(chave,d){
  const indice=d.cfg.planos.findLastIndex(([a])=>a<=t+.00001)
  fundo(cx+90*sin(.86*t),675+75*cos(t))
  if(chave==='capa')return capa()
  if(indice<=1)inicio()
  else if(indice<=5)aposta(d)
  else if(indice<=8)prototipo()
  else if(indice<=10)ia()
  else if(indice<=12)computador()
  else if(indice<=21)circuito(indice)
  else painel(d,indice)
  marca()
  legenda(d)
}

// A comparação começa nas placas e a câmera desce para o chuveiro.
function inicio(){
  const queda=solta(0,.46),abre=e(1.49,2.41),subir=e(3.78,4.09)
  grupo(cx-168*abre,646-790*e(1.55,2.42),1-.10*abre+.026*sin(2*t),0,()=>{
    for(let k=0;k<2;k++){
      const x=(k?74:-37)+(26*(1-queda)+280*abre)*(k?1:-1),y=-277+k*241+5*sin(t*2+k)
      grupo(x,y,.926-.067*k,-.068+.015*cos(t+k),()=>placa(1.35-.18*k))
      alpha((1-abre)*queda,()=>{
        const xx=k?-346:346
        mono('0'+(k+1),xx,y+4,27,prata)
        linha(xx-15,y+29,xx+15,y+29,V,3)
      })
    }
  })
  const x=565+110*abre,y=968-395*abre-122*subir
  grupo(x,y,1.02+.25*abre,0,()=>ducha(.73+.27*solta(.04,.6)))
  // Cronômetro no canto, grande o bastante para funcionar com o som desligado.
  alpha(solta(1.72,2.24),()=>grupo(291,893-152*subir,solta(1.72,2.20)*(1.075+.095*bat(3.06)),0,()=>{
    const r=177,u=lim((t-1.82)/1.36)
    circ(0,0,r+15,radial(0,0,241,'#25313B','#111920','#091015'),prata,2.8)
    for(const k of [-1,1])grupo(0,0,1,k*.65,()=>rect(-14,-209,28,14,S,K,2,3))
    rect(-23,-222,46,26,cromado(-22,0,23,0),K,2,5)
    escala(r,60,5,prata,20)
    arco(0,0,r+6,-PI/2,-PI/2+u*tau,V,6.5)
    sinal(cos(-PI/2+u*tau)*(r+6),sin(-PI/2+u*tau)*(r+6),5)
    palavra('1 HR?',0,0,240,104,W)
  }))
  alpha(abre,()=>rect(0,1060,1080,142,grad(0,1060,0,1202,B+'00',B)))
}

// A meta fica parada. A seta desenha a diferença de temperatura antes da conta.
function aposta({cfg:{simulacao:s}}){
  const entra=solta(4.03,4.64),cheio=solta(4,5.54)
  const temp=solta(5.51,5.99),alvoF=solta(7.53,8.39),fim=e(8.88,9.41)
  grupo(307-136*(1-entra)+49*fim,678+215*(1-entra),.94+.053*temp-.12*fim,0,()=>{
    tanque({nivel:.16+cheio*.84,energia:.33*fim,placas:fim<.45})
    alpha(fim,()=>alvo(0,-262,275,160,V,15))
  })
  const y=620-190*temp-45*alvoF
  alpha(1-e(8.84,9.053),()=>{
    grupo(722,y,1,0,()=>{
      pista('TANK SIZE',0,-116+19*alvoF)
      mono(String(s.galoes),0,-3,180-46*temp,W)
      mono('US GALLONS',0,111-23*temp,40,neve)
      alvo(0,-4,335,316-49*temp-30*alvoF,V,22)
      linha(-165,11,-223,11,aco,2)
      sinal(-226,11,5)
    })
    alpha(temp,()=>{
      const y=792+92*alvoF
      const cor=alvoF>.5?S:frio
      mono('START',717,y-104,32,neve)
      mono(s.inicialF+'°F',717,y-8,113-25*alvoF,cor)
      for(let i=0;i<7;i++)linha(554+i*57,y+92,554+i*57,y+80-(i%2?0:10),aco,1.35)
      linha(554,y+92,895,y+92,aco,2)
      linha(554,y+92,554+341*temp,y+92,frio,4)
      sinal(554+341*temp,y+92,6,frio)
    })
    alpha(alvoF,()=>{
      const gY=710-40*alvoF
      mono('GOAL',666,gY-69,30,neve)
      mono(s.alvoF+'°F',666,gY+4,87,V)
      seta(875,862,875,862-266*alvoF,V,4.6,15)
      mono('+18°F',718,1045,45,W)
    })
  })
  alpha(e(9.05,9.24),()=>{
    pista('HEAT SOURCE',736,404)
    for(let i=0;i<2;i++){
      const inf=9.09+.21*i,abrir=solta(inf,inf+.32)
      const y=527+i*169
      grupo(733+(1-abrir)*180,y,.53,0,()=>placaLiquida(.25))
      alpha(abrir,()=>{
        linha(570,y,532,y,V,2.7)
        linha(532,y,532,480,V,2.7)
      })
    }
    sinal(531,480,7)
    mono('2 GPUs ONLY',717,862,42,neve)
    rect(570,922,299,71,'#0D1317','#769099',2,38)
    circ(610,957,24,grad(600,939,619,987,neve,aco),W,1.5)
    mono('BACKUP OFF',742,957,30,prata)
  })
}

function prototipo(){
  const zoom=e(11.69,12.62)-e(13.83,14.65)
  const a=solta(11.02,11.61),x=319+175*zoom
  const escala=.966+1.68*zoom
  grupo(x,681+84*(1-a)+528*zoom,escala,0,()=>{
    tanque({aberto:e(11.25,12.27),nivel:1,q:.11,energia:lim(t-14)})
    alpha(zoom*.38,()=>rect(-157,-164,314,543,'#050910'))
  })
  alpha(1-e(0,.32,zoom),()=>{
    const v=e(13.3,14.34)
    grupo(733+48*(1-a),654-123*v,1,0,()=>{
      pista('SUPERHEAT',0,-164)
      tituloI2C(0,-29)
      mono('PROTOTYPE',0,100,38,prata)
      alpha(v,()=>{
        linha(-196,-86,-133,-86,prata,2.3)
        linha(-133,-86,-102,-56,prata,2.3)
        sinal(-196,-86,6)
        mono('50 GAL',0,273,48,frio)
        seta(-122,274,-224,274,frio,3,12)
      })
    })
  })
  function tituloI2C(x,y){
    // DM Mono mantém o algarismo 2 e o I de I2C distintos.
    mono('I2C',x,y,148,W)
  }
  alpha(e(.54,.98,zoom),()=>{
    const foco=solta(12.16,12.71)
    alvo(505,512,718,412,V,21*foco)
    rect(90,810,842,236,grad(0,810,0,1048,'#0C1319D8','#12191DC9'),null)
    pista('COMPUTE MODULE',511,847)
    mono('2 × RTX 4090',511,957,82,neve)
  })
}

function ia(){
  const a=solta(15.45,15.92),q=e(16.12,17.81),r=1.16+.64*q
  const ro=-.26+.21*a+.05*q
  grupo(cx,661,r,ro,()=>{
    for(let i=0;i<4;i++)grupo(0,0,1,i*PI/2,()=>{
      for(let j=0;j<8;j++){
        const y=31*j-112
        const p=`M620 ${y*1.5} H275 l-49 ${-y*.49} H144`
        curva(p,null,'#36464B',5)
        curva(p,null,'#0B1015',1.8)
        tracos([13,153+5*j],-t*(135+38*rnd(j+7)),()=>curva(p,null,j%3===0?V:frio,2.6))
      }
      for(let j=0;j<4;j++)grupo(205,75*j-112,1,0,()=>{
        rect(-24,-27,48,54,'#101719',prata,1.1,3)
        rect(-22,-25,44,5,aco)
        rect(-17,15,34,3,A)
        for(let k=0;k<6;k++)rect(24,-21+8*k,8,4,prata)
      })
    })
    processador(1,q)
  })
  rect(225,226,566,127,grad(0,223,0,353,B,B+'00'))
  pista('AI WORKLOAD',cx,288,neve,30)
  alpha(1-e(.18,.45,q),()=>{
    for(let i=0;i<19;i++){
      const x=245+29*i
      const a=solta(15.41+.036*i,15.62+.036*i)
      const h=15+42*Math.pow(sin(i*.38-t*7),2)
      rect(x,1040-h,18,h,a>.91?neve:aco,null,0,2)
    }
  })
  alpha(e(.45,.77,q),()=>{
    brilho(cx,626,356,morno,.22)
    for(let j=-1;j<=1;j++)ondas(cx+88*j,482,21,138,fr(t),morno,2)
    rect(cx-106,994,212,80,B+'EE')
    mono('HEAT',cx,1034,55,morno)
    alvo(cx,1034,213,76,morno,14)
  })
}
function computador(){
  const u=e(19.02,19.91),xt=cx-194*u
  grupo(xt,692,1.16-.22*u,0,()=>{
    rect(-221,-288,471,606,grad(-211,-297,250,312,'#35434D','#1B2226','#070C0F'),prata,2,12)
    rect(-228,-304,451,601,grad(-228,0,219,0,'#43525B','#172023','#1F2B30','#10181C'),neve,3,10)
    rect(-217,-289,427,575,'#10161A',aco,2,6)
    rect(-194,-256,315,379,'#19282B','#6D8786',2,3)
    for(let i=0;i<55;i++){
      const x=-171+rnd(i+1)*254,y=-241+rnd(i)*340
      rect(x,y,8+19*rnd(3*i),9+28*rnd(i+9),'#0D141A',aco,.98)
      linha(x,y,x-8,y,'#7B9A9A',1)
      linha(x-8,y,x-12,y-6,'#7B9A9A',1)
    }
    for(let i=0;i<4;i++){
      rect(-42+19*i,-235,14,139,K,A,1.5)
      linha(-38+19*i,-212,-38+19*i,-130,prata,2.4)
    }
    for(let i=0;i<3;i++)ventoinha(137,-183+162*i,77,-1.9,i)
    ventoinha(-114,-167,72,1.55)
    grupo(-59,9,.416,0,()=>placa(2.7))
    rect(-206,206,405,62,grad(0,205,0,267,'#27333C','#1A2227'),prata,2,4)
    for(let j=0;j<19;j++)rect(-180+j*10,216,5,39,K,null,0,1)
    circ(150,233,7,V)
    for(const k of [-1,1])for(const j of [-1,1])parafuso(210*k,282*j,5,.7)
    rect(-200,298,66,19,A,K,1,4);rect(129,298,66,19,A,K,1,4)
    for(let i=0;i<6;i++)linhaSuperior(i)
    function linhaSuperior(j){linha(-181+j*35,-290,-155+j*35,-290,K,5)}
  })
  pista('AIR COOLED',xt,279)
  alpha(e(.48,.95,u)*(1-e(21.43,21.73)),()=>{
    brilho(562,628,228,morno,.22)
    for(let j=0;j<7;j++){
      const p=new Path2D(),v=fr(t*.31+j*.19)
      const y=483+45*j
      p.moveTo(541,y)
      p.bezierCurveTo(670,y+63*cos(t*2.48+j),760,y-55*sin(t*3.4+j),954,y-124+57*v)
      curva(p,null,grad(535,0,954,0,morno+'80',morno+'64',morno+'00'),3.3)
      tracos([55,151],-270*t+j*21,()=>curva(p,null,grad(535,0,954,0,morno+'1A',morno,morno+'00'),6))
    }
    palavra('HEAT',759,838,292,76,W)
    mono('INTO THE ROOM',759,936,28,morno)
    seta(631,1005,632+255*u,1005,morno,4.3,17)
  })
  // O giro da ventoinha retoma a forma da bomba.
  const z=e(21.45,22.05)
  alpha(z,()=>grupo(xt+137+63*z,518+153*z,1+7*z,0,()=>ventoinha(0,0,82,-1.9)))
}

// Capa vertical recomposta a partir das mesmas peças. O texto cabe na área central do feed.
function capa(){
  brilho(571,584,538,frio,.10)
  grupo(448,399,.95,-.077,()=>placa(.82))
  grupo(583,646,.90,-.077,()=>placa(-.91))
  grupo(661,1001,.878,0,()=>ducha(.82))
  grupo(259,1008,1.034,-.09,()=>{
    rect(-16,-162,32,28,cromado(-20,0,20,0),K,2,4)
    circ(0,0,144,'#0D1216',prata,3)
    escala(133,60,5,prata,17)
    arco(0,0,137,-PI/2,PI*1.04,V,6)
    sinal(137*cos(PI*1.04),137*sin(PI*1.04),6)
    palavra('1 HR?',0,0,201,69,W)
  })
  rect(0,1074,1080,517,grad(0,1074,0,1591,B+'00',B+'F3',B,B))
  rect(0,1590,1080,340,B)
  grupo(cx+11,1355,1,-.05,()=>{
    palavra('CAN TWO GPUs',0,-75,854,108,neve)
    palavra('HEAT A SHOWER?',0,65,909,137,W)
    curva('M-348 155 L307 155 L275 170 L-361 169Z',V)
  })
  marca()
}
