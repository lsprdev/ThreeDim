// A arte é original e a tipografia vem do kit Volt. Todos os tempos em quadros.
import {g,f,t,V,W,S,B,K,G,A,tau,PI,sin,cos,abs,min,max,mix,u,lim,suavizar,sair,salto,toque,
  grupo,alpha,rect,linha,mais,arco,circ,curva,disco,janela,tracos,grad,radial,brilho,sinal,
  escala,parafuso,texto,letreiro,logo,grafite,marcaCanal} from './pulso.mjs'

const x=510
const gelo='#D6DADC', aro='#333A40', leve='#818A92', corte='#101315'
function base(op){
  grafite(x,759)
  for(const a of [88,932])for(const b of [310,1530])mais(a,b,8,A,2)
  logo(161.5,210,139)
  // A pequena forma de onda permanece no lugar da assinatura da cena principal.
  const k=toque(op.marcas.assinar,4)+toque(9,3)
  for(let i=0;i<17;i++){
    const h=2+(12+5*k)*sin(i*PI/16)**2*(.53+.47*cos(i*1.85-t*18))
    linha(756+9*i,210-h,756+9*i,210+h,i%5?S:V,3.7)
  }
  for(const a of [88,932])for(let j=-4;j<=4;j++){
    const y=736+38*j,w=j?4:10
    linha(a-w,y,a+w,y,j?A:S,1.8)
  }
}
function assinatura(m){
  const acende=toque(m.assinar,3.6)
  const passa=suavizar(m.convite-3,m.assinar+7)
  const y=1460
  const a=164,b=856
  const w=b-a
  // O identificador fica grande e legível durante os 66 quadros.
  grupo(x,y,1+.02*acende,0,()=>{
    texto(marcaCanal,0,0,52,W,'Grotesk',700)
  })
  for(const lado of [-1,1]){
    linha(x+316*lado,y,x+376*lado,y,A,2)
    sinal(x+317*lado,y,4.8+1.7*acende)
  }
  linha(a,y+53,b,y+53,'#383E40',2)
  const xx=a+w*passa
  if(passa>0)linha(a,y+53,xx,y+53,V,3.2)
  sinal(xx,y+53,5+2.2*acende)
}
function tipo(str,xx,yy,w,h,cor,eco=0){
  if(eco>0)for(let j=3;j>0;j--){
    alpha(.36*eco/j,()=>letreiro(str,xx-j*3,yy+j*11,w,h,S,2.8))
  }
  letreiro(str,xx,yy,w,h,cor)
}
// As duas linhas reagem à mesma batida que aciona o mecanismo.
function dupla(op,larguras){
  const [a,b]=op.frases
  const troca=op.legendagem[1][0]
  const entrada=f>=troca
  const etapa=entrada?op.marcas.assinar:(op.marcas.foco??op.marcas.clique)
  const sobe=entrada?sair(troca,troca+7):1-suavizar(troca-5,troca+1)
  const impacto=toque(etapa,3.4)
  const [linha1,linha2]=entrada?b.split(' '):[a.slice(0,a.lastIndexOf(' ')),a.slice(a.lastIndexOf(' ')+1)]
  const [w,h,w2,h2]=larguras[+entrada]
  const s=entrada?1: -1
  const dy=(1-sobe)*s*62
  grupo(x,1214,1,-.047,()=>{
    alpha(.23+.77*sobe,()=>{
      const osc=1+.035*impacto
      tipo(linha1,55*(1-sobe),-100+dy,w,h*(.72+.28*sobe),gelo)
      tipo(linha2,-43*(1-sobe),45+dy,w2*osc,h2*osc*(.62+.38*sobe),W,.62+impacto)
      const ini=entrada?troca+2:0
      const k=sair(ini,ini+10)
      for(const lado of [-1,1]){
        const q=lado*(w/2+47)
        if(abs(q)<396){
          linha(q,-100+dy,q+lado*29*k,-100+dy,V,4.3)
          if(entrada)linha(q+lado*14.5*k,-100+dy-14*k,q+lado*14.5*k,-100+dy+14*k,V,4.3)
        }
      }
    })
  })
}


// 01 · O diafragma interrompe a pergunta para revelar a marca no foco.
function lente(op){
  const m=op.marcas
  const a=suavizar(0,m.foco), b=suavizar(m.foco,26)
  const obt=suavizar(m.obturador-5,m.obturador)-suavizar(m.obturador+1,m.convite+4)
  const giro=-.55+.51*a+.14*b+.35*suavizar(26,39)
  const foco=1+.04*toque(m.foco,3)+.028*toque(m.assinar,4)
  const r=302
  const fechado=f>=m.obturador
  const sub=salto(0,10)
  grupo(x,698+16*(1-sub),(.92+.08*sub)*foco+.045*obt,0,()=>{
    for(let j=0;j<2;j++){
      const k=(t*.76+j*.5)%1
      alpha(.48*(1-k),()=>circ(0,0,306+84*k,null,leve,2))
    }
    // Barril externo e referências de enquadramento.
    for(let j=0;j<4;j++){
      const v=285-25*a+12*sin(3*t)+38*obt
      grupo(0,0,1,PI/2*j,()=>{
        curva(`M${-v} ${69-v}v-69h69`,null,W,4)
        linha(-v+3,-v+14,-v+3,-v+47,V,4.8)
      })
    }
    circ(0,0,r,grad(-271,-225,202,226,'#383F47','#171B1E','#4C555D',K),W,4)
    circ(0,0,292,K,leve,3)
    grupo(0,0,1,giro,()=>{
      escala(285,132,11,gelo,19)
      for(let i=0;i<3;i++){
        const ang=PI*.67*i
        arco(0,0,296,ang-.26,ang+.21,V,4)
        grupo(0,0,1,ang,()=>parafuso(0,-252,7,.23+ang))
      }
    })
    circ(0,0,238,G,S,2)
    circ(0,0,230,K,A,2)
    circ(0,0,220,radial(-75,-131,310,'#46545A','#172025','#090C0F','#192127'),gelo,2.5)
    // O vidro tem arcos de reflexão diferentes do aro mecânico.
    disco(0,0,218,()=>{
      for(let i=0;i<7;i++)circ(0,0,75+23*i,null,'#A4C0CA19',2)
      if(!fechado){
        grupo(0,0,1+.085*toque(m.foco,3),-.13*(1-a),()=>{
          const slip=24*(1-a)
          alpha(.28,()=>letreiro('?',-slip,slip,154,196,V,3))
          letreiro('?',0,0,154,196,W)
          const l=mix(-153,155,suavizar(2,22))
          janela(-146,l-14,292,28,()=>letreiro('?',0,0,154,196,V))
          alpha(sin(PI*u(2,22)),()=>{
            linha(-184,l,184,l,V,2)
            sinal(156,l,6)
          })
        })
      }else{
        const k=salto(32,45)
        logo(0,0,253+50*k,'branco')
        alpha(k,()=>{
          linha(-98,73,-98+196*k,73,V,3.5)
          sinal(-98+196*k,73,6)
        })
      }
      // Oito lâminas em leque. Os vértices internos fecham a abertura.
      grupo(0,0,1,.48*obt+.24*giro,()=>{
        const ri=177*(1-obt)
        for(let i=0;i<8;i++)grupo(0,0,1,i*PI/4,()=>{
          const d=`M${ri} 0 L${ri*.707} ${ri*.707} L-32 309 L196 241 Z`
          curva(d,grad(ri,0,-55,228,i%2?'#525A61':'#3B4248','#1A1F22',K),leve,2.2)
          if(ri>8)linha(ri,0,ri*.707,ri*.707,'#98A2A9',2.3)
        })
      })
      arco(0,0,205,-2.96,-2.2,'#FFFFFF73',6)
      arco(0,0,205,.25,1.04,'#BFCBD25A',2.6)
      const xx=-311+632*((t*.72+.18)%1)
      rect(xx-93,-230,186,460,grad(xx-93,0,xx+93,0,'#FFFFFF00','#FFFFFF0D','#FFFFFF00'))
    })
    for(let j=0;j<4;j++){
      const ang=PI*.5*j
      arco(0,0,247,ang+.085,ang+1.32,A,1.8)
    }
    curva('M-10 -324L0 -309L10 -324Z',V)
    arco(0,0,313,-1.54,-1.54+min(1,f/65)*tau*.96,V,3.6)
  })
  dupla(op,[[405,87,781,150],[601,88,702,155]])
}

// 02 · Corte de uma tecla. A mola encurta, a lâmina encosta e a trilha acende.
function mola(cima,baixo){
  const volta=(baixo-cima)/5.5
  for(const frente of [false,true]){
    if(frente){
      rect(-38,cima+2,76,baixo-cima,grad(-38,0,38,0,K,A,'#252B31',K),S,2,9)
      linha(-17,cima+8,-17,baixo-6,'#DBE3E36C',3)
    }
    const p=new Path2D()
    for(let j=0;j<6;j++){
      for(let i=0;i<=32;i++){
        const k=(i/32+(frente?0:1))*.5
        const y=cima+(j+k)*volta
        if(y>baixo)break
        const xx=-68*cos(tau*k)
        if(i)p.lineTo(xx,y)
        else p.moveTo(xx,y)
      }
    }
    curva(p,null,B,14)
    curva(p,null,frente?grad(-70,0,70,0,A,S,W,A,gelo):'#4D575C',9)
  }
}
function tecla(op){
  const m=op.marcas
  const prensa=n=>suavizar(n-5,n)-suavizar(n+2,n+7)+.068*toque(n+10,1.8)
  const v=prensa(m.clique)+prensa(m.assinar)+.13*toque(12,3)
  const desce=v*87
  const b=toque(m.clique,2.9)+toque(m.assinar,3.1)
  const acende=max(suavizar(m.clique-1,m.clique+1)-suavizar(m.soltar,m.soltar+5),suavizar(m.assinar-1,m.assinar+1))
  const sai=1-sair(0,11)
  grupo(x,667+23*sai,1-.097*sai+.026*b,-.067*sai,()=>{
    for(const lado of [-1,1])grupo(0,0,lado,0,()=>{
      for(let j=0;j<3;j++){
        const yy=155+38*j
        const p=`M244 ${yy} h${76+21*j} l48 -48 v${-79-j*55}`
        curva(p,null,'#566067',3.4)
        const ini=f<m.assinar?m.clique:m.assinar
        const k=u(ini,ini+7)
        const l=76+21*j+68+79+j*55
        const c=320+21*j+48
        const y=yy-127-j*55
        const ligado=1-suavizar(m.clique+9,m.assinar)+suavizar(m.assinar-1,m.assinar+2)
        if(k>0)alpha(ligado,()=>tracos([l*k,l],0,()=>curva(p,null,V,4)))
        circ(c,y,10,B,A,3)
        if(k===1)alpha(ligado,()=>{circ(c,y,10,B,V,3);sinal(c,y,4)})
      }
    },1)
    // Suporte e carcaça translúcida do mecanismo.
    rect(-307,256,614,65,grad(0,256,0,324,'#475057','#23292D',B),S,3.5,15)
    for(let j=-6;j<=6;j++)linha(j*24,268,j*24,279,A,3)
    for(const lado of [-1,1]){
      parafuso(lado*272,289,12,.52*lado)
      rect(lado*209-28,276,56,21,B,A,2,5)
      rect(lado*209-19,283,38,7,acende>.5?V:leve)
    }
    rect(-260,-64,520,321,grad(-260,-60,264,282,'#383F48','#1B2227','#101315','#343942'),W,4.2,25)
    rect(-236,-34,472,266,B,A,3.4,14)
    for(const lado of [-1,1]){
      const xx=lado*193
      rect(xx-24,-28,48,249,grad(xx-24,0,xx+24,0,B,'#3B4146',G),S,2,8)
      for(let j=0;j<7;j++)linha(xx-12,j*29+23,xx+12,j*29+23,'#616B71',2)
      rect(xx-11,133,22,64,K,A,2,6)
      alpha(acende,()=>rect(xx-6,139,12,53,V,null,0,3))
      const h=lado*111
      contato(h,lado,v,suavizar(.84,.98,v))
    }
    mola(24+desce,219)
    rect(-84,202,168,21,G,S,3,5)
    rect(-98,-89+desce,196,120,grad(0,-89,0,31,aro,B),S,3,9)
    rect(-73,-97+desce,146,136,grad(-73,0,73,0,'#30373A','#4D5863','#202527'),S,3.5,10)
    pinos(desce)
    // A tampa tem saias, chanfro, cursor gravado e um LED estreito.
    grupo(0,desce,1,0,()=>{
      const frente='M-274 -128L-251 -245Q-247 -264 -221 -268H221Q247 -264 251 -245L300 -86Q311 -41 269 -39H-269Q-311 -41 -300 -86Z'
      curva(frente,grad(-305,0,305,0,'#586067',G,'#24292E',G,'#474F56'),W,4)
      const topo='M-213 -307H213Q241 -307 248 -278L288 -141Q300 -98 262 -98H-262Q-300 -98 -288 -141L-248 -278Q-241 -307 -213 -307Z'
      curva(topo,grad(0,-307,0,-98,'#49535D','#30363D','#171D20'),W,4.5)
      grupo(0,-201,.941,0,()=>grupo(0,201,1,0,()=>curva(topo,null,A,2.4)),.87)
      for(let j=-2;j<=2;j++){
        const xx=j*13
        linha(xx,-68,xx+1,-57,'#778087',3)
      }
      for(const lado of [-1,1])indicador(174*lado,-67,acende)
      const desliza=1-salto(0,18)
      grupo(6+212*desliza,-200+175*desliza,.96+.26*desliza+.04*b,-.115+.36*desliza,()=>{
        curva('M-63 -64 L62 5 L11 16 L38 61 L8 77 L-18 29 L-52 65 Z',W,K,7)
        curva('M-41 -30 L16 0 L-11 4 L-35 26 Z',acende>.5?V:A)
        for(let j=-1;j<=1;j++){
          const a=j*.65+PI*1.1,l=(20+20*b)*suavizar(7,12)
          const x=-79+17*cos(a),y=-51+17*sin(a)
          raio(x,y,a,l,acende)
        }
      })
    })
    if(acende)brilho(0,140,226,V,.13*acende)
    for(const n of [m.clique,m.assinar]){
      const k=u(n,n+11)
      if(k>0&&k<1)for(const lado of [-1,1]){
        const ang=lado>0?0:PI
        alpha((1-k)**1.4,()=>arco(lado*229,-43,91+k*169,ang-.76,ang+.76,V,5))
      }
    }
  })
  dupla(op,[[477,89,754,146],[304,87,764,153]])
}
function contato(h,lado,v,acende){
  const yy=85+47*v
  curva(`M${h} 218V169l${-lado*13} -27`,null,S,9)
  curva(`M${h+lado*22} -12V${yy-33}l${-lado*35} 33`,null,W,8)
  circ(h-lado*13,yy,9,acende?V:gelo)
  circ(h-lado*13,142,9,acende>.5?V:leve)
  if(acende)sinal(h-lado*13,136,8+3*acende)
}
function pinos(desce){
  for(const lado of [-1,1])rect(lado*130-18,-84+desce,36,92,'#4F5961',S,2,7)
}
function indicador(x,y,acende){
  rect(x-52,y-5,104,10,K,leve,2,5)
  rect(x-48,y-2.5,96,5,acende>.5?V:S,null,0,2)
  if(acende)brilho(x,y,73,V,.2)
}
function raio(x,y,a,luz,acende){
  linha(x,y,x+cos(a)*luz,y+sin(a)*luz,acende>.5?V:S,6)
}

// 03 · Cronômetro mecânico. O circuito aparece por baixo do ponteiro.
function engrenagem(x,y,r,dentes,giro){
  grupo(x,y,1,giro,()=>{
    const pe=(dentes-2.4)/(dentes+2)
    const p=new Path2D()
    for(let j=0;j<dentes;j++)for(const [ponta,k] of [[0,pe],[.17,1],[.43,1],[.6,pe]]){
      const a=tau*(j+ponta)/dentes
      p.lineTo(r*k*cos(a),r*k*sin(a))
    }
    p.closePath()
    curva(p,'#3A4248','#8D969C',2.6)
    circ(0,0,r*.59,B,A,1.7)
    for(let j=0;j<5;j++){
      const a=j*tau/5
      linha(0,0,r*.65*cos(a),r*.65*sin(a),'#606A71',6)
    }
    circ(0,0,14,'#242C31',gelo,2)
    circ(0,0,6,K,leve,2)
  })
}
function processador(k){
  for(let j=0;j<4;j++)grupo(0,0,1,j*PI/2,()=>{
    for(let i=-3;i<=3;i++){
      const b=i*20
      const h=i%2?-154:-167
      const p=`M${b} -92V-119L${b*1.48} ${h}`
      curva(p,null,aro,7)
      curva(p,null,leve,2.4)
      tracos([12,64],-109*t,()=>curva(p,null,V,4))
      circ(b*1.48,h,5,i%2?S:V)
      rect(b-5,-111,10,26,A,S,2,2)
    }
  })
  rect(-92,-92,184,184,grad(-90,-90,90,90,'#48515C','#12171B',aro),W,3.8,18)
  rect(-77,-77,154,154,B,A,2,10)
  for(const i of [-1,1])for(const j of [-1,1])circ(i*65,j*65,4,i*j===1?V:leve)
  luzChip(k)
}
function luzChip(k){
  brilho(0,0,126,V,.14*k)
  for(const i of [-1,1])for(const j of [-1,1]){
    const d=70*(1-k)
    curva(`M${i*(50+d)} ${j*20}v${j*27}h${-i*30}`,null,S,3.2)
  }
}
function relogio(op){
  const m=op.marcas
  const encosta=toque(m.giro,1.6)+toque(m.parar,1.6)
  const chip=salto(m.chip-6,m.chip+7)
  const press=sair(0,10)
  const p=suavizar(0,m.parar)
  const veloz=suavizar(m.chip-3,m.chip+3)
  const pos=mix(.29,.73,p)+.35*veloz
  const ang=-.5*PI+tau*(pos+.04*u(0,12)+.13*u(39,59)+.016*toque(59,2.4)-.018*toque(62,1.2))
  grupo(x,1041-12*press,.91+.056*press+.024*toque(m.assinar,2.8),-.14*(1-press),()=>{
    // Coroa e botões em metal escovado.
    for(const j of [-1,0,1])grupo(0,0,1,j*.71,()=>{
      const yy=(j?-319:-345)+(j===1?19*encosta:0)
      const w=j?41:61
      rect(-w*.62,yy+22,w*1.24,-yy-259,grad(-w,0,w,0,aro,S,G),S,3,7)
      rect(-w,yy,w*2,42,grad(-w,0,w,0,G,leve,aro),W,3.5,6)
      for(let k=-4;k<=4;k++)linha(k*w/5,yy+6,k*w/5,yy+35,k%2?G:gelo,3)
      if(j===1)linha(-32,yy-5,32,yy-5,V,5)
    })
    for(let j=0;j<3;j++){
      const y=-51+j*52,w=82+12*j+32*sin(7*t+j)
      for(let lado of [-1,1]){
        linha(lado*303,y,lado*(303+w),y,j===1?V:leve,3)
        linha(lado*314,y+11,lado*(307+w*.74),y+11,A,2)
      }
    }
    circ(0,0,300,grad(-211,-214,212,214,'#78838B','#282F34','#101519','#59646B'),W,4)
    circ(0,0,287,B,S,2.8)
    circ(0,0,267,radial(-100,-144,338,'#2A3236',K),A,2)
    escala(260,60,5,W,23)
    for(const [j,valor] of ['60','15','30','45'].entries()){
      const a=j*PI/2-PI/2
      texto(valor,211*cos(a),211*sin(a),32,gelo,'Mono')
    }
    circ(0,0,181,B,A,2.4)
    disco(0,0,179,()=>{
      for(let j=0;j<42;j++){
        const a=j*tau/42
        linha(173*cos(a),173*sin(a),193*cos(a),193*sin(a),aro,4)
      }
      alpha(1-.82*chip,()=>{
        // Mesmo módulo e velocidades inversamente proporcionais ao número de dentes.
        const a=t*1.78
        const acoplar=(dx,dy,origem,n,m)=>{
          const eixo=Math.atan2(dy,dx)
          return eixo+PI-((origem-eixo)*n+tau*1.10)/m
        }
        const b=acoplar(104,116,a,18,20)
        engrenagem(-54,-64,20*4.1,18,a)
        engrenagem(50,52,22*4.1,20,b)
        engrenagem(-74.6,77,13*4.1,11,acoplar(-124.6,25,b,20,11))
        engrenagem(63.92,-99,14*4.1,12,acoplar(117.92,-35,a,18,12))
      })
      if(chip>0)grupo(0,0,chip,PI*.52*(1-chip),()=>processador(chip))
      arco(0,0,166,-2.99,-2.18,'#EEF8FA35',4.2)
    })
    arco(0,0,276,-PI/2,ang,V,6.3)
    sinal(276*cos(ang),276*sin(ang),7)
    grupo(0,0,1,ang,()=>{
      curva('M-77 -9 L190 -5 L231 0 L191 5 L-77 9 Z',W,B,4)
      linha(49,0,203,0,V,4)
      circ(-61,0,12,G,S,3)
    })
    circ(0,0,27,K,W,4)
    circ(0,0,15,V)
    circ(0,0,8,B)
  })
  const troca=op.legendagem[1][0], fim=f>=troca
  const k=fim?sair(troca,troca+8):1-suavizar(19,troca)
  const palavras=op.frases[+fim].split(' ')
  const [acima,abaixo]=[palavras[0],palavras.slice(1).join(' ')]
  const rubrica=sair(fim?31:3,fim?39:11)
  grupo(x,477,1,-.046,()=>{
    alpha(.35+.65*k,()=>{
      const w=fim?568:717
      tipo(acima,131*(k-1),-46,w,144*(.71+.29*k),W,.78)
      const w2=fim?792:541
      tipo(abaixo,64*(1-k),106,w2,(fim?107:86)*(.83+.17*rubrica),gelo,.18)
      for(const lado of [-1,1]){
        const ini=lado*(w/2+32)
        linha(ini,-43,ini+50*lado*rubrica,-43,V,5)
        linha(ini,-27,ini+30*lado*rubrica,-27,A,3)
      }
    })
  })
}

export function cena(id,dados){
  const op=dados[id]
  base(op)
  const desenhar={curious:lente,click:tecla,seconds:relogio}[id]
  desenhar(op)
  assinatura(op.marcas)
}
