import {g,t,grupo,alpha,rect,circ,linha,curva,grad,brilho,PI,sin,cos,mix,V,W,B,lim,tracos,mais} from './pulso.mjs'
import {e,vai,sai,pulso,cx,prata,gelo,frio,cobre,aco,verde,sombra,mono,sprint,mira,seta,faixa,
        titulo,impacto,ligar,trajetoria} from './arte.mjs'
import {X,Y,centro,alvo,giro,conjunto,inicio,fim,aberto,nivelPino,eixoBobina} from './mecanica.mjs'
import {filmar} from './modelo.mjs'

function motor(){
  const k=e(26.033,27.334),tira=e(26.54,27.64),volta=e(28.51,29.86)
  const coluna=vai(26.37,30.41,4,32)
  const x=X(coluna)
  const w=Math.exp(mix(Math.log(1168),Math.log(137),tira-.61*volta))
  const a=[mix(centro[0],x+35,tira),mix(-11,-104,tira)+74*volta,mix(0,-94,tira)+54*volta]
  const p=filmar({alvo:a,largura:w,lente:1.95,ang:PI*k-.244*tira+.346*volta,
    alto:.22+.16*sin(k*PI)-.36*tira+.31*volta,roll:-.07*cos(k*PI)-.125*volta,
    y:713-11*volta,painel:{base:.76},carreta:{x}})
  const [mx,my]=p(x+35,Y(5)-88,-111)
  alpha(e(27.14,27.48)*(1-e(28.62,29)),()=>{
    ligar('1 MOTOR',[mx-29,my-12],269,363,V,38)
    const a=32+6*pulso(27.59)
    for(const j of [-1,1]){
      grupo(mx,my,1,PI*j/2,()=>{
        const arco=new Path2D()
        arco.arc(0,0,105+a,-.38,.47)
        g.strokeStyle=V;g.lineWidth=4.7;g.stroke(arco)
        seta(.93*(105+a),.383*(105+a),.818*(105+a),.602*(105+a),V,4,15)
      })
    }
  })
  alpha(e(28.89,29.19),()=>{
    const [ax,ay]=p(x+38,59,-52)
    ligar('CARRIAGE',[ax,ay],762,370,gelo,33)
    seta(cx+166,1062,cx-124-41*e(29,30),1062,V,5,18)
  })
}
function banco(){
  const k=sai(30.033,31.32), a=e(31.55,32.61),b=e(33.18,34.02)
  const seletor=e(35.85,36.56),zoome=e(36.61,37.94)
  const abertura=(.73*k+.09*a)*(1-.64*b)*(1-zoome)
  const z=-aberto-nivelPino-abertura*14
  const acionar=r=>pulso(33.48+(r-1)*.177,.135)
  const p=filmar({alvo:[37+7*k-12*zoome,Y(5)*(1-zoome),-24-abertura*9+12*zoome],x:514-89*b,
    largura:(214+26*k-7*b)*(1-zoome)+82*zoome,ang:2.55+.4*a-.43*zoome,
    alto:.139-.134*k+.21*zoome,roll:.074*(1-k)+.03*zoome,lente:2.89,
    painel:null,carreta:{x:0,abertura,mostrarChassi:k<.45,corpo:k<.36,pulsos:acionar,seleciona:seletor}})
  for(let i=1;i<=9;i++){
    const [x,y]=p(24.5+eixoBobina,Y(i)*(1+abertura*.24),z)
    const s=acionar(i)
    const [px,py]=p(conjunto(0,s).pino,Y(i)*(1+abertura*.24),z)
    const l=39+6*s
    alpha(e(30.1+i*.14,30.42+i*.14)*(1-zoome),()=>{
      alpha((i===4?1:1-.8*seletor),()=>{
        const cor=i===4&&seletor>.03?V:mixCor(s)
        const h=lim((t-30.1-i*.14)/.32)
        linha(x-114,y,x-114-(34+16*s)*h,y,cor,2.4)
        circ(x-125-(34+16*s)*h,y,4.9+s*2,cor)
        seta(px+13,py,px+13+l*s,py,V,3,12)
        const fim=Math.max(px+130,853)
        alpha(b*(1-.77*seletor),()=>{
          linha(px+155,py,fim,py,cor,1.8)
          circ(fim,py,5,cor)
        })
      })
    })
    if(i===4)alpha(seletor,()=>{
      const w=62+40*zoome
      mira(px-18,py,w+40,w*.8,V,15+11*zoome)
      if(zoome>.37)brilho(px-6,py,66,V,.13)
    })
  }
  const tag=seletor>.4?'ROW 4':b>.44?'1 PIN PER ROW':'9 SOLENOIDS'
  faixa(tag,cx,292,seletor>.4?V:gelo,33)
}
const mixCor=x=>x>.22?V:prata
function colunas(p,col,cor=V,linha4=1,alto=1){
  const [x,y]=p(X(col)+1.44,0,alvo[2])
  const [a]=p(X(col-1)+1.44,0,alvo[2])
  const w=Math.abs(x-a)
  const l=Math.min(y+236,1072),u=Math.max(421,y-215)
  alpha(linha4,()=>{
    rect(0,y-.45*w,1080,.9*w,cor+'17')
    for(const s of [-1,1]){
      const fim=x+s*w*.64
      tracos([9,11],s*t*53,()=>linha(fim,y,s<0?30:977,y,cor,3))
      seta(fim+s*56,y,fim,y,cor,3.3,14.3)
    }
  })
  alpha(alto,()=>{
    rect(x-.47*w,u,.94*w,l-u,cor+'15')
    for(const s of [-1,1]){
      const b=y+s*w*.67
      const sy=s<0?u:l
      linha(x,sy,x,b,cor,2.6)
      seta(x,b+s*46,x,b,cor,4,18)
    }
    mira(x,y,w*.96,w*.96,W,Math.min(28,w*.28),4)
  })
  return [x,y,w]
}
function viagem(){
  const zoom=e(39.17,40.32)
  const a=e(37.933,40.57)
  const coluna=2+30*a
  const largura=Math.exp(mix(Math.log(1141),Math.log(175),zoom))
  const p=filmar({alvo:[mix(centro[0],X(33),zoom),mix(centro[1],Y(5),zoom),7*zoom],
      largura,alto:.068*(1-zoom),ang:-.11*(1-zoom),y:727,lente:3.14,
      painel:{detalhe:1,trilho:false,faixa:1-.76*zoom},carreta:{x:X(coluna)}})
  const [x,y]=p(X(coluna)+1.44,0,7.78)
  const [sx]=p(X(coluna+1)+1.44,0,7.78)
  const w=sx-x
  const k=1-e(39.25,39.96)
  alpha(k,()=>{
    const [a,b]=p(X(1),0,7.78),[c]=p(X(50),0,7.78)
    rect(a-w*.44,b-9,c-a+w*.88,18,V+'42')
    linha(a,b-11,c,b-11,V,2.15)
    linha(a,b+11,c,b+11,V,2.15)
    rect(x-w*.55,y-65,w*1.1,161,'#0C171DEB',W,2.23,4)
    for(let r=1;r<=9;r++){
      const [u,v]=p(X(coluna)+1.44,Y(r),7.78)
      circ(u,v,r===4?9.3:5.5,r===4?V:aco,r===4?W:prata,1.67)
    }
    seta(x,502,x,y-98,W,4.3,17)
    titulo('ROW 4',363,39,V)
    seta(a,928,c,928,prata,3.3,16)
    mono('50 COLUMNS',cx,1010,43,gelo)
  })
  alpha(1-k,()=>{
    const [x,y,l]=colunas(p,coluna,frio,1,1)
    const [u,v]=p(...alvo)
    mira(u,v,l*.95,l*.95,W,l*.16,3)
    faixa('ROW 4',cx,329,V)
  })
}
function teste(){
  const errou=t<43.967
  const errado=e(41.3,42.26)
  const volta=e(43.28,43.967)
  const z=e(44.93,46.78),alinha=e(44.88,45.59)
  const coluna=errou?32+4*(errado-volta):32+3*z
  const estado=errou?e(42.16,42.48)*(1-e(43.32,43.59)):0
  const c=errou?cobre:V
  const p=filmar({alvo:[X(33.1)+4*z,Y(5)*(1-z),7.5],largura:175-57*z,alto:.04,
    y:727,lente:3.14,painel:{detalhe:1,trilho:false,erro:estado,faixa:.22*z}})
  const [x,y,l]=colunas(p,coluna,c,errou?1:.22+.78*alinha,errou?1:.23+.77*z)
  const [u,v]=p(...alvo)
  if(errou){
    mira(u,v,l*.91,l*.91,W,l*.2,3)
    alpha(1-volta,()=>{
      faixa('TOO LATE',cx-196,330,cobre,35)
      alpha(e(41.78,42.15),()=>faixa('COLUMN 36',cx+173,330,W,35))
      const k=sai(42.42,42.64)
      if(k>0){
        const r=k*23
        const xx=x+.68*l,yy=y-.74*l
        circ(xx,yy,r*1.47,sombra)
        for(const j of [-1,1])linha(xx-r,yy+j*r,xx+r,yy-j*r,cobre,8)
        impacto(x,y,42.31,l*.78,cobre)
      }
    })
  }else{
    alpha(1-z,()=>mira(u,v,l*.91,l*.91,W,l*.2,3))
    faixa('ROW 4',cx-171*alinha,331,V,35)
    alpha(alinha,()=>faixa('COLUMN 35',cx+149,331,gelo,35))
    alpha(e(46.51,46.99),()=>mira(x,y,l+21,l+21,V,39,5))
  }
}

export function demonstrar(){
  if(t<30.033)motor()
  else if(t<37.933)banco()
  else if(t<41.3)viagem()
  else if(t<47.4)teste()
  else if(t<58.3)engate()
  else saida()
}

function engate(){
  // Percurso expandido no tempo. A estreita ponta entra na cunha antes de o carro arrastá-la.
  const ativa=e(47.44,48.78)-e(54.88,55.55)
  const dx=-9+3.4*e(47.4,48.83)+(5.6+inicio)*e(48.83,50.16)
       +(fim-inicio)*e(51.73,54.36)+2.1*e(54.33,55.61)+13.3*e(55.6,58.3)
  const {pino,pivo,mola,comprimento,gancho}=conjunto(dx,ativa)
  const ypin=-aberto-nivelPino,alvoPino=[pino+3.5,0,ypin],centroMola=[mola+comprimento*.5,0,ypin]
  const carga=pulso(47.62,.24)
  const abre=e(47.67,48.97),det=e(49.28,50.41),gira=e(51.72,54.29)
  const voltar=e(54.45,55.11),passa=e(56.07,56.79),termina=e(56.93,58.24)
  const reduz=det-gira*.54
  const w=42+44*abre-56*reduz+17*voltar-32*passa
  const meio=mix(mix(pino+11,dx+29.7,abre),dx+3,det)+4*gira
  const x=meio+(centroMola[0]-meio-7)*voltar+(17-centroMola[0]+7)*passa
  const z=mix(ypin+1,-13.54,abre)+7.82*det-3*gira-17.43*voltar+23.4*passa
  const tilt=1.22+.268*abre-.306*det-.208*gira+.155*voltar-.13*passa-.397*termina
  const painel={linha:8,girar:giro(dx),detalhe:1,foco:1,livre:1}
  const p=filmar({alvo:[x,0,z],largura:w,y:702,alto:tilt,
    roll:-.129*(1-abre)+.064*det-.123*gira+.109*voltar,
    ang:.12*(1-abre)-.033*abre+.08*gira-.16*termina,lente:2.67,
    painel,carreta:{x:dx,pulso:ativa,soUm:true,corpo:false,mola:voltar-passa}})
  const [a,b]=p(pivo+eixoBobina,4.77,ypin)
  if(carga>.002){
    brilho(a,b,219,V,carga*.37)
    impacto(a,b,47.43,132,V)
  }
  alpha(1-e(54.32,54.6),()=>faixa('SLOW MOTION',cx,300,gelo,30))
  alpha(e(47.85,48.14)*(1-e(49.11,49.49)),()=>{
    const pt=p(...alvoPino)
    ligar('PIN',pt,256,421,V,37)
    const [px,py]=pt
    seta(px+65,py-56,px-28,py-56,V,5,15)
  })
  alpha(e(48.37,48.61)*(1-e(49.31,49.6)),()=>{
    ligar('LEVER',p(pivo-12,1.6,-aberto+1.53),744,1006,W,35)
  })
  alpha(e(49.76,50.23)*(1-e(51.6,52.08)),()=>{
    const [x,y]=p(-2.94,3.45,-6.28)
    ligar('NOTCH',[x,y],754,397,V,36)
    const r=67+15*pulso(50.36,.135)
    mira(x,y,r*1.56,r*1.73,V,r*.36)
    impacto(x,y,50.16,60,gelo)
  })
  alpha(e(51.97,52.33)*(1-e(53.54,53.92)),()=>{
    const [x,y]=p(0,6.3,0)
    const r=94
    grupo(x,y,1,0,()=>{
      const ang=-.36*PI+1.13*gira
      const path=new Path2D()
      path.arc(0,0,r,ang-1.21,ang)
      g.lineWidth=5.7;g.strokeStyle=V;g.stroke(path)
      seta(r*cos(ang-.1),r*sin(ang-.1),r*cos(ang+.18),r*sin(ang+.18),V,5.7,17)
    })
  })
  alpha(e(54.66,55.05)*(1-e(56.03,56.34)),()=>{
    const [x,y]=p(centroMola[0],2.8,ypin)
    ligar('SPRING',[x,y],337,401,V,35)
    for(const i of [-1,1])seta(x+i*10,y+87,x+i*118,y+87,V,4,16)
  })
  alpha(e(56.34,56.75),()=>{
    const [x,y]=p(17,5.1,0)
    const [a,b]=p(...gancho)
    const [u,v]=p(18.44,0,7.78)
    faixa('COLUMN 36',cx,315,W,35)
    mira(u,v,265,135,W,25,4)
    const j=e(56.72,57.01)*(1-e(57.74,58.05))
    alpha(j,()=>{
      tracos([8,10],-49*t,()=>linha(a-155,b-55,a+122,b-55,V,3.3))
      seta(a+96,b-55,a+150,b-55,V,4,14)
    })
  })
}
function saida(){
  const aproxima=e(58.30,59.49),mostra=e(60.43,61.81),fim=e(61.62,63.77)
  const afasta=e(61.28,62.11)
  const x=mix(X(34.75),X(32.11),aproxima)
  const p=filmar({alvo:[mix(x,centro[0],mostra),mix(Y(5)*aproxima,centro[1],mostra),7*(1-mostra)],
    y:704+22*mostra,largura:Math.exp(mix(Math.log(98+75*aproxima),Math.log(1108-44*fim),mostra)),
    ang:-.055-.092*fim,alto:.083+.115*fim,roll:-.048*fim,
    painel:{girar:1,detalhe:1,trilho:false},carreta:{x:X(36+14*fim)}})
  const k=e(59.43,59.96)
  alpha(1-e(60.67,61.52),()=>{
    const [x,y,w]=colunas(p,35,V,1,k)
    faixa('ROW 4',cx-171*k,331,V,35)
    alpha(k,()=>faixa('COLUMN 35',cx+149,331,W,35))
    brilho(x,y,1.03*w,V,.27*pulso(60.38,.22))
  })
  alpha(afasta,()=>{
    const [a,b]=p(...alvo)
    const [u,v]=p(X(50-14*(1-fim)),0,7.78)
    for(let i=1;i<=9;i++){
      const [x,y]=p(X(36+14*fim),Y(i),7.78)
      alpha((1-e(63.32,63.68))*.89,()=>circ(x,y,5.41,i===4?V:W,B,1.72))
    }
    grupo(cx,453+14*(1-fim),.89+.11*sai(61.6,62.24),-.048,()=>{
      sprint('GATE',-123,2,308,102,W)
      sprint('18',178,0,245,134,V)
    })
    alpha(e(62.12,62.36),()=>{
      linha(a,b+31,a,b+128,prata,2.5)
      circ(a,b+31,5.6,V)
      mira(a,b,36,36,W,9,2.35)
      linha(a,b+128,cx+27,b+128,prata,2.5)
      circ(cx+27,b+128,4.7,V)
    })
  })
}
