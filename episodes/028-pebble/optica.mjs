// Dois percursos ópticos em corte. Raios explicativos sem escala radiométrica.
import {g,t,alpha,grupo,circ,rect,grad,radial,arco,brilho,linha,curva,PI,lim,mix,cos,sin,tracos,V,W,B} from './pulso.mjs'
import {cx,e,sair,mono,titulo,ouro,azul,neve,tinta,estado,sol,lampada,marca,fundo,alvo} from './arte.mjs'

function olho(x,y,k,cor,olhar){
  grupo(x,y,k,olhar*.11,()=>{
    brilho(0,0,100,cor,.15)
    curva('M-64 0 Q-3 -70 64 0 Q5 69 -64 0Z','#15212D',neve,4)
    curva('M-49 -26 Q5 -67 48 -28',null,'#92A6B6',3)
    circ(6*olhar,5,23,cor)
    circ(6*olhar,5,13,tinta)
    circ(6*olhar-6,-3,5,W)
  })
}
function feixe(a,b,q,cor,k=1,desloc=0,atenuar=false){
  if(q<=0)return
  const [x,y]=a,dx=b[0]-x,dy=b[1]-y,dist=Math.hypot(dx,dy)
  const fim=dist*lim(q),r=atenuar?3.4:9
  grupo(x,y,1,Math.atan2(dy,dx),()=>{
    alpha(k,()=>{
      const feixe=grad(0,-25,0,25,cor+'00',cor+'4B',cor+'80',cor+'4B',cor+'00')
      if(!atenuar)rect(0,-25,fim,50,feixe)
      linha(0,0,fim,0,cor,r)
      if(!atenuar)linha(0,0,fim,0,'#FFF6D6',2)
      // Seta e fluxo em cada segmento. O trem de pulsos percorre o caminho inteiro.
      const raio=atenuar?9:15
      const ciclo=118, origem=((t*209+desloc)%ciclo+ciclo)%ciclo
      for(let u=origem;u<fim;u+=ciclo){
        const a=e(0,21,u)*(1-e(fim-22,fim,u))
        alpha(a,()=>{
          grupo(u,0,1,0,()=>{
            curva('M-12 -'+raio+' L9 0 L-12 '+raio,null,cor,atenuar?4:7)
          })
        })
      }
      if(q<1)brilho(fim,0,34,cor,.96)
    })
  })
}
function sanduiche(fator,acesa){
  grupo(cx,756,1,0,()=>{
    alpha(fator,()=>{
      // Entrada, separação dos pixels e interface refletora simplificada.
      rect(-335,-69,670,25,grad(0,-69,0,-44,'#A3D5D8','#2C545E','#152F3D'),'#ADD7DE',2,7)
      rect(-335,-36,670,114,'#4C8D9433','#497481',1.8,7)
      for(let j=-320;j<=320;j+=16)linha(j,-60,j+8,-60,'#CEE8E6',1.3)
      rect(-335,79,670,20,grad(0,79,0,99,'#DEE4DE','#4F707C','#273D4C'),'#8C9DA8',2,4)
      for(let j=-313;j<321;j+=23)linha(j,84,j+7,94,'#263A46',1.9)
      rect(-348,106,696,20,'#334A5D','#8DA3B3',1.7,5)
      rect(-348,136,696,42,'#111E2D','#547087',2,9)
      alpha(acesa,()=>rect(-341,128,682,42,grad(0,130,0,170,'#C4FBFF',azul,'#00527E'),null,0,7))
      for(let j=0;j<16;j++){
        const x=-313+j*41.7
        rect(x-11,146,22,16,acesa>.4?neve:'#324352',null,0,2)
        alpha(acesa,()=>brilho(x,143,61,azul,.52))
      }
    })
    const h=mix(70,94,fator),r=mix(6,2,fator)
    rect(-300,-h*.47,298,h,grad(-170,-46,-170,45,'#F7F4DA','#C8DACC','#85A4A4'),'#FFFFE8',2.5,r)
    rect(2,-h*.47,298,h,grad(150,-38,150,37,'#162435','#0A1221','#0C1828'),'#4F687D',2.5,r)
    for(let i=0;i<10;i++){
      const x=-283+29*i
      cristal(x,5,.39,'#76969B')
      cristal(x+301,5,-.48,'#2E425A')
    }
  })
}
function cristal(x,y,giro,cor){
  grupo(x,y,1,giro,()=>{
    rect(-4,-20,8,40,cor,null,0,4)
    rect(-3,-18,1,36,'#A9DADD60')
  })
}

export function caminhos(acesa,p,marcaTempo){
  const acender=acesa?e(marcaTempo(24)+.21,marcaTempo(25)-.18):0
  const chegada=acesa?1:sair(0,.106,p)
  const cor=acesa?azul:ouro
  const entra=acesa?0:e(marcaTempo(14)+.25,marcaTempo(15)+.01)
  const saida=acesa?e(marcaTempo(25)-.19,marcaTempo(26)+.28):e(marcaTempo(15)+.01,marcaTempo(16)+.21)
  fundo(acesa?0:.36,acesa?.87:.28)
  marca()
  mono('LIGHT PATHS',cx,238,28,'#A9C0CD')
  titulo(acesa?'TRANSMIT':'REFLECT',cx,332+12*(1-chegada),746,96,cor)
  alpha(chegada,()=>{
    for(const s of [-1,1]){
      const x=cx+s*151
      tracos([6,9],0,()=>linha(x,609,x,972,'#ABC8D24A',1.7))
      olho(cx+302*s,496,.98,saida>.9?(s===1?'#7392AA':cor):'#98A3AB',-s)
    }
    if(!acesa)sol(cx,475,61)
  })
  sanduiche(chegada,acender)
  for(const s of [-1,1]){
    const palido=s<0
    const a=[cx+24*s,538],ref=[cx+151*s,834],b=[cx+281*s,543]
    if(acesa){
      const origem=[cx+s*105,894],passa=[cx+s*172,770]
      feixe(origem,passa,saida*2.47,cor)
      feixe(passa,b,(saida-.404)/.596,cor,palido?1:.47,-143,!palido)
    }else{
      feixe(a,ref,entra,cor)
      feixe(ref,b,saida,cor,palido?1:.53,-322,!palido)
      if(entra>.985)brilho(...ref,39,cor,palido?.65:.29)
    }
    const inicio=marcaTempo(acesa?(palido?25:26):(palido?16:18))
    const realce=e(inicio-.07,inicio+.15)*(1-e(inicio+1.10,inicio+1.55))
    alpha(realce,()=>alvo(cx+s*151,760,311,115,palido?V:azul,24,4))
  }
  estado(acender>.53,cx,1075)
}

function miniatura(x,y,transmite,q){
  const cor=transmite?azul:ouro
  grupo(x,y,.93+.08*q,0,()=>{
    if(!transmite)sol(-113,-169,36)
    olho(110,-169,.64,cor,-1)
    rect(-165,26,330,18,'#ACC3C5','#DCE1DB',2,5)
    rect(-153,47,306,54,'#6593A5A5','#AAC2C7',2,5)
    rect(-165,104,330,15,neve,'#526575',2,3)
    rect(-165,138,330,24,transmite?azul:'#273944','#608396',2,6)
    lampada(-113,208,36,transmite)
    if(transmite){
      feixe([-47,140],[98,-136],1,azul)
      brilho(-44,143,72,azul,.75)
    }else{
      feixe([-95,-128],[0,105],1,ouro)
      feixe([0,105],[96,-129],1,ouro,1,-252)
    }
    mono(transmite?'TRANSMIT':'REFLECT',0,308,43,cor)
    alpha(q,()=>rect(-79,355,158,5,cor,null,0,2))
  })
}
export function comparar(p,tc){
  fundoDuplo()
  marca()
  const a=tc(31),b=tc(32)
  const primeiro=e(a-.16,a+.24),segundo=e(b-.15,b+.24)
  titulo('TRANSFLECTIVE',cx,339+14*(1-sair(0,.08,p)),841,94,V)
  tracos([5,11],-t*22,()=>linha(cx,505,cx,1115,'#748C9B',2))
  alpha(.41+.59*(1-segundo),()=>miniatura(cx-222,748,true,primeiro*(1-segundo)))
  alpha(1-.59*primeiro*(1-segundo),()=>miniatura(cx+222,748,false,segundo))
}
function fundoDuplo(){
  fundo(0,.01)
  rect(0,0,1080,1230,radial(256,742,520,'#20608C78','#20608C00'))
  rect(0,0,1080,1230,radial(759,742,520,'#A55C2578','#A55C2500'))
}
