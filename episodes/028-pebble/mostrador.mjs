// Desenho original de 200 × 228. A cor é o estado do pixel antes da iluminação.
export const visor=[25.12,28.6368]
export const pixel=visor[0]/200
export const oito=[71.5*pixel,21.5*pixel] // centro de (171.5, 92.5)
export const borda=[54*pixel,11.5*pixel]  // transição entre o papel e o traço do 8
const digitos={
  '1':['...##..','..###..','.####..','...##..','...##..','...##..','...##..','...##..','...##..','...##..','...##..','.######','.######'],
  '0':['.#####.','#######','##...##','##...##','##...##','##...##','##...##','##...##','##...##','##...##','##...##','#######','.#####.'],
  '8':['.#####.','#######','##...##','##...##','##...##','.#####.','.#####.','##...##','##...##','##...##','##...##','#######','.#####.']
}
export function face() {
  const c=document.createElement('canvas')
  c.width=200;c.height=228
  const ctx=c.getContext('2d')
  const box=(x,y,w,h,color)=>{
    ctx.fillStyle=color
    ctx.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))
  }
  const disk=(x,y,r,color)=>{
    for(let i=-r;i<=r;i++){
      const dx=Math.floor(Math.sqrt(r*r-i*i))
      box(x-dx,y+i,2*dx+1,1,color)
    }
  }
  const branco='#FFFFFF',preto='#000000',sol='#FFAA00',azul='#0055AA',escuro='#000055',ceu='#55AAFF'
  box(0,0,200,228,branco)
  // Branco quente no modo refletido, branco frio na luz interna.
  for(const [x,y,d] of [[54,28,2],[77,40,1],[135,25,1]]){
    for(let i=-4;i<=4;i++)box(x+i*d,y-Math.round(2.3*Math.sin(Math.abs(i)*.55))*d,d,d,escuro)
  }
  for(const [x,y,k] of [[0,48,1],[161,44,1],[89,19,.6]]){
    box(x,y,43*k,2,ceu);box(x+12*k,y-3,25*k,4,ceu);box(x+17*k,y-5,10*k,2,ceu)
  }
  for(const [pos,numero] of [[11,'1'],[53,'0'],[112,'0'],[154,'8']]){
    digitos[numero].forEach((fila,j)=>[...fila].forEach((v,i)=>{
      if(v==='#')box(pos+i*5,60+j*5,5,5,preto)
    }))
  }
  box(96,77,8,8,preto);box(96,101,8,8,preto)
  const monte=(pontos,cor)=>{
    for(let k=1;k<pontos.length;k++){
      const [x,y]=pontos[k-1],[u,v]=pontos[k]
      for(let i=x;i<u;i++){
        const j=Math.floor(y+(i-x)*(v-y)/(u-x))
        box(i,j,1,213-j,cor)
      }
    }
  }
  disk(104,169,27,sol)
  for(let i=0;i<4;i++)box(73,164+i*6,64,i%2+1,branco)
  monte([[0,153],[10,159],[27,148],[45,164],[57,154],[82,176],[95,181],[122,174],[146,153],[158,160],[175,142],[200,160]],ceu)
  monte([[0,159],[14,150],[42,175],[55,167],[83,184],[105,189],[150,172],[162,175],[182,157],[200,148]],azul)
  box(0,185,200,43,ceu)
  for(let k=0;k<40;k++){
    const z=1-k/52
    box(105-z*(9+Math.sin(1.9*k)*8),185+k,z*(24+9*Math.cos(1.67*k)),1,k%4===0?branco:sol)
    if(k%3===0)box(15+(k*17%62),185+k,8+12*Math.cos(.6*k),1,branco)
  }
  monte([[0,167],[18,172],[45,184],[74,189],[95,209],[109,210],[134,192],[175,180],[200,166]],escuro)
  for(let i=0;i<200;i++){
    const limite=Math.max(0,Math.min(16,Math.floor(Math.abs(100-i)*.46-16)))
    if(!limite)continue
    box(i,228-limite,1,limite,azul)
  }
  // A água cobre o centro do primeiro plano.
  for(let i=0;i<18;i++)box(60-i*4,201+i*2,88+8*i,2, i%4===0?azul:ceu)
  for(const [x,y,h] of [[4,182,40],[17,183,29],[30,189,24],[38,191,14],[164,190,25],[181,184,28],[190,177,31]]){
    box(x-1,y-h,2,h+1,escuro)
    for(let i=2;i<h;i++)box(x-i*.21,y-h+i,i*.42+1,1,escuro)
  }
  for(let i=0;i<27;i++){
    if(i%5===2)continue
    const w=9+5*Math.cos(i*2.7)
    box(102-w*.5+8*Math.cos(1.6*i),201+i,w,1,i%3===0?sol:branco)
  }
  return c
}
