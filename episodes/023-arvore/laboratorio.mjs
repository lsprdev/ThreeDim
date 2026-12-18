// Imagens sintéticas por construção. Nenhum arquivo de microscopia passa pelo compositor.
import {g,t,grupo,alpha,radial,grad,rect,linha,circ,arco,tracos,sinal,brilho,janela,lim,sin,cos,tau,PI,mix,V,W,B,texto} from './pulso.mjs'
import {cx,e,m,solta,fr,bat,rnd,alvo,mono,pista,seta,neve,prata,aco} from './arte.mjs'
import {mol,quadro} from './modelo.mjs'
import {mirar,flash,festa,anel,luzes,halo,ouro,gelo,menta,pesoRelativo} from './luz.mjs'
const mapas={}
function carregar(chave){
  if(mapas[chave])return mapas[chave]
  const w=1010,h=1230
  const alvo=new OffscreenCanvas(w,h)
  const m=alvo.getContext('2d',{willReadFrequently:true})
  const pontos=mol.c.map(([x,y])=>[w/2+100*x,h/2-100*y])
  m.lineCap='round'
  m.lineJoin='round'
  m.fillStyle='#0B1218'
  m.fillRect(0,0,w,h)
  m.globalCompositeOperation='lighter'
  if(chave==='forma'){
    for(const [esp,desf,pot] of [[133,38,.128],[69,21,.25],[27,11,.25],[9,6,.21]]){
      m.filter='blur('+desf+'px)'
      m.strokeStyle='rgba(225,239,246,'+pot+')'
      m.lineWidth=esp
      m.beginPath()
      for(const [a,b] of mol.cc){
        m.moveTo(...pontos[a])
        m.lineTo(...pontos[b])
      }
      m.stroke()
    }
  }else{
    for(const [i,[x,y]] of pontos.entries()){
      const valor=pesoRelativo(chave,i)
      if(valor<.003)continue
      const r=103+valor*46
      const de=m.createRadialGradient(x,y,0,x,y,r)
      const c=Math.sqrt(valor)
      for(const [k,a] of [[0,.98],[.29,.69],[.58,.20],[.86,.03],[1,0]])
        de.addColorStop(k,'rgba(239,245,255,'+c*a+')')
      m.fillStyle=de
      m.fillRect(x-r,y-r,r*2,r*2)
    }
  }
  m.filter='none'
  const pix=m.getImageData(0,0,w,h)
  const dados=pix.data
  let s=317
  for(let j=0;j<h;j++){
    const linha0=rnd(j)*5-2.5
    for(let i=0;i<w;i++){
      const o=(i+j*w)*4
      s=(1664525*s+1013904223)>>>0
      const n=linha0+((s>>>22)/1024-.5)*18
      const borda=lim(Math.min(i,w-1-i,j,h-1-j)/80)
      for(let k=0;k<3;k++)dados[o+k]+=n
      dados[o+3]=255*borda
    }
  }
  m.putImageData(pix,0,0)
  mapas[chave]=alvo
  return alvo
}
function mapa(chave,x,y,r,progresso=1,recorte=null){
  const img=carregar(chave),w=10.1*r,h=12.3*r
  const borda=y-h/2+h*progresso
  g.save()
  if(recorte){g.beginPath();g.rect(...recorte);g.clip()}
  janela(x-w/2,y-h/2,w,h*progresso,()=>g.drawImage(img,x-w/2,y-h/2,w,h))
  if(progresso<1){
    rect(x-w/2,borda-56,w,56,grad(x,borda-56,x,borda,gelo+'00',gelo+'34'))
    linha(x-w/2,borda,x+w/2,borda,gelo,3)
    sinal(x+w*(fr(t*8)-.5),borda,6,W)
  }
  g.restore()
  return {c:mol.c.map(([a,b])=>[x+r*a,y-r*b])}
}
function identificacao(rotulo,sub,cor,y=321){
  const w=Math.max(rotulo.length*.608*33,sub.length*.604*24)+67
  rect(cx-w/2,y-52,w,111,'#091117ED',null,0,9)
  mono(rotulo,cx,y-10,33,cor)
  mono(sub,cx,y+31,24,neve)
}
function sensor(x,y,st,v){
  grupo(x,y,1,0,()=>{
    const c=st?gelo:ouro
    rect(-164,-91,328,180,'#07141BF2','#71818B',2,12)
    mono(st?'CURRENT':'FORCE',0,-48,31,neve)
    if(st){
      for(let j=0;j<=10;j++){
        const a=-PI*.79+PI*.058*j
        linha(121*cos(a),131+121*sin(a),131*cos(a),131+131*sin(a),j>7?c:prata,4)
      }
      const a=-PI*.79+.58*PI*v
      linha(0,58,104*cos(a),119+110*sin(a),c,4)
      circ(0,60,9,prata)
    }else{
      for(let j=0;j<19;j++){
        const k=j-9
        const h=27-Math.abs(k)*.99
        linha(13*k,21-h,13*k,21+h,
          Math.sign(k)===Math.sign(v)&&Math.abs(k)<=Math.abs(v)*9?c:aco,8)
      }
      linha(0,-7,0,48,W,7)
      mono('−',-128,53,22,prata)
      mono('+',128,53,22,prata)
    }
  })
}

function sonda(st){
  const ti=st?52.48:40.48
  const u=solta(ti,ti+1.53),exp=e(st?53.43:42.09,st?55.75:44.08)
  const zoom=st?e(55.36,56.55):e(43.31,44.87)
  const a=st?1.23-.38*exp:-2.65+3.53*exp
  const b=st?.086:1.086
  const varredura=st?.09*cos(t*6):.061*cos(t*9.3)
  const gap=.87+.64*zoom+varredura
  const alvoY=st?1-zoom*.89:1.086
  const p=quadro({x:cx+95*exp,y:780+109*zoom,base:.44,
    ppm:(st?131:102)-22*(1-u)+zoom*(st?139:94),
    foco:[a*.74,alvoY,.21],rx:-1.02-.223*exp-.096*zoom,
    ry:.29*(1-zoom)*(st?1:-1),rz:.08*cos(t*1.6)*(1-zoom),
    tip:[a,b,gap+5.1*(1-u)]})
  const [x,y]=p.ponta,[x1,y1]=p.pt(a,b,.26)
  rect(0,0,1080,399,grad(0,171,0,395,B,B+'00'))
  alpha(1-e(ti+1.43,ti+2.16),()=>{
    identificacao(st?'SCANNING TUNNELING MICROSCOPE':'ATOMIC FORCE MICROSCOPE','ILLUSTRATION',st?gelo:ouro,323)
  })
  const mostra=e(ti+1.37,ti+1.99)
  alpha(mostra,()=>{
    rect(72,285,277,68,'#0A191FF2',null,0,8)
    mono(st?'STM  /  TIP':'AFM  /  TIP',211,319,31,neve)
    const ys=Math.max(385,y-112)
    linha(211,353,211,ys,neve,2)
    linha(211,ys,x-34,y-42,neve,2)
    circ(x-34,y-42,5,neve)
    if(!st){
      const forca=sin((t-45.26)*5.07)*(.65+.29*cos(9*t))
      alpha(e(44.66,45.21),()=>{
        sensor(255,740,false,forca)
        for(const k of [-1,1]){
          const yt=(y+y1)*.5
          const dir=k*(forca>0?1:-1),z=(23+19*Math.abs(forca))*dir
          seta(x+62,yt+dir*6,x+62,yt+z,ouro,5.1,13)
        }
        halo(x,y,17,ouro,.42+.34*Math.abs(forca))
      })
      for(let j=0;j<3;j++){
        const k=fr(1.96*t+j/3)
        grupo(x1,y1,1,0,()=>arco(0,0,k*67,0,tau,'#FAE3A0AF',2.55),.32)
      }
    }else{
      const k=.51+.28*sin(9*t)+.1*sin(t*14)
      sensor(259,750,true,k)
      tracos([6,9],-46*t,()=>linha(x,y+12,x1,y1,gelo,3))
      for(let j=0;j<4;j++){
        const u=fr(2.19*t+j*.25),py=mix(y+12,y1,u)
        alpha(sin(u*PI),()=>sinal(mix(x,x1,u),py,5,gelo))
      }
      brilho(x,y,69,gelo,.47)
      brilho(x1,y1,73,gelo,.32)
      alpha(zoom,()=>{
        const h=(y+y1)/2
        linha(x+78,y+20,x+78,y1-18,prata,3)
        for(const yy of [y+20,y1-18])linha(x+65,yy,x+91,yy,neve,3)
        rect(x+95,h-34,104,68,'#0D1922E6',null,0,8)
        mono('GAP',x+147,h,32,neve)
      })
    }
  })
  flash(cx,653,ti+.02,st?gelo:ouro,.3,.19)
}
function forma(){
  const u=e(46.21,47.87),v=e(47.94,48.99)
  const r=68.7+48.3*v
  const x=cx+213*v,y=716-359*v
  const lado=mix(829,414,v)
  const med=mapa('forma',x,y,r,u,[x-lado/2,381+46*v,lado,719-116*v])
  const previsto={c:mol.c.map(([a,b])=>[x-426+117*a,357-117*b])}
  identificacao('ATOMIC FORCE MICROSCOPE','RECONSTRUCTION',gelo,310)
  alpha((1-v)*e(47.61,47.91),()=>alvo(cx,y+207,205,260,ouro,34))
  alpha(e(48.74,49.03),()=>{
    janela(101,427,393,603,()=>{
      for(let j=0;j<12;j++)anel(previsto,j,neve,6)
    })
    linha(cx,429,cx,1030,aco,2)
    mono('DRAWING',cx-213,1087,30,prata)
    mono('SCAN MODEL',cx+213,1087,30,gelo)
    for(const k of [0,1]){
      const inicio=k?51.22:50.26
      const z=lim((t-inicio)/.57), cor=k?menta:ouro
      const quant=k+5
      if(z<=0)continue
      for(const q of [previsto,med]){
        anel(q,10+k,cor,7.6,z,z===1?cor+'2D':null)
        for(const [i,j] of mol.aneis[10+k].entries())if(i<quant*z)circ(...q.c[j],9,cor)
        const [x,y]=q.c[k?36:27]
        const n=quant
        const px=k?x+58:x,py=k?y-99:y+94
        circ(px,py,42,'#0C171DE8')
        texto(String(n),px,py,62,cor)
      }
    }
  })
}

function seletor(x,y,r,k){
  grupo(x,y,r/121,0,()=>{
    circ(0,0,139,'#0C0F14','#5C7278',3)
    for(let i=0;i<=32;i++){
      const a=-PI*.837+i*PI*.674/32
      const b=i%4?153:164
      linha(144*cos(a),144*sin(a),b*cos(a),b*sin(a),i<=32*k?gelo:aco,i%4?2:5)
    }
    const fill=grad(-96,-94,111,92,'#DDE7EA','#4A575C','#CADCE4','#222D36')
    circ(0,0,124,fill)
    circ(0,0,107,radial(-53,-91,202,'#697E87','#374650','#182126'),'#222931',3)
    grupo(0,0,1,-PI*.837+PI*.674*k,()=>{
      linha(65,0,107,0,V,11)
      sinal(122,0,5,V)
    })
    texto('V',0,2,61,neve)
    mono('VOLTAGE',0,202,34,neve)
  })
}
function tensao(){
  const u=solta(57.46,58.94),k=e(58.03,59.45)*.25+e(60.95,61.52)*.55
  const troca=e(61.08,61.56),j=e(61.97,62.51)
  const x=243+268*(1-u), r=1.34-.57*u
  identificacao('ELECTRON PATTERNS','ILLUSTRATION',gelo)
  alpha(1-e(61.93,62.19),()=>seletor(x-331*j,674,r*122,k+.026*bat(61.54)))
  const a=693-398*j
  const mapa1=693+33*j
  alpha((1-troca+e(62.26,62.58))*u,()=>{
    mapa('C',a,692,50,1)
    mono('ENERGY 1',a,1034,30,neve)
  })
  alpha(troca,()=>{
    mapa('D',mapa1,692,50,1)
    mono('ENERGY 2',mapa1,1034,30,neve)
  })
  if(u>0&&u<1)flash(692,664,58.51,gelo,.21)
  alpha(j,()=>linha(cx,472,cx,961,aco,2))
  flash(690,682,61.32,gelo,.29,.15)
}
export function instrumentos(){
  if(t<46.49)sonda(false)
  else if(t<52.48)forma()
  else if(t<57.46)sonda(true)
  else tensao()
}

// Um monitor em corte conduz à camada de brilho. O desenho do gabinete é motion 2D.
function computador(){
  const abre=solta(63.57,64.18),z=e(65.69,66.94)
  const u=e(64.53,65.18),v=e(65.27,66.23)
  const r=.77+.23*abre+.83*z
  const y=687+117*(1-abre)+4*z
  const w=e(66.33,67.29),cor=e(68.09,68.87)
  festa(.25+.72*cor)
  if(w<1)alpha(1-w,()=>grupo(cx,y,r,0,()=>{
    rect(-89,230,178,129,grad(0,260,0,360,'#0F1C25',aco,prata))
    rect(-201,357,402,19,prata,null,0,6)
    rect(-432,-309,864,621,grad(-391,-288,391,211,'#A4B4BB','#293743','#526674','#273746','#1C2630'),neve,2,31)
    rect(-423,-301,846,603,'#0C1319','#3F525E',3,26)
    rect(-396,-273,792,515,'#061018','#1C2A34',3,9)
    for(let i=-5;i<=5;i++)circ(7.7*i,276,1.9,prata)
    sinal(367,275,4,menta)
    const k=45.6
    alpha(1-v,()=>grupo(0,-14,1,0,()=>{
      for(let i=0;i<3;i++){
        const dx=(i-1)*(251+127*v)
        grupo(dx,0,.548,0,()=>{
          const pts=mol.c.map(([x,y])=>[x*k,-y*k])
          for(let j=0;j<12;j++)anel({c:pts},j,'#68818A',3)
          for(const [id,[x,y]] of pts.entries()){
            const p=pesoRelativo(['C','D','A'][i],id)
            alpha(lim(p*2.6)*u,()=>halo(x,y,k*.29,neve))
          }
        })
        const f=e(63.7,64.56,t-i*.24)
        linha(dx-77,171,dx+77,171,aco,4)
        linha(dx-77,171,dx-77+154*f,171,menta,6)
      }
    }))
    alpha(v,()=>mapa('A',0,-10,41.25,v))
  }))
  const p=quadro({y:696,ppm:70,alpha:w,ry:.18*sin((t-66.88)*.8),rx:-.1*w})
  alpha(w,()=>luzes(p,{color:cor,multicor:true,estrelaK:cor}))
  const c=cor<.45?neve:ouro
  rect(cx-205,251,410,68,B+'F5',null,0,8)
  mono('SIMULATION',cx,286,34,c)
  alpha(1-e(65.38,65.78),()=>pista('COMPUTER MODEL',cx,1128,menta,30))
  if(t>68.13&&t<68.92){
    const y=1065-749*cor
    alpha(.82*sin(PI*cor),()=>{
      linha(178,y,846,y,ouro,2.3)
      rect(108,y-8,807,17,grad(108,0,915,0,ouro+'00',ouro+'91',ouro+'00'))
    })
  }
  flash(cx,688,68.77,ouro,.38,.22)
}
function intensidade(){
  const k=solta(69.45,70.33)
  const z=quadro({x:cx,y:696,rx:-.06,ry:.074-.06*k,ppm:98+113*k,
    foco:[-1.73205*k,.086*k],rz:.13*(1-k)})
  const a=14,b=16
  for(const [i,[x,y]] of z.c.entries()){
    const peso=pesoRelativo('A',i)
    const forte=i===a||i===b
    halo(x,y,z.ppm*(.18+.27*Math.sqrt(peso)),ouro,(forte?1:.20)*Math.pow(peso,.51))
  }
  alpha(k,()=>{
    rect(0,222,1080,399,grad(0,223,0,598,B,B+'BB',B+'00'))
    rect(cx-278,253,556,65,B+'EE',null,0,8)
    mono('FINDING AN ELECTRON',cx,286,32,neve)
    for(const [i,j] of [[a,'LESS LIKELY'],[b,'MORE LIKELY']]){
      const [x,y]=z.c[i],r=98
      const v=solta(i===a?69.91:70.73,i===a?70.39:71.14)
      const c=i===a?neve:ouro
      alpha(v,()=>{
        mirar(x,y,r,c)
        linha(x,y-r-12,x,512,c,3)
        rect(x-153,414,306,96,'#0B141AF5',null,0,9)
        texto(j,x,463,38,c)
      })
    }
    const w=e(70.75,71.29)
    rect(cx-361,933,722,156,'#09121DEF',null,0,12)
    const c=grad(cx-316,0,cx+316,0,'#5C5345',ouro,'#FFF4CC')
    rect(cx-312,970,624,18,c,null,0,9)
    const x=cx-312+624*mix(pesoRelativo('A',a),pesoRelativo('A',b),w)
    circ(x,979,20,neve,'#0B1519',5)
    mono('DIM',cx-267,1032,29,neve)
    mono('BRIGHT',cx+242,1032,29,ouro)
  })
}

function energia(){
  const k=solta(73.04,74.19),z=e(80.74,81.41)
  const acende=e(75.56,76.87),troca=e(78.74,79.49)
  const x=cx-156*z,y=468+16*k+78*z
  const ppm=82+62*k+64*z
  festa(.62)
  const p=quadro({x,y,ppm,rx:-.19*(1-k),ry:.32*(1-k),rz:-.21*(1-k),
    foco:[0,4.586]})
  luzes(p,{a:'A',b:'B',k:troca,br:acende*(1-z*.74),multicor:true,estrelaK:e(76.55,77.08)})
  const [u,v]=p.c[0]
  alpha(k,()=>{
    rect(cx-285,254,570,63,B+'F5',null,0,7)
    mono('OUR SIMPLIFIED MODEL',cx,286,32,neve)
    const c=troca>.57?gelo:ouro
    mirar(u,v,80+29*acende-33*troca+4*sin(7*t),c)
    alpha(z,()=>{
      linha(u+92,v,637,v,c,3)
      circ(637,v,6,c)
      rect(645,v-72,252,144,'#0D171CF7',null,0,12)
      texto('SAME',771,v-25,44,neve)
      texto('ATOM',771,v+27,44,c)
    })
  })
  alpha(e(75.26,75.84)*(1-z),()=>{
    rect(cx-297,978,594,101,'#071117F7','#495762',2,11)
    const d=cx-145+290*troca
    const textos=cor=>{
      mono('ENERGY A',cx-145,1029,39,cor)
      mono('ENERGY B',cx+145,1029,39,cor)
    }
    textos(prata)
    rect(d-138,987,276,83,troca>.5?gelo:ouro,null,0,6)
    janela(d-138,987,276,83,()=>textos(B))
  })
  flash(u,v,77.24,ouro,.48,.285)
}
function comparar(){
  festa(.49)
  const a=e(82.2,82.72),b=e(84.89,85.68)
  const pts=[]
  for(const [s,rotulo,j] of [[-1,'A',0],[1,'B',1]]){
    const x=cx+218*s,y=714
    const p=quadro({x,y,ppm:47.4,rx:0})
    luzes(p,{a:rotulo,multicor:true,br:1-.27*b})
    const [u,v]=p.c[0]
    pts.push([u,v])
    mirar(u,v,44+6*bat(84.51),j?gelo:ouro)
    mono('ENERGY '+rotulo,x,1048,34,j?gelo:ouro)
  }
  pista('SAME ATOM',cx,302,neve,36)
  for(const [i,[x,y]] of pts.entries())alpha(a,()=>{
    const z=(y-381)*a
    const c=i?gelo:ouro
    linha(x,y-60,x,y-z,c,2)
    linha(x,y-z,mix(x,cx,a),y-z,c,2)
    circ(x,y-z,5,c)
  })
  alpha(a,()=>sinal(cx,381,8,neve))
  alpha(e(83.34,83.87),()=>pista('DIFFERENT PROBABILITIES',cx,1133,neve,28))
}
export function simulacao(){
  if(t<69.45)computador()
  else if(t<73.04)intensidade()
  else if(t<82.2)energia()
  else comparar()
}
