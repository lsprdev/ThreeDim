// Caps. 6–7. Esquemas próprios. Os mapas servem à comparação visual.
// Nenhuma ilustração aqui representa uma captura experimental ou uma órbita.
import {g,t as tempo,V,rect,linha,circ,arco,alpha,lim,mix,grupo,grad,radial,brilho,janela,tracos,sinal,mais} from './pulso.mjs'
import {por,projetar,pegar,fotografar} from './lente.mjs'
import {ponto,bancada,celular,textura,letra,caixa,pontoLuz,caminho,fio,branco,mira,chumbo,cobre} from './arte.mjs'
import {leitor} from './bancada.mjs'
import {azul,laranja,cinza,noite,menta,ease as E,lin as L,fundo,rodape,persiana,mono,tipo,seta,trilho,selo,tau,onda} from './grafismos.mjs'
const {sin,cos,PI}=Math
const tinta='#132224',fraco='#57777b'
const estudio={expo:.79,area:380,ambiente:.75,direcao:[-.54,-.34,.95],chave:1.76,contorno:1.56,
  lampada:[-119,-117,247],cor:0xffc577,forca:6900,vinheta:.61,halo:.06}
function conjunto({t,geo}){
  if(t>=8.5)return varios({t,geo})
  fundo(t)
  const abre=E(t,1.12,2.51),separa=E(t,3.84,5.08)*(1-E(t,6.54,7.51)),fecha=E(t,7.7,8.68)
  selo('CONCEPTUAL VIEW')
  const xs=[-3,-1,1,3].map(a=>a*(183+33*separa))
  grupo(960,530,1-.26*fecha,0,()=>{
    alpha(abre*(1-separa),()=>{
      caixa(g,-785,-171,1570,342,169,'#27616c45','#87c1cd',3.8)
      for(let i=0;i<21;i++){
        const pts=Array.from({length:101},(_,j)=>{
          const x=j/100
          return [x*1426-713,(94+i*2.6)*sin(x*3*PI+i*.145+t*1.4)*sin(x*PI)**.5]
        })
        caminho(g,pts,i%4===0?'#b6eda090':'#80e8ff52',i%4===0?3:1.75,abre)
      }
    })
    for(let i=0;i<4;i++){
      const x=xs[i],y=separa*46*(i%2?1:-1)
      alpha(separa,()=>{
        caixa(g,x-147,y-162,294,324,17,noite,'#85aeb4',3.5)
        for(let j=0;j<6;j++)arco(x,y,95+5*j,.2+t+j*.1,tau-.6+t-j*.17,fraco,2)
      })
      brilho(x,y,153,V,.35)
      circ(x,y,56,radial(x-12,y-20,77,'#fcffd0',V,'#749a20'))
      circ(x,y,61,null,V,2)
    }
    mono('SHARED QUANTUM STATE',0,266,48,V,abre*(1-separa))
  })
  tipo('ENTANGLEMENT',960,207,84,branco,E(t,1.92,2.46))
}
function lobulos(geo,z=0,k=1){
  // A direção radial varia em 90 graus ao longo das treze posições.
  // Os núcleos ficam parados. A orientação de referência é indicada fora do anel.
  geo.carbonos.forEach(([x,y],j)=>{
    const a=Math.atan2(y,x)
    const q=por('Onda'+j,[x,y,z],a,.82*k)
    q.rotation.z=-PI*.5*(j/13)*k
    for(const [mat,cor] of [['Agua',0x238ecd],['Agata',0xe14912]]){
      const m=pegar('Onda'+j,mat);m.emissive.set(cor);m.emissiveIntensity=.32
    }
  })
}
function varios({t,geo}){
  const p=E(t,8.47,12.3),k=E(t,11.84,15.45)
  por('Sala');por('Carbonos')
  lobulos(geo,0,.71+.29*p)
  fotografar({...estudio,de:ponto([51,-478,165],[-102+245*k,-252,413+115*k],p),para:[143*k,7*(1-k),3],angulo:35.3+2.1*k,abertura:21-12*p,expo:.77,area:292})
  persiana(966,k)
  selo('CONCEPTUAL VIEW')
  alpha(1-E(t,8.5,9.16),()=>mono('SHARED QUANTUM STATE',960,887,48,V))
  alpha(E(t,9.5,10.11)*(1-E(t,11.6,12.3)),()=>{
    for(let j=0;j<13;j++)mira(...projetar(geo.carbonos[j]),39,E(t,9.5+.07*j,10.26+.07*j),azul)
  })
  // O volume crescente de termos é apenas um lembrete do custo de tratar o conjunto.
  const itens=1+Math.floor(255*k**3)
  alpha(E(k,.17,.48),()=>{
    for(let j=0;j<itens;j++){
      const passo=24+14*k
      const x=1749-(15-j%16)*passo,y=306+Math.floor(j/16)*34
      const d=j%13
      const cor=d<4?V:d<8?azul:cinza
      alpha(.37+.48*(.5+.5*sin(j*14+tempo*2)),()=>caixa(g,x,y,passo-10,23,3,cor))
    }
  })
}
function esquema(c,cx,cy,raio,cor,grossura){
  const pts=Array.from({length:13},(_,i)=>[cx+raio*cos((i+.25)*tau/13),cy-raio*sin((i+.25)*tau/13)])
  caminho(c,[...pts,pts[0]],cor,grossura)
  for(let i=0;i<13;i++){
    const [x,y]=pts[i]
    pontoLuz(c,x,y,raio*.121,cor)
    if(i===0||i===6){
      const [a,b]=ponto([cx,cy],[x,y],1.5)
      fio(c,x,y,a,b,cor,grossura)
      pontoLuz(c,a,b,.16*raio,cor)
    }
  }
}
function papel({t,u}){
  bancada();por('Papeis',[-294,51,1],.18);por('Pagina');por('Lapis',[212,13,0],-.21)
  textura('Pagina','Prova',2768,1720,c=>{
    c.scale(8,8)
    c.fillStyle='#f5f1dd';c.fillRect(0,0,346,215)
    letra(c,'1982',22,34,28,cobre,'Mono','left')
    fio(c,22,57,324,57,tinta,1.38)
    letra(c,'RICHARD FEYNMAN',322,36,15.1,chumbo,'Grotesk','right')
    fio(c,143,44,143+178*E(t,1.61,2.77),44,cobre,1.24)
    letra(c,'Simulating physics',22,86,25.3,tinta,'Grotesk','left')
    letra(c,'with computers',22,115,25.3,tinta,'Grotesk','left')
    fio(c,22,137,324,137,tinta,.58)
    for(let i=0;i<14;i++){
      const x=29+(i%7)*9,y=i>6?179:164
      pontoLuz(c,x,y,3.1,tinta)
    }
    for(let j=0;j<11;j++){
      const y=154+3.78*j
      fio(c,118,y,209-((j*37)%19),y,'#88918b',1.3)
    }
    esquema(c,273,172,19.7,tinta,1.22)
  },{dinamica:true,difusa:.85,luz:.11,rug:.68})
  fotografar({...estudio,de:ponto([-30,-123,315],[0,-32,485],u),para:ponto([-11,34,4],[0,0,4],u),foco:[-11,51,5],
    roll:.032*(1-u),angulo:29.6,abertura:28-23*u,expo:.82,area:331})
  selo('CONCEPTUAL VIEW')
}
function historia(d){
  const {t}=d
  if(t<4.8)return papel(d)
  const a=E(t,4.96,6.78),k=E(t,8.1,10.35),b=E(t,11.57,13.23)
  fundo(t)
  const x=491,y=475
  selo('CONCEPTUAL VIEW')
  for(let i=0;i<25;i++){
    const px=x+(i%5-2)*86,py=y+(Math.floor(i/5)-2)*86
    const p=E(t,4.89+.041*i,5.43+.041*i)
    alpha(.24+p*.76,()=>{
      circ(px,py,23,noite,p>.5?V:cinza,3)
      brilho(px,py,47,V,.3*p)
      circ(px,py,15*p,V)
    })
  }
  alpha(.23+.77*k,()=>esquema(g,1437,y,216,azul,8))
  if(a>0){
    seta(786,y,1018,y,branco,6,E(t,7.29,8.63),26)
    for(let j=0;j<3;j++){
      const p=(t-8.5-j*.77)/.81
      if(p>=0)trilho([[786,y],[1012,y]],p,V,7,.27,10)
    }
  }
  const largo=1400
  for(let i=0;i<=44;i++){
    const xx=260+largo*i/44
    linha(xx,886,xx,886-(i%4===0?32:13),i<=44*b?V:fraco,i%4===0?3.1:2.2)
  }
  linha(260,886,1660,886,fraco,3);linha(260,886,260+largo*b,886,V,4)
  sinal(260+largo*b,886,11,V)
  mono('1982',260,962,62,b>.9?cinza:V)
  mono('2026',1660,962,62,b>.9?V:cinza,E(b,.6,.96))
}

function formula(x,y,z,a=1){
  alpha(a,()=>grupo(x,y,z,0,()=>{
    tipo('C',-119,0,96,branco)
    mono('13',-43,30,56,V)
    tipo('Cl',49,0,96,branco)
    mono('2',126,30,56,V)
  }))
}
function molecula({t,u,nome,geo}){
  const ponta=nome==='ponta',planta=nome==='anel'
  if(ponta||planta){
    por('SuporteNano')
    por('Carbonos',[0,0,38])
    const pt=ponto([64,-86,101],[26,-109,59],E(t,.25,2.67))
    pt[2]+=E(t,2.98,3.4)*56
    if(ponta)por('Ponteira',pt)
    const foto=ponta?{
      de:ponto([416,-541,331],[97,-314,132],u),para:ponto([0,-6,76],[19,-96,54],u),
      foco:ponto([57,-94,39],[28,-109,59],u),abertura:30,angulo:28
    }:{
      de:ponto([-113,-269,674],[0,0,673],u),para:[0,0,37],norte:true,angulo:31.3,abertura:12
    }
    fotografar({...estudio,area:309,expo:.88,chave:2.34,contorno:1.89,forca:21430,...foto})
    selo('SCHEMATIC')
    if(planta){
      const q=E(t,5.68,6.45)
      for(const [j,[x,y,z]] of [...geo.carbonos,...geo.cloros].entries()){
        const [a,b]=projetar([x,y,z],'Carbonos')
        const [px,py]=projetar([x+20,y,z],'Carbonos')
        const rad=Math.hypot(a-px,b-py)
        const k=j<13?E(t,3.49+j*.077,3.83+j*.077):E(t,4.71+(j-13)*.31,5.22+(j-13)*.31)
        arco(a,b,rad*(j<13?1.02:1.23),-PI/2,-PI/2+tau*k,j<13?branco:V,4)
      }
      alpha(q,()=>caixa(g,789,467,342,146,16,'#05161cce'))
      formula(961,540,.89,q)
    }
    return
  }
  por('Sala');por('Carbonos')
  const abre=E(t,7,9.4)
  lobulos(geo,0,.22+.78*abre)
  fotografar({...estudio,de:ponto([0,-35,671],[127,-353,577],abre),para:[127*abre,0,0],
    norte:true,abertura:9,angulo:31.3,area:365,expo:.86,chave:2.03})
  persiana(1050,abre)
  selo('SCHEMATIC')
  const laps=[11.45,12.5,13.55,14.6]
  const volta=laps.reduce((v,s)=>v+E(t,s-.57,s+.03),0)
  const conta=laps.filter(s=>t>=s-.08).length
  const x=1494,y=536
  alpha(abre,()=>{
    mono('ORBITAL ORIENTATION',x,179,43,branco)
    const raio=221
    arco(x,y,raio,0,tau,fraco,3.2)
    tracos([7,12],0,()=>arco(x,y,raio-17,0,tau,cinza,2))
    for(let j=0;j<4;j++){
      const a=j*PI/2-PI/2
      const k=j===conta%4
      circ(x+raio*cos(a),y+raio*sin(a),k?12:7,k?V:cinza)
    }
    arco(x,y,raio,-PI/2,-PI/2+volta*PI/2,V,6.8)
    grupo(x,y,1,volta*PI/2,()=>{
      for(const i of [-1,1])grupo(0,0,1,i===1?PI:0,()=>{
        const c=i===1?azul:laranja
        g.beginPath();g.moveTo(0,0)
        g.bezierCurveTo(-65,-55,-82,-143,0,-146)
        g.bezierCurveTo(82,-143,65,-55,0,0)
        g.fillStyle=grad(-56,0,53,0,c+'51',c+'b8',c+'48');g.fill()
        g.strokeStyle=c;g.lineWidth=4;g.stroke()
      })
      seta(0,0,0,-190,branco,6.5,1,23)
      circ(0,0,10,branco)
    })
    if(conta)tipo(conta+(conta===1?' LAP':' LAPS'),x,874,72,V)
    formula(579,969,.66,1-E(t,8.6,9.2))
  })
}
// A diferença sutil entre os mapas é proposital. A comparação é qualitativa.
function mapa(x,y,z,passo,ponta){
  if(passo<=0)return
  grupo(x,y,z,0,()=>{
    caixa(g,-342,-252,684,504,8,'#050d11','#536365',2)
    janela(-339,-250,678*passo,500,()=>{
      const tint=ponta?'#f69d60':'#ffad68'
      circ(0,0,307,radial(0,0,307,'#061018','#442733','#0d141a00'))
      for(let j=0;j<13;j++){
        const a=(j+.25)*tau/13
        const l=ponta?4*sin(j*28):0,h=ponta?4*cos(j*18):0
        const phi=.25*j/13*tau
        for(let i=0;i<2;i++){
          const r=162+(i?1:-1)*(14+21*sin(phi))+l
          const dx=r*cos(a)+h,dy=-r*sin(a)+l
          const k=(i?.59:.83)+.15*cos(4*a+phi)+(ponta?.09*cos(j*11):0)
          grupo(dx,dy,1,-a+phi*.47,()=>{
            brilho(0,0,71,tint,k)
            brilho(0,0,32,'#fff5a8',k*.94)
          },.53+.19*cos(a)**2)
        }
        if(j===0||j===6)brilho(258*cos(a),-258*sin(a),55,tint,.72)
      }
      if(ponta)for(let i=-62;i<=62;i++){
        linha(-340,i*4,340,i*4,'#ffb87d17',.94+sin(i*51)*.62)
      }
    })
    if(passo<1)linha(-339+678*passo,-250,-339+678*passo,250,V,4.8)
    for(let i=0;i<4;i++)grupo(0,0,1,i<2?0:PI,()=>{
      mais(i%2?312:-312,-219,8,'#c5dfcf78',2.5)
    })
  })
}
function aparelho(x,y,qual){
  grupo(x,y,1,0,()=>{
    if(qual===0){
      for(let i=-1;i<=1;i+=2){
        linha(0,52,21*i,-4,branco,5)
        linha(0,-4,i*32,-4,branco,5)
        linha(i*32,-4,i*32,-66,branco,5)
      }
      for(let i=0;i<=3;i++)linha(-44,-12-i*16,44,-12-i*16,cinza,7)
      linha(-98,73,98,73,cinza,4)
      sinal(0,65,6,V)
    }else if(qual===1){
      caixa(g,-48,-48,96,96,8,null,azul,5)
      caixa(g,-23,-23,46,46,2,azul)
      for(let i=0;i<5;i++)for(const s of [-1,1]){
        const d=(i-2)*15
        linha(d,s*49,d,s*64,azul,4)
        linha(s*49,d,s*64,d,azul,4)
      }
    }else{
      caixa(g,-76,-46,152,93,8,null,branco,6)
      linha(0,47,0,66,branco,6);linha(-34,66,34,66,branco,6)
      for(let j=0;j<5;j++)linha(-54,-22+j*11,21+(j*17)%30,-22+j*11,cinza,4)
    }
  })
}
function mapas(t){
  fundo(t)
  const abre=E(t,6.22,7.89),dados=E(t,9.74,10.69),pc=E(t,11.49,12.52)
  const juntar=E(t,14.12,15.22)
  const ax=960-454*abre,bx=1414,y=676-69*juntar
  selo('SCHEMATIC RECONSTRUCTION')
  mono('SCIENCE   /   MARCH 2026',1806,95,35,branco,1,'right')
  alpha(1-juntar,()=>aparelho(ax,227,0))
  tipo('MICROSCOPE',ax,351-102*juntar,47,branco)
  mapa(ax,y,1+.18*juntar,E(t,2.69,5.83),true)
  alpha(abre,()=>{
    linha(960,210,960,920,'#73847e6b',3)
    tipo('SIMULATION',bx,351-102*juntar,47,branco)
    mapa(bx,y,1+.18*juntar,E(t,10.71,14.5),false)
    for(let j=0;j<2;j++){
      const x=bx+(j-.5)*472
      alpha((j?pc:dados)*(1-juntar),()=>{
        grupo(x,242,.76,0,()=>aparelho(0,0,j+1))
        seta(x,314,x+(j?-63:63),400,j?branco:azul,4,j?pc:dados,16)
      })
    }
  })
  for(const x of [ax,bx])alpha(juntar,()=>{
    const a=141*(1+.18*juntar)
    for(const [xx,yy] of [[-1,1],[1,-1]]){
      const cx=x+xx*a*.65,cy=y+yy*a*.91
      arco(cx,cy,73,-PI/2,-PI/2+tau*juntar,V,4.2)
    }
  })
}
function cartografia({nome,t,u}){
  if(nome!=='checagem')return mapas(t)
  por('SuporteNano');por('Carbonos',[0,0,38])
  por('Ponteira',ponto([-122,-61,68],[72,-93,69],u))
  fotografar({...estudio,de:ponto([-183,-382,212],[173,-428,266],u),para:[0,-21,44],foco:ponto([-122,-61,67],[72,-93,67],u),
    angulo:28.1,abertura:27,vinheta:.68})
  selo('SCHEMATIC RECONSTRUCTION')
}
export function pesquisa(d){
  if(d.id===21)return conjunto(d)
  if(d.id===22)return historia(d)
  if(d.id===23)return molecula(d)
  if(d.id===24)return cartografia(d)
  if(d.id===25)return ruido(d)
  memoria(d)
}

function ruido({t,nome,u}){
  if(t<5.7){
    const a=E(t,.47,2.35)
    if(t>=3){
      por('Pastilha')
      fotografar({...estudio,de:ponto([90,-242,381],[56,-69,185],u),para:[-18,0,0],abertura:32,area:313})
      rodape()
      selo('ILLUSTRATION')
    }
    alpha(1-E(t,3,3.71),()=>{
      fundo(t)
      selo('SCHEMATIC RECONSTRUCTION')
      for(let i=0;i<2;i++){
        const x=960+(i-.5)*(908-230*a)
        mapa(x,582,1.18-.48*a,1,i===0)
        tipo(i?'SIMULATION':'MICROSCOPE',x,224+109*a,47-4*a,branco)
      }
      formula(960,901,.94,a)
    })
    return
  }
  if(nome==='recordar'){
    const troca=E(t,6.38,7.57)
    leitor('',0,{troca,ativos:[1,1-troca,troca,0],fios:troca===1})
    fotografar({...estudio,de:ponto([-28,-129,515],[0,-36,560],u),para:[0,-3,40],abertura:6,angulo:32.6})
    selo('LABELING ERROR')
    for(let i=0;i<2;i++){
      const [x,y]=projetar([(i-.5)*90,-44,44])
      mira(x,y,127,E(t,5.94,6.35)*(1-E(t,6.41,6.78)),laranja)
    }
    return
  }
  fundo(t)
  selo('ILLUSTRATION')
  const r=E(t,10.09,11.26)
  tipo('PHYSICAL ERROR',960,183,68,branco)
  linha(254,453,1654,453,cinza,5)
  for(const x of [557,1347]){
    caixa(g,x-76,379,152,152,11,azul)
    tipo('H',x,455,97,noite)
  }
  mono('0',196,453,83)
  alpha(E(t,9.77,10.07),()=>{
    onda(728,453,444,190,laranja,1,t*7.5,4)
    brilho(953,449,143,laranja,.17+.12*cos(t*8))
  })
  const x=774,y=728,len=377,a=r*.45
  seta(x,y,x+len,y,V,13,1,31)
  const fin=[x+len*(1-cos(a)),y+23+len*sin(a)]
  seta(x+len,y+23,...fin,azul,13,1,31)
  tracos([7,14],0,()=>linha(x,y,x,920,fraco,3))
  if(r>.01)seta(x,y,...fin,laranja,10,r,23)
}
function grade(d){
  const data=[],check=[]
  for(let i=0;i<d;i++)for(let j=0;j<d;j++){
    const x=(i-(d-1)/2)*38,y=(j-(d-1)/2)*38
    data.push([x,y,0])
    if(i<d-1&&j<d-1)check.push([x+19,y+19,0])
    if(i===0&&j<d-1)check.push([j%2?-x+19:x-19,y+19,0])
    if(j===0&&i<d-1)check.push([x+19,i%2?y-19:-y+19,0])
  }
  return [data,check]
}
function chip(d,t,teste=false){
  const [data,check]=grade(d)
  por('Sala');por('Memoria')
  const defasagem=([x,y])=>Math.hypot(x,y)/54
  for(const [j,p] of data.entries()){
    const k=teste||!defasagem(p)?1:E(t,.56+1.21*defasagem(p),1.5+1.21*defasagem(p))
    if(k<.001)continue
    por('Q'+j,p,0,k)
    const m=pegar('Q'+j,'Cloro')
    m.color.set('#92b526');m.emissive.set('#b0ec16')
    m.emissiveIntensity=.18*k+.16*sin(t*2-defasagem(p))**2
    m.roughness=.38
  }
  for(const [j,p] of check.entries()){
    const lag=defasagem(p)*.49
    const k=teste?1:E(t,5.4+lag,5.95+lag)
    if(k<.001)continue
    por('X'+j,p,0,k)
    const m=pegar('X'+j,'Indicador')
    const alerta=!teste&&((p[0]===19&&p[1]===19)||(p[0]===19&&p[1]===-19))
    const cor=alerta&&t>6.68&&t<9.33?laranja:azul
    m.color.set(cor);m.emissive.set(cor)
    m.emissiveIntensity=.34+Math.max(0,sin(t*6-lag*4))**4*.96
  }
  return [data,check]
}
function logico({t,nome,u}){
  const [,check]=chip(5,t)
  const foto={
    fisico:{de:ponto([56,-111,81],[-26,-209,195],u),para:[0,0,0],angulo:32,abertura:31-19*u},
    codificado:{de:ponto([-71,-221,266],[0,-117,431],u),para:[18,0,0],angulo:32.4,abertura:15-9*u},
    auxiliares:{de:ponto([-44,-81,447],[73,-9,394],u),para:[52,0,0],angulo:34,norte:true,abertura:5},
    logico:{de:ponto([0,-31,498],[0,0,707],u),para:[99,0,0],angulo:34,norte:true,abertura:7}
  }[nome]
  fotografar({...estudio,area:262,expo:.91,...foto})
  selo('SCHEMATIC')
  if(nome==='fisico'||nome==='codificado'){
    rodape()
    tipo('PHYSICAL QUBITS',960,922,70,branco,E(t,2.92,3.72))
    return
  }
  if(nome==='auxiliares'){
    const k=E(t,5.81,6.63)
    persiana(1051,k)
    tipo('ERROR CHECKS',1494,357,62,azul,k)
    for(const [j,p] of check.entries()){
      const a=E(t,6.04+j*.063,6.51+j*.063)
      if(!a)continue
      const [x,y]=projetar(p)
      const alerta=(p[0]===19&&Math.abs(p[1])===19)&&t>6.68&&t<9.33
      const cor=alerta?laranja:azul
      const xx=1494+(j%6-2.5)*65,yy=486+Math.floor(j/6)*69
      alpha(a,()=>{
        caixa(g,xx-22,yy-22,44,44,5,noite,cor,3)
        if(alerta)mono('!',xx,yy,30,cor)
        else caminho(g,[[xx-10,yy],[xx-2,yy+9],[xx+12,yy-9]],cor,4)
        if(alerta)arco(x,y,44,0,tau,cor,3.5)
      })
    }
    return
  }
  const a=E(t,9.94,11.74)
  const pts=[[115,109,2],[139,109,2],[139,-109,2],[115,-109,2]]
  caminho(g,pts.map(p=>projetar(p)),V,6,a)
  const [x,y]=projetar([139,0,2])
  persiana(1142,a)
  alpha(a,()=>{
    linha(x,y,1301,y,V,4)
    tipo('ONE LOGICAL',1533,477,68,branco,E(t,11.03,11.67))
    tipo('QUBIT',1533,604,114,V,E(t,11.87,12.35))
  })
}
function iconeMemoria(x,y){
  caixa(g,x-57,y-41,114,82,8,noite,branco,4.2)
  for(let i=0;i<6;i++)for(const j of [-1,1])linha(x-40+16*i,y+41*j,x-40+16*i,y+53*j,branco,5)
  for(let i=0;i<3;i++)for(let j=0;j<2;j++)caixa(g,x-38+27*i,y-24+27*j,21,21,2,i%2?azul:V)
}
function memoria(d){
  if(d.id===26)return logico(d)
  const {t,nome,u}=d
  if(nome==='lembranca'){
    bancada();celular([0,0,5.1],.12)
    por('Lapis',[77,14,.1],.19)
    fotografar({...estudio,area:157,de:ponto([70,-183,244],[16,-117,223],u),para:[0,0,12],angulo:33,abertura:25,forca:9300})
    return
  }
  const m=t<2.58?3:t<3.85?5:7
  chip(m,t,true)
  const a=E(t,.19,5.63)
  fotografar({...estudio,de:[108,-65*(1-a),462+a*147],para:[108,0,0],angulo:34,norte:true,abertura:9,area:309,expo:.85})
  persiana(993)
  seloMemoria(t,m)
}
function seloMemoria(t,m){
  selo('GOOGLE WILLOW')
  const x=1473
  iconeMemoria(x,184)
  tipo('QUANTUM MEMORY TEST',x,326,48,branco)
  for(let i=0;i<3;i++){
    const n=3+i*2,cx=x+(i-1)*213
    const p=E(t,[0,2.5,3.86][i],[.63,2.96,4.33][i])
    if(!p)continue
    alpha(p,()=>{
      for(let j=0;j<n;j++)for(let k=0;k<n;k++){
        const b=19+(m===n?2:0)
        circ(cx+(j-n/2+.5)*b,524+(k-n/2+.5)*b,m===n?7.5:6,m===n?V:cinza)
      }
    })
    if(i!==2)seta(cx+87,524,cx+128,524,cinza,4,p,10)
  }
  const baixo=E(t,4.12,5.93)
  alpha(baixo,()=>{
    seta(x,648,x,748,V,7,baixo,20)
    tipo('FEWER ERRORS',x,827,71,V)
    mono('PER CYCLE',x,910,47,branco)
  })
}
