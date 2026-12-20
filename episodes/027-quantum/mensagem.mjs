// Caps. 8–9. Mantemos os dois objetos do começo ao fim.
// Um lacre identifica a mensagem privada. O cartão de software continua legível.
import {g,t as relogio,V,rect,linha,circ,arco,alpha,lim,mix,grupo,grad,radial,brilho,sinal,tracos,mais} from './pulso.mjs'
import {fotografar,por,esconder,projetar} from './lente.mjs'
import {celular,bancada,textura,caixa,letra,fio,caminho,ponto,mira,branco,pontoLuz,cadeado,chumbo} from './arte.mjs'
import {leitor} from './bancada.mjs'
import {azul,menta,laranja,cinza,noite,escuro,ease as E,lin as L,rodape,persiana,mono,tipo,seta,trilho,selo,tau,tique,fundo,fechar} from './grafismos.mjs'
const {sin,cos,PI}=Math
const ouro='#ffca71',linhaFina='#65828a'
const set={area:345,expo:.82,ambiente:.73,chave:1.76,direcao:[-.79,.1,1.24],contorno:1.15,vinheta:.56,
  lampada:[-164,72,193],forca:10600,cor:0xffdfac,abertura:12}
const foto=opts=>fotografar({...set,...opts})
function aviso(q){
  return c=>{
    if(q<=0)return
    c.save()
    c.globalAlpha=q
    c.translate(0,720+(1-q)*182)
    c.shadowColor='#06151a6e';c.shadowBlur=36;c.shadowOffsetY=23
    caixa(c,35,0,830,301,54,'#f3f2ea')
    c.shadowColor='transparent'
    caixa(c,81,61,98,98,26,'#233838')
    caminho(c,[[107,107],[130,84],[153,107]],azul,6.5)
    fio(c,130,85,130,131,azul,6.5)
    fio(c,103,137,157,137,azul,6)
    letra(c,'SOFTWARE UPDATE',208,108,55,chumbo,'Grotesk','left',603)
    letra(c,'AVAILABLE',83,222,70,'#142125','Grotesk','left')
    c.restore()
  }
}
function mesa(){
  bancada();por('Lapis',[77,14,.1],.19)
  por('Papeis',[-166,32,.1],-.17);por('Pecas',[151,62,.1],-.32)
}
function notificacoes({t,nome,u}){
  const a=E(t,4.84,5.43)
  mesa()
  const vib=sin(t*66)*.51*Math.exp(-Math.max(0,t-4.88)*6)*(t>4.88)
  celular([vib,0,5.1],.12,aviso(a))
  const p={
    voltaTelefone:{de:ponto([16,-117,223],[-9,-75,164],u),para:ponto([0,0,12],[-3,26,12],u),angulo:33-7*u,roll:-.057*u},
    laudo:{de:ponto([-9,-75,164],[-6,11,136],u),para:[-3,26+6*u,12],angulo:26,roll:-.057-.065*u},
    update:{de:ponto([-6,11,136],[-1,5,183],u),para:[-3,32-19*E(t,4.8,5.88),12],angulo:26+3*u,roll:-.122,abertura:9},
    notificacoes:{de:ponto([-1,5,183],[0,9,197],u),para:[-3,13,12],angulo:29,roll:-.122}
  }[nome]
  foto({...p,norte:true,area:147,direcao:[-.91,.72,.88],lampada:[-86,52,118],forca:11000,vinheta:.6,expo:.88})
  selo('FICTIONAL EXAMPLE',1,105,966)
}
function segredo(x,y,q,p,duvida){
  alpha(q,()=>grupo(x,y,.79+.21*q,0,()=>{
    caixa(g,-136,-47,272,94,16,'#09161bf8',duvida?branco:V,3)
    if(duvida)mono('?',0,0,62)
    else{
      fechar(-86,0,24)
      for(let j=0;j<12;j++){
        const h=[19,29,14,9,24,15,28,8,22,17,10,25][j]
        const k=E(p,.018*j,.73+.018*j)
        linha(-41+j*13,-h*k,-41+j*13,h*k,V,j%3?5:9)
      }
    }
  }))
}
function iconeChave(x,y,publica=true,s=1){
  const c=publica?ouro:azul
  grupo(x,y,s,0,()=>{
    if(publica)circ(-23,0,17,null,c,9.5)
    else{
      const pontos=Array.from({length:9},(_,i)=>[-23+19*cos(i*PI/4),19*sin(i*PI/4)])
      caminho(g,pontos,c,8)
    }
    linha(-4,0,45,0,c,8);linha(38,0,38,14,c,8);linha(publica?23:18,0,publica?23:18,9,c,7)
  })
}
function rede({t,nome,u}){
  bancada()
  celular([-171,5,5.1],.08)
  por('Servidor',[143,58,0],-.19,.76)
  const fixa={de:[-18,-368,478],para:[-12,0,34],angulo:30,abertura:6}
  const poses={
    extremos:{de:ponto([-189,-235,283],fixa.de,u),para:ponto([-128,12,30],fixa.para,u),angulo:30,abertura:20-14*u},
    segredo:fixa,desconhecidos:fixa,acordo:fixa,publica:fixa,
  }
  foto({...poses[nome],area:381,expo:.82,vinheta:.62,chave:1.77})
  selo('SIMPLIFIED CONNECTION')
  rodape()
  const inicio=projetar([-117,0,14]),fim=projetar([62,0,14])
  const abrir=E(t,2.62,3.62)
  const acordar=E(t,13.42,14.85)
  const busca=E(t,7.37,8.17)*(1-E(t,12.26,12.89))
  const label=E(t,3.22,3.95)
  alpha(abrir,()=>{
    const pts=Array.from({length:21},(_,j)=>ponto(inicio,fim,j/20))
    caminho(g,pts,'#112124',14,abrir)
    tracos([12,15],-relogio*16,()=>caminho(g,pts,branco,4,abrir))
    for(let j=1;j<4;j++)circ(...pts[5*j],13,noite,branco,3)
    for(const [q,s] of [[4.58,1],[5.37,-1],[13.4,-1],[13.94,1]]){
      const k=(t-q)*1.15
      if(k>=0&&k<=1.3)trilho(s===1?pts:pts.slice().reverse(),k,s===1?azul:ouro,7,.23,10)
    }
    alpha(1-E(t,6.8,7.51)+busca,()=>{
      circ(...pts[10],70,noite,branco,3)
      if(t>7.4)tipo('?',...pts[10],85,branco)
      else fechar(...pts[10],36,branco)
    })
  })
  for(let i=0;i<2;i++){
    const x=450+1046*i
    const k=E(t,12.07+.35*i,12.73+.42*i)
    alpha(k,()=>{
      caixa(g,x-144,142,288,104,12,'#08161cef','#809699',2)
      iconeChave(x-63,190,true,1);iconeChave(x+63,190,false,1)
    })
    segredo(x,750,E(t,3.37,4.32)*(1-E(t,6.54,7.14))+acordar,t<7?E(t,3.69,4.83):acordar,false)
  }
  tipo('PRIVATE REPORT',960,925,67,branco,1-label)
  tipo('ESTABLISH A SHARED SECRET',960,925,62,V,label)
}
function pacote(pt,rot=0,assinado=0,levantar=0){
  por('Atualizacao',pt,rot)
  textura('Atualizacao','Etiqueta',1130,750,(c,w,h)=>{
    c.fillStyle='#f3efe4';c.fillRect(0,0,w,h)
    caixa(c,61,59,133,127,18,'#183031')
    caminho(c,[[88,121],[127,83],[167,121]],azul,10);fio(c,127,83,127,157,azul,10)
    letra(c,'SOFTWARE UPDATE',237,118,86,chumbo,'Grotesk','left',838)
    fio(c,61,228,1067,228,'#557379',6)
    for(let i=0;i<9;i++){
      const y=281+i*52,dx=i%3*46
      for(let j=0;j<3;j++){
        const x=76+dx+j*130
        fio(c,x,y,x+39+((i*j+4)*19)%65,y,['#2f565b','#a8764d','#668480'][(i+j)%3],15)
      }
    }
    espacoDaAssinatura(c)
  },{rug:.63,luz:.18,difusa:.92})
  if(assinado>0){
    por('Assinatura',[pt[0]+cos(rot)*26+sin(rot)*9,pt[1]+sin(rot)*26-cos(rot)*9,pt[2]+4.67+levantar],rot,.85*assinado)
    textura('Assinatura','Numero',732,288,c=>{
      caixa(c,0,0,732,288,1,'#193533')
      const pts=Array.from({length:123},(_,i)=>[55+i*5+22*sin(i*.42),142+Math.sin(i*.39)*53*cos(i*.022)+52*cos(i*.55)])
      caminho(c,pts,V,12)
    },{rug:.47,luz:.48,difusa:.51})
  }
}
function espacoDaAssinatura(c){
  caixa(c,552,313,512,307,20,'#e3ded0','#999880',4)
}
function parChaves({nome,u,t}){
  bancada()
  por('Papeis',[-281,52,0],-.16)
  por('Lapis',[228,15,.2],-.19)
  const pa=E(t,.09,1.22)
  por('ChavePublica',[-114-25*pa,0,4.5],-.26*pa,1.27)
  por('ChavePrivada',[49+20*pa,0,5],.18*pa,1.27)
  const foco=E(t,3.72,4.97)
  foto({de:nome==='parChaves'?ponto([-154,-231,206],[0,-124,385],u):ponto([0,-124,385],[11,-144,409],u),
    para:[0,0,4],foco:[-101+205*foco,0,4],area:264,angulo:29.5+2*pa,abertura:24-14*pa})
  rodape()
  tipo('PUBLIC KEY',490,882,63,ouro,E(t,2.47,3.25))
  tipo('PRIVATE KEY',1434,882,63,azul,E(t,4.52,5.26))
}
function assinatura({t,nome,u}){
  if(t<6.1)return parChaves({t,nome,u})
  bancada()
  const pre=nome==='assinar'
  const seloQ=E(t,7.32,8.3)
  const a=E(t,10.82,12.46)
  const x=pre?0:mix(-104,-47,a)
  const pt=[x,0,1]
  const rot=pre?-.04:.04
  pacote(pt,rot,seloQ,33*(1-seloQ))
  if(pre){
    por('ChavePrivada',[-29,81,4+24*sin(PI*seloQ)],-.19,.78)
    foto({de:ponto([-132,-208,243],[16,-72,265],u),para:[0,10,5],foco:[4,21,7],area:205,angulo:34,abertura:14})
    rodape()
    tipo('DIGITAL SIGNATURE',960,930,62,V,seloQ)
    const [a,b]=projetar([26,-10,9],'Atualizacao')
    mira(a,b,166,E(t,8.46,9.76),V)
    return
  }
  celular([84,4,5.1],-.04,aviso(1))
  por('ChavePublica',[-73,81,4],0,.74)
  foto({de:ponto([-17,-74,363],[0,-10,356],E(t,10.7,14.56)),para:[5,-7,2],foco:[0,2,7],
    area:254,norte:true,angulo:33.6,abertura:7})
  const ini=projetar([-50,81,7]),fim=projetar([x+26,-9,8])
  if(t<13.8)alpha(E(t,11.44,11.92),()=>{
    caminho(g,[ini,fim],ouro,3.6)
    trilho([ini,fim],L(t,11.6,12.85)*1.2,ouro,8,.21,13)
  })
  rodape()
  tipo('PUBLIC KEY',960,927,63,ouro,1-E(t,13.19,13.56))
  alpha(E(t,13.56,14.04),()=>{
    for(let j=0;j<2;j++){
      const x=575+827*j,k=E(t,14.13+j*1.09,14.78+j*1.09)
      tipo(j?'UNCHANGED?':'EXPECTED SIGNER?',x,925,53,branco)
      tique(x-(j?251:327),925,37,k)
    }
  })
}

function carta(x,y,z,rot=0,s=1){
  por('Carta',[x,y,z],rot,s)
  por('Lacre',[x,y,z+4.2*s],rot,s)
}
function futuro(x,y,s=1,k=1){
  alpha(k,()=>grupo(x,y,s,0,()=>{
    caixa(g,-188,-151,376,344,33,'#0815198a')
    tracos([10,12],0,()=>{
      for(let j=0;j<3;j++){
        const r=181-j*23,b=-143+112*j
        caixa(g,-r,b,2*r,35,13,null,laranja,6)
        if(j<2)for(let i=-3;i<=3;i++)linha(i*(r-25)/3,b+35,i*(r-53)/3,b+109,laranja,3.6)
      }
      caixa(g,-42,128,84,53,5,null,laranja,4)
    })
    circ(0,-14,69,noite)
    mono('?',0,-14,104,branco)
  }))
}
function colchetes(x,y,l,h,c,k){
  if(!k)return
  for(const i of [-1,1])caminho(g,[[x+i*(l-35),y-h],[x+i*l,y-h],[x+i*l,y+h],[x+i*(l-35),y+h]],c,5,k)
}
function risco({t}){
  bancada()
  const lado=E(t,2.77,5.56)
  const dist=91+76*lado
  carta(-dist,0,1,.03)
  pacote([dist,0,1],-.03,1)
  foto({de:[0,-117*(1-lado),415+206*lado],para:[0,0,4],foco:[0,0,4],norte:true,abertura:12,angulo:31,expo:.8})
  const aparece=E(t,7.73,10.54)
  const foco=E(t,12.66,15.19)
  rect(0,0,1920,1080,grad(0,0,0,1080,'#061216ed','#08141a00','#061216eb'))
  tipo('SOME PUBLIC-KEY SYSTEMS',960,157,63,branco,E(t,.17,1.19))
  for(let i=0;i<2;i++){
    const [x]=projetar([dist*(i?1:-1),0,2])
    const y=842-42*lado
    const c=foco>.35?laranja:i?azul:V
    colchetes(x,y,359-11*lado,65,c,E(t,1.56+.41*i,2.47+.54*i))
    tipo(i?'DIGITAL SIGNATURES':'KEY ESTABLISHMENT',x,y,48,branco,E(t,.93+.42*i,1.73+.33*i))
    const a=E(t,4.61,6.32)
    alpha(a*(1-aparece),()=>iconeChave(mix(x,960+(i-.5)*275,a),544,true,1.31))
    alpha(foco,()=>{
      const pts=[[960,681],[960,798],[x+(i?-373:373),798]]
      tracoMarcado(pts,c,foco)
    })
  }
  futuro(960,482,.87,aparece)
  mono('FUTURE RISK',960,284,44,laranja,aparece)
}
function tracoMarcado(pts,c,p){
  tracos([7,14],0,()=>caminho(g,pts,c,4,p))
}
function tempoDeSigilo(t){
  const hoje=E(t,5.39,6.23),upgrade=E(t,8.57,9.81),vida=E(t,12.76,16.76)
  const x=262,y=842
  rodape(hoje)
  alpha(hoje,()=>{
    seta(x,y,1717,y,cinza,5,E(t,5.62,7.71),20)
    sinal(x,y,11,V)
    mono('TODAY',x,y+82,47,branco)
    alpha(upgrade,()=>{
      linha(942,y-16,942,y+16,azul,6)
      mono('UPGRADE',942,y+82,47,azul)
      tique(942,y-81,35,upgrade,azul)
    })
  })
  if(vida>0){
    const x2=mix(x,1695,vida)
    linha(x,y+25,x2,y+25,V,7)
    sinal(x2,y+25,12,V)
    tipo('YEARS OF PRIVACY',1472,933,56,V,E(vida,.43,.95))
  }
}
function arquivo({nome,u,t}){
  if(nome==='prazo'){
    fundo(t)
    futuro(960,396,1.19,1)
    const p=E(t,0,1.51)
    linhaTempo(p)
    return
  }
  bancada()
  por('Arquivo')
  por('Lapis',[153,11,.6],-.36)
  por('Papeis',[-217,-47,.3],-.22)
  const cair=E(t,2.59,4.19)
  carta(0,23*(1-cair),51.48+59*(1-cair),.08+.11*(1-cair),1.11)
  const h=E(t,5.22,7.34)
  const f=E(t,9.28,11.89)*(1-E(t,13,16.31))
  const ini={de:[11,-87,381],para:[0,3,63]}
  const pose=nome==='arquivar'?{
    de:ponto([-224,-277,344],ini.de,u),para:ponto([0,16,88],ini.para,u),abertura:19
  }:{de:ponto(ini.de,[12-16*f,-18,506-68*f],h),para:ponto(ini.para,[53-23*f,-23,62],h),abertura:11}
  foto({...pose,area:305,angulo:33.4,norte:true,foco:[0,0,58],expo:.8})
  selo('HYPOTHETICAL')
  const [x,y]=projetar([0,0,58])
  if(t<5.4){
    rodape()
    tipo('ENCRYPTED COPY',960,929,72,branco,E(t,2.8,3.64))
  }else{
    const a=E(t,5.39,6.59)
    persiana(1037,a)
    alpha(a,()=>{
      fechar(1471,390,78,branco)
      tipo('ENCRYPTED COPY',1471,571,58,branco)
    })
    mira(x,y,94+23*f,E(t,9.44,10.67)*(1-E(t,11.82,13.03)),V)
    tempoDeSigilo(t)
  }
}
function linhaTempo(p){
  seta(362,764,1558,764,cinza,4,p,19)
  mono('FUTURE RISK',960,926,46,laranja)
}
export function mensagem(d){
  if(d.id===28)return notificacoes(d)
  if(d.id===29)return rede(d)
  if(d.id===30)return assinatura(d)
  if(d.id===31)return risco(d)
  if(d.id===32)return arquivo(d)
  if(d.id===33)return migracao(d)
  if(d.id===34)return padroes(d)
  if(d.id===35)return conversa(d)
  if(d.id===36)return conclusao(d)
  return desfecho(d)
}

function atualiza(k){
  return (c,w,h)=>{
    c.fillStyle='#0c202b';c.fillRect(0,0,w,h)
    const co=k>.83?V:azul
    const x=450,y=954
    for(let i=0;i<21;i++){
      const p=(i-10)*24
      for(let j=0;j<4;j++){
        c.save();c.translate(x,y);c.rotate(j*PI/2)
        fio(c,p,-333,p,-280,'#9bbfc4',10)
        caminho(c,[[p,-342],[p,-383],[p*1.5,-462],[p*1.5,-780]],'#396074',6)
        c.restore()
      }
    }
    caixa(c,167,671,566,566,28,'#101c23','#83a6ab',9)
    caixa(c,214,718,472,472,14,'#273941','#597a81',7)
    cadeado(c,x,y,9,co)
    caixa(c,110,1452,680,72,15,'#06171b','#607a86',5)
    if(k)caixa(c,115,1457,670*k,62,11,co)
  }
}
function dispositivos(t,u,final){
  bancada()
  const k=final?1:E(t,.29,2.91)
  por('Servidor',[142,67,0],-.14,.76)
  por('Relogio',[-159,2,0],.09)
  celular([-40,-12,5.1],-.08,atualiza(k))
  foto({de:ponto([-103,-358,328],[13,-236,558],u),para:[0,5,33],foco:[-27,1,31],area:379,abertura:9,angulo:30.7})
  rodape()
  for(const [j,pt] of [[-159,2,22],[-40,0,11],[141,55,76]].entries()){
    const a=E(k,.02+.29*j,.34+.29*j)
    const [x,y]=projetar(pt)
    if(a<1)arco(x,y,100+j*20,-PI/2,-PI/2+tau*a,V,4.7)
    const [xx]=projetar([pt[0],0,13])
    tique(xx,802,36,a)
  }
  if(final)tipo('RUNS ON CONVENTIONAL HARDWARE',960,940,55,V)
}
function migracao({t,nome,u}){
  if(nome==='migrar'||nome==='familia')return dispositivos(t,u,nome==='familia')
  const k=E(t,3.96,6.46),ref=E(t,7.28,8.46)
  mesa()
  celular([0,0,5.1],.12,atualiza(k))
  foto({de:[42-8*k,-165+142*k,248+62*k],para:[42,0,9],norte:true,angulo:31.4,area:175,abertura:14,
    direcao:[-.89,.71,.85],lampada:[-108,59,114],forca:10041,vinheta:.59,expo:.84})
  persiana(837)
  const x=1415
  tipo('POST-QUANTUM',x,375-36*ref,87,branco,E(t,3.44,4.08))
  tipo('CRYPTOGRAPHY',x,478-36*ref,87,V,E(t,4.08,4.67))
  const [cx,cy]=projetar([0,0,12])
  alpha(ref,()=>{
    fioDoChip(cx,cy,x)
    mono('RUNS ON CONVENTIONAL',x,694,42,branco)
    mono('HARDWARE',x,764,49,branco)
  })
}
function fioDoChip(x,y,final){
  caminho(g,[[x+123,y],[872,y],[960,618],[final+120,618]],cinza,2.5)
  sinal(x+123,y,8,V)
}
function calendario(x,y,mes,z=1){
  grupo(x,y,z,0,()=>{
    caixa(g,-225,-95,450,190,10,'#081318ee',cinza,3)
    for(const i of [-1,1])linha(i*151,-109,i*151,-62,branco,15)
    mono(mes+' 2024',0,15,69,branco)
  })
}
function guia(x,y,s,cor,k=1){
  alpha(k,()=>{
    caixa(g,x-227,y-50,454,100,8,noite,cor,3)
    mono(s,x,y,58,cor)
  })
}
function padroes({t}){
  const a=E(t,1.82,3.42)
  bancada()
  const p=E(t,13.66,15)
  carta(-146,-56,1,.025,1.04)
  pacote([146,-56,1],-.025,1)
  foto({de:[0,0,592-57*p],para:[0,0,3],norte:true,angulo:31.2,area:384,expo:.8})
  rect(0,0,1920,1080,grad(0,0,0,1080,'#061419ee','#061318c4','#08151a12','#08121961'))
  const x=960
  const espaco=488
  const k=E(t,7.09,8.4),s=E(t,10.85,12.02)
  const passagem=E(t,.29,1.14)
  alpha(passagem,()=>calendario(960+480*a,226-a*99,'AUG',1.2-.67*a))
  tipo('NIST',479,131,81,branco,a)
  linha(174,231,174+1572*a,231,'#8aacae98',2.8)
  alpha(a,()=>linha(x,261,x,941,'#83a1a583',3))
  const esq=x-espaco,dir=x+espaco
  // Os dois destinos ficam na mesma ordem da mensagem e da atualização.
  tipo('SHARED SECRET',esq,315,53,branco,k)
  tipo('DIGITAL SIGNATURES',dir,315,53,branco,s)
  const z=E(t,5.04,6.24)
  const w=E(t,5.27,6.5)
  guia(esq,454,'ML-KEM',V,z)
  for(let i=0;i<2;i++){
    alpha(w,()=>grupo(dir+(i-.5)*438,451,.87,0,()=>{
      guia(0,0,i?'SLH-DSA':'ML-DSA',azul,E(t,5.41+.38*i,6.09+.41*i))
    }))
  }
  for(let j=0;j<2;j++){
    const c=j?azul:V,xx=j?dir:esq
    const q=j?s:k
    if(q>0){
      const fim=projetar([j?146:-146,-56,4])[1]-177
      seta(xx,515,xx,fim,c,4,q,15)
    }
    if(p){
      const [centro,y]=projetar([j?146:-146,-56,4])
      colchetes(centro,y,267,184,c,p)
    }
  }
}
function chat(etapa){
  return (c,w,h)=>{
    c.fillStyle='#152529';c.fillRect(0,0,w,h)
    letra(c,'iMessage',450,219,85,branco)
    fio(c,74,334,826,334,'#38555f',3)
    const chat=[[109,428,473,144],[374,645,408,133],[86,898,651,139],[302,1112,516,149],[99,1353,502,129]]
    for(let i=0;i<chat.length;i++){
      const [x,y,l,d]=chat[i],a=E(etapa,i/5,i/5+.18)
      c.globalAlpha=a
      caixa(c,x,y+(1-a)*36,l,d,59,i%2?'#286598':'#46555a')
      for(let j=-1;j<=1;j++)pontoLuz(c,x+l/2+j*67,y+d/2+(1-a)*36,16,branco)
    }
    c.globalAlpha=1
    caixa(c,57,1631,785,109,54,'#152529','#506266',4)
    cadeado(c,450,1684,1.65,V)
  }
}
function conversa({t,nome,u}){
  if(nome==='rebobinar'){
    fundo(t)
    const m=E(t,.19,2.46)
    const meses=['AUG','JUL','JUN','MAY','APR','MAR','FEB']
    const x=1440-m*896
    calendario(x,486,meses[Math.round(m*6)],1.47)
    seta(1520,742,401,742,cinza,4,m,23)
    sinal(1520-1119*m,742,10,V)
    selo('SEPARATE EXAMPLE')
    return
  }
  const p=E(t,7.13,8.7)
  const q=E(t,16.17,18.81)
  bancada()
  por('Lapis',[168,22,0],-.18)
  por('Papeis',[-204,36,0],.07)
  const avanco=.34+.64*E(t,9.28,16.27)
  celular([0,0,5.1],.115,chat(avanco))
  foto({de:[49-17*q,-41-172*q,307+12*p-111*q],para:[68-71*q,4,10],norte:true,angulo:32,
    area:230,abertura:15+3*q,expo:.93,vinheta:.51,direcao:[-.91,.73,1.1],lampada:[-94,109,135],forca:9160})
  persiana(708,1-q)
  selo('SEPARATE EXAMPLE')
  alpha(1-E(q,0,.68),()=>{
    const x=1329
    alpha(1-E(p,0,.45),()=>calendario(x,258,'FEB',.82))
    tipo('Apple iMessage',x,470-262*p,76-9*p,branco,E(t,3.32,4.24))
    tipo('PQ3',x,676-332*p,155-54*p,V,E(t,4.82,5.47))
    mono('SUPPORTED DEVICES',x,456,40,branco,E(p,.87,1))
    const a=E(t,8.71,12.4),b=E(t,12.61,15.64)
    for(const j of [0,1]){
      const cor=j?V:azul
      const blocos=Array.from({length:151},(_,i)=>{
        const v=i/150
        return [900+835*v,661+(j?1:-1)*87*cos((v-.08)*PI*2.1)**2]
      })
      const prog=a*.476+b*.524
      alpha(p,()=>{
        caminho(g,blocos,linhaFina,2)
        const r=E(t,8.75+j*.72,9.82+j*.57)
        caminho(g,blocos,cor,7,prog*r)
        if(r*prog>0&&b<1)trilho(blocos,prog*r,cor,7,.23,9)
      })
    }
    for(let j=0;j<2;j++){
      const xx=900+835*(.08+.5/2.1+j/2.1),k=j?E(t,14.06,14.95):E(t,11.18,12.04)
      alpha(k,()=>{
        circ(xx,661,36,noite,V,4)
        fechar(xx,661,21,V)
        mono(j?'KEY REFRESH':'START',xx,847,43,branco)
      })
    }
  })
}

function optica(q,aberta){
  por('Sala');por('BancadaOptica');por('Vacuo')
  for(let i=0;i<4;i++){
    por('Atomo'+i,[42*i-63,0,181])
    por('Feixe'+i,[42*i-63,0,181]).traverse(o=>{
      if(!o.isMesh)return
      o.material.uniforms.a.value=.97
      o.material.uniforms.fase.value=relogio*4
    })
  }
  const de=aberta?ponto([-141,-765,282],[4,-225,177],q):[132,-546,209]
  fotografar({de,para:[0,0,181],area:452,angulo:aberta?26:28,abertura:19,contorno:1.7,
    ambiente:.27,expo:.68,chave:.57,vinheta:.61,halo:.1,lampada:[21,-98,202],cor:0x85dbff,forca:2150})
  for(let i=0;i<4;i++){
    const [x,y]=projetar([42*i-63,0,181])
    brilho(x,y,aberta?63+57*q:77,V,.27)
    brilho(x,y,aberta?19+11*q:19,branco,.41)
  }
}
function mesmaMaquina(t){
  const antes=t<0
  const q=E(t,-4.83,-3.28)
  const linhaDiv=1920-963*q
  g.save()
  g.translate(-476*q,0)
  optica(0,false)
  g.restore()
  if(q>.001){
    esconder()
    g.save()
    g.beginPath();g.rect(linhaDiv,0,1920-linhaDiv,1080);g.clip()
    g.translate(480+189*(1-q),0)
    mesa()
    celular([0,0,5.1],.12)
    foto({de:[19,-96,202],para:[-1,15,9],foco:[-3,31,9],area:182,angulo:32.6,
      lampada:[-67,113,142],forca:11000,direcao:[-.81,.47,.9],expo:.88})
    g.restore()
    linha(linhaDiv,0,linhaDiv,1080,'#112228',10)
  }
  rodape()
  tipo('SAME PROCESSOR',479,932,54,branco,q)
  if(!antes){
    const k=E(t,.04,.39)
    alpha(k,()=>{
      circ(960,542,137,noite,V,4.5)
      tipo('NO.',960,542,104,V)
    })
  }else{
    alpha(E(t,-3.2,-2.3),()=>{
      circ(960,542,98,noite,branco,3.5)
      tipo('?',960,542,96,branco)
    })
  }
}
function conclusao({nome,t,u}){
  if(nome==='pergunta')return mesmaMaquina(t-15)
  if(nome==='processador')return optica(u,true)
  const troca=E(t,6.45,7.84),acesos=E(t,.35,.91),fios=E(t,7.84,8.64)
  leitor('',0,{troca,ativos:[acesos,acesos*(1-troca),fios,0],fios:fios>.23})
  const l=nome==='pontos'?{
    de:ponto([-140,-213,291],[0,-179,402],u),para:[-6,62,41],angulo:32.9,foco:[-45,63,45],abertura:16
  }:{de:ponto([0,-44,445],[0,-22,625],E(t,6.2,9.27)),para:ponto([0,-29,39],[0,-9,39],E(t,6.2,8.25)),
    angulo:34.5,abertura:5}
  foto({...l,area:368,expo:.8,direcao:[-.93,.24,1],chave:1.56,vinheta:.58})
  if(t>=6.2){
    selo('CORRECTED LABELS',E(t,7.52,8.28))
    alpha(E(t,8.35,8.84),()=>{
      caixa(g,783,893,354,103,9,noite)
      tipo('A + C',922,946,59,V)
      tique(1063,945,34,E(t,8.63,9.38))
    })
  }
}
function encerrarTela(k){
  return (c,w,h)=>{
    c.globalAlpha=E(k,0,.38)
    c.fillStyle='#071014';c.fillRect(0,0,w,h)
    c.globalAlpha=E(k,0,.24)*(1-E(k,.6,1))
    cadeado(c,450,953,4.9,V)
  }
}
function desfecho({nome,t,u}){
  if(nome==='resposta')return mesmaMaquina(t)
  if(nome==='hipotese'||nome==='pessoa'){
    g.save();g.translate(-476,0);optica(0,false);g.restore()
    persiana(648)
    const k=E(t,1.49,3.82)
    futuro(1465,484,1.11,k)
    mono('FUTURE RISK',1465,228,50,laranja,k)
    rodape()
    seta(372,853,1631,853,cinza,4,E(t,1.19,3.64),22)
    sinal(372,853,12,V)
    if(k>0)alpha(k,()=>sinal(1465,853,12,laranja))
    if(t>=4.4){
      const j=E(t,4.42,5.04)
      alpha(j,()=>fechar(947,769,48,V))
    }
    return
  }
  if(nome==='bloquear'){
    mesa()
    const k=E(t,12.74,13.69)
    celular([0,0,5.1],.12,encerrarTela(k))
    foto({de:ponto([5,-89,198],[27,-139,237],u),para:[0,0,12],area:160,angulo:30,abertura:22,expo:.82,vinheta:.77,
      lampada:[-86,52,118],forca:10520})
    alpha(E(t,13.41,13.8),()=>rect(0,0,1920,1080,'#0b0d0f'))
    return
  }
  bancada()
  const p=E(t,6.23,9.64)
  celular([-116,18,5.1],.11)
  carta(33,27,1,-.06)
  por('Lapis',[179,32,.3],-.1)
  foto({de:ponto([-62,-155,267],[0,-31,501],p),para:[-9,0,9],area:285,angulo:32,norte:true,abertura:19-11*p})
  rodape()
  const k=E(t,8.97,9.7),v=E(t,9.7,12.03)
  alpha(k,()=>{
    const x=303
    const fim=335+1330*v
    linha(x,800,fim,800,V,6)
    for(let j=0;j<31;j++){
      const xx=x+43.9*j
      if(xx<fim)linha(xx,805,xx,j%5?816:829,'#ccdcad',2.5)
    }
    sinal(x,800,11,V)
    sinal(fim,800,11,V)
    mono('SEND',x,917,55,branco)
    tipo('A LIFETIME OF PRIVACY',1268,918,70,V,E(t,10.42,11.45))
  })
}
