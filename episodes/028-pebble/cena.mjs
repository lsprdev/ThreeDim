// Um único relógio de 10:08. A entrada de luz e a luz traseira variam separadamente.
import {g,t,f,grupo,alpha,rect,linha,circ,grad,radial,brilho,tracos,logo,sin,cos,
        W,V,B,lim,mix,suavizar} from './pulso.mjs'
import {estado,fundo,arcos,marca,legenda,alvo,mono,titulo,sol,cx,e,sair,azul,ouro,neve,tinta} from './arte.mjs'
import {carregar,filmar,projetar} from './relogio.mjs'
import {oito,borda,pixel} from './mostrador.mjs'
import {caminhos,comparar} from './optica.mjs'
export async function preparar(d){await carregar(d)}

function marcarOito(q,cor=V){
  const [x,y]=projetar(...oito)
  const [a,b]=projetar(oito[0]+2.22,oito[1])
  const r=Math.hypot(a-x,b-y)/2.22
  grupo(x,y,1,Math.atan2(b-y,a-x),()=>{
    alpha(q,()=>{
      const w=5.68*r+25*(1-q),h=9.38*r+25*(1-q)
      alvo(0,0,w,h,'#122130',22,10)
      alvo(0,0,w,h,cor,22,5)
    })
  })
}
function passagem(p){
  // O sinal da coordenada segue da direita para o centro, sem apagar o 10.
  return 33-32*e(.195,.50,p)+32*e(.758,.984,p)
}
function pergunta(p){
  fundo(.98,.04,1);arcos()
  const abrir=sair(0,.54,p)
  filmar({campo:47+6*abrir,rx:-.26+.16*abrir,ry:-.24+.23*abrir,rz:-.145+.18*p,
    mao:-2.2+28*e(-.033,.55,p),altura:.04+.9*p,y:766})
  marca(1)
  estado(false)
}
function sombra(p,on=false){
  const ataque=sair(0,.36,p)
  fundo(on?.20:.87,on?.76:.26,.27)
  filmar({campo:35.6-2.1*ataque+.9*e(.8,1,p),alvo:[.63*ataque,2.34],y:739,rx:.097-.09*p,
    ry:.044-.05*p,rz:.023-.039*p,dia:on?.25:1,fundo:on?.84:0,mao:passagem(p),altura:-.37+.53*p})
  marcarOito(e(.04,.19,p)*(1-e(.74,.94,p)),on?azul:V)
  marca();estado(on)
}
function produto(p){
  fundo(.7,.35,1);arcos()
  const vira=e(.04,.86,p)
  const volta=e(.66,1,p)
  filmar({campo:53+10*sin(p*Math.PI)-18*volta,rx:.28-.55*virarSuave(p),ry:-.90+1.37*vira-.43*volta,
    rz:-.39+.6*virarSuave(p)-.21*volta,alvo:[oito[0]*.67*volta,oito[1]*volta],y:764+39*sin(Math.PI*p)})
  marca()
  rect(0,202,1080,261,grad(0,202,0,463,'#090C1000','#090C10ED','#090C10C4','#090C1000'))
  titulo('PEBBLE TIME 2',cx,308+20*(1-sair(0,.12,p)),807,85,V)
}
function virarSuave(p){return .5-.5*cos(Math.PI*p)}
function detalhe(p){
  fundo(.2,.38)
  const z=sair(0,.34,p), a=e(.05,.59,p)
  const escala=37.7*Math.exp(-3.6*a-.37*e(.57,.94,p))
  const foco=[mix(oito[0]-.19,borda[0],a),mix(oito[1],borda[1],a)]
  filmar({campo:escala,alvo:foco,rx:-.15*(1-z),ry:.12*(1-z),rz:.085*(1-a),y:756})
  rect(0,0,1080,592,grad(0,236,0,582,tinta,'#08101BEA','#08101BD9','#09111A00'))
  const tamanho=1080*pixel/escala
  const [x,y]=projetar(...borda)
  const destaque=e(.32,.53,p)
  alpha(destaque*(1-e(.813,.952,p)),()=>{
    for(const i of [-1,1]){
      const px=x+i*tamanho/2
      alvo(px,y,tamanho*.94,tamanho*.94,'#071423',23,12)
      alvo(px,y,tamanho*.94,tamanho*.94,i<0?ouro:azul,23,6)
    }
  })
  marca()
  if(p<.556)titulo('PIXELS',cx,305,682,95,V)
  else {
    titulo('LCD',cx,312,526,107,V)
    mono('LIQUID CRYSTAL DISPLAY',cx,416,36,neve)
  }
  // Os pixels contíguos viram uma faixa vista de lado no corte seguinte.
  if(p>.83){
    const r=e(.83,1,p)
    alpha(r,()=>fundo(.04,.20))
    grupo(cx,756,1,-.04*(1-r),()=>{
      const w=mix(tamanho,302,r),h=mix(tamanho,70,r)
      rect(-w+2,-h/2,w-4,h,'#EFEAD3','#A1B7C0',2,6)
      rect(2,-h/2,w-4,h,'#13212E','#597382',2,6)
    })
    marca()
  }
}
function apagar(p){
  const dia=1-e(.216,.40,p),traco=e(.29,.43,p)
  fundo(dia,.05,dia)
  filmar({campo:45.3+8.7*e(.23,.99,p),dia,borda:traco,y:755,rx:.15-.14*p,ry:-.1+.13*p,rz:-.04+.04*p})
  marca();estado(false)
}
function memoria(p){
  fundo(0,.2)
  const q=e(.19,.425,p)
  const x=mix(cx,309,q),w=mix(54,83,q)
  filmar({campo:w,x,y:753,dia:0,fundo:0,borda:1})
  if(q>.005)alpha(q,()=>{
    const u=738,v=741
    const [a,b]=projetar(12,0)
    tracos([7,9],-t*43,()=>linha(a+23,b,u-145,v,azul,3.5))
    rect(u-151,v-183,302,366,'#0C1721','#41637B',2.5,25)
    mono('PIXEL MAP',u,v-103,30,azul)
    g.save()
    g.font='700 84px Grotesk'
    g.textAlign='center'
    g.textBaseline='middle'
    g.setLineDash([4,5]);g.lineCap='round';g.lineWidth=3.4
    g.strokeStyle=neve
    g.strokeText('10:08',u,v-4)
    g.restore()
    for(let i=0;i<9;i++)for(let j=0;j<3;j++)
      rect(u-102+23*i,v+64+23*j,17,17,(i%4===1||i===3&&j===1)?'#273C51':azul,null,0,2)
  })
  marca();estado(false)
  const c=V
  grupo(cx,1109,sair(0,.26,p),0,()=>{
    rect(-157,-37,314,74,'#0D1C21','#476452',2,39)
    rect(-114,-13,49,26,null,c,3,4);rect(-62,-7,5,14,c)
    for(let i=0;i<4;i++)rect(-109+i*10,-8,7,16,c)
    mono('WATCH ON',43,0,32,c)
  })
}
function retorno(p){
  fundo(.142,.93);arcos()
  filmar({campo:56-9*sair(0,.89,p),dia:.12,fundo:.95,borda:.55,rx:-.15*(1-p),ry:.30*(1-p),rz:.06*(1-p)})
  marcarOito(sair(.05,.39,p)*(1-e(.71,1,p)),azul)
  marca();estado(true)
}
function resposta(p){
  const dia=e(.02,.45,p),luz=1-e(.45,.56,p)
  fundo(.18+.82*dia,.94-.88*dia,dia);arcos()
  filmar({campo:55-7*virarSuave(p),dia:.19+.81*dia,fundo:.88*luz,borda:.34*luz,
    ry:.26-.5*p,rx:.155-.415*p,rz:.09-.235*p,y:766})
  marca()
  estado(luz>.43)
}
function capa(){
  rect(0,0,1080,1920,V)
  logo(181,192,188,'preto')
  grupo(526,450,1,-.062,()=>{
    titulo('BACKLIGHT',0,-88,898,147,B)
    titulo('OFF?',0,89,827,176,B)
  })
  circ(538,1154,484,tinta)
  g.save()
  g.clip()
  sol(172,1007,69)
  filmar({x:592,y:1183,campo:53,rx:-.21,ry:-.25,rz:.235,dia:1,mao:8,altura:1.4})
  g.restore()
  mono('HIGH TECH IN SECONDS',531,1704,36,B)
}
export function cena(chave,d){
  if(chave==='capa')return capa()
  const cfg=d.cfg,{cenas,legendas}=cfg
  const i=cenas.findLastIndex(c=>f>=c.ini)
  const {ini,fim}=cenas[i],p=lim((f-ini)/(fim-ini-1))
  const tempo=j=>legendas[j][0]
  switch(i){
    case 0:pergunta(p);break
    case 1:sombra(p);break
    case 2:produto(p);break
    case 3:detalhe(p);break
    case 4:caminhos(false,p,tempo);break
    case 5:apagar(p);break
    case 6:memoria(p);break
    case 7:if(t<tempo(27))caminhos(true,p,tempo);else retorno(e(tempo(27),tempo(28)));break
    case 8:sombra(p,true);break
    case 9:if(t<tempo(33))comparar(p,tempo);else resposta(e(tempo(33),cfg.quadros/cfg.fps));break
  }
  legenda(cfg)
}
