// Ferramentas do estilo Pulso do HTIS. Uma tela e um relógio por página.
export let g, t, f, imagens, formato, marcaCanal, largura, altura
export const V='#D6FB04', W='#F5F6F2', S='#B6BBC1', B='#0B0D0F', K='#080A0C', G='#17191C', A='#67717A'
export const {sin,cos,PI,min,max,abs,hypot}=Math, tau=2*PI
export const lim=p=>max(0,min(1,p)),mix=(a,b,p)=>a+(b-a)*p
export const u=(a,b,x=f)=>lim((x-a)/(b-a))
export const suavizar=(a,b,x=f)=>{ const p=u(a,b,x); return p*p*(3-2*p) }
export const sair=(a,b,x=f)=>1-(1-u(a,b,x))**4
export const salto=(a,b,x=f)=>{ const p=u(a,b,x)-1; return 1+2.48*p**3+1.48*p**2 }
export const toque=(a,d,x=f)=>Math.exp(-(((x-a)/d)**2))
export function iniciar(canvas,recursos,perfil,tela){
  g=canvas.getContext('2d',{alpha:false,willReadFrequently:true})
  imagens=recursos
  marcaCanal=perfil.handle
  formato=tela
  ;({width:largura,height:altura}=perfil.formats[tela])
  if(largura*canvas.height!==altura*canvas.width)throw Error('Verifique a proporção da composição.')
}
export function desenhar(frame,fps,fn){
  f=frame
  t=f/fps
  g.save()
  const escala=g.canvas.width/largura
  g.setTransform(escala,0,0,escala,0,0)
  g.lineJoin='round'
  g.lineCap='round'
  g.textBaseline='middle'
  fn()
  g.restore()
}
export function grupo(x,y,s,r,fn,sy=s){
  g.save()
  g.translate(x,y)
  if(r)g.rotate(r)
  g.scale(s,sy)
  fn()
  g.restore()
}
export function alpha(p,fn){
  if(p<=.001)return
  g.save()
  g.globalAlpha*=lim(p)
  fn()
  g.restore()
}
export function pintar(fill,stroke,lw=2){
  if(fill){g.fillStyle=fill;g.fill()}
  if(stroke){g.strokeStyle=stroke;g.lineWidth=lw;g.stroke()}
}
export function rect(x,y,w,h,fill,stroke=null,lw=2,r=0){
  g.beginPath()
  if(r)g.roundRect(x,y,w,h,r)
  else g.rect(x,y,w,h)
  pintar(fill,stroke,lw)
}
export function linha(x,y,xx,yy,c,l=2){
  g.beginPath()
  g.moveTo(x,y)
  g.lineTo(xx,yy)
  pintar(null,c,l)
}
export function mais(x,y,r,c,l=2){
  linha(x-r,y,x+r,y,c,l)
  linha(x,y-r,x,y+r,c,l)
}
export function arco(x,y,r,a,b,c,l=2){
  if(r<=0)return
  g.beginPath()
  g.arc(x,y,r,a,b)
  pintar(null,c,l)
}
export function circ(x,y,r,fill,stroke=null,lw=2){
  if(r<=0)return
  g.beginPath()
  g.arc(x,y,r,0,tau)
  pintar(fill,stroke,lw)
}
export function curva(d,fill,stroke=null,lw=2){
  const p=typeof d==='string'?new Path2D(d):d
  if(fill){g.fillStyle=fill;g.fill(p)}
  if(stroke){g.strokeStyle=stroke;g.lineWidth=lw;g.stroke(p)}
}
export function recortar(d,fn){
  g.save()
  g.clip(d)
  fn()
  g.restore()
}
export function janela(x,y,w,h,fn){
  const p=new Path2D()
  p.rect(x,y,w,h)
  recortar(p,fn)
}
export function disco(x,y,r,fn){
  const p=new Path2D()
  p.arc(x,y,r,0,tau)
  recortar(p,fn)
}
export function tracos(d,p,fn){
  g.save()
  g.setLineDash(d)
  g.lineDashOffset=p
  fn()
  g.restore()
}
function cores(p,lista){
  lista.forEach((cor,i)=>p.addColorStop(i/(lista.length-1),cor))
  return p
}
export const grad=(x,y,xx,yy,...cc)=>cores(g.createLinearGradient(x,y,xx,yy),cc)
export const radial=(x,y,r,...cc)=>cores(g.createRadialGradient(x,y,0,x,y,r),cc)
export function brilho(x,y,r,c=V,p=.32){
  alpha(p,()=>circ(x,y,r,radial(x,y,r,c,c+'00')))
}
export function sinal(x,y,r=8,c=V){
  brilho(x,y,r*5,c,.42)
  circ(x,y,r,c)
  circ(x,y,r*.36,W)
}
export function escala(r,n,forte=5,cor=S,h=19,movel=0){
  for(let i=0;i<n;i++){
    const a=tau*i/n+movel
    const b=r-h*(i%forte?.44:1)
    linha(cos(a)*b,sin(a)*b,cos(a)*r,sin(a)*r,i%forte?A:cor,i%forte?1.9:3.1)
  }
}
export function parafuso(x,y,r,rot){
  grupo(x,y,1,rot,()=>{
    circ(0,0,r+3,K,A,2)
    circ(0,0,r,grad(-r,-r,r,r,'#B4BAC2','#394147','#121619'),S,1.8)
    linha(-.6*r,0,.6*r,0,K,3.6)
  })
}
export function texto(txt,x,y,size,c=W,familia='Grotesk',peso=700){
  g.font=`${familia==='Grotesk'?peso:400} ${size}px ${familia}`
  g.textAlign='center'
  const m=g.measureText(txt)
  g.fillStyle=c
  g.fillText(txt,x,y+(m.actualBoundingBoxAscent-m.actualBoundingBoxDescent)/2)
}
export function letreiro(txt,x,y,w,h,c=W,borda=0){
  if(w<=0||h<1)return
  grupo(x,y,1,0,()=>{
    g.font='400 160px Sprint'
    g.textAlign='center'
    g.textBaseline='alphabetic'
    const m=g.measureText(txt)
    const th=m.actualBoundingBoxAscent+m.actualBoundingBoxDescent
    g.scale(w/(m.actualBoundingBoxLeft+m.actualBoundingBoxRight),h/th)
    const ax=(m.actualBoundingBoxLeft-m.actualBoundingBoxRight)/2
    const ay=(m.actualBoundingBoxAscent-m.actualBoundingBoxDescent)/2
    if(borda){
      g.strokeStyle=c;g.lineWidth=borda*th/h;g.strokeText(txt,ax,ay)
    }else{
      g.fillStyle=c;g.fillText(txt,ax,ay)
    }
  })
}
export function logo(x,y,w,cor='volt'){
  const img=imagens[cor]
  const h=w*img.height/img.width
  g.drawImage(img,x-w/2,y-h/2,w,h)
}
export function grafite(x,y){
  rect(0,0,largura,altura,radial(x,y,1065,'#1D2226',B))
  alpha(.2,()=>{
    g.fillStyle=S
    for(let j=0;j<altura;j+=36)for(let i=0;i<=largura;i+=36){
      g.fillRect(i-1,j-1+t*4,2.4,2.4)
    }
  })
  rect(0,0,largura,250,grad(0,0,0,250,B,B+'00'))
  rect(0,altura-300,largura,300,grad(0,altura-300,0,altura,B+'00',B))
}
