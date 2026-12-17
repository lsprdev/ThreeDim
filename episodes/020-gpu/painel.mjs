// O painel usa os mesmos parâmetros físicos dos testes. Os saltos aceleram o relógio da cena.
import {g,t,grupo,alpha,circ,arco,linha,curva,rect,grad,radial,escala,tracos,sinal,brilho,janela,
  parafuso,PI,tau,cos,sin,lim,mix,V,W,S,K,A,B} from './pulso.mjs'
import {neve,prata,aco,frio,morno,cx,rnd,fr,e,solta,m,bat,mono,palavra,pista,alvo,seta,ondas} from './arte.mjs'
import {tanque,placaLiquida,cromado,ducha,ventoinha} from './hardware.mjs'

import {duracao} from './calor.mjs'
const dois=n=>String(n).padStart(2,'0')
function trilho(x,y,w,u,c=V){
  rect(x,y-6,w,12,'#0B1218',aco,1.6,6)
  rect(x,y-5,w*u,10,c,null,0,5)
  const px=x+w*u
  circ(px,y,18,c,K,3)
  circ(px,y,6,B)
  brilho(px,y,43,c,.18)
}
function zerar(){
  const u=solta(39.86,40.52)
  grupo(cx,694,1.066-.066*u,0,()=>{
    circ(0,0,340,cromado(-312,-311,335,182),neve,2)
    circ(0,0,320,radial(4,-161,381,'#263238','#131A1F','#0C1015'),B,3)
    escala(306,60,5,neve,31,PI*(1-u))
    for(let k=0;k<6;k++)grupo(0,0,1,k*PI/3,()=>parafuso(-4,-330,5.1,.4))
    arco(0,0,312,-PI/2,-PI/2+tau*(1-u),V,7)
    sinal(312*sin(-tau*u),-312*cos(tau*u),7)
    mono('00:00',0,-11,129,W)
    mono('MIN : SEC',0,128,31,prata)
  })
  pista('SIMULATION',cx,283)
  alpha(u,()=>mono('GPUs ONLY',cx,1104,35,V))
}

// Cada placa ocupa um ramo que termina na mesma carga térmica.
function watts({cfg:{simulacao:s},conta}){
  const juncao=solta(43.80,44.59),a=solta(41.22,41.77)
  pista('ASSUMED POWER',cx,282)
  for(let j=0;j<2;j++){
    const y=502+j*351+(1-a)*155-(19+157*j)*juncao
    const x=331-(1-a)*(j?66:151)-93*juncao
    const u=solta(42.21+.18*j,42.92+.16*j)
    grupo(x,y,.835-.243*juncao,-.046+.046*juncao,()=>placaLiquida(.67))
    const est=625-172*juncao
    const dw=262-122*juncao
    rect(est,y+88-24*juncao,dw,8,'#25333A',aco,1.28,3.9)
    rect(est,y+88-24*juncao,.006+dw*u,8,morno,null,0,4)
    const n=Math.round(u*s.wattsPorPlaca)
    mono(n+' W',est+dw*.5,y+6,79-35*juncao,neve)
    alpha(1-juncao,()=>mono('GPU 0'+(1+j),est+dw*.5,y-91,31,prata))
    alpha(juncao,()=>{
      const xx=614
      const d=`M${xx} ${y} H676 Q709 ${y} 709 ${y+54} V795 Q709 826 675 826 H565`
      curva(d,null,aco,4.5)
      tracos([32,62],-277*t-32*j,()=>curva(d,null,morno,5))
    })
  }
  alpha(juncao,()=>{
    grupo(cx,933+81*(1-juncao),1+.045*bat(44.58),0,()=>{
      mono(conta.potencia+' W',0,19,166,W)
      alvo(0,13,667,173,V,36)
      sinal(0,-87,5)
    })
    mono('TOTAL',cx,1093,35,prata)
  })
}

function modelo(d,perda){
  const {cfg:{simulacao:s},conta}=d
  const ajuste=perda?e(61.3,62.49):0
  const u=1-(1-s.aproveitamentoParcial)*ajuste
  const k=perda?1:solta(45.86,46.41)
  const deslocar=perda?0:48*(1-k)
  pista(perda?'WHAT IF?':'IDEAL CASE',cx,281,neve,32)
  grupo(0,deslocar,1,0,()=>{
    for(let j=0;j<2;j++){
      const y=465+j*238
      grupo(286,y,.628,0,()=>placaLiquida(.55))
      const p=`M468 ${y} H502 Q532 ${y} 532 ${y+(j?-34:34)} V586 H697`
      curva(p,null,'#0A0E10',22)
      curva(p,null,aco,15)
      tracos([17,37],-177*t+j*12,()=>curva(p,null,morno,8))
    }
    grupo(793,605,.65,0,()=>tanque({q:.46,energia:u,detalhe:true,placas:false}))
    sinal(536,586,6,morno)
    seta(592,587,679,587,morno,6,17)
    alpha(ajuste,()=>{
      tracos([5,9],-115*t,()=>linha(534,576,534,473,morno,4))
      ondas(537,474,19,88,t,morno,3)
      mono('LOSS',538,360,31,morno)
    })
    mono(Math.round(conta.potencia*u)+' W',364,849,76,W)
    mono('TO WATER',364,912,30,neve)
    grupo(0,21,1,0,()=>{
      mono('HEAT RECOVERED',322,987,32,neve)
      mono(Math.round(u*100)+'%',786,974,68,V)
      for(let i=0;i<11;i++)linha(126+76*i,1070,126+76*i,1081+(i%5?0:9),aco,2)
      trilho(126,1044,760,u)
    })
  })
}
function escalaTermica(x,y,h,progresso){
  rect(x-13,y-7,26,h+28,'#090F12',prata,3,13)
  const yp=y+h*(1-progresso)
  const c=grad(0,y,0,y+h,morno,'#DEC6AF',frio)
  rect(x-7,yp,14,12+h*progresso,c,null,0,7)
  circ(x,y+h+32,28,'#0A0E11',neve,3)
  circ(x,y+h+32,18,frio)
  for(let i=0;i<=18;i++){
    const z=y+i*h/18
    linha(x+26,z,x+26+(i%3?17:34),z,i%3?aco:S,2)
  }
  seta(x-69,yp,x-17,yp,V,4.2,15)
  sinal(x,yp,4.8)
  mono('100',x+101,y,33,W)
  mono('82',x+90,y+h,33,frio)
}

function cronometro(d){
  const {cfg:{simulacao:s},conta}=d
  // Instantes físicos em segundos. A escala de tempo muda em cada corte.
  const grau=conta.primeiroGrau
  const seg=grau*e(48.18,50.62)+(3600-grau)*e(52.10,53.67)+(conta.ideal-3600)*e(56.06,57.53)
  const p=lim(seg/conta.ideal),temperatura=s.inicialF+seg/grau
  const zoom=t<52.1?0:1
  const txt=temperatura<99.95?temperatura.toFixed(1):'100'
  pista('IDEAL ESTIMATE',cx,279,neve,29)
  const h=455+16*zoom
  grupo(231-26*zoom,675,.76-.07*zoom,0,()=>{
    tanque({q:p,energia:.71,detalhe:true})
  })
  escalaTermica(452-42*zoom,398,h,p)
  const x=758-11*zoom
  mono('WATER',x,440,31,prata)
  grupo(x,541,1+.071*bat(50.59)+.065*bat(54.61),0,()=>{
    mono(txt+'°F',0,0,txt.length===3?96:85,p>.95?morno:neve)
  })
  linha(x-149,654,x+149,654,aco,2)
  const f1=Math.round(seg)
  const [hh,mm]=duracao(seg)
  const tempo=zoom<.55?dois(Math.floor(f1/60))+':'+dois(f1%60):dois(hh)+':'+dois(mm)
  mono(zoom<.55?'MIN : SEC':'HR : MIN',x,747,30,prata)
  mono(t>56.78?'??:??':tempo,x,843,105,V)
  alpha(1-zoom,()=>{
    mono('+1°F',cx,1064,70,neve)
    alvo(cx,1064,247,101,V,23)
  })
  alpha(zoom,()=>{
    const larg=658
    const titulo='TARGET'
    mono(titulo,cx,1021,35,neve)
    trilho(cx-larg/2,1088,larg,p)
  })
}


function display(x,y,s,escalaNum=1,p=1,c=neve){
  const [h,minutos]=duracao(s),min=dois(minutos)
  grupo(x,y,escalaNum,0,()=>{
    const a=p
    for(let j=0;j<3;j++){
      const xx=[-291,32,216][j], n=[String(h),min[0],min[1]][j]
      rect(xx-80,-111,160,222,grad(0,-111,0,111,'#354044','#101619','#212B31'),aco,2,14)
      janelaDigito(xx,n,a,j,c)
      linha(xx-79,0,xx+79,0,'#00070B9C',4)
      for(let k of [-1,1])rect(xx+k*76-3,-9,6,18,prata,K,1,1)
    }
    mono('h',-146,44,93,S)
    mono('m',357,44,93,S)
  })
}
function janelaDigito(x,n,p,j,c){
  const u=e(.10*j,.68+j*.145,p)
  janela(x-77,-108,154,216,()=>{
    mono(n,x,Math.round((1-u)*206),208,c)
    if(u<1)mono('–',x,-206*u,120,S)
  })
}
function resultado({conta,cfg:{simulacao:s}}){
  const a=e(57.81,59.34)
  const px=solta(57.82,58.05)
  grupo(cx,689,1+.029*bat(59.33),0,()=>{
    escala(371,90,5,prata,21)
    arco(0,0,385,-1.5,(-1.5+tau*e(57.76,59.35)),V,6.3)
    circ(0,0,350,radial(-40,-100,455,'#253236','#10181B','#070A0C'),aco,1.58)
    mono('IDEAL ESTIMATE',0,-199,34,neve)
    rect(-425,-132,850,264,grad(-410,0,411,0,B+'00',B,B,B,B+'00'))
    display(-8,0,conta.ideal,.875*px,a,W)
    mono(s.inicialF+'°F → '+s.alvoF+'°F',0,196,53,neve)
  })
}
function comparar({conta,cfg:{simulacao:s}}){
  pista('SAME +18°F TARGET',cx,279,neve,32)
  for(let j=0;j<2;j++){
    const y=474+j*388
    const seg=j?conta.parcial:conta.ideal
    const ini=63.46+j*.93, v=solta(ini,ini+.64)
    alpha(v,()=>grupo(cx,y+65*(1-v),1,0,()=>{
      mono(Math.round((j?s.aproveitamentoParcial:1)*100)+'% RECOVERED',0,-104,36,j?neve:prata)
      display(0,28,seg,.736,j?e(64.58,65.31):1,j?W:prata)
      rect(-342,170,684,11,'#39444D',null,0,5)
      const r=684*(seg/conta.parcial)*e(ini,ini+.91)
      if(r>0)rect(-342,170,r,11,j?V:prata,null,0,5)
      if(j)sinal(-342+r,175,5)
    }))
  }
}
function auxiliar(){
  const ligar=solta(67.30,67.54),u=e(66.56,67.29)
  grupo(581,572+45*(1-u),1.34,0,()=>ducha(.24+.76*u,ligar))
  alpha(solta(66.49,66.94),()=>grupo(286,858,.88+.046*bat(67.43),0,()=>{
    rect(-217,-158,434,309,grad(-175,-87,175,87,'#273035','#11181D'),prata,3,37)
    for(let k of [-1,1])for(let l of [-1,1])parafuso(192*k,128*l,7,.2)
    mono('BACKUP HEAT',0,-91,39,W)
    rect(-139,-34,278,107,K,aco,3,53)
    alpha(ligar,()=>rect(-132,-27,264,93,'#566711',V,2.4,46))
    const x=-83+166*ligar
    circ(x,19,42,cromado(x-45,-23,x+39,48),W,2.5)
    circ(x,19,34,radial(x-8,1,50,'#FCFCF7','#DDDFDE','#73808A'),S,1)
    alpha(ligar,()=>sinal(-75,20,10,V))
    mono('AVAILABLE',0,112,29,ligar>.5?V:prata)
  }))
}
export function painel(d,i){
  if(i===22)zerar()
  else if(i<=24)watts(d)
  else if(i===25||i===32)modelo(d,i===32)
  else if(i===28||i===29)umaHora(d)
  else if(i<=30)cronometro(d)
  else if(i===31)resultado(d)
  else if(i===33)comparar(d)
  else auxiliar()
}

// O relógio do gancho reaparece no instante da aposta.
function umaHora({cfg:{simulacao:s},conta}){
  const min=m(52.10,53.67,conta.primeiroGrau/60,60),mostrar=solta(53.66,54.24)
  const a=tau*(min/60-.25), k=solta(52.08,52.75)
  const cy=692-106*mostrar
  pista('IDEAL ESTIMATE',cx,270,neve,29)
  grupo(cx,cy,1.12-.12*k-.32*mostrar+.03*bat(53.68),0,()=>{
    const r=278
    rect(-32,-342,64,35,cromado(-32,0,32,0),prata,2,4)
    for(const j of [-1,1])grupo(0,0,1,j*.64,()=>rect(-19,-311,38,25,cromado(-19,0,19,0),K,2,4))
    circ(0,0,301,radial(-10,-70,345,'#25323D','#11191E','#081016'),prata,3)
    escala(r,60,5,prata,29)
    arco(0,0,r+8,-PI/2,a,V,9)
    sinal(cos(a)*(r+8),sin(a)*(r+8),8)
    alpha(1-e(53.60,53.74),()=>{
      ponteiro()
      rect(-166,39,332,90,'#142028ED',null,0,8)
      mono(dois(Math.round(min))+' MIN',0,84,77,W)
    })
    alpha(e(53.745,53.9),()=>palavra('1 HR',0,0,387,152,W))
  })
  function ponteiro(){
    grupo(0,0,1,a,()=>{
      curva('M-55 0 L0 -9 L236 0 L0 9Z',neve,K,2)
      circ(0,0,17,aco,neve,3)
    })
  }
  alpha(mostrar,()=>{
    const n=conta.emUmaHora.toFixed(1)
    grupo(cx,963+(1-mostrar)*66,1+.049*bat(54.64),0,()=>{
      mono(n+'°F',0,-28,145,W)
      alvo(0,-27,607,172,V,28)
    })
    mono('GOAL  '+s.alvoF+'°F',cx,1098,40,prata)
  })
}
