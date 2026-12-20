// O mecanismo é o mesmo do 018, desenhado diretamente no quadro horizontal.
// A janela recorta só a área do instrumento, antes da legenda vertical.
import {g,f,t,marcaCanal,V,W,B,rect,linha,mais,grupo,alpha,logo,letreiro,sinal,grad,toque,sair,suavizar} from './pulso.mjs'
import {cena as mecanismo} from './originais.mjs'
import {tipo,fundo} from './grafismos.mjs'
export function fim(op){
  const {id,marcas}=op
  const k=toque(marcas.assinar,3.2)
  fundo(0,552,500)
  const altura=id==='seconds'?1031:id==='click'?675:695
  const borda=id==='seconds'?349:361
  const x=523,y=535
  grupo(x,y,.953,0,()=>{
    g.save()
    g.beginPath();g.roundRect(-449,-borda,898,2*borda,19);g.clip()
    g.translate(-510,-altura)
    mecanismo(id,{[id]:op})
    g.restore()
    rect(-449,-borda,898,2*borda,null,'#465255',2,19)
    for(const a of [-1,1])for(const b of [-1,1])mais(431*a,(borda-18)*b,5,'#92a3a7',2)
  })
  logo(220,109,200)
  const forte=id==='seconds'?marcas.chip:id==='click'?marcas.clique:marcas.obturador
  const segundo=f>=op.legendagem[1][0]
  const frase=op.frases[+segundo]
  const corte=segundo&&id==='seconds'?frase.indexOf(' '):frase.lastIndexOf(' ')
  const primeiro=frase.slice(0,corte),final=frase.slice(corte+1)
  const centro=1402
  const golpe=toque(forte,2.3)
  const entra=segundo?sair(op.legendagem[1][0],op.legendagem[1][0]+8):sair(0,9)
  const esc=1+.042*k+.025*golpe
  const dims={
    seconds:[[715,112,556,160],[566,140,790,119]],
    click:[[490,91,738,150],[409,124,719,162]],
    curious:[[448,110,711,133],[661,118,644,147]]
  }[id][+segundo]
  grupo(centro+48*(1-entra),489,esc,-.045,()=>{
    alpha(.46+.54*entra,()=>{
      letreiro(primeiro,0,-84,dims[0],dims[1],W)
      letreiro(final,0,80,dims[2],dims[3],V)
    })
  })
  const passagem=suavizar(marcas.convite-4,marcas.assinar+10)
  linha(1044,775,1760,775,'#556368',2.6)
  linha(1044,775,1044+passagem*716,775,V,4)
  sinal(1044+passagem*716,775,6+4*k)
  tipo(marcaCanal,centro,849,59+1.2*k,W)
  for(let i=0;i<17;i++){
    const h=4+18*Math.sin(i*Math.PI/16)**2*(.69+.5*Math.cos(i*1.85-t*18))*(1+.45*k)
    linha(1616+i*12,107-h,1616+i*12,107+h,i%5?'#b6bbc1':V,4)
  }
}
