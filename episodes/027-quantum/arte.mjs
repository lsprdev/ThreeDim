import * as T from 'three'
import { g,t,V,W,rect,linha,grupo,alpha,lim,mix,suavizar,texto,imagens } from './pulso.mjs'
import { objetos, materiais, pegar, por, projetar } from './lente.mjs'

export const A=(a,b,c=t)=>suavizar(a,b,c)
export const tempo=(a,b,c=t)=>lim((c-a)/(b-a))
export const sair=(a,b,c=t)=>1-(1-tempo(a,b,c))**4
export const ponto=(a,b,q)=>a.map((x,i)=>mix(x,b[i],q))
export function repetir(base,lista){
  for(const grupo of lista){
    const p=objetos[base].clone()
    objetos[grupo]=p
    objetos[base].parent.add(p)
    p.traverse(o=>{
      if(!o.isMesh)return
      o.material=o.material.clone()
      materiais[grupo+'_'+o.material.name]=o.material
    })
  }
}
const desenhos=new Map()
export function textura(grupo,tipo,w,h,desenhar,{luz=0,difusa=1,metal=.03,rug=.41,dinamica=false}={}){
  const mat=pegar(grupo,tipo)
  if(!mat)throw Error('Superfície ausente '+grupo+' / '+tipo)
  if(!desenhos.has(mat)){
    const c=document.createElement('canvas');c.width=w;c.height=h
    const ctx=c.getContext('2d',{alpha:false})
    const tex=new T.CanvasTexture(c)
    tex.flipY=grupo==='Vidro'
    tex.colorSpace=T.SRGBColorSpace
    tex.anisotropy=8
    mat.map=tex;mat.color.setRGB(difusa,difusa,difusa)
    mat.roughness=rug;mat.metalness=metal
    if(luz>0){
      mat.emissiveMap=tex;mat.emissive.setRGB(1,1,1);mat.emissiveIntensity=luz
    }
    mat.needsUpdate=true
    desenhos.set(mat,{ctx,tex})
  }else if(!dinamica)return
  const {ctx,tex}=desenhos.get(mat)
  ctx.save()
  ctx.lineJoin='round';ctx.lineCap='round'
  ctx.textBaseline='middle'
  desenhar(ctx,w,h)
  ctx.restore();tex.needsUpdate=true
}
export function letra(c,text,x,y,h,cor='#fbf9f2',fam='Grotesk',alinha='center',max=1e4,peso=700){
  c.font=(fam==='Grotesk'?peso:400)+' '+h+'px '+fam;c.fillStyle=cor;c.textAlign=alinha
  c.textBaseline='alphabetic'
  const m=c.measureText(text)
  c.fillText(text,x,y+(m.actualBoundingBoxAscent-m.actualBoundingBoxDescent)/2,max)
}
export function fio(c,x,y,a,b,cor,w=2){
  c.lineWidth=w;c.strokeStyle=cor;c.beginPath();c.moveTo(x,y);c.lineTo(a,b);c.stroke()
}
export function caixa(c,x,y,w,h,r,cor,borda,l=2){
  c.beginPath();c.roundRect(x,y,w,h,r)
  if(cor){c.fillStyle=cor;c.fill()}
  if(borda){c.strokeStyle=borda;c.lineWidth=l;c.stroke()}
}
export function pontoLuz(c,x,y,r,cor,borda,l=2){
  c.beginPath();c.arc(x,y,r,0,2*Math.PI)
  if(cor){c.fillStyle=cor;c.fill()}
  if(borda){c.strokeStyle=borda;c.lineWidth=l;c.stroke()}
}
export function caminho(c,pts,cor,w=2,q=1){
  if(!q)return
  c.beginPath();c.moveTo(...pts[0])
  for(let j=1;j<pts.length;j++){
    const k=lim((pts.length-1)*q-j+1)
    c.lineTo(...ponto(pts[j-1],pts[j],k))
    if(k<1)break
  }
  c.lineWidth=w;c.strokeStyle=cor;c.stroke()
}
export function grade(c,w,h,cor,passo=48){
  for(let x=0;x<=w;x+=passo)fio(c,x,0,x,h,cor,1.4)
  for(let y=0;y<=h;y+=passo)fio(c,0,y,w,y,cor,1.4)
}
export const branco='#f4f0e5',chumbo='#17252b',cobre='#cd542d'
export function cadeado(c,x,y,s,cor){
  c.save();c.translate(x,y);c.scale(s,s)
  c.beginPath();c.arc(0,-4,9,-Math.PI,0);c.strokeStyle=cor;c.lineWidth=4;c.stroke()
  caixa(c,-14,-5,28,19,3,cor)
  c.restore()
}
export function quatro(c,x,y,dist,r,on=[],cor=V,base='#d4dcd8',barra='#7c8c8f'){
  fio(c,x-dist*1.5,y,x+dist*1.5,y,barra,r*.2)
  for(let j=0;j<4;j++)pontoLuz(c,x+(j-1.5)*dist,y,r,on.includes(j)?cor:base)
}
export function legenda(s,x,y,d=35,col=branco,a=1,al='left',fam='Mono'){
  alpha(a,()=>{
    g.shadowColor='#040c10ae';g.shadowBlur=16;g.shadowOffsetY=4
    letra(g,s,x,y,d,col,fam,al)
  })
}
export function carimbo(s,x=112,y=94,a=1,c=branco){
  alpha(a,()=>{
    g.shadowColor='#0009';g.shadowBlur=10;g.shadowOffsetY=3
    rect(x,y-14,9,29,V)
    letra(g,s,x+26,y,31,c,'Mono','left')
  })
}
export function titulo(s,x,y,d,a=1,cor=branco,align='left'){
  alpha(a,()=>{
    g.shadowColor='#0913159f';g.shadowBlur=20;g.shadowOffsetY=5
    letra(g,s,x,y+18*(1-a),d,cor,'Grotesk',align,1730)
  })
}
export function mira(x,y,r,p,col=V){
  if(!p)return
  g.save()
  g.globalAlpha*=lim(p*2)
  g.beginPath();g.arc(x,y,r*(1.15-.15*p),-.57*Math.PI,Math.PI*(2*p-.57))
  g.strokeStyle=col;g.lineWidth=4;g.shadowColor='#0006';g.shadowBlur=5;g.stroke()
  g.restore()
}
export function rotulo(s,obj,centro,alvo,a=1,raio=6,cor=branco,d=37){
  const [x,y]=projetar(centro,obj),[ax,ay]=alvo
  const dir=Math.sign(ax-x)||1
  alpha(a,()=>{
    g.shadowColor='#0009';g.shadowBlur=10
    caminho(g,[[x,y],[x+dir*Math.min(Math.abs(ax-x)*.52,Math.abs(ay-y)),ay],[ax,ay]],cor,2.5,a)
    pontoLuz(g,x,y,raio,V)
    letra(g,s,ax+dir*16,ay,d,cor,'Grotesk',dir===1?'left':'right')
  })
}
export function bancada(){
  por('Mesa')
  textura('Mesa','Regua',3120,1796,(c,w,h)=>{
    c.fillStyle='#23434a';c.fillRect(0,0,w,h)
    c.translate(w*.5,h*.5)
    for(let j=-38;j<=38;j++){
      const k=j%5===0,cor=k?'#527076':'#36565c'
      fio(c,j*40,-851,j*40,851,cor,k?1.55:1.15)
      if(Math.abs(j)<=21)fio(c,-1507,j*40,1507,j*40,cor,k?1.55:1.15)
    }
    for(let i=-7;i<=7;i++)for(let j=-4;j<=4;j++){
      fio(c,i*200-5,j*200,i*200+5,j*200,'#afbeb5',1.65)
      fio(c,i*200,j*200-5,i*200,j*200+5,'#afbeb5',1.65)
    }
    const logo=imagens.branco
    c.globalAlpha=.58
    c.drawImage(logo,1248,748,205,205*logo.height/logo.width)
  },{rug:.67,metal:.05})
}
export function celular(pt=[0,0,5.1],rot=0,camada){
  por('Telefone',pt,rot)
  por('Vidro',pt,rot)
  textura('Vidro','Tela',900,1912,(c,w,h)=>{
    const bg=c.createLinearGradient(230,0,498,1900)
    bg.addColorStop(0,'#122128');bg.addColorStop(.35,'#26383c');bg.addColorStop(1,'#051316')
    c.fillStyle=bg;c.fillRect(0,0,w,h)
    // Curvas de nível da tela com um sulco luminoso contínuo.
    for(let i=0;i<178;i++){
      const trayecto=Array.from({length:73},(_,j)=>{
        const x=j*14-30,z=i/178
        return [x,852+i*5.9-Math.cos(x*.0044+z*.9)*118+147*Math.sin(z*6-2+x*.0022)]
      })
      {
        const k=Math.exp(-(((i-54)/19)**2))
        caminho(c,trayecto,'rgba('+(106+93*k)+','+(154+90*k)+','+(163-100*k)+','+(.23+.62*k)+')',2.35)
      }
    }
    for(let i=0;i<4;i++)caixa(c,86+12*i,101-7*i,8,6+7*i,2,branco)
    caixa(c,743,79,67,29,8,null,branco,3);caixa(c,748,84,46,19,4,branco);caixa(c,816,88,5,11,2,branco)
    cadeado(c,450,219,1.9,branco)
    const p=sair(.11,.79)
    c.save();c.translate(0,(1-p)*-490)
    c.globalAlpha=p
    c.shadowColor='#05080668';c.shadowBlur=40;c.shadowOffsetY=29
    caixa(c,35,320,830,376,54,'#f3f2ea')
    c.shadowColor='transparent'
    caixa(c,81,362,95,95,26,'#233838')
    caminho(c,[[119,383],[119,404],[103,429],[103,435],[154,435],[154,429],[138,404],[138,383]],V,5.3)
    fio(c,114,383,143,383,V,5);fio(c,112,419,145,419,V,5)
    letra(c,'LAB',209,410,48,chumbo,'Grotesk','left')
    caminho(c,[[774,388],[788,402],[802,388]],'#546363',5)
    letra(c,'Your test results',85,530,68,'#142125','Grotesk','left',726,700)
    letra(c,'are attached.',85,611,68,'#142125','Grotesk','left',726,700)
    c.restore()
    if(camada)camada(c,w,h)
    caixa(c,305,1840,290,11,5.5,'#eaefe1')
  },{luz:.85,difusa:.018,metal:0,rug:.205,dinamica:true})
}
