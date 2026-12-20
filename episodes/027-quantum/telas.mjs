// Desenhos da estação. A malha do monitor enquadra dois exemplos separados.
// O traçado do equipamento remoto permanece vazio até a confirmação humana.
import { por,fotografar,projetar } from './lente.mjs'
import { t,V,W,g,rect,alpha,mix,grad,circ,lim } from './pulso.mjs'
import {
  ponto,carimbo,legenda,titulo,bancada,branco,chumbo,mira,textura,letra,caixa,
  pontoLuz,grade,fio,caminho,quatro,cadeado,A,sair,tempo,
} from './arte.mjs'

const preto='#091316',cinza='#769397',teal='#527477',prata='#bccfcc'
function cruz(c,x,y,r,cor,w=3){
  fio(c,x-r,y,x+r,y,cor,w);fio(c,x,y-r,x,y+r,cor,w)
}
function base(c){
  c.fillStyle=preto;c.fillRect(0,0,1920,1080)
  grade(c,1920,1080,'#112527',60)
  for(let x=60;x<=1870;x+=180)for(let y=60;y<=1020;y+=120)cruz(c,x,y,4.2,'#2c4145',2)
}
function cursor(c,x,y,q=1){
  c.save();c.translate(x,y);c.scale(q,q)
  const p=new Path2D('M 0 0 L 10 102 L 36 76 L 63 119 L 83 107 L 55 64 L 90 59 Z')
  c.strokeStyle=preto;c.lineWidth=12;c.stroke(p)
  c.fillStyle=branco;c.fill(p)
  c.restore()
}
function chip(c,x,y,q,col=branco){
  c.save();c.translate(x,y);c.scale(q,q)
  caixa(c,-96,-96,192,192,12,preto,col,8)
  caixa(c,-57,-57,114,114,4,col)
  for(let i=-3;i<=3;i++)for(const s of [-1,1]){
    fio(c,24*i,s*103,24*i,s*129,col,9)
    fio(c,s*103,24*i,s*129,i*24,col,9)
    pontoLuz(c,i*24,78*s,3.6,col)
  }
  for(const s of [-1,1])for(const k of [-1,1])caixa(c,k*23-17,s*23-17,34,34,4,preto)
  c.restore()
}
function nuvem(c,x,y,k,cor){
  c.save();c.translate(x,y);c.scale(k,k)
  const p=new Path2D('M -66 49 A 43 43 0 0 1 -62 -37 A 61 61 0 0 1 55 -32 A 42 42 0 1 1 71 49 Z')
  c.fillStyle=preto;c.fill(p);c.lineWidth=8;c.strokeStyle=cor;c.stroke(p)
  for(let i=-1;i<2;i++)pontoLuz(c,i*28,9,5.6,cor)
  c.restore()
}
function agente(c,x,y,k,col=V){
  c.save();c.translate(x,y);c.scale(k,k)
  for(let i=0;i<12;i++){
    c.rotate(Math.PI/6)
    const r=32+8*Math.cos(t*4-i*.94)
    fio(c,0,r,0,74,col,9)
  }
  pontoLuz(c,0,0,11,col)
  c.restore()
}
function executar(c,x,y,size,cor=V){
  c.save();c.translate(x,y);c.scale(size,size)
  pontoLuz(c,0,0,53,cor)
  c.fillStyle=preto;c.fill(new Path2D('M -12 -22 L 22 0 L -12 22 Z'))
  c.restore()
}
function mover(c,x0,x1,y,u){
  const x=mix(x0,x1,u)
  const cor=c.createLinearGradient(x-Math.sign(x1-x0)*100,y,x,y)
  cor.addColorStop(0,'#d6fb0400');cor.addColorStop(1,V)
  fio(c,x-100*Math.sign(x1-x0),y,x,y,cor,10)
  pontoLuz(c,x,y,13,V)
}
function codigo(c,x,y,n,q){
  c.save();c.translate(x,y);c.scale(q,q)
  for(let j=0;j<9;j++){
    const k=j%3
    let a=34+k*22
    fio(c,0,j*27,7,j*27,teal,4)
    for(let i=0;i<3+k;i++){
      const w=19+((j+7)*(5+i)*43)%45
      const largura=lim(n*40-j*4-i)*w
      if(largura>0)caixa(c,a,j*27-5,largura,11,1.8,[prata,V,cinza,prata,'#ef915e'][(i+j)%5])
      a+=w+13
    }
  }
  c.restore()
}
function primeiro(c,s){
  const y=532
  if(s==='envio'){
    const click=A(2.38,2.63)
    fio(c,436,y,1520,y,cinza,6)
    agente(c,344,y,1.46)
    nuvem(c,949,y,1.06,branco)
    chip(c,1540,y,1.19,t>3.2?V:branco)
    executar(c,568,y,1.32-.16*Math.sin(click*Math.PI),click<.5?V:branco)
    if(t>2.5&&t<3.24)mover(c,660,1368,y,A(2.5,3.24))
    if(click>0){c.globalAlpha=1-click;pontoLuz(c,568,y,78+click*107,null,V,6);c.globalAlpha=1}
    const [x,a]=ponto([850,904],[566,533],sair(1.66,2.66))
    cursor(c,x,a,1.14-.25*Math.sin(click*Math.PI))
  }else{
    const p=A(7.78,8.71)
    c.save();c.translate(960,535)
    chip(c,0,0,1.21*(1-p)+.001,V)
    c.globalAlpha=p
    quatro(c,0,0,345*p,74*p,[],branco,branco,prata)
    for(let j=0;j<4;j++)pontoLuz(c,(j-1.5)*345*p,0,56*p,preto)
    c.restore()
  }
}
function rotas(c){
  const ligar=A(53.2,54.32),inter=A(54.41,55.88),q=A(58.51,59.34)
  const y=547
  c.save()
  if(t<53.2){
    const a=sair(49.8,50.72)
    c.translate(960,512);c.scale(.86+.14*a,.86+.14*a)
    c.globalAlpha=a
    agente(c,0,-156,.89)
    letra(c,'AMAZON BRAKET',0,26,132,branco,'Grotesk')
    const traco=A(50.48,51.68)
    fio(c,-475,172,475,172,teal,4);fio(c,-475,172,-475+950*traco,172,V,5)
    for(const x of [-475,475])cruz(c,x,172,14,branco)
    c.restore()
    return
  }
  if(t<61.36)letra(c,'AMAZON BRAKET',104,115,55,branco,'Grotesk','left')
  caminho(c,[[108,845],[108,225],[1063,225],[1063,845],[108,845]],cinza,4,ligar)
  caminho(c,[[428,y-20-q*129],[512,y-20-q*129],[512,y],[654,y]],teal,5,ligar)
  caminho(c,[[331,416-q*89],[331,281],[1151,281],[1255,386],[1255,y],[1599,y]],teal,5,inter)
  c.save()
  c.globalAlpha=ligar
  agente(c,331,y-20-q*129,1.14-.32*q)
  letra(c,'AGENT',331,y+140-q*141,56,V,'Mono')
  c.restore()
  if(q>0)codigo(c,193,607,A(60.98,62.41),.74)
  c.save()
  c.globalAlpha=inter
  nuvem(c,1255,y,.96,branco)
  chip(c,1599,y,.91,branco)
  if(t<61.36)letra(c,'QUANTUM',1599,y+188,52,branco,'Mono')
  if(t<61.36)letra(c,'PROCESSOR',1599,y+249,52,branco,'Mono')
  c.restore()
  c.save()
  c.globalAlpha=A(56.8,58.32)
  caixa(c,649,y-108,262,201,12,preto,prata,6)
  fio(c,744,y+124,815,y+124,prata,8)
  for(let i=0;i<3;i++)caixa(c,712+52*i,y-16-i*18,34,67+i*18,2,cinza)
  letra(c,'LOCAL SIMULATOR',779,747,48,branco,'Mono')
  c.restore()
  if(t>62.48)mover(c,565,639,y,A(62.48,63.37))
  c.restore()
}
function histograma(c){
  // Os dois valores resultam de 1.000 amostras, na mesma escala vertical.
  const fator=.932
  const subir=[sair(64.47,67.42),sair(64.82,68.68)]
  const valores=[493,507]
  letra(c,'AWS TUTORIAL',256,120,46,prata,'Mono','left')
  letra(c,'1,000 RUNS',1664,120,57,branco,'Mono','right')
  for(let i=0;i<=6;i++){
    const y=806-i*100*fator
    fio(c,259,y,1661,y,'#31474a',2.6)
    for(const x of [259,1661])fio(c,x-11,y,x+11,y,prata,3.4)
  }
  const quest=A(70.2,70.66)
  fio(c,259,806,1661,806,prata,5)
  for(let j=0;j<2;j++){
    const x=623+j*674,col=j?branco:V,h=valores[j]*fator*subir[j]
    if(h>1){
      const grad=c.createLinearGradient(x,806-h,x,806)
      grad.addColorStop(0,col);grad.addColorStop(1,j?'#748884':'#79962b')
      caixa(c,x-143,806-h,286,h,1,grad)
      for(let k=1;k<24;k++){
        const y=806-20*k
        if(y>806-h+4)fio(c,x-142,y,x+142,y,'#182d3142',1)
      }
      fio(c,x-142,806-h+1.5,x+142,806-h+1.5,branco,3.5)
    }
    const a=A(66.01+j*.65,66.44+j*.65)
    c.save();c.globalAlpha=a
    letra(c,j?'111 × 507':'000 × 493',x,912,76,col,'Mono')
    c.restore()
  }
  if(quest>0&&t<2207/30){
    const q=tempo(70.31,73.55)
    const x=960
    pontoLuz(c,x,492,91,preto,'#516768',4)
    c.beginPath();c.arc(x,492,91,-Math.PI/2,-Math.PI/2+q*6.283);c.strokeStyle=V;c.lineWidth=7;c.stroke()
    letra(c,'?',x,492,104,branco,'Grotesk')
  }
}
function decidir(c){
  const z=t<2332/30
  const revisar=A(81.21,81.87),confirmar=A(82.57,82.89),enviado=A(83.65,85.12)
  const foco=A(79.96,80.35)
  const caminhoAtivo=t>=83.65
  const close=t>=81.1&&t<2506/30
  c.save()
  c.translate(93,305);c.scale(.44,.44)
  if(!close)histograma(c)
  c.restore()
  caixa(c,78,259,886,565,12,null,z?V:cinza,5)
  if(!close)letra(c,'LOCAL SIMULATION',513,899,57,z?V:prata,'Mono')
  const cor=z?'#597074':branco
  c.save()
  if(!caminhoAtivo)c.setLineDash([15,16])
  fio(c,1071,496,1481,496,cinza,4)
  c.restore()
  if(!z)agente(c,1073,496,.65,caminhoAtivo?V:prata)
  if(caminhoAtivo)mover(c,1132,1425,496,enviado)
  nuvem(c,1267,496,.68,cor)
  chip(c,1536,496,.92,enviado===1?V:foco>.25?branco:cor)
  letra(c,'QUANTUM PROCESSOR',1536,706,53,cor,'Mono')
  if(!z){
    if(!close)letra(c,'ILLUSTRATED WORKFLOW',109,118,58,branco,'Grotesk','left')
    if(foco>0){
      const clique=Math.sin(confirmar*Math.PI)
      const w=424-24*clique
      caixa(c,1536-w/2,806,w,121,10,confirmar>.5?V:preto,revisar>.5?V:branco,4)
      if(confirmar>.5)caminho(c,[[1484,866],[1522,897],[1594,832]],preto,14)
      else letra(c,revisar>.5?'APPROVE JOB':'REVIEW COST',1536,866,49,revisar>.5?V:branco,'Mono')
    }
    if(t<83.48){
      const [x,y]=ponto(ponto([1152,976],[1579,523],A(78.6,80.22)),[1728,905],A(80.16,80.93))
      cursor(c,x,y,.74-.17*Math.sin(revisar*Math.PI)-.17*Math.sin(confirmar*Math.PI))
    }
  }
}


export function computador(s,p){
  bancada()
  por('Papeis',[-311,-74,1],.12,.81)
  por('Lapis',[-208,-51,.2],-.07)
  por('Notebook');por('Display');por('Pecas',[248,-67,2],.25,.83)
  const pontoTela=(x,y)=>[(x-960)*330/1920,93.4,114+(540-y)*330/1920]
  const foco=pontoTela(960,540)
  const pre={area:291,chave:1.29,ambiente:.56,contorno:1.1,expo:.92,abertura:17,vinheta:.54,
    lampada:[-236,-95,314],forca:34500,direcao:[-.51,-.28,1]}
  const planos={
    envio:{de:ponto([-126,-339,145],[-54,-255,130],p),para:foco,angulo:28-p*1.2},
    resultado:{de:ponto([35,-324,123],[2,-175,111],p),para:foco,angulo:31.3-p*1.8},
    estacao:{de:ponto([-406,-579,331],[-224,-464,243],p),para:[0,28,101],angulo:29-p,abertura:32,foco},
    braket:{de:ponto([86,-356,168],[13,-317,136],p),para:foco,angulo:27.7},
    programa:{de:ponto([-126,-332,164],[-102,-259,155],p),para:pontoTela(909-17*p,553),angulo:28.75,abertura:10},
    codigo:{de:ponto([-123,-153,93],[-91,-168,98],p),para:pontoTela(570,565),angulo:28.81+p,abertura:12},
    ensaio:{de:ponto([-35,-218,113],[-15,-229,121],p),para:foco,angulo:30.6},
    contagem:{de:ponto([12,-231,114],[33,-223,108],p),para:foco,angulo:30.9},
    aposta:{de:ponto([0,-221,114],[0,-195,114],p),para:foco,angulo:31.1},
    zero:{de:ponto([-76,-102,109],[-126,-416,191],sair(0,1.24,p)),para:ponto(pontoTela(531,555),foco,sair(0,1.33,p)),angulo:27.6},
    dispositivo:{de:ponto([117,-356,212],[85,-283,157],p),para:pontoTela(994+93*p,575),angulo:28.64},
    aprovar:{de:ponto([100,-158,104],[107,-147,88],p),para:pontoTela(1427,635),angulo:26.2},
    submeter:{de:ponto([-17,-298,115],[-132,-408,180],p),para:pontoTela(1055,544),angulo:28.8+p}
  }
  textura('Display','Monitor',1920,1080,c=>{
    base(c)
    if(t<10.3)primeiro(c,s)
    else if(t<63.6)rotas(c)
    else if(t<2207/30)histograma(c)
    else decidir(c)
    c.fillStyle='#0413161a'
    for(let i=2;i<1080;i+=4)c.fillRect(0,i,1920,1)
  },{luz:1.08,difusa:.023,rug:.48,metal:0,dinamica:true})
  fotografar({...pre,...planos[s]})
}
