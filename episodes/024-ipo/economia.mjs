// A contagem é feita com instâncias do mesmo maço. A primeira ação conserva a faixa.
import {g,t,grupo,alpha,rect,grad,linha,circ,curva,brilho,sinal,V,W,PI,
  mix,parafuso,janela,texto,tracos} from './pulso.mjs'
import {cx,mono,prata,verde,neve,morno,ouro,aco,bat,solta,e,pista,palavra,alvo} from './arte.mjs'
import {filmar} from './modelo.mjs'
import {tambores} from './gravura.mjs'
const numero=n=>n.toLocaleString('en-US')
function contador(x,y,w,h,txt,k){
  grupo(x,y,1,0,()=>{
    const a=w/2,b=h/2
    rect(-a-38,-b-24,w+76,h+49,'#070E13',aco,2,20)
    rect(-a-37,-b-24,w+74,h+40,grad(0,-b-24,0,b+16,prata,'#294C5F','#0F2832'),neve,1.7,18)
    rect(-a-9,-b-12,w+18,h+19,'#0B1619',ouro,3,10)
    for(let i of [-1,1])for(let j of [-1,1])parafuso(i*(a+22),j*(b-6)-3,6,i+j)
    grupo(-a,-b-2,1,0,()=>tambores(g,txt,k,w,h))
  })
}
export function umaPilha(o){
  const k=e(28.87,30.2),p=e(30.1,30.98),q=e(31.74,32.37),y=683+43*k-134*q
  const altura=.13+.87*e(29.58,31.44)
  const x=cx+11*k
  brilho(cx,697,441,ouro,.13*k)
  const folhas=[{pilha:t>29.72?altura:0,dobra:0}]
  // Primeiro as folhas soltas, depois o volume comprimido sob a cinta.
  for(let i=0;i<11;i++){
    const v=solta(28.91+i*.053,29.84+i*.072)
    if(v>0&&v<.992)folhas.push({x:(i%2?1:-1)*(1030-1030*v),z:-15-8*i-(1-v)*126,
      y:-124*(1-v),rx:.65*(1-v),ry:.25*(1-v),rz:.38*(1-v),dobra:.35*(1-v),comum:true})
  }
  filmar({x,y,rx:-.59*k+.205*p-.22*q,ry:.37*k-.62*p+.41*q-.256*e(32.44,35.41),
    rz:-.07-.089*k+.23*p-.155*q+.086*e(32.09,35.41),s:1.16-.074*k-.030*q-.086*e(32.49,35.41),folhas})
  const a=solta(29.4,30.06)
  alpha(a,()=>{
    grupo(cx,340-24*(1-a),1,0,()=>{
      if(t<31.74){
        palavra(numero(o.porPilha),0,0,592,96,neve)
        pista('SHARES',0,83,verde,36)
      }else{
        grupo(0,0,.95+.05*bat(32.02),0,()=>{
          texto(numero(o.porPilha),-96,0,96,neve)
          alpha(q,()=>texto('× $6',226,0,96,verde))
        })
      }
    })
  })
  alpha(p*(1-q),()=>{
    for(let j of [-1,1]){
      linha(cx+295*j,973,cx+330*j,940,aco,4)
      linha(cx+295*j,973,cx+44*j,973,aco,3)
    }
    sinal(cx,973,8,verde)
  })
  const mostra=e(32.44,32.77)
  alpha(mostra,()=>{
    contador(cx,975+37*(1-mostra),634,120,'$'+numero(o.porPilha*o.precoCentavos/100),e(32.46,33.52))
  })
}
const inicioPilha=i=>i===0?0:i<30?35.81+i*.075:38.36
export function muitas(o){
  const zoom=e(35.41,36.79),produto=e(42.91,43.45)
  const s=.124+.846*(1-zoom)**2-.015*produto+.003*e(40.18,42.78)+.003*e(45.23,48.96)
  const y=mix(592,727-97*produto,zoom)
  const giro=-.605+.084*zoom-.058*produto+.105*e(39.71,42.79)-.103*e(44.54,47.5)
  const n=o.acoes/o.porPilha
  const passada=zoom**2
  const folhas=[]
  let acumulado=0
  for(let i=0;i<n;i++){
    const extra=i===n-1
    const a=inicioPilha(i),k=i===0?1:solta(a,a+(extra?.73:.58))
    if(k>0){
      const x0=extra?0:((i%10)-4.5)*681
      const y0=extra?951:Math.floor(i/10)*801-1526
      const impacto=bat(a+(extra?.53:.34),.098)
      const x=x0+4.5*681*(1-passada)+(1-k)*(extra?-4380:6120)-31*impacto
      const onda=bat(39.52+i*.071,.167)+.63*bat(45.16+i*.054,.176)
      const z=(extra?1+.09*impacto:1)+.048*onda
      const yy=y0*passada+250*(1-k)-77*onda
      folhas.push({x,y:yy,z:4+110*impacto,s:z,rx:giro-.27*(1-k),ry:-.095*(1-zoom)+.18*(1-k)+.289*onda,
        rz:.002*(1-zoom)+.53*(1-k),pilha:1,comum:i!==0})
      if(k>.966)acumulado++
    }
  }
  const proj=filmar({x:cx+11*(1-zoom),y,s,folhas})
  const a=solta(35.41,35.8)
  alpha(1-a,()=>{
    contador(cx,975+116*a,634,120,'$600,000',1)
    texto('100,000 × $6',cx,364,89,neve)
  })
  alpha(e(36.02,36.72),()=>{
    pista('LIS IPO',cx,293,neve,32)
    grupo(cx,388,1+.043*bat(38.87,.17),0,()=>{
      if(t<42.91){
        texto(numero(acumulado)+' × '+numero(o.porPilha),0,0,82,acumulado===n?verde:neve)
      }else{
        texto(numero(o.acoes),-119,0,87,neve)
        alpha(produto,()=>texto('× $6',228,0,93,V))
      }
    })
    if(acumulado===n){
      const [x,y]=proj(n-1)
      const w=54-5*produto
      alvo(x,y,w*2,77,V,13)
      for(let i of [-1,1]){
        linha(x+i*(w+23),y,x+i*217,y,aco,2.35)
        sinal(x+i*(w+23),y,4.1,V)
      }
    }
    alpha(e(39.12,39.63)*(1-produto),()=>{
      grupo(cx,982,1+.062*bat(39.66,.149),0,()=>{
        palavra(numero(o.acoes)+' SHARES',0,0,785,85,W)
        pista('CLOSED DEC 17, 2026',0,110,neve,34)
      })
    })
    alpha(soltarVisor(),()=>{
      contador(cx,930+12*bat(45.13),746,121,'$'+numero(o.bruto),e(43.54,45.13))
      const pronto=solta(47.42,47.62)
      alpha(pronto,()=>{
        grupo(cx-206,1100,1+.51*(1-pronto),-.059,()=>{
          rect(-119,-38,238,76,null,morno,5,8)
          rect(-111,-31,222,62,null,morno,1.35,6)
          palavra('GROSS',0,0,183,43,morno)
        })
        mono('BEFORE COSTS',cx+135,1099,43,neve)
      })
    })
  })
}
function soltarVisor(){return e(43.46,43.82)}

// A largura de toda a fita vale seis dólares. A fatia laranja sai pela direita.
function guilhotina(x,y,k){
  grupo(x,y,1,0,()=>{
    const w=22
    rect(-w,-78,2*w,157,grad(-w,0,w,0,neve,aco,'#16344A'),prata,2,5)
    curva('M-20 -40 L12 -70 V61 L-20 86 Z',grad(-20,0,13,0,'#213940',prata,neve,'#243F49'),neve,2)
    linha(-19,-32,-19,77,ouro,3)
    for(let j=0;j<4;j++)linha(12,j*15+3,-6,j*15+13,aco,3)
    grupo(0,-64,1,k*PI,()=>{
      circ(0,0,38,'#11232C',aco,3)
      circ(0,0,33,grad(-22,-36,27,41,neve,aco,'#142028',prata,neve),neve,2)
      circ(0,0,24,null,aco,4)
      parafuso(0,0,14,-.29)
    })
  })
}
export function comissao(o){
  const u=solta(49.06,49.74),v=solta(49.26,50.47),arma=e(50.78,51.6)
  const lamina=e(52.075,52.37),golpe=bat(52.29,.062),corte=e(52.29,52.83)
  const w=773,f=w*o.comissaoCentavos/o.precoCentavos
  const x=cx-w/2-28*corte,ext=x+w-f,y=499+209*v+golpe*8
  const x2=ext+60*corte
  alpha(u,()=>pista('PER SHARE',cx,284,neve,34))
  const h=67
  janela(0,596,1080,538,()=>grupo(0,y,1,0,()=>{
    rect(x-10,-h-11,w+20,h*2+22,'#071316',aco,2,6)
    rect(x,-h,w-f,2*h,grad(0,-h,0,h,'#87E7C6','#BDF2D3','#6EC9A8'))
    for(let i=0;i<57;i++){
      const xx=x+w*i/60
      linha(xx,-h,xx,-h+(i%10?13:28),'#22594E',i%10?2:3)
      linha(xx,h,xx,h-(i%10?13:28),'#22594E',i%10?2:3)
    }
    tracos([2,7],-2,()=>linha(x+12,0,ext-12,0,'#2C937470',1.6))
    if(corte<.03)alpha(1-arma,()=>texto('$6.00',cx,0,88,'#0F3A35'))
    grupo(x2+f/2,corte*75,1,corte*.181,()=>{
      rect(-f/2,-h,f,2*h,grad(0,-h,0,h,'#FFB277','#FF9248','#D96729'))
      for(let j=0;j<4;j++){
        const a=-f/2+12.8*j
        linha(a,-h,a,-h+16,'#994615',2)
        linha(a,h,a,h-16,'#994615',2)
      }
    })
    alpha(arma*(1-corte),()=>tracos([11,8],-t*24,()=>linha(ext,-h-23,ext,h+23,'#9F3516',4.4)))
  }))
  filmar({y:495-5*u,s:.859,rx:-.122,ry:.05*(1-u),maquina:{visor:'$6.00',volta:v*5.9,corte:golpe}})
  const passo=e(50.84,51.54)
  alpha(passo*(1-e(52.44,52.74)),()=>{
    guilhotina(cx+w/2-f+18+50*(1-passo),539+211*lamina,lamina)
  })
  alpha(golpe,()=>brilho(ext,y,180,ouro,.99))
  alpha(corte,()=>{
    const z=x2+f*.5
    linha(z-12,863,z-59,924,morno,3)
    linha(z-59,924,710,924,morno,3)
    sinal(z-12,861,6,morno)
    texto('39¢ FEE',730,989,71,morno)
    const a=cx-171
    linha(a,791,a,848,verde,3.6)
    sinal(a,791,6,verde)
    texto('$'+((o.precoCentavos-o.comissaoCentavos)/100).toFixed(2),a,929,111,verde)
    mono('BEFORE OTHER COSTS',a,1038,33,neve)
  })
}
function milhoes(valor){return '$'+(valor/1e6).toFixed(1)+'M'}
export function recibo(o){
  const a=solta(53.91,54.66),imprime=solta(54.47,55.73),paga=e(56.24,57.21)
  const u=solta(57.41,58.31),v=e(59.15,60.53)
  const tamanho=143*a+144*imprime+50*paga+206*u
  const y=577+tamanho, rodar=tamanho/34
  brilho(cx,738,474,verde,.13)
  if(v>0)filmar({x:cx+91*v,y:769-29*v,s:1.18,rz:.164*v,ry:.16*v,folhas:[{}]})
  grupo(cx-48*v,y-18*v,1,-.06*v,()=>{
    const w=572,L=w/2
    janela(-L-36,-tamanho-36,w+72,tamanho+35,()=>{
      const base=-543
      for(let j=0;j<3;j++)rect(-L+j*5,base+10*j,w,526,'#13171C55')
      rect(-L,base,w,531,grad(-L,0,L,0,'#DFE1D1','#FFF7DA','#F7F2DD','#DFDDC4'))
      for(let j=0;j<26;j++){
        const i=-L+j*22
        curva(`M${i} -13 v2 l11 10 11 -10 v-2 Z`,j%3?'#DFDECA':'#EDEBD9')
      }
      for(let j=0;j<55;j++){
        const h=base+14+j*9
        linhaPapel(L,h,j)
      }
      const tinta='#102B31'
      // Sombra projetada pela saída da fita.
      const linhaTexto=(s,valor,y,tam,c=tinta)=>{
        g.save()
        g.font='400 '+tam+'px Mono'
        g.textAlign='left';g.fillStyle=c;g.fillText(s,-L+34,y)
        g.textAlign='right';g.font='700 '+(tam+13)+'px Grotesk';g.fillText(valor,L-33,y)
        g.restore()
      }
      // O rolo revela sempre a folha da oferta inteira, de cima para baixo.
      const av=tamanho-543
      janela(-L,-580,w,565,()=>grupo(0,-av,1,0,()=>{
        linhaTexto('GROSS',milhoes(o.bruto),-463,48)
        tracos([12,8],0,()=>linha(-L+34,-401,L-34,-401,tinta,2))
        linhaTexto('EST. TOTAL COSTS','−'+milhoes(o.bruto-o.liquidoEstimado),-337,30,'#974522')
        linha(-L+34,-285,L-34,-285,tinta,2.6)
        linha(-L+34,-278,L-34,-278,tinta,1.5)
        alpha(e(57.63,57.97),()=>{
          rect(-L+27,-250,w-54,198,tinta,null,0,10)
          mono('EST. NET',0,-205,39,'#B0D5C3')
          texto(milhoes(o.liquidoEstimado),0,-119,104,V)
        })
      }))
      rect(-L,-tamanho-38,w,94,grad(0,-tamanho-30,0,-tamanho+56,'#162225E0','#18242A00'))
    })
  })
  filmar({y:461-5*a,s:.899,rx:-.105,maquina:{visor:'LIS IPO',volta:rodar,corte:bat(59.2,.12)}})
}
function linhaPapel(l,h,j){linha(-l+6,h,l-6,h,j%2?'#879E9210':'#F2FFE227',1.1)}
