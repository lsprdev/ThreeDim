// Capa horizontal original. A inclinação 2:5 acompanha a prancha do kit Volt.
import {g,V,imagens,rect,grupo,linha,circ,arco,grad} from './pulso.mjs'
function forma(c,pontos){
  g.beginPath();g.moveTo(...pontos[0])
  for(const p of pontos.slice(1))g.lineTo(...p)
  g.closePath();g.fillStyle=c;g.fill()
}
function tipo(s,x,y,tam,fam,cor,w){
  g.font=(fam==='Grotesk'?'700 ':'400 ')+tam+'px '+fam
  const m=g.measureText(s)
  g.textAlign='left';g.textBaseline='alphabetic';g.fillStyle=cor
  g.fillText(s,x,y+(m.actualBoundingBoxAscent-m.actualBoundingBoxDescent)/2,w)
}
export function cena(){
  rect(0,0,1920,1080,'#10191d')
  g.drawImage(imagens.lab,238,0,1444,1080,653,0,1444,1080)
  rect(0,0,1920,1080,grad(0,527,0,1080,'#00000000','#020c13a4'))
  const x=714
  forma(V,[[0,0],[x+432,0],[x,1080],[0,1080]])
  for(let j=0;j<2;j++){
    const b=x+23+j*57
    forma(V,[[b,1080],[b+432,0],[b+462,0],[b+30,1080]])
  }
  const logo=imagens.preto
  g.drawImage(logo,90,73,212,212*logo.height/logo.width)
  const tinta='#090c0d'
  tipo('CAN IT',82,346,220,'Sprint',tinta,852)
  tipo('READ',82,587,263,'Sprint',tinta,733)
  tipo('THIS?',82,848,256,'Sprint',tinta,625)
  grupo(1352,830,1,-.074,()=>{
    g.shadowBlur=47;g.shadowOffsetY=29;g.shadowColor='#000a'
    rect(-423,-130,846,260,'#fbfaf3',null,0,49)
    g.shadowColor='transparent'
    rect(-381,-84,168,168,'#14252b',null,0,40)
    arco(-297,-18,33,Math.PI,Math.PI*2,V,14)
    rect(-346,-21,98,76,V,null,0,12)
    circ(-297,11,10,'#15272c')
    linha(-297,11,-297,31,'#15272c',8)
    tipo('Your test results',-170,-39,69,'Grotesk',tinta,550)
    tipo('are attached.',-170,41,69,'Grotesk',tinta,550)
  })
}
