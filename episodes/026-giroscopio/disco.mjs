import {g,t,grupo,tracos,circ,linha,rect,arco,curva,alpha,brilho,PI,V,W,cos,sin,lim} from './pulso.mjs'
import {cx,aco,prata,gelo,sombra,cobre,e,titulo,faixa,mono,seta,impacto,mira,pulso} from './arte.mjs'
import {disco,voo,disparo,segundo} from './giro.mjs'
import {filmar} from './modelo.mjs'

const cy=721
// Marcas no laboratório. Vistas a partir do disco, elas giram para a direita.
function marcas(a){
  grupo(cx,cy,1,a,()=>{
    for(let k=0;k<12;k++)grupo(0,0,1,k*PI/6,()=>{
      const cor=k===0?cobre:k===6?W:aco
      arco(0,0,416,-.232,.232,cor,3)
      for(let i=-3;i<=3;i++)grupo(0,0,1,.061*i,()=>{
        linha(416,0,i===0?444:423,0,cor,i===0?6:2)
      })
      if(k===0)for(let j=0;j<3;j++)grupo(0,0,1,(j-1)*.073,()=>{
        curva('M428 -10H448L438 10H418Z',cobre)
      })
    })
  })
}
function rastro(proj,tempo,movel,c,duplo=false){
  if(tempo<=0)return
  const u=lim(tempo/voo)
  const [x,y]=proj(0,0,7.26),p=new Path2D()
  p.moveTo(x,y)
  for(let i=1;i<=80;i++){
    const a=disco(u*voo*i/80,movel)
    p.lineTo(...proj(a.x,a.y,7.26))
  }
  const atual=disco(u*voo,movel)
  const [px,py]=proj(atual.x,atual.y,7.26)
  g.save()
  if(!duplo){
    const clip=new Path2D()
    clip.rect(0,0,1080,1920);clip.moveTo(px+49,py);clip.arc(px,py,49,0,2*PI)
    g.clip(clip,'evenodd')
  }
  curva(p,null,sombra,17)
  curva(p,null,c,9.32)
  circ(x,y,12,c,sombra,4)
  if(duplo){
    circ(px,py,50,sombra+'99',c,4)
    circ(px,py,14,c)
  }
  g.restore()
}

export function mesa(){
  const movel=t>=18.4, ini=movel?segundo:disparo, dt=t-ini
  const pos=disco(dt,movel)
  const abre=e(13.75,16.19), assume=pulso(19.17,.374)
  const largura=123+82*abre+16*assume
  const s=movel?e(18.41,18.83):e(15.65,16.3)
  alpha(s,()=>marcas(pos.camera))
  const palco=filmar({mesa:pos,x:cx,y:cy,largura,alto:.88*(1-abre)+.51*assume,
    ang:-.34*(1-abre)+.19*assume,lente:2.34+5.1*abre})
  const [x,y]=palco(pos.x,pos.y,7.26)
  const [mx,my]=palco(71.6*cos(pos.mesa),71.6*sin(pos.mesa),.2)
  const final=e(22.85,23.31)
  if(t<16.2){
    alpha(1-abre,()=>mira(x,y,241,190,W,34,4))
    rect(cx-159,256,318,62,sombra+'E8',aco,1.5,14)
    mono('NO FRICTION',cx,287,33,W)
  }else{
    alpha(1-final,()=>titulo(movel?'ROTATING CAMERA':'FIXED CAMERA',274,33,movel?V:W))
  }
  // Marque o raio zero da mesa durante as duas tomadas.
  brilho(mx,my,43,V,.49)
  circ(mx,my,19.5,null,V,2.5)
  if(movel){
    alpha((1-final)*s,()=>{
      tracos([11,11],0,()=>linha(cx+35,cy,cx+327,cy,gelo+'CC',3.8))
      if(t<21.29)faixa('SAME SHOT',cx,458,W,34)
      arco(cx,cy,435,1.09,1.82,prata,4)
      seta(cx+435*cos(1.81),cy+435*sin(1.81),cx+435*cos(1.9),cy+435*sin(1.9),prata,5,14)
    })
    rastro(palco,dt,true,V)
    alpha(final,()=>{
      titulo('CORIOLIS EFFECT',274,37,V)
      rastro(palco,voo,false,W,true)
      mono('FIXED CAMERA',633,631,31,W)
      linha(690,660,707,698,W,2.5)
      mono('ROTATING',358,887,31,V)
      mono('CAMERA',358,923,31,V)
      linha(449,907,542,907,V,2.3)
      linha(542,907,596,887,V,2.3)
    })
  }else rastro(palco,dt,false,W)
  impacto(cx,cy,ini,55,cobre)
  const onde=e(ini+1.44,ini+1.87)
  alpha(onde,()=>circ(x,y,56+pulso(ini+voo)*5,null,movel?V:W,4))
}
