// Coordenadas de projeto em 1080 × 1920. Camadas de arte, marca e texto.
export let g, t, dados, logos, palavras, ganho
export const V='#D6FB04', W='#F5F6F2', S='#B6BBC1', B='#0C0E10', K='#08090A', D='#17191C'
export const PI=Math.PI, TAU=PI*2, {sin,cos,abs,min,max,pow,sqrt}=Math
export const clamp=p=>max(0,min(1,p)), mix=(a,b,p)=>a+(b-a)*p
export const u=(a,b,x=t)=>clamp((x-a)/(b-a))
export const suave=(a,b,x=t)=>{const p=u(a,b,x);return p*p*(3-2*p)}
export const ease=(a,b,x=t)=>1-(1-u(a,b,x))**4
export const pop=(a,b,x=t)=>{const p=u(a,b,x)-1;return 1+2.52*p**3+1.52*p**2}
export const exp=(a,b,x=t)=>{const p=u(a,b,x);return p<.5 ? 8*p**4 : 1-8*(p-1)**4}
export const sino=(a,d,x=t)=>Math.exp(-(((x-a)/d)**2))
export const ruido=i=>{const z=sin(i*19.199+63.733)*31943.3971;return z-Math.floor(z)}
export function inicio(tela,config,termos,marcas){
  g=tela.getContext('2d',{alpha:false,willReadFrequently:true})
  dados=config
  logos=marcas
  palavras=termos
}
export function quadro(f,cena){
  t=f/dados.fps
  const r=g.canvas.width/1080
  g.setTransform(r,0,0,r,0,0)
  g.globalAlpha=1
  g.lineJoin='round'
  g.lineCap='round'
  g.imageSmoothingQuality='high'
  g.textBaseline='middle'
  ganho=dados.onda[0].slice(1)
  for(let i=1;i<dados.onda.length;i++){
    const a=dados.onda[i-1], b=dados.onda[i], p=suave(a[0],b[0])
    ganho=[mix(a[1],b[1],p),mix(a[2],b[2],p)]
    if(t<b[0])break
  }
  g.save()
  cena()
  g.restore()
}
export function grupo(x,y,s,r,fn,sy=s){
  g.save()
  g.translate(x,y)
  if(r) g.rotate(r)
  g.scale(s,sy)
  fn()
  g.restore()
}
export function alpha(op,fn){
  if(op<=.0001)return
  g.save()
  g.globalAlpha*=clamp(op)
  fn()
  g.restore()
}
export function box(x,y,w,h,fill,stroke=null,lw=1,r=0){
  g.beginPath()
  if(r) g.roundRect(x,y,w,h,r)
  else g.rect(x,y,w,h)
  paint(fill,stroke,lw)
}
export function paint(f,s,l=2){
  if(f){g.fillStyle=f;g.fill()}
  if(s){g.strokeStyle=s;g.lineWidth=l;g.stroke()}
}
export function circ(x,y,r,fill,stroke=null,lw=2){
  if(r<=0)return
  g.beginPath()
  g.arc(x,y,r,0,TAU)
  paint(fill,stroke,lw)
}
export function arc(x,y,r,a,b,color,lw=2){
  g.beginPath()
  g.arc(x,y,r,a,b)
  paint(null,color,lw)
}
export function path(d,fill,stroke=null,lw=2){
  const p=typeof d==='string'?new Path2D(d):d
  if(fill){g.fillStyle=fill;g.fill(p)}
  if(stroke){g.strokeStyle=stroke;g.lineWidth=lw;g.stroke(p)}
}
export function line(x1,y1,x2,y2,color,width=2){
  g.beginPath()
  g.moveTo(x1,y1)
  g.lineTo(x2,y2)
  paint(null,color,width)
}
export function dash(array,fn,offset=0){
  g.save()
  g.setLineDash(array)
  g.lineDashOffset=offset
  fn()
  g.restore()
}
export function rad(x,y,r,c,to='#00000000'){
  const a=g.createRadialGradient(x,y,0,x,y,r)
  a.addColorStop(0,c)
  a.addColorStop(1,to)
  return a
}
export function grad(x,y,x2,y2,...cores){
  const a=g.createLinearGradient(x,y,x2,y2)
  cores.forEach((c,i)=>a.addColorStop(i/(cores.length-1),c))
  return a
}
export function glow(x,y,r,cor=V,op=.32){
  alpha(op,()=>circ(x,y,r,rad(x,y,r,cor,cor+'00')))
}
export function fonte(size,face='Grotesk',peso=700){
  g.font=`${face==='Grotesk'?peso:400} ${size}px ${face}`
}
export function txt(text,x,y,size,cor=W,face='Grotesk',align='center',maxw=Infinity,peso=700){
  fonte(size,face,peso)
  const met=g.measureText(text)
  if(met.width>maxw)fonte(size*maxw/met.width,face,peso)
  const m=g.measureText(text)
  g.fillStyle=cor
  g.textAlign=align
  g.fillText(text,x,y+(m.actualBoundingBoxAscent-m.actualBoundingBoxDescent)/2)
}
export const mono=(str,x,y,s=27,c=S,align='center')=>txt(str,x,y,s,c,'Mono',align)
export function marca(escura=false,centro=false,op=1){
  alpha(op,()=>{
    const img=logos[escura?1:0]
    const w=centro?155:139
    g.drawImage(img,centro?540-w/2:92,191,w,w*img.height/img.width)
    if(!centro) txt('@HighTechInSeconds',916,210,29,escura?B:'#CED0D0','Grotesk','right',400,400)
  })
}
// Camada independente. Sem campanha, não acrescenta elementos ao vídeo.
export function insercao(desenhar){
  if(desenhar)grupo(516,1218,1,0,desenhar)
}
export function legenda(cor=V,meio=510,cy=1426,tam=67) {
  const l=dados.legendas.find(([a,b])=>a<=t && t<b)
  if(!l)return
  const [a,b,str]=l, linhas=str.split('\n')
  const ativo=palavras.filter(([p])=>p>=a-.035 && p<b && p<=t+.038).length-1
  const entrada=ease(a,a+.133)
  let n=0
  alpha(.42+.58*entrada,()=>grupo(meio,cy+14*(1-entrada),1,0,()=>{
    for(const [i,l] of linhas.entries()){
      const y=(i-(linhas.length-1)*.5)*tam*1.10
      fonte(tam)
      const largo=g.measureText(l).width
      const medida=min(tam,tam*818/largo)
      fonte(medida)
      let x=-g.measureText(l).width*.5
      g.textAlign='left'
      g.textBaseline='alphabetic'
      for(const palavra of l.split(' ')){
        const realce=n++===ativo
        g.fillStyle=realce?cor:W
        g.shadowColor='#000000dc'
        g.shadowBlur=9*g.canvas.width/1080
        g.fillText(palavra,x,y+medida*.34)
        x+=g.measureText(palavra+' ').width
      }
    }
  }))
}
export function grade(op=.19,passo=36,dy=0){
  g.save()
  g.globalAlpha*=op
  g.fillStyle=S
  for(let j=-1;j<1920/passo+1;j++)for(let i=0;i<=1080/passo;i++){
    g.fillRect(i*passo-1, j*passo+dy%passo-1,2.4,2.4)
  }
  g.restore()
}
export function cruz(x,y,r=9,cor=S,l=2){
  line(x-r,y,x+r,y,cor,l)
  line(x,y-r,x,y+r,cor,l)
}
export function serie(x0,x1,fn,cor,lw=4,n=250){
  g.beginPath()
  for(let i=0;i<=n;i++){
    const p=i/n
    g.lineTo(mix(x0,x1,p),fn(p))
  }
  paint(null,cor,lw)
}
export function onda(x0,x1,y,h,ciclos,fase,cor,lw=5,janela=false){
  serie(x0,x1,p=>y-h*cos(fase+ciclos*TAU*(p-.5))*(janela?sin(PI*p)**.8:1),cor,lw)
}
