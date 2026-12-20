// Marcas gráficas comuns às escalas do filme. Desenho em pixels de 1920 × 1080.
import { g,t,V,W,rect,linha,circ,alpha,grad,radial,lim,mix,grupo,brilho,arco,mais,tracos,sinal } from './pulso.mjs'
import { letra,caixa,ponto,caminho,branco,legenda,titulo,carimbo,A,tempo } from './arte.mjs'
export const azul='#83d3ed',laranja='#ff945b',menta='#a4d9cc',cinza='#95a6a8',noite='#0a151b',escuro='#13272c'
export const tau=Math.PI*2
export const ease=(v,a=0,b=1)=>A(a,b,v)
export const lin=(v,a=0,b=1)=>tempo(a,b,v)
export function fundo(v=0,x=830,y=440){
  rect(0,0,1920,1080,radial(x,y,1150,'#1e3536','#101e23','#080f14'))
  rect(0,0,1920,1080,grad(0,0,0,1080,'#06121982','#07121200','#070c10a0'))
  for(let j=-1;j<28;j++)for(let i=-1;i<49;i++)circ((i+.5)*42+(t*1.5)%42,(j+.5)*42+Math.sin(v)*4,1.35,'#95b3ab31')
}
export function sombra(x,y,r=230,a=.57){
  grupo(x,y,1,0,()=>circ(0,0,r,radial(0,0,r,'rgba(0,6,10,'+a+')','#01081200')),.45)
}
export function persiana(ini=840,k=1,direita=true){
  const a=direita?ini:1920-ini
  alpha(k,()=>rect(0,0,1920,1080,grad(a,0,a+(direita?342:-342),0,'#08161b00','#071317e2','#081217fb')))
}
export function rodape(a=1){
  alpha(a,()=>rect(0,678,1920,402,grad(0,678,0,1074,'#06101400','#071113ac','#061014f5')))
}
export function selo(texto,a=1,x=105,y=94){
  alpha(a,()=>{
    g.font='400 31px Mono'
    caixaFundo(x-18,y-31,65+g.measureText(texto).width,62)
    carimbo(texto,x,y)
  })
}
export function caixaFundo(x,y,w,h){caixa(g,x,y,w,h,4,'#07151ae6')}
export function tipo(s,x,y,h=47,c=branco,a=1,fam='Grotesk',al='center',w=1720){
  alpha(a,()=>letra(g,s,x,y,h,c,fam,al,w))
}
export function mono(s,x,y,h=39,c=branco,a=1,al='center',w=1720){tipo(s,x,y,h,c,a,'Mono',al,w)}
export function seta(x,y,xx,yy,c=V,l=6,k=1,ponta=18){
  if(k<=.001)return
  const q=lim(k),dx=(xx-x)*q,dy=(yy-y)*q
  const r=Math.min(Math.hypot(dx,dy)*.52,ponta)
  const ux=dx/(Math.hypot(dx,dy)||1),uy=dy/(Math.hypot(dx,dy)||1)
  linha(x,y,x+dx-r*ux*.83,y+dy-r*uy*.83,c,l)
  grupo(x+dx,y+dy,1,Math.atan2(dy,dx),()=>{
    g.beginPath();g.moveTo(0,0);g.lineTo(-r*1.4,-r*.75);g.lineTo(-r*1.4,r*.75);g.closePath()
    g.fillStyle=c;g.fill()
  })
}
export function trilho(pts,p,col=V,larg=5,rastro=.16,raio=11){
  const dist=[0]
  for(let i=1;i<pts.length;i++)dist.push(dist.at(-1)+Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]))
  const len=dist.at(-1)
  const em=u=>{
    const s=len*lim(u),k=Math.min(pts.length-2,dist.findLastIndex(z=>z<=s))
    return ponto(pts[k],pts[k+1],(s-dist[k])/(dist[k+1]-dist[k]||1))
  }
  const pos=em(p)
  alpha(lim((1+rastro-p)*10),()=>{
    const segmentos=26
    for(let j=1;j<=segmentos;j++){
      const u=p-rastro*(1-j/segmentos)
      alpha(j/segmentos,()=>linha(...em(u-rastro/segmentos),...em(u),col,larg))
    }
    if(p>=0&&p<=1){brilho(...pos,raio*7,col,.51);sinal(...pos,raio,col)}
  })
  return pos
}
export function tique(x,y,r,q,col=V){
  if(!q)return
  arco(x,y,r,-Math.PI*.5,-Math.PI*.5+tau*q,col,r*.105)
  caminho(g,[[x-r*.46,y],[x-r*.13,y+r*.31],[x+r*.51,y-r*.34]],col,r*.134,lim(1.64*q-.64))
}
export function onda(x,y,w,h,col,k,phi=0,ondas=3){
  const pts=Array.from({length:201},(_,i)=>[x+w*i/200,y-h*Math.sin(tau*ondas*i/200+phi)*Math.sin(Math.PI*i/200)**2])
  caminho(g,pts,col,5,k)
}
export function fechar(x,y,r,c=V){
  arco(x,y-r*.23,r*.55,Math.PI,tau,c,r*.15)
  caixa(g,x-r*.85,y-r*.26,r*1.7,r*1.16,r*.18,c)
  circ(x,y+r*.17,r*.14,noite)
  linha(x,y+r*.18,x,y+r*.43,noite,r*.12)
}
export function telaBase(cx,cy,w,h){
  g.save()
  g.shadowBlur=32;g.shadowColor='#0008';g.shadowOffsetY=20
  caixa(g,cx-w/2-19,cy-h/2-18,w+38,h+36,26,'#263236','#465659',2)
  g.shadowBlur=0;g.shadowColor='transparent'
  caixa(g,cx-w/2-5,cy-h/2-5,w+10,h+10,12,'#070c10','#52656a',2)
  caixa(g,cx-w/2,cy-h/2,w,h,9,grad(cx-w/2,cy-h/2,cx+w/2,cy+h/2,'#16282d','#0e1c20','#0b161a'))
  g.restore()
}
