// Cap. 5. O relógio de cada gesto acompanha as palavras de Chris.
// As barras representam probabilidades ideais. As setas representam amplitudes reais.
import {g,t as relogio,V,linha,circ,arco,alpha,mix,grupo,grad,brilho,sinal,tracos} from './pulso.mjs'
import {fotografar,por,projetar,pegar} from './lente.mjs'
import {ponto,bancada,branco,caixa,caminho} from './arte.mjs'
import {azul,laranja,cinza,noite,ease as E,lin as L,fundo,mono,tipo,seta,trilho,selo,tau} from './grafismos.mjs'
const fio='#73898c',base='#21363b',tinta='#101b1b',lat=['Zero','Um']

function chave({t,nome,u}){
  bancada();por('Chave')
  por('Papeis',[-273,78,1],.22);por('Lapis',[205,-12,.2],.09)
  const a=E(t,2.04,2.29)-E(t,4.42,4.7)+E(t,5.45,5.71)
  const rebote=k=>t>k?Math.sin((t-k)*29)*Math.exp(-13*(t-k))*.056:0
  const r=por('Haste',[0,0,62])
  r.rotation.z=.592*(1-2*a)-rebote(2.29)+rebote(4.7)-rebote(5.71)
  const lig=[1-E(a,.13,.5),E(a,.5,.87)]
  for(let i=0;i<2;i++){
    por(lat[i],[i*142-71,0,50])
    const mat=pegar(lat[i],'Lente'),k=lig[i]
    mat.color.setRGB(.02+k*.29,.037+k*.58,.046-k*.04)
    mat.emissive.setRGB(k*.38,k,.004*k);mat.emissiveIntensity=1.19
    mat.roughness=.23;mat.metalness=.29-.2*k
  }
  const foto=nome==='alavanca'
    ?{de:ponto([163,-260,159],[32,-285,238],u),para:[0,0,73],foco:ponto([-34,0,117],[0,0,71],u),abertura:21-11*u,angulo:28-2*u}
    :{de:ponto([-26,-213,368],[0,-188,333],u),para:[0,0,57],angulo:27.4,abertura:6}
  fotografar({area:250,vinheta:.6,expo:.86,ambiente:.68,direcao:[-.78,.31,1.27],chave:1.78,contorno:1.11,
    lampada:[-112,76,142],forca:8800,...foto})
  for(let i=0;i<2;i++){
    const [x,y]=projetar([i*142-71,0,52]),k=lig[i]
    brilho(x,y,195,V,k*.27)
    if(nome==='estavel'){
      const [a,b]=projetar([i*142-71,-43,49])
      circ(a,b,48,'#0a191df3',k>.6?V:fio,2.6)
      mono(String(i),a,b,62,k>.6?V:branco)
    }
  }
}
function h(x,y,k=1,ativo=1,s=1){
  alpha(k,()=>grupo(x,y,s*(.76+.24*k),0,()=>{
    brilho(0,0,129,azul,.16*ativo)
    caixa(g,-64,-58,128,128,10,'#071319')
    caixa(g,-64,-64,128,128,10,ativo?grad(-48,-64,12,64,'#b7ebf4',azul,'#61b6d3'):base,ativo?'#ddf7fe':fio,2.6)
    tipo('H',0,0,85,ativo?tinta:branco)
  }))
}
function medidor(x,y,k=1,q=0,s=1){
  alpha(k,()=>grupo(x,y,s*(.72+.28*k),0,()=>{
    caixa(g,-65,-57,130,126,11,'#070f12')
    caixa(g,-65,-63,130,126,11,noite,branco,3.6)
    arco(0,20,41,Math.PI,tau,branco,4.3)
    for(let i=0;i<=8;i++){
      const a=i*tau/16,b=45+(i%2?5:11)
      linha(45*Math.cos(a),20-45*Math.sin(a),b*Math.cos(a),20-b*Math.sin(a),cinza,2)
    }
    const a=.18+q*2.61
    linha(0,20,-51*Math.cos(a),20-51*Math.sin(a),V,6)
    circ(0,20,7,V)
  }))
}
function digito(i,x,y,r=62,c=branco){
  circ(x,y,r,noite,c,3.6)
  mono(String(i),x,y,r*1.23,c)
}
function par(x,y,z=.5,p=1,escala=1){
  grupo(x,y,escala,0,()=>{
    for(let i=0;i<2;i++){
      const v=i?1-z:z,cor=i?azul:V,b=(i-.5)*98
      mono(i+'',0,b,62,branco)
      caixa(g,55,b-22,329,44,4,'#091418','#597077',2)
      if(p*v>.001)caixa(g,55,b-22,329*v*p,44,4,cor)
      for(let j=1;j<10;j++)linha(55+32.9*j,b-22,55+32.9*j,b+22,'#12293177',2)
      mono(Math.round(v*100)+'%',583,b,59,cor,E(p,.24,.8),'right')
    }
  })
}
function umCircuito({t}){
  fundo(t)
  selo('IDEAL MODEL')
  const y=518,k=E(t,6.74,7.53),m=E(t,9.68,10.5),n=E(t,13.11,13.62),leu=E(t,13.75,14.13)
  const x=mix(940,280,E(t,7.92,8.83))
  const e=E(t,8.83,11.49),b=E(t,12.86,13.84)
  alpha(k,()=>{
    const fim=mix(x,794,e)+502*b
    linha(x,y,fim,y,fio,6)
    if(e>0&&leu<1)trilho([[x,y],[1334,y]],(fim-x)/Math.max(1,1334-x)+leu*.24,V,7,.31,13)
    digito(0,x,y,99-28*E(t,7.92,8.83),V)
    mono('START AT 0',x,758,44,branco,E(t,8.16,8.58))
    h(794,y,m,1,1.27)
    mono('H = HADAMARD',794,758,44,azul,E(t,11.25,11.84))
    medidor(1296,y,n,E(t,13.4,14.16),1.21)
    mono('MEASURE',1296,758,44,branco,n)
    alpha(leu,()=>{
      seta(1416,y,1537,y,cinza,4,leu,18)
      brilho(1653,y,180,V,.25)
      digito(1,1653,y,84,V)
    })
  })
}
function fila(y,j,k=1,seg=1,m=1,ativo=1){
  const x=236,b=1048,ss=j===2
  const fim=mix(x,b,k)
  linha(x,y,fim,y,fio,5)
  if(k>0&&k<1)trilho([[x,y],[b,y]],k,V,6,.24,11)
  digito(0,x,y,48,branco)
  h(449,y,E(k,.08,.25),ativo,.82)
  if(j>=1)h(857,y,seg,ativo,.82)
  if(ss)medidor(650,y,seg,m,.82)
  medidor(b,y,E(k,.85,1),m,.82)
}
function aposta({id,t}){
  fundo(t);selo('IDEAL MODEL')
  const revelar=id===18,tempo=revelar?14+t:t
  const dois=E(tempo,3.33,4.13),y=mix(526,345,dois),k=E(tempo,4.2,8)
  const convite=E(tempo,9.52,10.26)*(1-E(tempo,14,14.31))
  const reb=E(tempo,16.24,17.58)
  mono('IDEAL PROBABILITIES',1802,93,35,cinza,1,'right')
  alpha(1-.6*reb,()=>{
    tipo('ONE H',191,y-143,53,branco,1,'Grotesk','left')
    fila(y,0)
    par(1224,y,.5,E(tempo,.04,.74),.98)
  })
  alpha(dois,()=>{
    linha(192,538,1735,538,'#4a6064',2)
    const b=767
    tipo('TWO H GATES',191,b-143,53,branco,1,'Grotesk','left')
    fila(b,1,k,E(tempo,6.7,7.15),.24+.6*E(tempo,13.89,14.31))
    alpha(E(tempo,7.66,8.36)*(1-E(tempo,9.29,9.7)),()=>{
      tracos([11,14],0,()=>arco(650,b,72,0,tau,cinza,3))
      linha(592,b+53,707,b-56,laranja,5)
    })
    alpha(convite,()=>{
      mono('YOUR PREDICTION?',1498,b-137,39,V)
      for(const [j,x] of [1342,1658].entries()){
        caixa(g,x-144,b-68,288,136,12,'#152b2e','#c1d4ce',3)
        tipo(j?'100 / 0':'50 / 50',x,b,52,branco)
      }
      linha(1198,b+111,1799,b+111,'#334c50',5)
      linha(1198,b+111,1198+601*(1-L(tempo,11.45,14)),b+111,V,5)
    })
    if(revelar)alpha(E(t,0,.32),()=>par(1224,b,1,E(t,.05,.76),.98))
  })
}
function amplitude({t}){
  fundo(t);selo('IDEAL MODEL')
  const rec=E(t,3.73,5.34)
  const fim=E(t,14.97,16)
  const x=mix(449,373,rec)-262*fim,y=mix(767,540,rec)
  const abrir=E(t,5.73,7.68)
  const inicio=x-213
  alpha(1-fim,()=>{
    linha(inicio,y,x+mix(600,258,rec),y,fio,5)
    digito(0,inicio,y,48,branco)
    h(x,y,1,1,.82+.25*rec)
    alpha(1-E(t,4.02,4.77),()=>{
      h(x+408,y,1,1,.82)
      medidor(x+599,y,1,.83,.82)
      par(x+775,y,1,1,.98)
    })
    if(rec<1)trilho([[x+600,y],[x+125,y]],rec,azul,6,.35,16)
    tipo('SUPERPOSITION',960,206,68,branco,E(t,6.41,6.92)*(1-E(t,9.54,10.23)))
    tipo('AMPLITUDES',960,206,68,V,E(t,10.23,10.86))
  })
  for(let i=0;i<2;i++){
    const b=mix(540+(i-.5)*324,344+376*i,fim)
    const a=mix(899,199,fim)
    const col=i?azul:V
    alpha(abrir,()=>{
      alpha(1-fim,()=>{
        const caminho0=[[x+128,y],[x+229,y],[x+347,b],[a,b]]
        caminho(g,caminho0,cinza,4,abrir)
        if(abrir<1)trilho(caminho0,abrir,col,6,.28,12)
      })
      alpha(E(t,6.39,7.27),()=>digito(i,a,b,56-7*fim,col))
      const span=E(t,8.36+i*.19,9.19+i*.23)
      const e=E(t,12.34+i*.21,13.37+i*.26)
      const iz=a+mix(158,96,fim),len=mix(461,218,fim)
      alpha(span,()=>{
        linhaBase(iz,b,len*(1.2-.09*fim))
        if(e<1)sinal(iz+e*len,b,10,col)
        seta(iz,b,iz+len,b,col,13,e,32)
        brilho(iz+len,b,88,col,.39*E(t,14.02+i*.21,14.53+i*.26)*(1-fim))
      })
    })
  }
}
function linhaBase(x,y,l){
  linha(x,y,x+l,y,'#537173',2)
  linha(x,y-30,x,y+30,'#a9bab7',4)
  for(let j=1;j<10;j++)linha(x+l*j/10,y-7,x+l*j/10,y+7,fio,2.5)
}

function interferencia({t}){
  fundo(t)
  selo('IDEAL MODEL')
  const foco=E(t,4.52,5.62)*(1-E(t,9.29,10.09))
  const rev=E(t,8.28,9.13)
  const fim=E(t,15.19,15.78)
  tipo('SECOND H',950,135,62,branco,E(t,.02,.46)*(1-E(t,4.61,5.23)))
  alpha(E(t,5.23,5.84)*(1-E(t,9.31,9.99)),()=>{
    tipo('1 TO 1',953-146*rev,135,65,laranja)
    tipo('REVERSE',1082,135,65,branco,rev)
  })
  tipo('INTERFERENCE',960,135,74,V,fim)
  const cx=850,gate=E(t,.08,.64)
  alpha(gate,()=>{
    caixa(g,cx-248,238,496,590,28,'#162d34','#456064',3)
    h(cx,240,1,1,.66)
  })
  for(let j=0;j<2;j++){
    const cor=j?azul:V,y=344+j*376
    alpha(1-(j?0:foco*.83),()=>{
      digito(j,199,y,49,cor)
      linhaBase(295,y,242)
      seta(295,y,513,y,cor,13,1,32)
    })
  }
  // Após a segunda porta, as quatro contribuições têm módulo 1/2.
  for(let j=0;j<2;j++)for(let i=0;i<2;i++){
    const ultimo=i===1&&j===1
    const y=344+j*376,b=344+i*376
    const cor=ultimo&&foco>.25?laranja:j?azul:V
    const somar=i?E(t,10.53,11.91):E(t,13.36,14.35)
    const sumir=i?E(t,11.88,12.53):0
    const unir=i?0:E(t,14.37,14.97)
    const ponta=158
    const d=1.02+.63*j+.29*i
    const p=L(t,d,d+1.62)
    const v=b+(j-.5)*128
    const pontos=Array.from({length:65},(_,k)=>[553+605*k/64,mix(y,v,E(k,2,62))])
    alpha((1-(ultimo?0:foco*.82))*(1-.56*somar),()=>{
      caminho(g,pontos,noite,15,p)
      caminho(g,pontos,cor,ultimo&&foco>.6?9:4.5,p)
      if(p>0&&p<1)trilho(pontos,p,cor,6,.23,10)
      if(ultimo&&foco>0)trilho(pontos,L(t,5.68,6.99)*1.24,branco,6,.28,12)
    })
    const a=E(t,d+1.43,d+1.9)
    const xc=1210+(j&&!i?ponta*somar:0)+ponta/2
    const yc=mix(v,b,somar)+(i?(j===1?13:-13)*somar:0)
    alpha(a*(1-sumir)*(1-unir)*(1-(ultimo?0:foco*.82)),()=>{
      grupo(xc,yc,1,ultimo?-Math.PI*rev:0,()=>{
        seta(-ponta/2,0,ponta/2,0,cor,11,a,23)
      })
    })
    if(j===1){
      if(i){
        alpha(sumir,()=>{
          circ(1210,b,12,branco)
          linha(1224,b,1494,b,'#9caba6',2.5)
          mono('CANCEL',1362,b+62,38,branco)
        })
      }else alpha(unir,()=>{
        seta(1210,b,1210+ponta*2,b,V,13,1,26)
        mono('ADD',1362,b+62,38,V)
      })
      alpha(E(t,3.05,3.89)*(1-foco*.48),()=>digito(i,1612,b,47,i?azul:V))
      mono(i?'0%':'100%',1831,b,54,i?azul:V,fim,'right')
    }
  }
}
function comparar(t){
  const entrada=E(t,11.32,11.99)
  selo('IDEAL MODEL',entrada)
  const nomes=['ONE H','TWO H GATES','H, MEASURE, H']
  for(let i=0;i<3;i++){
    const y=287+255*i
    const k=E(t,11.6+.18*i,12.53+.17*i)
    alpha(k,()=>{
      const ligar=E(t,13.01+.52*i,13.62+.52*i)
      grupo(0,(1-k)*48,1,0,()=>{
        if(i>0)linha(143,y-126,1783,y-126,'#69838877',2)
        tipo(nomes[i],190,y-81,38,branco,1,'Grotesk','left')
        fila(y+19,i,1,1,i===1?.2:.83)
        if(ligar>0&&ligar<1)trilho([[245,y+19],[1048,y+19]],ligar,V,6,.14,12)
        par(1211,y,i===1?1:.5,k,.98)
      })
    })
  }
}
function atomos(u){
  por('Sala');por('BancadaOptica');por('Vacuo')
  for(let i=0;i<4;i++){
    const pt=[i*42-63,0,181]
    por('Atomo'+i,pt)
    por('Feixe'+i,pt).traverse(o=>{
      if(!o.isMesh)return
      o.material.uniforms.a.value=.86
      o.material.uniforms.fase.value=relogio*4
    })
  }
  fotografar({de:ponto([0,-283,187],[48,-239,211],u),para:[0,0,181],foco:[0,0,181],angulo:24.2,abertura:12,
    area:205,contorno:1.63,ambiente:.19,expo:.61,chave:.39,vinheta:.59,halo:.13,lampada:[21,-98,202],cor:0x85dbff,forca:1920})
  for(let i=0;i<4;i++){
    const [x,y]=projetar([42*i-63,0,181])
    brilho(x,y,109,V,.32)
    brilho(x,y,33,branco,.42)
  }
}
function medir({u,t,nome}){
  if(nome==='retornoAtomos'){
    atomos(u)
    alpha(1-E(t,15.9,16.76),()=>{fundo(t);comparar(t)})
    return
  }
  fundo(t)
  if(t>=11.9){comparar(t);return}
  selo('IDEAL MODEL')
  const a=E(t,.23,1.28),b=E(t,4.57,5.94)
  const descartar=E(t,3.18,4.3)
  const k=E(t,7.76,9.47)
  const fim=E(t,11.56,12.2)
  alpha(1-fim,()=>{
    tipo('MEASURE HALFWAY',960,187,64,branco,a)
    const xm=819-206*b
    const x=315-139*b
    linha(x,532,xm,532,fio,5)
    digito(0,x,532,51)
    h(x+229,532)
    for(let i=0;i<2;i++){
      if(i===1&&!b)continue
      const y=532+(i-.5)*452*b,cor=i?azul:V
      const pts=[[xm,532],[xm+84,532],[xm+175,y],[1464-265*b,y]]
      caminho(g,pts,fio,5)
      if(b>0&&b<1)trilho(pts,.42*b,cor,5,.15,11)
      if(k>0&&k<1)trilho([[854,y],[1240,y]],k,cor,7,.19,12)
      alpha(E(t,5.33+i*.53,6.09+i*.53),()=>digito(i,839,y,48,cor))
      h(1172-146*b,y,1,1,1-.23*b)
      medidor(1464-265*b,y,1,E(t,9.32,10.27),1-.33*b)
      alpha(E(t,9.67,10.3),()=>par(1323,y,.5,E(t,9.67,10.46),.79))
    }
    if(a>0&&a<1)tracos([4,11],0,()=>linha(xm,532-199*(1-a),xm,532,cinza,3))
    medidor(xm,532-199*(1-a),a,E(t,1.2,2.47),1.12)
    alpha(E(t,1.85,2.43)*(1-descartar),()=>{
      tracos([8,12],0,()=>linha(xm,636,xm,734+69*descartar,cinza,3))
      digito(1,xm,802+150*descartar,53,azul)
    })
  })
}
export function ondas(d){
  if(d.id===16)return d.t<7.1?chave(d):umCircuito(d)
  if(d.id===17||d.id===18&&d.t<3.7)return aposta(d)
  if(d.id===18)return amplitude(d)
  if(d.id===19)return interferencia(d)
  medir(d)
}
