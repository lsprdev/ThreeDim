// Camadas de motion e texto. Coordenadas sempre em pixels de entrega.
import {g,t,f,V,W,B,grupo,alpha,grad,radial,rect,circ,linha,curva,arco,tracos,mais,
        sin,cos,tau,PI,brilho,logo,texto,letreiro,lim,suavizar,mix,marcaCanal} from './pulso.mjs'

export const cx=502,azul='#72DBFF',ouro='#FFB755',neve='#EBF0F4',aco='#8EA7B7',tinta='#090E15'
export const e=(a,b,v=t)=>suavizar(a,b,v),sair=(a,b,v=t)=>1-(1-lim((v-a)/(b-a)))**4
export const mono=(s,x,y,size=32,c=neve)=>texto(s,x,y,size,c,'Mono',400)
export const gauss=(x,tam)=>Math.exp(-((x/tam)**2))
export function titulo(txt,x,y,w,h,c=neve,contorno=0){
  g.save()
  g.font='400 160px Sprint'
  const m=g.measureText(txt)
  const r=(m.actualBoundingBoxLeft+m.actualBoundingBoxRight)/(m.actualBoundingBoxAscent+m.actualBoundingBoxDescent)
  letreiro(txt,x,y,Math.min(w,h*r*1.08),Math.min(h,w/r*1.30),c,contorno)
  g.restore()
}
export function alvo(x,y,w,h,c=V,l=22,r=5){
  for (const i of [-1,1])for(const j of [-1,1]){
    const a=x+i*w/2, b=y+j*h/2
    linha(a,b,a-l*i,b,c,r)
    linha(a,b,a,b-l*j,c,r)
  }
}
export function sol(x,y,r,cor=ouro){
  brilho(x,y,3.9*r,cor,.32)
  circ(x,y,r*.75,grad(x-r,y-r,x+r,y+r,'#FFF7C1',cor,'#FB852F'))
  for(let j=0;j<12;j++){
    const a=tau*j/12+t*.13
    const q=j%3?1.24:1.46
    linha(x+r*.99*cos(a),y+r*.99*sin(a),x+r*q*cos(a),y+r*q*sin(a),cor,r*.082)
  }
}
export function lampada(x,y,r,on){
  grupo(x,y,r/40,0,()=>{
    const c=on?azul:aco
    if(on)brilho(0,0,67,c,.55)
    curva('M-9 15 Q-9 10 -16 3 A21 21 0 1 1 16 3 Q9 10 9 15 Z',on?azul:null,c,3.7)
    linha(-9,22,9,22,c,4);linha(-6,29,6,29,c,4.6)
    if(on)for(let j=0;j<7;j++){
      const a=-PI/2+(j-3)*PI/5.7
      linha(29*cos(a),-11+29*sin(a),36*cos(a),-11+36*sin(a),c,3.4)
    }
    else {
      linha(-30,24,27,-32,tinta,10)
      linha(-30,24,27,-32,neve,4.2)
    }
  })
}
export function estado(on,x=cx,y=299){
  const c=on?azul:neve
  rect(x-190,y-37,380,74,'#0B121BEE',on?'#487489':'#5A646E',2,37)
  lampada(x-137,y+2,32,on)
  mono('BACKLIGHT '+(on?'ON':'OFF'),x+30,y,33,c)
}
export function fundo(dia=0,frio=.15,raios=0){
  rect(0,0,1080,1920,radial(508,759,985,'#24303B','#131C25','#0B1018','#090C10'))
  alpha(frio,()=>rect(0,0,1080,1700,radial(710,742,712,'#135383','#182E46A6','#0B141C00')))
  alpha(dia,()=>{
    rect(0,0,1080,1700,radial(132,453,937,'#966039','#534638','#22272A70','#151B2100'))
    const px=12+sin(t*.44)*65
    if(raios)alpha(raios,()=>{
      grupo(px,520,1,-.40,()=>{
        for (let i=0;i<8;i++){
          const x=80*i-240
          rect(x,-995,52,2000,grad(x,0,x+52,0,'#FFD48800','#FFD48812','#FFF6CA0A','#FFD48800'))
        }
      })
      brilhoSolar(82+px*.29,428)
    })
  })
  alpha(.25,()=>{
    for(let j=0;j<34;j++)for(let i=0;i<27;i++)
      rect(i*42+3,j*42+104,2.2,2.2,'#ADC0C9')
    for(const i of [1,5,9,13,17,21,25])for(const j of [1,5,9,13,17,21,25])
      mais(i*42+4,j*42+231,6,'#A0AFB5',1.8)
  })
}
function brilhoSolar(x,y){
  brilho(x,y,400,'#FFB343',.30)
  for(let j=0;j<6;j++)arco(x,y,147+j*44,-.92,.73,'#FFCE792E',1.8)
  sol(x,y,43)
}
export function arcos(p=1){
  alpha(.39*p,()=>{
    const r=475+8*cos(t*1.6)
    for(let j=0;j<112;j++){
      const a=j*tau/112+sin(t*.56)*.13
      const l=j%7?8:25
      linha(cx+r*cos(a),751+r*sin(a),cx+(r+l)*cos(a),751+(r+l)*sin(a),j%7?'#91A9B3':neve,j%7?1.5:3)
    }
    arco(cx,751,r-13,-1.2,.18,'#93ACB1',2)
    arco(cx,751,r-13,1.94,3.34,'#93ACB1',2)
  })
}
export function marca(p=0){
  rect(0,0,1080,360,grad(0,135,0,360,'#090C10','#090C10BC','#090C1000'))
  logo(145,175,124)
  texto(marcaCanal,780,178,28,neve,'Grotesk',400)
  alpha(p,()=>mono('OUR 3D MODEL',389,179,25,'#CFDBDF'))
}

// Encaixe óptico por linha. O centro da palavra acompanha o áudio original.
function linhaFalada(frase,y,tam,maximo,ativa,cor,condensada){
  g.save()
  g.font=condensada?'400 160px Sprint':'700 '+tam+'px Grotesk'
  g.textBaseline='alphabetic'
  g.textAlign='left'
  const s=condensada?frase.toUpperCase():frase
  const m=g.measureText(s)
  const w=m.width,h=m.actualBoundingBoxAscent+m.actualBoundingBoxDescent
  const sx=Math.min(maximo/w,condensada?tam/h*1.16:1)
  const sy=condensada?Math.min(tam/h,sx*1.44):sx
  g.translate(-w*sx/2,y+(m.actualBoundingBoxAscent-m.actualBoundingBoxDescent)*sy*.5)
  g.scale(sx,sy)
  g.fillStyle=condensada&&cor===V?'#EFF6D4':W
  g.fillText(s,0,0)
  const termos=s.split(' ')
  if(ativa>=0&&ativa<termos.length){
    const trecho=termos.slice(0,ativa).join(' ')
    const a=trecho?g.measureText(trecho+' ').width:0
    const b=g.measureText(termos.slice(0,ativa+1).join(' ')).width
    g.beginPath();g.rect(a-6,-m.actualBoundingBoxAscent-20,b-a+18,h+40);g.clip()
    g.fillStyle=cor
    g.fillText(s,0,0)
  }
  g.restore()
}
const enfase=new Set([1,2,3,5,6,10,12,15,17,18,19,20,22,23,24,26,27,29,30,33,34])
export function legenda(cfg){
  const j=cfg.legendas.findLastIndex(v=>v[0]<=t+.0001)
  if(j<0)return
  const [a,b,s]=cfg.legendas[j],marca=cfg.palavras[j]
  const k=Math.max(0,marca.findLastIndex(i=>i<t+.043))
  const linhas=s.split('\n'),duas=linhas.length===2
  const n=duas?linhas[0].split(' ').length:0
  const cor=[14,15,16,17,18,32,33].includes(j)?ouro:j>=24&&j<=31?azul:V
  const forte=enfase.has(j),entrada=1-sair(a,a+.154)
  rect(0,1068,1080,852,grad(0,1068,0,1504,'#090C1000','#090C10B3','#090C10F8','#090C10'))
  grupo(cx-11*entrada,1342+16*entrada,1,forte?-.025:0,()=>{
    if(duas)linhaFalada(linhas[0],-72,73,791,k,cor,false)
    const foco=gauss(t-(marca[n]??a)-.045,.105)
    grupo(0,duas?45:0,1+(forte?.033:.009)*foco,0,()=>{
      linhaFalada(linhas.at(-1),0,forte?(duas?107:108):87,802,k-n,cor,forte)
    })
  })
  // A linha fina marca o início das dez cenas abaixo da área de leitura.
  const y=1548
  const q=846*f/cfg.quadros
  rect(78,y,846,2,'#2B3540')
  rect(78,y,q,2,'#687577')
  for(let i=0;i<cfg.cenas.length;i++) {
    const x=78+846*cfg.cenas[i].ini/cfg.quadros
    linha(x,y-4,x,y+4,i===0||x<78+q?'#ADC495':'#46505A',1.7)
  }
  circ(78+q,y,4.4,V)
}
