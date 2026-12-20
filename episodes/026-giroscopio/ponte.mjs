// Paisagem panorâmica original para o visor. A faixa visível varia com a
// rotação da janela física do telefone. O horizonte continua fixo no mundo.
export function paisagem(){
  const c=document.createElement('canvas')
  c.width=c.height=1536
  const p=c.getContext('2d')
  let seed=2603
  const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  const grad=(a,b,...cores)=>{
    const g=p.createLinearGradient(0,a,0,b)
    cores.forEach((s,i)=>g.addColorStop(i/(cores.length-1),s))
    return g
  }
  const ret=(x,y,w,h,cor)=>{p.fillStyle=cor;p.fillRect(x,y,w,h)}
  const caminho=(d,c,cor,l)=>{
    if(c){p.fillStyle=c;p.fill(new Path2D(d))}
    if(cor){p.strokeStyle=cor;p.lineWidth=l;p.stroke(new Path2D(d))}
  }
  const linha=(x,y,u,v,c,l)=>caminho('M'+x+' '+y+'L'+u+' '+v,null,c,l)
  const bola=(x,y,r,c)=>{
    p.beginPath();p.arc(x,y,r,0,Math.PI*2);p.fillStyle=c;p.fill()
  }
  ret(0,0,1536,1536,grad(40,859,'#1C4580','#6367A7','#DD6181','#FF9257','#FFD47D'))
  const sol=p.createRadialGradient(941,671,106,941,671,458)
  sol.addColorStop(0,'#FFE999A8');sol.addColorStop(.45,'#FF991B70');sol.addColorStop(1,'#F85A4B00')
  ret(0,0,1536,967,sol)
  bola(941,671,121,grad(557,790,'#FFFADE','#FFF39D','#FFBB59'))
  for(let i=0;i<74;i++){
    const y=155+rnd()*620,x=rnd()*1800-263, w=218*rnd()+33,h=4+rnd()*6
    if(y>552&&x+w>815&&x<1070&&i%5)continue
    caminho('M'+x+' '+y+'l'+w*.4+' '+(-h)+'l'+w*.6+' '+(h-4)+'Z',i%4?'#FFE8BE40':'#FD93A968')
  }
  for(const [x,y,s] of [[669,543,1.25],[571,610,1],[757,618,.76],[634,603,.66],[818,456,.8],[1163,278,1.2]]){
    p.save();p.translate(x,y);p.scale(s,s)
    caminho('M-21 1 Q -6 -3 0 7 Q7 -6 21 -7 Q12 -1 0 12Z','#2A2A42')
    p.restore()
  }
  fundoDaBaia()
  function fundoDaBaia(){
    caminho('M-60 586 L41 566 L182 706 L290 636 L480 771 L647 708 L745 774 L849 761 L943 798 L1195 668 L1257 690 L1443 542 L1620 683 V940H-60Z','#BD616F')
    caminho('M0 704L134 667L348 774L442 740L666 816L997 815L1150 782L1233 702L1341 757L1451 624L1555 682V914H0Z','#714967')
    for(let j=0;j<185;j++){
      const x=rnd()*1536,h=12+rnd()*42*(1+Math.abs(x-934)/360)
      ret(x,867-h,6+rnd()*28,h,j%2?'#634869':'#573F63')
      if(j%5===0)ret(x+6,843-h,2,30,'#573F63')
    }
    caminho('M-30 712L249 766L378 816L614 842L917 863L1127 832L1358 794L1540 739V918H-32Z','#392F4B')
  }
  ret(0,858,1536,700,grad(858,1462,'#F89572','#745D86','#1D456A','#0D2642','#081E34'))
  for(let j=0;j<1700;j++){
    const x=rnd()*1536,y=859+670*rnd(),w=6+85*rnd(),d=y-859
    const sol=Math.abs(x-941)<(163+rnd()*d*.5)*rnd()
    ret(x-w/2,y,w,1+rnd()*(2+d*.014),sol?(j%2?'#FFE683DE':'#FFBC63C4'):(j%3?'#91CCFF43':'#12193844'))
  }
  for(const x of [393,1143]){
    for(let j=0;j<61;j++){
      const y=877+4.7*j, w=46+rnd()*77
      ret(x-w/2+22*rnd(),y,w,1+6*rnd(),'#33163475')
    }
  }
  // Tabuleiro, treliças e tirantes ligados à parábola.
  const aco='#251B37',tinta='#CE392E'
  const cabo=x=>x<393 ? 536+(393-x)*.57 : x>1143 ? 536+(x-1143)*.57 : 742-206*((x-768)/375)**2
  for(let x=-12;x<1554;x+=28){
    const y=cabo(x)
    if(y<788)linha(x,y,x,788,'#672C3D',2.8)
  }
  for(const [ofs,c,w] of [[-9,'#F46033',6],[0,aco,11],[3,'#BB3926',4]]){
    caminho('M-22 '+(772+ofs)+' L393 '+(536+ofs)+' Q768 '+(948+ofs)+' 1143 '+(536+ofs)+' L1557 '+(772+ofs),null,c,w)
  }
  for(const x of [393,1143]){
    ret(x-49,876,98,19,'#1A2038')
    ret(x-42,868,84,11,'#79303C')
    for(const s of [-1,1]){
      ret(x+21*s-12,507,24,364,aco)
      ret(x+21*s-9,507,14,364,tinta)
      ret(x+21*s+6,510,4,359,'#FF7640')
      ret(x+21*s-13,502,25,8,'#642238')
      bola(x+21*s,500,4.9,'#FFF7BC')
    }
    for(let y=528;y<869;y+=61){
      ret(x-25,y,50,17,aco)
      ret(x-20,y,42,9,tinta)
      ret(x-18,y,36,2,'#FFAA5B')
    }
  }
  ret(-10,786,1560,25,aco)
  ret(0,786,1536,5,'#AB332C')
  ret(0,804,1536,2,'#E34429')
  for(let x=0;x<1550;x+=20){
    linha(x,792,x+9,802,'#D96940',2)
    linha(x+9,802,x+19,792,'#AB4328',2)
    if(x%60===0){
      ret(x,766,2.6,21,aco)
      bola(x+1.3,766,3.7,'#FFF8CA')
    }
  }
  caminho('M0 802L66 845L159 866L301 964L400 1002L420 1036L0 1076Z','#10273F')
  caminho('M1536 741L1420 850L1276 930L1199 954L1173 976L1536 1004Z','#181F37')
  caminho('M681 967h132l-22 16H704Z','#141E36')
  caminho('M751 885V960H694Z','#FFE6BF')
  caminho('M758 901V960H796Z','#DE4B38')
  linha(754,878,754,972,aco,3)
  for(let j=0;j<9;j++)ret(693+10*rnd(),990+j*7,109-7*j,2+rnd()*2,'#152642B9')
  return c
}
