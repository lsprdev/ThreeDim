// O mapa, a simulação de radar e a inundação compartilham o mesmo leito.
import {g,t,linha,circ,curva,rect,recortar,radial,grad,alpha,grupo,sinal,V,W,K,sin,cos,tau} from './pulso.mjs'
import {cx,e,m,rnd,fr,alvo,pista,mono,neve,prata,frio} from './arte.mjs'
import {fractal,mapaPixels,flash} from './efeitos.mjs'

const rio='M-331 -760 C-385 -395 154 -393 -146 -180 C-335 -42 -225 161 -38 119 C228 36 421 189 260 368 Q137 488 114 726'
const reserva='M-116 153 Q-151 112 -124 70 Q-115 28 -128 -17 L-104 -20 L-93 -106 Q-63 -137 -11 -122 L42 -112 Q66 -75 131 -94 Q159 -68 129 -18 L143 8 Q151 101 178 127 Q6 98 -116 153 Z'
const agua='#156384'

let cores,radarBase,radarCheia,cobertura,alagado,flocos
function base(){
  const c=document.createElement('canvas')
  c.width=c.height=1440
  const k=c.getContext('2d',{willReadFrequently:true})
  k.translate(720,720)
  return k
}
function terreno(){
  const k=base()
  k.lineJoin='round'
  k.lineCap='round'
  let seq=84
  const s=()=>rnd(++seq)
  const lote=(x,y,w,h,c)=>{k.fillStyle=c;k.fillRect(x,y,w,h)}
  const caminho=(d,l,c)=>{
    k.strokeStyle=c
    k.lineWidth=l
    k.stroke(new Path2D(d))
  }
  function arvore(x,y,r){
    const b=13+s()*21
    k.fillStyle='rgba(14,34,35,.42)'
    k.beginPath();k.ellipse(x-2,y+4,r*1.2,r*.86,0,0,tau);k.fill()
    k.fillStyle='hsl('+(99+s()*65)+' 35% '+b+'%)'
    k.beginPath();k.arc(x,y,r,0,tau);k.fill()
    k.fillStyle='rgba(200,208,136,.17)'
    k.beginPath();k.arc(x+1,y-1,r*.63,0,tau);k.fill()
  }
  function casa(x,y,w,h,r){
    k.save();k.translate(x,y);k.rotate(r)
    lote(2,6,w,h,'#162A2C88')
    const color=s()<.53
    lote(0,0,w,h,color?'#884C35':'#6A787B')
    lote(0,0,w,h*.49,color?'#DF855B':'#D5D4BE')
    lote(0,h*.47,w,1.6,'#F4DBB988')
    k.restore()
  }
  lote(-720,-720,1440,1440,'#314A35')
  const paleta=['#657D4B','#91734B','#5A7140','#636A3A','#526938','#487058','#90874D','#9C8750','#435F43','#595A36']
  const xs=[-768,-498,-340,-107,133,322,547,748],ys=[-753,-534,-391,-253,-127,64,211,391,531,748]
  for(let i=0;i<xs.length-1;i++)for(let j=0;j<ys.length-1;j++){
    const foco=i===3&&j===4,w=xs[i+1]-xs[i]-6,h=ys[j+1]-ys[j]-6
    k.save()
    k.translate(xs[i]+3,ys[j]+3)
    lote(0,0,w,h,foco?'#D2A25A':paleta[Math.floor(s()*paleta.length)])
    k.beginPath();k.rect(0,0,w,h);k.clip()
    k.translate(w/2,h/2)
    k.rotate(foco?.073:(s()<.67?Math.PI/2:0)+.032*s())
    const step=foco?7:4+Math.round(s()*7)
    for(let j=-220;j<220;j+=step){
      lote(j,-256,step*.41,555,'#12291729')
      lote(j-1,-256,1,555,'#E4D38D3D')
    }
    for(let a=0;a<w*h/35;a++){
      lote(-224+448*s(),-226+s()*452,s()*8,1.1,s()>.35?'#E7E9B622':'#27342544')
    }
    k.restore()
    if(!foco&&s()<.57)for(let a=0;a<w;a+=3+s()*11)arvore(xs[i]+a,ys[j],2+5*s())
    if(!foco&&s()<.5)for(let a=0;a<22;a++)arvore(xs[i],ys[j]+s()*h,1.65+6*s())
  }
  for(let i=0;i<780;i++){
    const a=i*.0089
    arvore(-366+47*sin(4*a)+s()*54,-407+s()*812,2+9*s())
  }
  for(const d of ['M-710 -236 L-251 -241 L175 -235 L725 -351','M-708 236 L282 254 L725 285','M145 -9 L312 -24 L427 -107']){
    caminho(d,8,'#504E3A')
    caminho(d,5,'#AF9B67')
  }
  for(let i=0;i<620;i++){
    const x=193+271*s(),y=-308+233*s()
    if(s()<.45)arvore(x,y,s()*4.2+1)
  }
  for(let i=0;i<31;i++){
    const j=Math.floor(i/7)
    const x=203+39*(i%7)+s()*8,y=-228+j*39+s()*9
    if(i%4===3)continue
    lote(x-5,y-3,31,25,'#887B59')
    casa(x,y,14+12*s(),10+9*s(),-.13+.21*s())
    arvore(x-4,y,5.8)
  }
  for(let i=0;i<10;i++){
    const x=-268+i*38
    casa(x,238+s()*7,15+s()*11,10+s()*18,.07)
    arvore(x,274,4+6*s())
  }
  caminho(rio,108,'#2B4B38')
  caminho(rio,90,'#49704D')
  caminho(rio,80,'#9D8853')
  for(let i=0;i<600;i++){
    const x=s()*1130-550,y=s()*980-470
    k.lineWidth=123
    if(!k.isPointInStroke(new Path2D(rio),720+x,720+y))continue
    arvore(x,y,1+6*s())
  }
  caminho(rio,73,agua)
  caminho(rio,49,'#125B7D')
  caminho(rio,25,'#115778')
  k.setLineDash([3,17,6,23,38,45])
  caminho(rio,1.5,'#C6FFFE53')
  k.setLineDash([])
  const estrada='M406 -772 Q73 -365 173 -192 C185 -86 142 8 202 202 Q237 401 461 728'
  caminho(estrada,22,'#373D34')
  caminho(estrada,16,'#C5B68A')
  caminho(estrada,11,'#6C766E')
  caminho('M158 38 L203 203',21,'#394442')
  caminho('M158 38 L203 203',16,'#C2C4AE')
  caminho('M158 38 L203 203',11,'#5D7472')
  k.setLineDash([6,9])
  caminho(estrada,1.4,'#EBDAAA')
  k.setLineDash([])
  return k
}
function textura(){
  if(cores)return
  const seco=terreno()
  const h=base()
  h.fillStyle=agua
  h.fill(new Path2D(reserva))
  h.strokeStyle='#50A1AD'
  h.lineWidth=1
  h.stroke(new Path2D(reserva))
  h.save()
  h.clip(new Path2D(reserva))
  for(let i=0;i<830;i++){
    h.fillStyle=i%2?'#A7C9CF18':'#001B3C23'
    h.fillRect(-132+310*rnd(i*18+7),-134+288*rnd(43*i),rnd(89*i)*19,1.1)
  }
  h.restore()
  cores=seco.canvas
  alagado=h.canvas
  // A textura granular é sintética e usa a mesma máscara que a cor.
  const dados=seco.getImageData(0,0,1440,1440).data
  const lago=h.getImageData(0,0,1440,1440).data
  function simular(x,y,cheia){
    const i=(x+y*1440)*4
    const [a,b,c]=[dados[i],dados[i+1],dados[i+2]]
    const molhado=(c>b+14&&b>a+8)||(cheia&&lago[i+3]>115)
    const sal=rnd((x>>1)*269.1+(y>>1)*7.61)
    const gran=sal*.81+.19*rnd(i)
    const base=molhado?4+gran**4*19:(.54*a+.31*b+.04*c)*(.33+gran*1.45)+22*gran
    return [base*.93,base,base*1.055]
  }
  radarBase=mapaPixels(1440,1440,(x,y)=>simular(x,y,false))
  radarCheia=mapaPixels(1440,1440,(x,y)=>simular(x,y,true))
}

// Camada de nuvens separada da superfície nas duas passagens de câmera.
function nevoa(){
  if(!flocos)flocos=mapaPixels(1024,768,(x,y)=>{
    const a=fractal(x/206+.9,y/173,7)
    const b=fractal(x/161+a*.78,y/209-.2+a,6)
    const luz=.42+.56*e(.24,.69,a*.56+.44*b)
    const peso=e(.29,.55,b*.46+.54*a)
    return [221*luz,234*luz,247*luz,252*peso]
  })
  return flocos
}
export function nuvem(cx,y,w,h,alphaN=1){
  alpha(alphaN,()=>grupo(cx,y,1,0,()=>{
    if(!cobertura){
      const o=document.createElement('canvas')
      o.width=730;o.height=192
      const ctx=o.getContext('2d')
      ctx.drawImage(nevoa(),91,321,730,192,0,0,730,192)
      const mascara=document.createElement('canvas')
      mascara.width=730;mascara.height=192
      const p=mascara.getContext('2d')
      for(let j=0;j<25;j++){
        const x=77+j*24,y=103+sin(j)*14,r=42+rnd(j*5)*58
        const b=p.createRadialGradient(x,y,0,x,y,r)
        b.addColorStop(0,'white');b.addColorStop(.48,'#FFFFFFD8');b.addColorStop(1,'#FFFFFF00')
        p.fillStyle=b
        p.fillRect(0,0,730,192)
      }
      ctx.globalCompositeOperation='destination-in'
      ctx.drawImage(mascara,0,0)
      cobertura=o
    }
    g.drawImage(cobertura,-w/2,-h/2,w,h)
  }))
}
function nuvens(forca){
  if(forca<=0)return
  const dx=840*(1-forca)
  alpha(.86*forca,()=>{
    g.drawImage(nevoa(),-855+dx+49*cos(t*.76),-594+40*sin(.67*t),1600,1200)
    g.drawImage(nevoa(),-643-dx-82*cos(.57*t),-590+87*sin(.32*t),1488,1116)
  })
  nuvem(-740*(1-forca)+36*sin(t),-14,1172,610,forca)
  nuvem(876*(1-forca)+48*cos(t),-20,945,491,forca)
  alpha(.84*forca**2,()=>rect(-676,-630,1352,1252,radial(0,-20,429,'#C8D9E6','#B2BFCC96','#B2BFCC00')))
}

export function paisagem({x=cx,y=699,w=860,h=745,s=1,ang=0,destaque=0,coberto=0,
  radar=0,inundacao=0,comparar=-1441,limite=1,desenhar=true,alvoCor=V,pixel=false,dy=0,dx=0,medir=false}={}){
  textura()
  const box=new Path2D()
  box.roundRect(x-w/2,y-h/2,w,h,17)
  curva(box,'#0D191E')
  recortar(box,()=>{
    grupo(x+dx,y+dy,s,ang,()=>{
      const mostrar=c=>g.drawImage(c,-720,-720)
      if(desenhar){
        mostrar(cores)
        if(inundacao>0){
          const p=new Path2D()
          p.ellipse(-16,127,327*inundacao,290*inundacao,0,0,tau)
          recortar(p,()=>mostrar(alagado))
        }
      }
      if(radar>0){
        alpha(radar,()=>{
          const p=new Path2D()
          p.rect(-721,-720,-1+1443*limite,1440)
          recortar(p,()=>{
            mostrar(radarBase)
            if(comparar>=-720){
              const r=new Path2D()
              r.rect(-comparar,-720,720+comparar,1440)
              recortar(r,()=>mostrar(radarCheia))
            }
          })
        })
      }
      nuvens(coberto)
      if(destaque>0){
        const foco=new Path2D()
        foco.rect(-725,-725,1450,1450)
        foco.roundRect(-115,-133,251,207,13)
        alpha(.44*destaque,()=>{
          g.fillStyle=K
          g.fill(foco,'evenodd')
        })
        alpha(destaque,()=>{
          const z=1+Math.max(0,1-destaque)*.63
          alvo(10,-30,255*z,208*z,alvoCor,31)
          if(!medir){
            sinal(10,-30,8,alvoCor)
            const rr=fr(t*1.64)
            alpha(1-rr,()=>circ(10,-30,14+rr*46,null,alvoCor,2.1))
          }
        })
      }
      if(pixel){
        alvo(-132,111,60,60,frio,15)
        circ(-132,111,9,null,W,2)
      }
    })
    rect(x-w/2,y-h/2,w,h,radial(x,y,Math.hypot(w,h)*.53,'#08223100','#13233605','#06122362'))
  })
  curva(box,null,'#899BA9',2)
  if(medir)alvo(x,y,w+16,h+16,frio,24)
}
function titulo(a,b){
  pista(a,cx,313,neve,29)
  if(b)mono(b,cx,1133,28,prata)
}
export function campo(){
  const retorno=t>35
  const u=retorno?e(56.26,57.43):e(16.76,19.1)
  const v=retorno?.94-.10*e(57.2,57.9):e(18.76,19.97)
  const w=retorno?e(56.37,56.83):e(17.05,17.69)
  const zoom=retorno?1.13+.4*u:.81+.42*u
  const rolar=retorno?-.044+.06*u:.143-.181*u
  paisagem({h:708,s:zoom,ang:rolar,coberto:v,destaque:w,dy:20*u})
  titulo('RIVER VALLEY',retorno?'EXAMPLE':'ILLUSTRATION')
  flash(retorno?56.39:16.94,cx,682,.25)
}
export function cheia(){
  const u=e(75.73,77.95), z=e(77.29,79.52), v=e(79.86,80.83)
  const recuo=e(81.93,83.02)
  const s=.895+.093*e(73.72,75.56)+.79*z-.52*recuo
  const x=m(75.73,77.95,-466,460)
  const mask=e(77.21,77.98)
  paisagem({w:866,h:700,s,radar:1-v,comparar:x/s,
    destaque:mask,inundacao:e(79.53,81.54),medir:true,dy:43*z})
  titulo('FLOOD SIMULATION')
  if(u>0&&u<1){
    const xx=cx-x
    rect(xx-21,349,42,700,grad(xx-21,0,xx+21,0,'#A7E5FD00','#A7E5FD77','#A7E5FD00'))
    linha(xx,348,xx,1050,frio,4)
    circ(xx,701,22,K,frio,3)
    curva(`M${xx-14} 701 l9 -7 v14 Z M${xx+14} 701 l-9 -7 v14 Z`,W)
  }
  const tag=(texto,x,cor)=>{
    rect(x-81,377,162,53,'#0C141DED',cor,1.45,7)
    mono(texto,x,403,31,cor)
  }
  if(x<261)tag('BEFORE',192,neve)
  if(x>-247)tag('AFTER',832,frio)
  alpha(1-e(79.8,80.25),()=>mono('SIMULATED RADAR',cx,1129,28,prata))
  alpha(e(80.28,80.77),()=>mono('FLOODED FIELD',cx,1129,30,frio))
  flash(80.57,cx,635,.18)
}
