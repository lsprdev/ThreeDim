// Cap. 4. A montagem segue a mesma cápsula do fim da prévia.
import { g,V,W,rect,linha,circ,alpha,grad,radial,lim,mix,grupo,brilho,arco,tracos,sinal } from './pulso.mjs'
import { fotografar,por,pegar,projetar } from './lente.mjs'
import { bancada,textura,caixa,letra,fio,caminho,ponto,mira,branco,titulo,pontoLuz } from './arte.mjs'
import { azul,laranja,menta,cinza,noite,ease as E,lin as L,rodape,persiana,mono,tipo,seta,trilho,onda,selo,tau } from './grafismos.mjs'

function montar(escudos=false){
  por('Sala');por('Diluicao');por('Capsula',[0,-53,-34])
  pegar('Sala','Lampada').emissiveIntensity=1.16
  if(escudos)for(let i=0;i<3;i++)por('Escudo'+i)
  por('Linhas')
}
const iluminacao={expo:.72,ambiente:.89,chave:1.29,contorno:1.72,vinheta:.59,abertura:26,
  direcao:[-.67,-.45,1],lampada:[-184,-361,165],forca:69300,cor:0xffc97c,halo:.074}
const foto=opts=>fotografar({...iluminacao,...opts})
function resfriar({nome,u,t}){
  const temp=E(t,.24,3.41)*.503+E(t,7.08,8.57)*.497
  if(nome==='corrente'){
    por('Pastilha')
    fotografar({de:ponto([-92,-239,358],[-41,-83,277],u),para:ponto([26,14,-3],[16,0,0],u),area:340,
      foco:[-20,0,0],angulo:31,contorno:1.32,abertura:34,vinheta:.48,expo:.81,ambiente:.94})
    const fio=[[-94,0,3],[-32,0,3],[0,0,2.4],[36,0,3],[114,0,3]].map(pt=>projetar(pt))
    caminho(g,fio,'#f9fff0d9',4)
    for(let i=0;i<6;i++)trilho(fio,((t*.51+i/6)%1),V,7,.124,12)
    rodape();selo('SCHEMATIC')
    titulo('SUPERCONDUCTING',109,926,78,1,V)
    return
  }
  montar()
  if(nome==='transicao'){
    foto({de:ponto([8,-272,-32],[-51,-501,-56],u),para:ponto([69,-44,-31],[96,-43,-18],u),
      foco:[0,-61,-34],area:299,angulo:31,expo:.65-.084*temp,cor:0xffc374})
  }else{
    foto({de:ponto([-42,-466,-41],[36,-286,-36],E(t,6.9,14)),para:ponto([105,-56,-27],[78,-49,-28],E(t,6.9,14)),
      foco:[0,-61,-34],angulo:30,area:270,expo:.64,forca:62410,cor:0x83caff})
  }
  const [x,y]=projetar([0,-8,0],'Capsula')
  const z=E(t,9.08,9.71)
  mira(x,y,96-38*temp,1,temp>.69?azul:V)
  brilho(x,y,219-120*temp,laranja,.4*(1-temp))
  persiana(754)
  selo('SCHEMATIC')
  alpha(1-z,()=>{
    const xx=1147,alto=213,baixo=865,y=mix(alto,baixo,temp)
    const limiar=alto+.42*(baixo-alto)
    const c=grad(xx,alto,xx,baixo,laranja,branco,azul)
    for(let i=0;i<=30;i++){
      const yi=mix(alto,baixo,i/30)
      linha(xx-(i%5?30:49),yi,xx-10,yi,i%5?'#547074':branco,2)
    }
    linha(xx,alto,xx,baixo,c,16)
    seta(xx-112,alto,xx-112,baixo,azul,4,1,16)
    tracos([10,9],0,()=>linha(xx+2,limiar,1782,limiar,'#c6d0cb',3))
    const s=E(t,2.39,3.24)
    mono('COLDER',xx,943,41,azul,E(t,.47,1))
    tipo('SUPERCONDUCTING',xx+46,limiar+62,54,V,s,'Grotesk','left',559)
    g.save();g.shadowBlur=24;g.shadowColor='#000'
    circ(xx,y,20,noite,W,5)
    sinal(xx,y,11,temp>.45?azul:laranja)
    g.restore()
    if(t>7.1)brilho(xx,y,99,azul,.47)
  })
  alpha(z,()=>{
    const y1=349,y0=762,x=1140
    const intencional=E(t,9.65,10.42)-E(t,10.9,11.46)
    const calor=E(t,11.85,12.54)
    const aceso=intencional+calor
    const c=t<11.55?V:laranja
    for(let j=0;j<2;j++){
      const y=j?y1:y0
      linha(x,y,1647,y,c,5)
      mono(String(j),1733,y,91,c)
    }
    const h=mix(y0,y1,aceso)
    sinal(1442,h,17,c);circ(1442,h,32,null,c,3)
    alpha(1-E(t,10.87,11.43),()=>{
      mono('CONTROL PULSE',1403,180,44,V)
      onda(1163,561,365,84,V,E(t,9.17,9.77),t*6)
    })
    alpha(E(t,11.44,11.97),()=>{
      mono('UNWANTED HEAT',1403,180,44,laranja)
      for(let i=0;i<3;i++)grupo(1223+i*83,562,1,Math.PI/2,()=>onda(-88,0,176,20,laranja,1,-t*9+i,1.6))
    })
  })
}
function percurso({nome,u,t,geo,id}){
  const ida=nome==='descer',volta=nome==='voltar'
  if(nome==='eletronica'){
    montar()
    por('Servidor',[-840,-137,328],.44,1.83)
    foto({de:ponto([-435,-806,566],[-513,-924,604],u),para:ponto([-767,-173,486],[-563,-121,494],u),
      foco:[-770,-237,470],angulo:31,area:600,abertura:28,cor:0x9bcdef,lampada:[-843,-667,649],forca:171000})
    rodape();titulo('ROOM TEMPERATURE',106,923,76,E(t,.22,.69))
    return
  }
  montar(!(ida||volta||nome==='amplificar'))
  const opt={
    seguir:{de:ponto([-460,-2007,689],[244,-1730,398],u),para:[-73,0,342],angulo:36,area:1040,foco:[0,-125,421]},
    conduzir:{de:ponto([62,-712,602],[113,-630,453],u),para:ponto([-3,-197,574],[8,-201,456],u),
      foco:ponto([-56,-232,566],[-56,-213,453],u),area:391,angulo:32,abertura:32},
    ancorar:{de:ponto([-155,-519,421],[-69,-482,390],u),para:[1,-196,364],foco:[-56,-206,361],angulo:30,area:265,abertura:32},
    dissipar:{de:ponto([-81,-1399,184],[92,-1401,111],u),para:[116,0,340],angulo:37,area:1064,foco:[-56,-195,313]},
    descer:{de:ponto([311,-1806,212],[101,-1649,303],u),para:[125,-11,361],angulo:37,area:1104,foco:[0,-181,267]},
    voltar:{de:ponto([-153,-1517,253],[-251,-1439,333],u),para:[139,-16,341],angulo:38,area:1037,foco:[56,-186,307]},
    amplificar:{de:ponto([134,-625,365],[30,-514,499],u),para:ponto([72,-182,413],[89,-175,451],u),angulo:28,area:293,foco:[56,-221,432]}
  }[nome]
  foto(opt)
  const proj=k=>geo.linhas[k].map(p=>projetar(p))
  const baixo=proj('controle'),alto=proj('leitura').reverse()
  const risco=(l,col,k=1)=>{
    caminho(g,l,'#051117c4',12,k);caminho(g,l,col,4.8,k)
  }
  if(nome==='seguir'||ida||volta){
    const k=ida||volta?1:E(t,3.93,5.86)
    const p=ida?E(t,.08,2.36):volta?E(t,2.53,4.86):E(t,3.98,5.9)
    if(!volta)risco(baixo,V,k)
    else risco(alto,azul)
    trilho(volta?alto:baixo,p,volta?azul:V,10,.17,13)
    if(!ida&&!volta){
      selo('CUTAWAY')
      const a=E(t,4.54,4.88)
      alpha(a,()=>{
        const b=projetar([-56,-182,121])
        sinal(...b,8,V)
        seta(1521,292,1521,790,azul,4,E(t,4.49,5.81),22)
        mono('COLDER',1521,855,40,azul)
      })
    }else{
      persiana(1169,.88)
      titulo(ida?'CONTROL':'READOUT',1290,458,75,1,ida?V:azul)
      onda(1289,558,416,68,ida?V:azul,1,t*10)
      if(volta)mono(u>.75?'0':'0 OR 1',1502,711,72,branco,E(u,.32,.55))
    }
  }else if(nome==='conduzir'){
    const pts=baixo.slice(32,-24)
    risco(pts,'#283029')
    const q=E(t,7.92,8.46)
    for(let j=0;j<3;j++)trilho(pts,((t-.46)*.7+j/3)%1,q>.5?laranja:V,9,.116,12)
    const co=projetar([-56,-218,502])
    alpha(q,()=>brilho(co[0],co[1],151,laranja,.73))
    selo('CUTAWAY')
  }else if(nome==='ancorar'){
    const [x,y]=projetar([-56,-221,361])
    const k=E(u,.06,.68)
    for(const i of [-1,1]){
      const destino=projetar([i*67-49,-202,361])
      seta(x+i*21,y,...destino,laranja,9,k,25)
      brilho(...destino,78,laranja,k*.32)
    }
    mira(x,y,79,E(u,0,.23),V)
    rodape()
    titulo('THERMAL ANCHOR',101,916,77,E(u,.13,.35))
  }else if(nome==='dissipar'){
    persiana(1017)
    for(const [i,[z,r]] of [[678,250],[502,218],[361,209],[224,189],[88,183]].entries()){
      const [x,y]=projetar([-56,-r,z])
      const v=E(u,i*.113,i*.113+.28)
      const col=[laranja,'#ffc479',branco,'#afd2f7',azul][i]
      sinal(x,y,9,col)
      for(const s of [-1,1])seta(x+s*8,y,x+s*(85-i*10),y,col,6,v)
    }
    seta(1450,235,1450,801,azul,6,E(u,.15,.89),29)
    mono('COLDER',1450,887,53,azul)
    selo('CUTAWAY')
  }else{
    const [x,y]=projetar([56,-226,431.5])
    const k=E(u,.13,.59)
    mira(x,y,98,k,azul)
    persiana(970)
    onda(1234,434,418,75,azul,1,t*10)
    seta(1443,545,1443,633,branco,4,k)
    mono('0 OR 1',1443,720,83,V,E(u,.36,.66))
    selo('READOUT')
  }
}

function liquido({nome,t,u}){
  if(nome==='refrigerador'){
    montar(true)
    foto({de:ponto([245,-1422,243],[60,-1958,395],u),para:[187,0,311],foco:[4,-196,351],angulo:37,area:1047})
    persiana(996)
    selo('CUTAWAY')
    titulo('DILUTION',1152,422,90,E(t,.4,1.03))
    titulo('REFRIGERATOR',1152,527,90,E(t,.82,1.41),V)
    const pt=projetar([0,-141,161])
    mira(...pt,69,E(t,1.61,2.82))
    caminho(g,[pt,[1029,666],[1104,545]],branco,2.5,E(t,2.31,3.05))
    return
  }
  if(nome==='base'||nome==='temperatura'){
    montar()
    if(nome==='base')foto({de:ponto([382,-1002,214],[91,-816,-96],u),para:ponto([115,4,167],[79,-29,28],u),angulo:32,area:760,foco:[0,-51,-26]})
    else foto({de:ponto([-132,-451,-43],[-5,-211,-34],u),para:ponto([98,-51,-26],[35,-55,-33],u),foco:[0,-61,-34],angulo:29,area:331,abertura:22})
    const [x,y]=projetar([0,-8,0],'Capsula')
    mira(x,y,nome==='base'?37:128,E(t,11.55,12.17))
    persiana(885)
    selo('IBM EXAMPLE')
    if(nome==='base'){
      const marca=projetar([0,-196,87])
      caminho(g,[marca,[978,274],[1037,274]],branco,2.5,E(t,11.41,11.91))
      mono('COLDER',1372,314,49,azul)
      seta(1372,382,1372,723,azul,6,E(t,11.29,13.61),28)
    }else{
      mono('ABOUT',1398,395,54,branco)
      tipo('0.01 K',1398,550,178,V,E(u,0,.22))
      const z=E(u,0,.53)
      for(let i=0;i<47;i++){
        const x=1118+i*12
        linha(x,711,x,711-(i%5===0?43:20),i<2?V:cinza,i<2?5:2)
      }
      sinal(1118+12+516*(1-z),711,9,V)
    }
    return
  }
  por('Mistura')
  por('Sala')
  por('Capsula',[0,-67,-201])
  pegar('Sala','Lampada').emissiveIntensity=.55
  const fase=E(t,3.6,8.3)
  foto({de:[0,-1013+178*fase-108*E(t,8.3,11.2),0],para:[137,0,0],angulo:28,area:416,abertura:18,
    foco:[0,0,0],expo:.64,cor:0xffe6b0})
  const [x,y]=projetar([0,0,0]),[xx,yy]=projetar([117,0,111])
  const w=(xx-x),h=y-yy
  g.save()
  g.beginPath();g.rect(x-w,y-h,2*w,2*h);g.clip()
  rect(x-w,y-h,2*w,h,grad(x,y-h,x,y,'#0c282bde','#183837ec'))
  rect(x-w,y,w*2,h,grad(x,y,x,y+h,'#205471f7','#0e263dee'))
  for(let j=0;j<110;j++){
    const inferior=j>=42
    const k=(j*97%137)/137
    const p=(j*83%113)/113
    const px=x+w*(.91*(2*k-1)+.042*Math.sin(t*.99+j))
    const py=y+(inferior?1:-1)*h*(.044+.889*p+.03*Math.cos(j-t*1.21))
    circ(px,py,inferior?7:8,inferior?'#72c2ed9b':'#99cdc7bb')
  }
  linha(x-w,y,x+w,y,'#aeecff99',3)
  for(let j=0;j<9;j++){
    const k=E(t,4.89+j*.31,7.69+j*.32)
    const px=x+w*((j%3-1)*.58+.11*Math.sin(j+t))
    const py=y+h*mix(-.27-.21*Math.floor(j/3),.35+.22*Math.floor(j/3),k)
    brilho(px,py,36,V,.56);circ(px,py,10,V)
  }
  g.restore();selo('CUTAWAY');persiana(952)
  for(const s of [-1,1]){
    const q=s<0?E(t,4.42,5.24):E(t,5.75,6.38)
    const pt=[x+w*.69,y+s*h*.45]
    const dy=s<0?344:740
    const cor=s<0?V:azul
    caminho(g,[pt,[990,dy],[1144,dy]],cor,3,q)
    sinal(...pt,7,cor)
    tipo(s<0?'HELIUM-3':'HELIUM-4-RICH',1178,dy,60,cor,q,'Grotesk','left')
    if(s>0)tipo('LIQUID',1178,dy+77,60,cor,q,'Grotesk','left')
  }
  const calor=E(t,8.36,9.18)
  for(const s of [-1,1]){
    const xx=x+s*w*.44
    const y1=y+h*1.51
    seta(xx,y1,xx,y+h*.69,laranja,8,calor,22)
    alpha(calor,()=>brilho(xx,mix(y1,y+h*.69,(t*1.6)%1),52,laranja,.74))
  }
}
function lerBit({nome,t,u}){
  bancada();por('Notebook');por('Display');por('Pecas',[282,64,0])
  textura('Display','Monitor',1920,1080,(c,w,h)=>{
    c.fillStyle='#0e1c21';c.fillRect(0,0,w,h)
    for(let i=0;i<43;i++)for(let j=0;j<24;j++)pontoLuz(c,i*45,j*45,1.6,'#344346')
    const p=E(t,10.77,11.62)
    const x=mix(960,584,p)
    letra(c,'READOUT',x,278,73,azul,'Mono')
    letra(c,t<8.62?'1':'0',x,586,390,V,'Mono')
    c.globalAlpha=p
    fio(c,960,207,960,808,cinza,3)
    letra(c,'0 OR 1',1356,278,73,branco,'Mono')
    letra(c,'0',1356,586,390,branco,'Mono')
    c.globalAlpha=E(t,12.61,13.03)
    pontoLuz(c,960,588,89,noite,V,4)
    letra(c,'?',960,588,110,V)
  },{luz:.91,difusa:.025,dinamica:true})
  const de=nome==='digital'?ponto([27,-121,127],[-13,-248,151],u):ponto([-182,-457,162],[-65,-408,187],u)
  fotografar({de,para:[0,91,114],foco:[0,93,114],area:505,angulo:29,expo:.87,ambiente:.73,abertura:20,vinheta:.49})
}
export function frio(d){
  if(d.id===12)return resfriar(d)
  if(d.id===14)return liquido(d)
  if(['digital','igual'].includes(d.nome))return lerBit(d)
  return percurso(d)
}
