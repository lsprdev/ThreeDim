import { por,fotografar,pegar,projetar } from './lente.mjs'
import { t,V,W,g,rect,alpha,mix,grad,circ,lim } from './pulso.mjs'
import {
  ponto,carimbo,legenda,titulo,bancada,celular,branco,chumbo,mira,repetir,textura,letra,caixa,
  pontoLuz,grade,fio,caminho,quatro,cadeado,cobre,A,sair,tempo,
} from './arte.mjs'
const xs=[-135,-45,45,135]
export function abrirBancada(){
  for(const tipo of ['Ficha','Digito','Botao'])repetir(tipo,xs.map((_,j)=>tipo+j))
}
function mesaTelefone(s,p){
  bancada()
  por('Papeis',[-166,32,.1],-.17)
  por('Lapis',[77,14,.1],.19)
  por('Pecas',[151,62,.1],-.32)
  const vib=Math.exp(-Math.max(0,t-.12)*5)*Math.sin(61*t)*.65
  celular([vib,0,5.1],.12+.003*vib)
  const tom={area:149,angulo:28,direcao:[-.9,.72,.88],lampada:[-86,52,118],forca:11500,contorno:.72,chave:1.68,expo:.88,vinheta:.59}
  if(s==='campainha'){
    const u=sair(.05,1.8)
    fotografar({...tom,de:ponto([115,-152,85],[80,-138,125],u*.59+p*.41),para:ponto([15,8,10],[9,27,11],p),
      angulo:28-4*p,roll:.08,foco:ponto([18,-31,13],[0,32,13],A(.08,.74)),abertura:32})
    alpha(sair(.12,.56),()=>caixa(g,89,952,377,62,3,'#091415d9'))
    carimbo('FICTIONAL EXAMPLE',107,982,sair(.12,.56))
  }else{
    fotografar({...tom,de:ponto([12,-15,142],[-7,-18,113],p),para:[-3,29,12],
      angulo:25.5+p,roll:-.055-.086*p,foco:[0,34,12],abertura:23})
    caixa(g,89,952,377,62,3,'#091415d9')
    carimbo('FICTIONAL EXAMPLE',107,982,1)
  }
}
export function bancadaPlano(s,p){
  if(['campainha','mensagem'].includes(s))return mesaTelefone(s,p)
  if(['papel','preprint','conferir','experimento'].includes(s))return folha(s,p)
  leitor(s,p)
}

export function leitor(s,p,reprise){
  bancada()
  por('Leitor')
  por('Lapis',[-264,-62,.5],.08)
  const ret=t>85
  const troca=reprise?.troca??A(27.47,28.76)
  const alfa=A(13.40,13.61),beta=A(13.98,14.19)*(1-A(28.34,28.75)),gama=A(32.04,32.24)
  const ativos=reprise?.ativos??[alfa,beta,gama,0]
  const levantar=Math.sin(Math.PI*troca)
  // Dois percursos diferentes permitem acompanhar as letras ao cruzarem.
  xs.forEach((x,i)=>{
    const k=i===1?1:i===2?-1:0
    const xx=x+k*90*troca,yy=-43+k*24*levantar
    const a=ativos[i],lamp=pegar('Botao'+i,'Lente')
    lamp.color.setRGB(.021+a*.25,.032+a*.53,.036-a*.03)
    lamp.emissive.setRGB(.34*a,.98*a,.001*a)
    lamp.emissiveIntensity=1.2
    lamp.metalness=.34-.31*a;lamp.roughness=.205+.1*a
    por('Botao'+i,[x,63,43.1])
    por('Ficha'+i,[xx,yy,40+Math.abs(k)*(23+7*k)*levantar],k*levantar*.13)
    por('Digito'+i,[x,-91,40])
    textura('Ficha'+i,'Etiqueta',404,264,(c,w,h)=>{
      c.fillStyle='#f1edda';c.fillRect(0,0,w,h)
      if(k)caixa(c,23,23,w-46,h-46,18,null,'#988c70',2)
      letra(c,'ABCD'[i],w/2,h/2,195,'#132028')
    },{metal:0,rug:.63,luz:.12})
    textura('Digito'+i,'Numero',404,264,(c,w,h)=>{
      c.fillStyle='#101d20';c.fillRect(0,0,w,h)
      for(let k=0;k<60;k++)fio(c,0,k*5,w,k*5,'#192629',2.1)
      const a=ret?1:A(12.67+i*.12,13.03+i*.12)
      c.globalAlpha=a
      letra(c,'1100'[i],w/2,h/2,214,i<2?V:branco,'Mono')
    },{metal:0,rug:.39,difusa:.07,luz:.98,dinamica:true})
  })
  textura('Leitor','Fundo',2502,1488,(c,w,h)=>{
    c.fillStyle='#1a2b2c';c.fillRect(0,0,w,h)
    c.translate(w/2,h/2);c.scale(6,6)
    c.globalAlpha=.15
    for(let i=-30;i<=30;i++)for(let j=-15;j<=15;j++)pontoLuz(c,i*7,j*8,.32,'#98b2b5')
    c.globalAlpha=1
    fio(c,-135,-63,135,-63,'#9fa8a3',1.45)
    for(const [i,x] of xs.entries()){
      letra(c,'ABCD'[i],x,-104,22,branco)
      if(ativos[i]){
        const grad=c.createRadialGradient(x,-63,20,x,-63,54)
        grad.addColorStop(0,'rgba(198,255,18,'+ativos[i]*.48+')');grad.addColorStop(1,'rgba(183,234,2,0)')
        pontoLuz(c,x,-63,54,grad)
      }
    }
    const viz=A(14.95,15.42)*(1-A(16.21,16.45)+A(18.2,18.53)-A(20.31,20.59))
    if(viz>0||s==='vizinhos'){
      c.globalAlpha=s==='vizinhos'?1:viz
      caminho(c,[[-135,-31],[-135,-20],[-45,-20],[-45,-31]],'#fe7e50',1.91,A(15.48,16.24))
      if(s!=='vizinhos')letra(c,'NO LIT NEIGHBORS',0,4,16.7,branco,'Mono')
      c.globalAlpha=1
    }
    const ordem=A(21.11,21.56)*(1-A(29.92,30.49))
    if(ordem>0){
      c.globalAlpha=ordem
      letra(c,'READOUT ORDER',0,-19.3,12.7,branco,'Mono')
      const tempos=[24.26,24.89,25.44,25.95]
      for(const [j,x] of xs.entries()){
        const luz=A(tempos[j]-.065,tempos[j]+.11)
        c.globalAlpha=ordem
        if(luz){
          caixa(c,x-12*luz,-8,24*luz,25,3,V)
          letra(c,'ACBD'[j],x,4.1,21.5*luz,'#141e19')
        }else fio(c,x-9,5,x+9,5,'#647976',.88)
      }
    }
    if(t>30.53&&(!reprise||reprise.fios)){
      c.globalAlpha=1
      const traco=(i,j,cada,toque,aceso)=>{
        const a=xs[i],b=xs[j]
        const pts=Array.from({length:41},(_,k)=>[mix(a,b,A(0,1,k/40)),21-53*k/40])
        caminho(c,pts,'#172427',5.4,A(cada,toque))
        caminho(c,pts,aceso?V:'#72878a',aceso?2.13:1.22,A(cada,toque))
      }
      traco(2,1,30.71,31.58,false);traco(3,3,30.81,31.78,false)
      traco(0,0,30.79,31.68,true);traco(1,2,31.12,32.12,true)
    }
  },{metal:.015,luz:.34,difusa:.67,rug:.6,dinamica:true})
  if(reprise)return
  const plano={
    abrir:{de:ponto([-250,-357,193],[-86,-341,430],p),para:ponto([-22,61,40],[0,9,38],p),angulo:35-3*p,abertura:19-12*p,foco:[0,63,44]},
    acender:{de:ponto([38,-148,476],[0,-98,528],p),para:[0,4,39],angulo:31.9+1.85*p,abertura:5},
    vizinhos:{de:ponto([-160,-105,317],[-109,-83,294],p),para:[-91,61,41],angulo:29,abertura:14},
    leitura:{de:ponto([-146,-247,351],[-121,-264,339],p),para:[-10,-24,45],angulo:41,abertura:9},
    ordem:{de:ponto([-20,-142,572],[0,-48,531],p),para:[0,-1,41],angulo:31.6+p,abertura:7},
    troca:{de:ponto([8,-109,409],[6,-61,445],p),para:[0,-35,43],angulo:30.6,abertura:4},
    ligar:{de:ponto([0,-69,547],[0,-25,594],p),para:[0,7,42],angulo:34.3,abertura:3},
    retorno:{de:ponto([-236,-369,277],[-97,-286,392],p),para:[-2,31,41],angulo:35,abertura:16},
    lembrar:{de:ponto([11,-152,401],[0,-26,308],p),para:[0,63,42],angulo:31+13*p,abertura:10},
  }[s]
  fotografar({area:344,expo:.81,ambiente:.64,chave:1.54,direcao:[-.93,.24,1],contorno:.9,
    vinheta:.56,lampada:[-219,81,185],forca:12560,...plano})
  if(!ret)carimbo('TOY EXAMPLE')
  if(ret)carimbo('BACK TO PASQAL')
  if(s==='ligar'){
    const a=A(32.41,32.81)
    const [x,y]=projetar([0,130,49])
    alpha(a,()=>{
      caixa(g,x-76,y-29,152,58,5,V)
      letra(g,'A + C',x,y,40,'#102028','Mono')
    })
  }
  if(s==='lembrar'){
    const a=A(90.35,91.18)
    for(let i=0;i<4;i++){
      const [x,y]=projetar([xs[i],63,47])
      mira(x,y,48+28*a,a)
    }
  }
}


// A folha é uma reconstituição gráfica, sem simular a captura de uma página.
function folha(s,p){
  bancada()
  por('Papeis',[-233,43,0],.09)
  por('Pesquisa',[0,0,6])
  por('Lapis',[193,-19,0],-.232)
  celular([274,25,5.1],-.12)
  const pos=ponto([-228,-71,19],[0,10,19],A(41.29,42.18))
  if(s==='conferir')por('Lupa',pos,.77)
  textura('Pesquisa','Prova',2672,1944,(c,w,h)=>{
    c.scale(8,8)
    c.fillStyle='#ebe5cf';c.fillRect(0,0,334,243)
    const tinta='#122633',graf='#5b6b69'
    fio(c,23,64,311,64,tinta,.98)
    letra(c,'PASQAL',22,36,30.4,tinta,'Grotesk','left')
    letra(c,'RESEARCH PREPRINT',309,28,9.7,tinta,'Mono','right')
    letra(c,'JULY 2026',309,44,11.2,tinta,'Mono','right')
    c.globalAlpha=A(35.79,36.19)
    for(let k=0;k<3;k++){
      const y=80+k*15.25
      for(let j=0;j<4;j++)fio(c,24,y+j*2.7,93-(j*19+k*43)%17,y+j*2.7,graf,.89)
      for(let j=0;j<4;j++)fio(c,241,y+j*2.7,309-(j*29+k*21)%11,y+j*2.7,graf,.89)
    }
    c.globalAlpha=1
    const exc=1-A(34.73,36.1)
    const yy=86+exc*18
    quatro(c,167,yy,26+48*exc,5.03+8*exc,[0,2],tinta,'#afaa96',tinta)
    for(let i=0;i<4;i++){
      const x=167+(i-1.5)*26
      const marca=A(42.65,43.32)
      if(i===1||i===2){
        c.globalAlpha=marca*.85
        fio(c,x-5,122,x+6,122,V,12)
      }
      c.globalAlpha=1-exc
      letra(c,'ABCD'[i],x,103,13,tinta,'Mono')
      letra(c,'ACBD'[i],x,122,13,tinta,'Mono')
    }
    const anel=Array.from({length:57},(_,j)=>{
      const a=j/56*6.7
      return [167+(26+.26*Math.sin(j))*Math.cos(a),112+(19+.18*Math.cos(j))*Math.sin(a)-1.5*Math.cos(a)]
    })
    caminho(c,anel,cobre,1.45,A(42.33,43.51))
    const cir=1-exc
    c.globalAlpha=cir
    const py=173
    for(let j=0;j<=22;j++)for(let k=0;k<=4;k++)pontoLuz(c,23+j*13,147+k*13,.29,'#908975')
    for(const x of [108,221]){
      const off=(t*11)%7
      for(let i=0;i<7;i++)fio(c,x-25+7*i+off,py,x-22+7*i+off,py,graf,.89)
    }
    caixa(c,38,154,40,33,2,null,tinta,2.1);caixa(c,32,188,52,3,1,tinta)
    quatro(c,58,171,7.3,2.56,[0,2],tinta,'#a49f8c',graf)
    for(const [x,y,r] of [[150,174,10],[164,168,15],[180,172,11],[188,176,8]])pontoLuz(c,x,y,r,tinta)
    caixa(c,149,176,39,8,1,tinta)
    for(const [x,y,r] of [[150,174,7.6],[164,168,12.6],[180,172,8.6],[188,176,5.6]])pontoLuz(c,x,y,r,'#ebe5cf')
    caixa(c,149,173.6,39,8,.4,'#ebe5cf')
    caixa(c,257,155,35,35,3,null,tinta,2.12)
    caixa(c,264,162,21,21,1.8,tinta)
    for(let k=0;k<6;k++)for(const e of [-1,1]){
      const x=262+5*k,y=160+5*k
      fio(c,x,172.5+23*e,x,172.5+18*e,tinta,1.82)
      fio(c,274.5+23*e,y,274.5+18*e,y,tinta,1.82)
    }
    const pt=tempo(43.67,46.54)
    if(pt>0&&pt<1)pontoLuz(c,pt*216+58,173,3.5,cobre)
    fio(c,22,205,312,205,tinta,.84)
    letra(c,'ILLUSTRATION',167,220,8,tinta,'Mono')
    for(let j=0;j<7;j++)fio(c,25+j*4.1,216,25+j*4.1,223,tinta,j%3===0?2.1:.81)
  },{luz:.08,rug:.84,difusa:.86,dinamica:true})
  const planos={
    papel:{de:ponto([-33,-75,482],[0,-22,565],p),para:[17,1,12],angulo:31,roll:-.07+.13*p,abertura:10},
    preprint:{de:ponto([-6,-109,252],[42,-88,268],p),para:ponto([-9,53,10],[26,58,10],p),angulo:38,abertura:17,foco:[89,79,10]},
    conferir:{de:ponto([-12,-52,309],[-3,-80,279],p),para:[-6,9,10],angulo:24.37-p*3.3,abertura:8},
    experimento:{de:ponto([120,-298,328],[75,-382,477],p),para:ponto([59,-36,9],[86,10,12],p),angulo:29-p*.9,abertura:11,foco:ponto([0,-52,10],[238,5,10],A(47,49.72))}
  }
  fotografar({area:375,norte:s==='papel'||s==='conferir',expo:.88,chave:2.1,contorno:.7,ambiente:.84,vinheta:.52,
    direcao:[-.87,.45,1],forca:34500,lampada:[-81,138,290],...planos[s]})
  if(s==='conferir'){
    const [x,y]=projetar([0,0,6],'Lupa')
    const b=projetar([38.1,0,6],'Lupa')
    const r=Math.hypot(b[0]-x,b[1]-y),k=g.canvas.width/1920
    g.save()
    g.beginPath();g.arc(x,y,r*.972,0,6.29);g.clip()
    g.imageSmoothingQuality='high'
    g.drawImage(g.canvas,(x-r*.731)*k,(y-r*.731)*k,1.462*r*k,1.462*r*k,x-r,y-r,r*2,r*2)
    const reflexo=g.createRadialGradient(x,y,r*.45,x,y,r)
    reflexo.addColorStop(0,'#687c8500');reflexo.addColorStop(.71,'#c5eef522');reflexo.addColorStop(1,'#1c333989')
    rect(x-r,y-r,r*2,r*2,reflexo)
    g.restore()
  }
  if(s!=='papel'||p<.28){
    const a=s==='papel'?1-A(.11,.28,p):1
    alpha(a,()=>caixa(g,87,62,306,64,4,'#112328ef'))
    carimbo('ILLUSTRATION',110,94,a)
  }
}
