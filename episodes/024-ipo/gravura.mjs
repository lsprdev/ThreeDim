// Gravura original de uma ação simbólica. A mesma matriz serve para o papel, o maço e o replay.
const {PI,sin,cos}=Math, volta=2*PI
const tinta='#123F45', jade='#32766B', mar='#255B59', creme='#FBF3D8'
function matriz(w,h){
  const c=document.createElement('canvas')
  c.width=w*3;c.height=h*3
  const o=c.getContext('2d')
  o.scale(3,3)
  o.lineJoin='round'
  return o
}
function letra(o,s,x,y,h,c,fonte='Grotesk',peso=700,l=999){
  o.font=peso+' '+h+'px '+fonte
  o.textAlign='center'
  o.textBaseline='alphabetic'
  o.fillStyle=c
  const m=o.measureText(s)
  o.fillText(s,x,y+.5*(m.actualBoundingBoxAscent-m.actualBoundingBoxDescent),l)
}
function risco(o,c,w,path){
  o.strokeStyle=c;o.lineWidth=w;o.stroke(new Path2D(path))
}
function faixa(o,x,y,w,h,c){
  o.fillStyle=c;o.fillRect(x,y,w,h)
}
function selo(o,x,y,r,c,peso=0){
  o.beginPath();o.arc(x,y,r,0,volta)
  if(peso){o.strokeStyle=c;o.lineWidth=peso;o.stroke()}
  else{o.fillStyle=c;o.fill()}
}
function roseta(o,x,y,r,raios,n,c,v=.22){
  o.strokeStyle=c;o.lineWidth=.68
  for(let i=0;i<n;i++){
    o.beginPath()
    for(let j=0;j<=420;j++){
      const a=volta*j/420
      const k=r*(1-v/2+v*.49*sin(raios*a+i*.43))
      o.lineTo(x+cos(a)*k,y+sin(a)*k)
    }
    o.stroke()
  }
}
function moeda(o){
  o.save()
  o.translate(140,150)
  selo(o,0,0,107,creme)
  roseta(o,0,0,109,27,14,mar,.16)
  selo(o,0,0,92,tinta)
  for(let v of [84,87,92,111])selo(o,0,0,v,v===111?mar:creme,v===111?2:1)
  o.save()
  o.beginPath();o.arc(0,0,81,0,volta)
  o.clip()
  // Linhas de buril no céu, horizonte e nas torres de resfriamento.
  for(let j=0;j<103;j++){
    const a=j*.0611,k=44+32*sin(5*a)
    risco(o,'#8EAE94',.65,'M-7 3 L'+(104*cos(a))+' '+(104*sin(a)))
    if(j%3===0)selo(o,k*cos(a),k*sin(a),.73,creme)
  }
  selo(o,-9,4,48,creme)
  for(let j=-2;j<4;j++){
    o.beginPath()
    o.moveTo(-90,30)
    o.bezierCurveTo(-70,4+j*2,-32,27-j*10,5,21)
    o.lineTo(105,-2+j*5);o.lineTo(95,55);o.lineTo(-90,55)
    o.fillStyle=j%2?tinta:jade;o.fill()
  }
  for(let i=0;i<2;i++){
    o.save()
    o.translate(i?17:-22,i?14:29);o.scale(i?1:.75,i?1:.75)
    o.fillStyle=tinta
    const forma=new Path2D('M-35 24 Q-15 -19 -23 -52 H23 Q15 -19 35 24Z')
    o.fill(forma)
    o.strokeStyle=creme;o.lineWidth=2.4;o.stroke(forma)
    for(let j=-7;j<7;j++){
      const x=j*2.83
      risco(o,creme,j<0?1.97:1,'M'+x+' -49 Q'+(x*.58)+' -15 '+(x*1.49)+' 21')
    }
    risco(o,creme,2.7,'M-26 -54 H26 M-29 -50 H29 M-36 22 H36')
    o.restore()
  }
  for(let i=-4;i<5;i++){
    const x=i*17,y=43-6*sin(i*2.3)
    faixa(o,x-7,y,15,37,creme)
    faixa(o,x-7,y,13,37,tinta)
    for(let j=0;j<3;j++)faixa(o,x-5,y+4+j*7,9,2,creme)
  }
  o.restore();o.restore()
}
function papel(marcada,verso=false,empilhada=false){
  const o=matriz(600,300)
  const grada=o.createLinearGradient(0,0,550,250)
  ;['#F8EAC9','#FDF5D9','#E2EBCA','#F7EDCA'].forEach((c,i)=>grada.addColorStop(i/3,c))
  faixa(o,0,0,600,300,grada)
  // Sombreado em ondas secantes e fios de segurança.
  for(let j=-5;j<95;j++){
    o.beginPath()
    for(let i=0;i<600;i+=1.5){
      const h=(j*3.53+sin(i/21+j*.09)*12+3*sin(i/7-j*.17))
      o.lineTo(i,h)
    }
    o.strokeStyle=j%2?'#46817153':'#61947977';o.lineWidth=.47;o.stroke()
  }
  for(let x of [9,12,16,26,29]){
    o.strokeStyle=mar;o.lineWidth=x===16?3.5:1.15;o.strokeRect(x,x,600-2*x,300-2*x)
  }
  for(let j=0;j<4;j++){
    o.save()
    o.translate(j%2?579:21,j>1?279:21)
    for(let i=-47;i<=47;i++){
      o.rotate(.06613)
      risco(o,tinta,.85,'M-14 0 Q-16 10 19 0 Q0 -5 -14 0')
    }
    losango(o);o.restore()
  }
  for(let x=42;x<562;x+=9){
    for(let y of [21,279])selo(o,x,y,2.66,mar)
  }
  if(verso){
    for(let j of [0,1,2]){
      const x=130+j*169
      roseta(o,x,150,104,22+j,21,j===1?tinta:jade,.65)
    }
    selo(o,300,150,62,creme)
    selo(o,300,150,59,tinta)
    letra(o,'LIS',300,149,62,creme)
  }else{
    if(empilhada){o.save();o.translate(16,61);o.scale(.558,.594);moeda(o);o.restore()}
    else moeda(o)
    for(let j of [-1,1]){
      for(let i=0;i<5;i++){
        const y=150+j*(96+3.1*i)
        risco(o,jade,i===4?1.74:.63,'M230 '+y+' H443')
      }
      roseta(o,552,150+73*j,22,12,7,mar,.39)
    }
    if(empilhada){
      for(let j of [81,218])roseta(o,392,j,28,15,6,mar,.53)
      faixa(o,345,119,95,62,tinta)
      letra(o,'LIS',393,150,54,creme,'Grotesk',700,83)
    }else{
    selo(o,335,150,96,'#FBF3D897')
    risco(o,mar,1.3,'M257 66 Q288 70 329 60 Q378 70 434 66 M255 236 Q294 231 329 241 Q371 231 434 236')
    letra(o,'LIS',339,119,115,mar,'Grotesk',700,181)
    letra(o,'LIS',337,116,115,tinta,'Grotesk',700,181)
    faixa(o,244,175,195,48,tinta)
    letra(o,'1 SHARE',341,199,39,creme,'Grotesk',700,178)
    }
    roseta(o,551,150,31,13,10,mar,.43)
    selo(o,551,150,16,mar)
    selo(o,551,150,7,creme,1.3)
  }
  if(marcada){
    const x=verso?86:446
    faixa(o,x-4,0,76,300,creme)
    faixa(o,x,0,68,300,'#AF401A')
    faixa(o,x+2,0,64,300,'#FF7426')
    for(let i=-8;i<68;i++){
      const y=i*5
      risco(o,i%6?'#D54E17':'#FFD078',i%6?.48:1.15,`M${x+4} ${y} l30 16 30 -16`)
    }
    for(let a of [6,62])faixa(o,x+a,0,1.7,300,'#FFC278')
    for(let i of [-1,0,1]){
      const xp=x+34,yp=150+i*94
      losango(o,xp,yp,i===0?2.8:1.22,'#FFCE83','#D7520B')
    }
  }
  return o.canvas
}
function losango(o,x=0,y=0,esc=1,c=tinta,d=creme){
  o.save();o.translate(x,y);o.scale(esc,esc);o.rotate(PI/4)
  faixa(o,-6,-6,12,12,c);faixa(o,-4,-4,8,8,d);faixa(o,-2,-2,4,4,c)
  o.restore()
}
function cinta(){
  const o=matriz(176,302)
  faixa(o,0,0,176,302,'#175653')
  for(let i=-10;i<50;i++)risco(o,'#2D746A',1,`M0 ${i*8} l88 29 88 -29`)
  for(let x of [6,10,166,170])faixa(o,x,0,1,302,'#F1D586')
  for(let s of [-1,1])roseta(o,88,151+s*97,38,13,11,'#CCC582',.53)
  faixa(o,10,99,156,104,creme)
  letra(o,'100,000',88,136,39,tinta,'Grotesk',700,142)
  letra(o,'SHARES',88,175,34,tinta,'Mono',400,136)
  return o.canvas
}
export function matrizes(){
  return {folha:papel(true),comum:papel(false),verso:papel(true,true),
    topo:papel(true,false,true),topoComum:papel(false,false,true),cinta:cinta(),visor:matriz(652,116)}
}

// Tambores com uma janela por algarismo. O último dígito assenta por último.
export function tambores(o,s,k=1,w=652,h=116){
  const l=s.length
  const passo=Math.min(h*.705,(w-12)/l)
  faixa(o,0,0,w,h,'#081014')
  const a=o.createLinearGradient(0,0,0,h)
  ;['#071114','#31454A','#14282D','#0D1A1F','#243339','#060B0F'].forEach((c,i)=>a.addColorStop(i/5,c))
  for(let i=0;i<l;i++){
    const x=w/2+passo*(i-(l-1)/2)
    o.save();o.translate(x,0)
    const p=passo*.48
    faixa(o,-p,0,2*p,h,a)
    faixa(o,-p,0,1.4,h,'#829497')
    o.beginPath();o.rect(-p,0,p*2,h);o.clip()
    const muda=/[0-9]/.test(s[i])
    const r=muda?(1-Math.min(1,k*(1.76-i/l*.72)))**2*(7+i%4):0
    const resto=r%1
    for(let j=0;j<=(resto>0?1:0);j++){
      const v=muda?String((Number(s[i])+Math.floor(r)+j)%10):s[i]
      const y=h*.50+(resto-j)*h*.89+(s[i]===','?h*.25:s[i]==='.'?h*.289:0)
      letra(o,v,0,y,h*.85,i===0||v==='?'?'#D6FB04':'#F9F6E8','Mono',400,passo*.84)
    }
    faixa(o,-p,h/2,2*p,1.2,'#000B0F99')
    o.restore()
  }
}
