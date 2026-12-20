import {t,grupo,alpha,rect,grad,radial,linha,circ,curva,arco,brilho,sinal,V,W,B,sin,PI,tau,mix,lim,tracos,texto,letreiro} from './pulso.mjs'
import {cx,mono,prata,verde,neve,morno,aco,bat,solta,e,pista,seta,ouro,fr} from './arte.mjs'
import {filmar} from './modelo.mjs'

// Código de cor constante do primeiro giro até a revenda.
export function perfil(x,y,s,c=verde,segundo=false){
  grupo(x,y,s,0,()=>{
    circ(0,0,137,radial(0,0,130,'#233E49','#0D171E'),aco,2.5)
    for(let j=0;j<32;j++){
      grupo(0,0,1,j*PI/16,()=>linha(0,121,0,j%4?125:131,j%4?aco:c,2))
    }
    arco(0,0,137,-.7+t*.1,1+t*.1,c,4)
    const m=grad(-72,72,84,-42,'#112029',c+'9A',c)
    curva('M-84 65 Q-80 18 0 18 Q80 18 84 65 Q0 134 -84 65Z',m,c,4)
    curva('M-30 30 L0 60 L30 30',null,'#172D34',6)
    if(segundo){
      curva('M-60 -26 Q-59 -91 0 -91 Q59 -91 60 -26 L64 6 Q36 19 0 17 Q-36 19 -64 6Z','#142B35',c,4)
      circ(0,-31,43,c,'#152734',6)
      curva('M-45 -16 Q-56 -74 0 -79 Q34 -78 40 -55 Q12 -24 -45 -16','#24414A')
    }else{
      circ(0,-36,48,c,'#12252E',7)
      curva('M-45 -47 Q-49 -85 -13 -85 L35 -85 Q61 -80 40 -49 L29 -63 Q-9 -48 -45 -57Z','#183842',c,4)
      curva('M-47 -23 V-43 H-8 V-21 H-45 M45 -23 V-43 H8 V-21 H45 M-8 -36 H8',null,'#132D36',4.5)
    }
  })
}
export function marcadores(n,y=366){
  const k=n===0?solta(6.75,7.91):1
  grupo(cx,y,1,0,()=>{
    linha(-90,0,90,0,aco,4)
    linha(-90,0,-90+180*k,0,n===2?V:prata,4)
    for(let j=1;j<=2;j++){
      const ativo=n>=j,x=j===1?-117:117
      const p=n===0?bat(j===1?7.34:8.1,.14):0
      grupo(x,0,1+p*.25,0,()=>{
        if(ativo||p>.1)brilho(0,0,81,V,.21+.3*p)
        circ(0,0,37,ativo?V:B,ativo?V:prata,3.5)
        mono(String(j),0,0,42,ativo?B:neve)
      })
    }
  })
}

function empresa(x,y,s,c=neve,rotulo=true){
  grupo(x,y,s,0,()=>{
    circ(0,0,134,radial(0,0,134,'#233E49','#0D171E'),aco,2.4)
    arco(0,0,134,1.22-.22*t,3.37-.22*t,c,4)
    // Edifício em projeção oblíqua, usado nos dois percursos do dinheiro.
    curva('M-72 61 V-68 L-15 -98 L38 -76 V-34 L76 -23 V61 L18 84 Z','#1A323B',c,3)
    curva('M-72 -68 L-15 -98 L38 -76 L-12 -49Z',prata,c,2)
    curva('M-12 -49 L38 -76 V-27 L-12 0Z','#526B71',c,2)
    linha(-12,-48,-12,70,c,2.2)
    for(let y=-53;y<61;y+=19){
      for(let j=0;j<3;j++){
        const x=-62+15*j
        linha(x,y+j*4.7,x+8,y+j*4.7+2,c,5.2)
      }
      if(y<-7)for(let j=0;j<2;j++)linha(0+j*18,y+12-j*8,9+j*18,y+7-j*8,neve,4.8)
    }
    curva('M-9 -9 L38 -34 L78 -19 L23 8Z',prata,c,2)
    curva('M-9 -9 L23 8 V82 L-9 75Z','#526875',c,2)
    for(let j=0;j<4;j++)linha(32,16+j*16,68,2+j*16,ouro,4.5)
    linha(-91,65,2,88,prata,2)
    if(rotulo)texto('LIS',0,188,69,c)
  })
}
function ficha(x,y,s,valor){
  grupo(x,y,s,0,()=>{
    const w=valor.length>2?101:89
    brilhoDinheiro(w)
    rect(-w,-53,w*2,106,grad(-66,-57,59,60,'#1F5449','#13332F','#205346'),verde,4,46)
    rect(-w+9,-44,w*2-18,88,null,'#78DCAD80',1.4,38)
    texto(valor,0,-2,valor.length>2?76:81,verde)
  })
}
function brilhoDinheiro(w){brilho(0,0,w*1.72,verde,.20)}
function caminho(x0,x1,y,k,c=prata){
  const s=x1>x0?1:-1
  tracos([10,15],-t*54,()=>linha(x0,y,x1,y,aco,3))
  if(k>.04)linha(x0,y,mix(x0,x1,k),y,c,4.5)
  seta(x1-s*42,y,x1,y,k>.94?c:prata,4,17)
}
export function oferta(){
  if(t>=20.27)return nome()
  const u=solta(17.06,17.53),v=e(20.09,20.41)
  alpha(1-v,()=>{
    pista('NEW SHARES',cx,309,neve,37)
    const entrada=solta(17.61,18.27)
    for(let i=0;i<3;i++){
      const x=cx+245*(i-1)
      perfil(x,943+45*(1-entrada),.63*entrada,i===1?verde:prata,i===2)
    }
    alpha(entrada,()=>pista('PUBLIC',cx,1100,verde,38))
    for(let d of [-1,1])grupo(cx+d*374,705,1,0,()=>{
      caminhoVertical(d)
    })
    const folhas=Array.from({length:3},(_,i)=>{
      const h=e(17.28+i*.176,18.57+.26*i)
      return {x:(i-1)*349*h,y:128+308*h,s:1-h*.52,rz:(i-1)*h*.088,dobra:.074*sin(PI*h),
        comum:i!==1,z:-3*i, sombra:1-h}
    })
    filmar({y:478+68*(1-u),s:.688,rx:-.15,ry:.09*sin(4*t),maquina:{visor:'LIS',volta:5.5*t,corte:bat(18.36,.1)},folhas})
  })
}
function caminhoVertical(d){
  const u=solta(17.49,18.41)
  alpha(u,()=>{
    tracos([9,15],t*44,()=>linha(0,239,0,-198,aco,3))
    seta(0,-177,0,-227,verde,5.5,19)
    for(let i=0;i<2;i++){
      const v=fr((t-17.62)*.72+i*.5)
      const y=212-388*v
      alpha(sin(v*PI)**.42,()=>{
        circ(0,y,30,radial(0,y,31,'#215040','#14352D'),verde,3.6)
        texto('$',0,y,43,verde)
      })
    }
  })
}
function nome(){
  const palavras=['INITIAL','PUBLIC','OFFERING']
  const k=e(21.98,22.64)
  const letras=[69,124,130],tamanhos=[513,476,603]
  const pos=[-222,-38,191]
  for(let i=0;i<3;i++){
    const u=solta(20.19+i*.31,20.64+i*.31),a=tamanhos[i]
    const x=cx-370-141*(1-u),y=485+i*199
    alpha(u*(1-e(21.97,22.24)),()=>{
      letreiro(palavras[i].slice(1),x+letras[i]+a/2,y,a,133,neve)
      linha(cx-371,y+90,cx-371+739*u,y+90,aco,2.1)
    })
    alpha(u,()=>{
      const l=i===0?70:i===1?118:123
      grupo(mix(x+l/2,cx+pos[i],k),mix(y,683,k),1+.604*k+.065*bat(22.73,.18)-.045*e(22.82,23.8),0,()=>{
        const cor=grad(0,56-221*k,0,183-221*k,V,neve,W)
        letreiro(palavras[i][0],0,0,l,133,i===0?V:cor)
      })
    })
  }
  alpha(e(22.38,22.84),()=>{
    for(let d of [-1,1]){
      raioIPO(d)
    }
  })
}
function raioIPO(d){
  const k=solta(22.4,22.97)
  for(let j=-1;j<=1;j++){
    const x=cx+d*(296-26*Math.abs(j))
    linha(x,679+j*119,x+d*k*76,679+j*153,j?prata:V,j?3:6)
  }
}
export function primeira(){
  const u=solta(23.76,24.34)
  const move=e(24.03,25.31), volta=e(24.82,25.98), aprox=e(26.22,27.08)
  const fim=e(28.31,28.87)
  const xs=mix(216,803,move), ys=586-57*sin(move*PI)
  const xb=mix(803,665,aprox), sb=.81-.174*aprox
  alpha(u*(1-fim),()=>{
    pista('EXAMPLE',cx,293,neve,32)
    marcadores(t<25.86?0:1,382)
    alpha(1-aprox,()=>{
      empresa(216,774,.81,neve)
      caminho(331,688,ys,move,morno)
      caminho(688,331,1013,volta,verde)
      ficha(mix(803,216,volta),1013,.85+.08*bat(25.94),'$6')
      pista('BEFORE COSTS',cx,1112,prata,29)
    })
    perfil(xb,774,sb,verde)
    texto('ME',xb,774+sb*188,68*sb,verde)
    alpha(aprox,()=>{
      grupo(330,769,.77+.23*aprox,0,()=>{
        const k=solta(26.38,27.14)
        const a=-.55
        arco(0,0,157,0,tau,aco,3)
        arco(0,0,128,a+.10,a+tau-.057,'#304B53',50)
        for(let i=1;i<=25;i++){
          let p=i*tau/26+a
          grupo(0,0,1,p,()=>linha(101,0,155,0,'#6F8D94',1.6))
        }
        fracao(k,a)
        texto('LIS',0,0,64,neve)
      })
      pista('PART OWNER',cx,1044,verde,41)
    })
  })
  const x=mix(mix(xs,663,aprox),cx,fim),y=mix(mix(ys,582,aprox),684,fim)
  filmar({x,y,s:mix(.35+.06*aprox+.051*sin(move*PI)+.06*(1-u),1.16,fim),
    rx:.19*sin(PI*move),ry:.46*sin(PI*2*move),rz:-.07-.13*sin(PI*move),folhas:[{dobra:.07*sin(PI*move)}]})
}
function fracao(k,a){
  const r=145+28*k
  arco(0,0,r,a-.052,a+.093,verde,51)
  const x=r*Math.cos(a),y=r*sin(a)
  sinal(x,y,9,verde)
  tracos([10,8],-t*58,()=>linha(x+21,y-12,x+109,y-56,verde,3))
}

// Mesmo título, titular diferente. As duas setas têm origens opostas.
export function revenda(o){
  const valor='$'+o.revendaHipotetica
  const entrada=solta(60.44,61.16)
  const pequena=e(61.43,62.37),pergunta=e(64.79,65.49),zero=solta(67.88,68.16)
  const mover=e(63.42,65.25)*.855+e(68.35,69.15)*.145
  const dinheiro=e(62.93,64.97)*.5+e(69.19,70.06)*.5
  const xE=213,xD=809
  const a=t>=71.03
  const pronto=e(70.94,71.075)
  const toque=bat(68.04,.16)
  alpha(e(61.78,62.2),()=>pista('RESALE EXAMPLE',cx,293,morno,34))
  if(a){
    rever()
    return
  }
  alpha(pequena*(1-pronto),()=>{
    marcadores(t<69.99?1:2,377)
    for(const i of [0,1]){
      const x=i?xD:xE,c=i?morno:verde
      const k=bat(i?69.12:70.09,.145)
      perfil(x,789,.748+.061*k,c,i)
      texto(i?'YOU':'ME',x,937,55,c)
    }
    const y=587-20*sin(PI*mover)
    caminho(331,688,y,mover,morno)
    caminho(690,332,1052,dinheiro,verde)
    alpha(pergunta,()=>{
      // Interrompe a rota para a empresa antes de deixar o pagamento seguir até o vendedor.
      alpha(1-zero,()=>{
        tracos([11,14],-t*50,()=>linha(cx,978,cx,534,prata,3.2))
        seta(cx,578,cx,531,neve,4,18)
        const l=976-388*fr((t-64.81)*.84)
        sinal(cx,l,5.4,ouro)
      })
      empresa(cx,480,.345,neve,false)
      const y=782
      circ(cx,y,104,radial(cx,y,105,'#26333A','#10171C'),t>=67.88?V:aco,3.6)
      grupo(cx,y,1+.17*toque,0,()=>{
        brilhoZero(toque)
        texto('LIS',0,-52,45,neve)
        texto(t>=67.88?'$0':'$?',0,21,91,t>=67.88?V:W)
      })
      const k=1-zero
      if(k>0)arco(cx,y,113,-PI/2,tau*lim((t-64.87)/3)-PI/2,ouro,5)
      alpha(zero,()=>{
        linha(cx,546,cx,662,aco,2.5)
        sinal(cx,661,5,prata)
      })
    })
    alpha(entradaDinheiro(),()=>{
      ficha(mix(xD,xE,dinheiro),1052,.89+.058*bat(70.14,.12),valor)
    })
  })
  const x=mix(cx+90*(1-entrada),mix(xE,xD,mover),pequena)
  const y=mix(737+4*(1-entrada),587-20*sin(PI*mover),pequena)
  alpha(1-pronto,()=>{
    const p=filmar({x,y,s:mix(1.18+.16*entrada,.346,pequena),
      ry:.154-.31*entrada+.16*pequena+.45*sin(2*PI*mover),rx:.245*(1-entrada)+.23*sin(PI*mover),
      rz:mix(.17,-.11,entrada)+.045*pequena-.112*sin(PI*mover),
      folhas:[{dobra:.026*sin(PI*entrada)-.111*sin(PI*mover)}]})
    const [fx,fy]=p(0,180,0)
    alpha(entrada*(1-pequena),()=>{
      sinal(fx,fy-233,8,morno)
      linha(fx,fy-233,fx-6,fy-287,morno,5)
      for(const i of [-1,1])linha(fx-6+i*20,fy-231,fx-7+i*42,fy-267,morno,5)
    })
  })
}
function entradaDinheiro(){return e(62.44,62.96)}
function brilhoZero(k){brilho(0,0,161,V,.041+.53*k)}
function rever(){
  const primeiro=solta(70.96,71.43),troca=e(73,73.49)
  const x=279,x2=784
  const f=solta(71.4,72.67),u=solta(73.33,74.52)
  const folhas=[]
  for(let i of [0,1]){
    const y=i?930:536,ativo=i?troca:1-troca
    const k=i?u:f
    const tempo=i?e(72.22,72.99):primeiro
    const cor=[neve,verde,morno]
    const op=i?tempo:.55+.45*ativo
    alpha(op,()=>{
      circ(102,y,33,ativo>.5?V:'#183039',prata,2)
      mono(String(i+1),102,y,40,ativo>.5?B:neve)
      if(i===0)empresa(x,y,.632,neve)
      else{
        perfil(x,y,.632,verde)
        texto('ME',x,y+119,45,verde)
      }
      perfil(x2,y,.632,cor[i+1],!!i)
      texto(i?'YOU':'ME',x2,y+119,45,cor[i+1])
      seta(393,y,675,y,ativo>.5?morno:aco,5.4,23)
      alpha(ativo,()=>{
        texto('SELLER',x,y-125,40,V)
        arco(x,y,97,-.87,tau-.96,V,4)
      })
    })
    if(tempo>0)folhas.push({x:mix(-52,85,k),y:y-697-84-21*sin(PI*k),s:.265*tempo,rz:-.08+.16*sin(PI*k)})
  }
  filmar({y:697,folhas})
}
