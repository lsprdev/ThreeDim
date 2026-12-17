// Ilustração editorial em grafite. A luz e o movimento seguem o veículo.
import {g,t,grupo,alpha,janela,circ,rect,curva,linha,arco,grad,radial,recortar,texto,logo,
  letreiro,mais,sinal,W,S,V,K,B,A,PI,sin,cos,mix,lim,suavizar,
  marcaCanal} from './pulso.mjs'
export const cx=510, claro='#DCE4E7', cinza='#8FA1AC', azul='#526A78'
export const frac=v=>v-Math.floor(v)
export const rnd=v=>frac(sin(v*59.317+26.79)*47241.74)
export const e=(a,b,z=t)=>suavizar(a,b,z)
export const solta=(a,b,z=t)=>1-(1-lim((z-a)/(b-a)))**4
export const golpe=(a,d=.095,z=t)=>Math.exp(-(((z-a)/d)**2))
export const m=(a,b,c,d,z=t)=>mix(c,d,e(a,b,z))
export const mono=(str,x,y,h=28,c=S)=>texto(str,x,y,h,c,'Mono',400)
export function alvo(x,y,w,h,c=V,l=25){
  for(const j of [-1,1])for(const k of [-1,1]){
    const p=x+j*w/2,q=y+k*h/2
    linha(p,q,p-l*j,q,c,3);linha(p,q,p,q-l*k,c,3)
  }
}
export function seta(x1,y1,x2,y2,c=V,w=7,r=21){
  const a=Math.atan2(y2-y1,x2-x1), dist=Math.hypot(y2-y1,x2-x1)
  if(dist<3)return
  r=Math.min(dist*.6,r)
  grupo(x1,y1,1,a,()=>{
    linha(0,0,dist-r*.85,0,c,w)
    curva(`M${dist} 0 l${-r*1.38} ${r*.68} l${r*.25} ${-r*.68} l${-r*.25} ${-r*.68}Z`,c)
  })
}
export function tempo(segundos){
  return String(Math.floor(segundos/60)).padStart(2,'0')+':'+String(Math.floor(segundos%60)).padStart(2,'0')
}
export function fundo(p=0,vel=.02,fx=562,fy=715){
  rect(0,0,1080,1920,radial(fx,fy,1120,'#242C31','#161B1E','#0D1114','#090C0E'))
  alpha(.12,()=>{
    for(let x=18;x<1080;x+=39)for(let y=10;y<1800;y+=39)rect(x-1,y-1,2.5,2.5,S)
  })
  for(let j=0;j<127;j++){
    const y=160+frac(rnd(j*277+10)+(1.7+rnd(j*22))*vel*p)*1270
    const x=25+rnd(j*329)*1030, r=1+rnd(j*3)*1.4
    alpha(.09+.37*rnd(j+42),()=>linha(x,y,x,y+1.3+Math.min(33,Math.abs(vel*140)),claro,r))
  }
  for(const y of [315,1110])for(const x of [81,943])mais(x,y,9,'#718389',1.9)
}
export function planeta(y=1130,a=.18,deslizar=0,raio=1720){
  grupo(537,y,1,a,()=>{
    const d=new Path2D()
    d.arc(0,raio,raio,PI,2*PI)
    d.closePath()
    for(const [h,k] of [[144,.037],[77,.055],[37,.087],[17,.18],[7,.27]])alpha(k,()=>arco(0,raio,raio,PI,2*PI,'#ACC2D8',h))
    curva(d,grad(0,0,0,399,'#637784','#2B3842','#152027','#0A1116'))
    recortar(d,()=>{
      for(let j=0;j<22;j++){
        const x=-980+frac(rnd(j*33)+deslizar*.00021)*1960
        const yy=(raio-Math.sqrt(raio**2-x*x))+rnd(7*j)*205
        grupo(x,yy,1,Math.asin(x/raio),()=>{
          for(let i=0;i<11;i++){
            const b=5+j*176+i
            const X=(rnd(b)-.5)*242,Y=19*sin(b*.5),r=22+80*rnd(b*2)
            grupo(X,Y,r,sin(b)*.06,()=>circ(0,0,1,radial(0,0,1,'#DEEBF33D','#BECCDA1E','#728D9E00')),r*(.06+rnd(b*3)*.22))
          }
        })
      }
      alpha(.24,()=>{
        for(let j=0;j<10;j++){
          const p=raio-7*j*j
          arco(0,raio,p,PI,2*PI,cinza,1.1)
        }
        for(let j=-8;j<=8;j++){
          const x=115*j+deslizar%115
          curva(`M${x} -10 Q${x*.95} 165 ${x*.72} 414`,null,cinza,1.1)
        }
      })
      rect(-1020,20,2040,530,grad(0,20,0,540,'#0A111600','#0C101377',B,B))
    })
    arco(0,raio,raio,PI,2*PI,'#DAE2E7',2.5)
    arco(0,raio,raio+8,PI,2*PI,'#C7DCE467',2.2)
  })
}
export function costa(y,x=160,mar=true){
  rect(-270,y-320,1750,335,grad(0,y-350,0,y,'#70899700','#6083981E','#B1CBDE54'))
  for(let j=0;j<28;j++){
    const xx=(j*71)%1590-182,yy=y-rnd(j*8)*198
    grupo(xx,yy,133+91*rnd(j),0,()=>circ(0,0,1,radial(0,0,1,'#ADC4CC15','#C5D0DE00')),35)
  }
  rect(-300,y,1700,720,grad(0,y,0,y+240,'#293C46','#172126',B))
  linha(-230,y,1400,y,cinza,2)
  if(mar)for(let j=0;j<154;j++){
    const xx=-155+rnd(j)*1420+11*sin(2*t+j)
    const yy=y+rnd(j+567)**2*190+.9*cos(5*t+1.25*j)
    linha(xx,yy,xx+28*rnd(j+4)+3,yy,'#879FA966',1.4)
  }
  for(let j=0;j<24;j++){
    const xx=x-396+rnd(j+9)*470
    const h=8+12*rnd(j+6)
    rect(xx,y-h,26+rnd(j)*12,h,'#121C21','#78909A',1)
    if(j%2)linha(xx+11,y-h,xx+11,y-h-15,K,3)
  }
  curva(`M-300 ${y} L${x+83} ${y} l36 9 28 1 31 16 27 16 -1720 52Z`,'#101619','#5D6B6D',1)
}
export function nuvem(x,y,r,p=1,larg=1){
  alpha(p,()=>grupo(x,y,larg,0,()=>{
    for(let j=0;j<31;j++){
      const a=j*7.929,b=r*(.24+.58*rnd(2*j))
      const xx=cos(a)*r*(j*.036+.018*t%1), yy=sin(a)*r*j*.026
      circ(xx,yy,b,radial(xx-b*.19,yy-b*.25,b*1.4,'#DDE6EE99','#8696A1B7','#53677975','#17202900'))
    }
  },1))
}
export function marca(){
  rect(0,0,1080,258,grad(0,0,0,258,B,B+'E0',B+'00'))
  logo(148,183,116)
  texto(marcaCanal,785,183,27,'#E0E5E8','Grotesk',400)
}
export function palavra(s,x,y,w,h,c=W,borda=0){
  if(h<1)return
  g.save()
  g.font='400 160px Sprint'
  const v=g.measureText(s)
  const prop=(v.actualBoundingBoxRight+v.actualBoundingBoxLeft)/(v.actualBoundingBoxAscent+v.actualBoundingBoxDescent)
  const ww=Math.min(w,prop*h*1.05)
  const hh=Math.min(h,w/prop*1.31)
  letreiro(s,x,y,ww,hh,c,borda)
  g.restore()
}
export function pista(txt,x,y,vis=true){
  const w=txt.length*8.7
  mono(txt,x,y,27,claro)
  if(vis)for(const l of [-1,1]){
    linha(x+l*(w+19),y,x+l*(w+51),y,A,2)
    circ(x+l*(w+19),y,3,V)
  }
}

// A fala também é a tipografia da cena. O traço sublinha a chegada da palavra-chave.
export function legenda(dados){
  const {legendas}=dados.cfg
  const i=legendas.findLastIndex(([ini])=>ini<=t+.0001)
  const [a,b,txt]=legendas[i], frases=txt.toUpperCase().split('\n')
  const u=t-a, dur=b-a
  const topo=frases.length>1
  const n=topo?frases[0].split(' ').length:0
  const foco=Math.min(dados.falas[i][n]??a,a+.64*dur)
  if(i===30||i===31)return // A mudança dos dígitos faz a legenda do momento de corte.
  const emp=[0,1,4,6,7,8,9,14,17,20,21,25,26,29,33,36,40,42,44].includes(i)
  const grav=[36,44,6,5,1,8].includes(i)
  const dir=i%2?1:-1
  const reto=[3,7,12,14,16,18,22,24,26,32,34,38,40,44].includes(i)
  const gira=reto?0:(emp?-.048:-.022)+dir*.014*(1-solta(0,.22,u))
  const avanco=1-solta(0,Math.min(.24,dur*.22),u)
  const altura=emp?130:105
  const cor=(i===6||i===36||i===8)?V:W
  rect(0,1098,1080,488,grad(0,1098,0,1586,B+'00',B+'EE',B,B))
  rect(0,1586,1080,336,B)
  const y=topo?1347:1341
  grupo(cx+dir*29*avanco,y+23*avanco,1,gira,()=>{
    const fronte=frases.at(-1)
    const pulso=golpe(foco+.048,.106)
    const h=(grav?153:altura)+6*pulso, dy=topo?48:0, y1=topo?-91:0
    if(topo)palavra(frases[0],0,y1,770,emp?76:82,claro)
    const x=-dir*33*(1-solta(0,.204,u))
    const anim=lim((t-foco+.1)/.18)
    if(emp&&anim<1){
      alpha(.24*(1-anim),()=>palavra(fronte,x,dy+21,817,h,S,2.4))
    }
    // As palavras repetem o gesto da ilustração.
    if(i===8){
      for(let j=3;j>0;j--)alpha(.28/j,()=>palavra(fronte,x+13*j+19*sin(38*t+j*4),dy+4*j,743,h,claro,2.7))
      palavra(fronte,x,dy,743,h,cor)
    }else if(i===12||i===14){
      // O texto abre junto com os estágios e gira junto com o propulsor.
      if(i===12){
        const aberto=14*e(foco-.09,foco+.19)
        for(const j of [-1,1]){
          janela(j===1?aberto:-450,dy-100,450-aberto,200,()=>palavra(fronte,j*aberto,dy,780,h,cor))
        }
      }else grupo(x,dy,1,-.05*golpe(foco,.21),()=>palavra(fronte,0,0,780,h,cor))
    }else if(i===1||i===19||i===20){
      for(let j=2;j>=1;j--)alpha((.14+.06*sin(t*33+j))*(1.7-.47*j),()=>{
        palavra(fronte,x+4*sin(16*t+j*2.4),dy+9*j,789,h,S,2)
      })
      palavra(fronte,x,dy,789,h,cor)
    }else if(i===36){
      palavra(fronte,x,dy,396,143+22*pulso,cor)
    }else{
      palavra(fronte,x,dy,815,h,cor)
    }
    if(cor!==V){
      const l=lim(.22+fronte.length*.052)*289
      const k=solta(foco-.095,foco+.134)
      const largAtual=(.16+.84*k)*l
      const yy=dy+Math.min(h*.5+19,90)
      if(i===15||i===17||i===18||i===41){
        const sentido=i===17||i===15?1:-1
        seta(-sentido*l,yy,sentido*(2*largAtual-l),yy,V,6.6,21)
      }else if(i===21||i===29||i===40||i===44){
        alvo(0,dy,846,h+27,V,17+13*k)
      }else if(i===7||i===9||i===14||i===20||i===22||i===24||i===39){
        for(const lado of [-1,1])linha(lado*18,yy,lado*(18+largAtual),yy,V,5)
      }else if(emp||i%3===0)alpha(.32+.68*k,()=>grupo(-l,yy,1,0,()=>{
        curva(`M0 0 L${largAtual*2} -2 l-8 8 L-4 7Z`,V)
        alpha(1-e(foco+.12,foco+.33),()=>sinal(largAtual*2-6,3,5))
      }))
    }
  })
  // Área neutra para marca de campanha, vazia neste episódio.
  if(dados.campanha)texto(dados.campanha,cx,1560,26,S)
}

export function torre(x,y,s=1,carro=220,pinca=0,frente=false,abertura=1){
  // Trilhos de elevação, cabo, estrutura treliçada e os dois braços da torre.
  grupo(x,y,s,0,()=>{
    if(!frente){
      for(let i=0;i<2;i++){
        const lado=i?1:-1
        rect(lado*68-9,-965,16,965,grad(lado*68-9,0,lado*68+8,0,'#414B53','#21272D','#53616B'),cinza,1.8)
      }
      rect(-58,-957,116,935,grad(-58,0,58,0,'#212B36','#12181F','#28323A'),'#667480',1.6)
      for(let i=0;i<11;i++){
        const yy=-951+83*i
        rect(-70,yy,138,6,'#6F7982',K,1)
        for(const lado of [-1,1]){
          linha(lado*56,yy+6,-lado*54,yy+83,'#39414B',9)
          linha(lado*56,yy+6,-lado*54,yy+83,'#96A8B0',2.5)
          rect(lado*66-8,yy,17,9,'#4A565B',S,1)
        }
        if(i%2===0){
          rect(-87,yy+17,160,6,'#1F262B',S,1.4)
          linha(-86,yy+7,75,yy+7,cinza,1.04)
          for(let j=0;j<11;j++)linha(-86+j*15,yy+6,-86+j*15,yy+17,cinza,1.11)
        }
      }
      for(const x of [-28,-19,-7,2,27,34,42,-50])linha(x,-948,x,-43,'#788692',1.6)
      for(let i=0;i<3;i++)rect(-75+i*3,-976+i*6,155,6,claro,K,1.4)
      rect(-46,-996,58,20,'#383F44',S,2)
      for(let j=0;j<4;j++)rect(29+j*10,-988,8,14,S,B,1)
      linha(-37,-993,-37,-1055,S,3)
      linha(-36,-1015,9,-976,S,2)
      sinal(-37,-1054,2.5,V)
      for(let j=0;j<4;j++)linha(70+j*4,-976,70+j*4,-carro-16,claro,1.6)
      rect(-89,-51,192,51,'#32383B',cinza,2)
      for(let j=0;j<13;j++)rect(-82+j*14,-49,5,48,'#192128',S,.52)
    }
    if(abertura<=0)return
    const altura=-carro
    grupo(50,altura,abertura,frente?.084-.079*pinca:-.104+.079*pinca,()=>{
      const comprimento=frente?317+39*pinca:365
      const cor=frente?claro:cinza
      const h=frente?31:32
      const base=frente?'#3B484E':'#243038'
      curva(`M-23 -6 L${comprimento} -6 L${comprimento-4} 6 L44 ${h+12} L-23 ${h+6}Z`,base,cor,2.1)
      for(let j=0;j<14;j++){
        const p=j*(comprimento-8)/14
        const z=h*(1-p/comprimento)
        linha(p,1,p+10,z+3,cor,1.45)
        linha(p+10,z+3,p+22,1,cor,1.4)
      }
      rect(20,-8,comprimento-24,6,'#606D70',cor,1.5)
      for(let j=0;j<4;j++)rect(149+j*44,-13,39,6,frente?'#758383':azul,K,1.5)
      rect(-48,-21,72,93,'#37414A',cor,1.6)
      circ(-10,5,19,B,cor,2)
      circ(-10,5,11,'#899495',K,2)
      linha(10,52,136,22,cor,5)
      linha(26,49,73,38,cinza,9)
      sinal(comprimento,1,3.7,frente?V:S)
    })
  })
}
export function trilha(x,y,w,h,p=1){
  alpha(p,()=>{
    for(let j=0;j<6;j++){
      const zz=(t*1.3+j*.16667)%1
      const r=15+w*zz
      alpha(.55*(1-zz),()=>grupo(x,y+h*zz,1+zz,0,()=>circ(0,0,r,null,'#ADC3CD',2.4),.19+.12*zz))
    }
  })
}
