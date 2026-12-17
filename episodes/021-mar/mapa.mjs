// A comparação das trajetórias e o mapa dos voos usam desenhos independentes.
import {t,grupo,alpha,rect,circ,linha,curva,arco,grad,radial,mais,recortar,sinal,brilho,tracos,W,V,B,K,PI,sin,cos,mix} from './pulso.mjs'
import {cx,e,solta,fr,rnd,mono,pista,palavra,seta,neve,prata,aco,frio,morno} from './arte.mjs'
import {rota} from './rota.mjs'
import {quadro} from './modelo.mjs'

const risco='#FFA66C',terra='#283636'
const costa='M-50 152 L1170 152 L1170 589 L1047 684 L940 670 L877 726 L755 710 L702 752 L673 748 L654 727 L628 731 L592 680 L524 685 L443 760 L392 755 L338 699 L276 714 L239 667 L154 704 L115 689 L23 734 L-50 725Z'
function carta(){
  rect(-50,144,1180,1150,grad(459,420,510,1150,'#112331','#164052','#10202B'))
  for(let j=0;j<121;j++){
    const z=rnd(j+28)
    const x=fr(rnd(j)+.002*t)*1250-80,y=660+486*rnd(125-j)+4*cos(t*2+z*75)
    linha(x,y,x+13+z*21,y,'#78DEEF31',1+z*2)
  }
  for(let n=2;n>=0;n--)grupo(0,11+n*16+4*cos(3*t+n),1,0,()=>curva(costa,null,n?'#6BC7D236':'#9DDEDD44',3))
  curva(costa,terra,'#90ADAA',3.4)
  recortar(new Path2D(costa),()=>{
    for(let j=0;j<14;j++){
      arco(422,738,j*34+38,3.2,6.2,'#B3C89312',2.6)
      arco(60,237,j*26+38,.63,1.44,'#B3C8931B',2.6)
    }
    for(let j=0;j<90;j++){
      const x=12+1042*rnd(j+181),y=337+rnd(j+712)*424
      if((x>555&&x<894&&y>476&&y<700)||Math.hypot(x-194,y-576)<104)continue
      for(let a=0;a<3;a++){
        circ(x+18*a-3,y+13*a+5,6+6*rnd(j+a),'#122523')
        circ(x+18*a,y+13*a,6+6*rnd(j+a),'#36544A','#537063',1.1)
      }
    }
    for(const d of [
      'M-51 582H109Q119 581 120 548V483Q120 455 147 455H350Q384 455 400 424L539 301',
      'M351 453Q391 451 407 476L495 593 Q512 617 545 618L750 610L943 643Q990 661 1113 514'
    ]){
      curva(d,null,'#182021',16)
      curva(d,null,'#677374',4)
    }
  })
  for(let i=0;i<12;i++){
    const x=i*102-1,y=i*102+13
    linha(x,250,x,1160,'#D4E5F713',1.25)
    linha(0,y,1080,y,'#D4E5F713',1.25)
  }
}
function cidade(x,y){
  grupo(x,y,1,-.135,()=>{
    rect(-111,-90,222,180,'#263639','#637676',2.6,15)
    for(let j=0;j<5;j++)for(let i=0;i<5;i++){
      const k=i+5*j,x=43*i-86,y=j*34-68
      grupo(x,y,1,0,()=>{
        const z=4+6*rnd(k+9),b=14+19*rnd(k)
        rect(-18,-13,36,26,'#49534D')
        rect(-b/2-4,-10+z*.63,b+2,20,'#141F22')
        if(k%7===2){
          circ(0,0,12,'#90AC89')
          return
        }
        rect(-b/2-2,-9,b,20,'#75818B')
        const c=k%6===0?'#D99577':k%3?'#ADB7B9':'#D3CDC0'
        rect(-b/2,-9-z*.48,b,16,c,W,.9)
        if(k%3)linha(-b/2,-2-z*.48,b/2,-2-z*.48,'#798D92',2)
        else rect(-b/2+2,-8-z*.48,9,8,'#788C97')
      })
    }
  })
}
function doca(x,y){
  grupo(x,y,1,0,()=>{
    rect(-79,-72,137,122,'#171D1D','#748581',3,10)
    for(let j=0;j<5;j++)rect(-70+j*16,-63,11,25,prata,'#454F51',2)
    rect(-51,-33,89,89,'#516065',neve,2)
    for(let i=0;i<3;i++)circ(0,0,46-i*9,'#283237',i===1?'#78858C':neve,2.2)
    tracos([6,7],t*18,()=>circ(0,0,58,null,prata,2.6))
    for(let i=0;i<4;i++)grupo(0,0,1,i*PI/2,()=>rect(-7,20,14,12,'#B78455'))
    circ(0,0,21,radial(-6,-8,26,W,neve,'#627F86'),W,1.5)
  })
}
function navio(x,y,s=1,rot=0){
  grupo(x,y,s,rot,()=>{
    for(let j=0;j<3;j++){
      const b=fr(t*.69+j/3)
      alpha(.42*(1-b),()=>grupo(0,0,1+.58*b,0,()=>curva('M-30 -71 Q-45 -40 -38 69 L38 69 Q45 -40 30 -71',null,frio,4)))
    }
    curva('M0 -96 Q34 -84 34 -42 L34 88H-34V-42Q-34 -84 0 -96Z','#8697A4',neve,4)
    rect(-30,-37,60,118,'#445762',K,2)
    for(let j=0;j<2;j++)rect(-27+41*j,-29,13,47,'#7C959A',neve,2)
    rect(-27,-46,54,23,neve,K,2)
    rect(-13,-73,26,19,prata,K,2)
    rect(-17,-29,34,13,'#899FA7',K,2)
    circ(0,51,23,aco,morno,3)
    circ(0,51,12,W,'#45342B',2.7)
  })
}
function rotulo(txt,x,y,c=neve){
  const w=txt.length*18.9+36
  rect(x-w/2,y-25,w,50,'#0B1117EF',c,1.6,6)
  mono(txt,x,y,30,c)
}
function zona(x,y,r,c,ativa){
  grupo(x,y,1,0,()=>{
    const cor=c===risco?'#FF8E5140':'#D6FB0417'
    circ(0,0,r,cor,c,3)
    tracos([16,11],-t*30,()=>circ(0,0,r+11,null,c,3))
    if(ativa){
      const u=fr((t-.3)*.8)
      alpha(.74*(1-u),()=>circ(0,0,r+u*39,null,c,3))
      for(let j=0;j<4;j++)grupo(0,0,1,j*PI/2,()=>linha(0,r-10,0,r+21,c,4))
    }
  })
}
function caminho(p,q,k,c,animar=true){
  const [x,y]=p
  const z=mix(x+52,q[0]-123,k)
  if(k===0)return
  linha(x+44,y,z,y,'#0C161AD9',19)
  seta(x+45,y,z,y,c,7.4,24)
  if(animar)for(let j=0;j<3;j++){
    const u=fr(j/3+t*.69)
    const xx=mix(x+56,z-39,u)
    if(xx>x+66)alpha(sin(u*PI),()=>curva(`M${xx-10} ${y-13} l14 13 l-14 13`,null,W,4))
  }
}
export function exemplo({cfg},retorno=false){
  const info=cfg.exemplo
  const mover=retorno?1:e(43.86,45.34)
  const mostrar=retorno?1:e(38.18,39.47), descartar=retorno?1:solta(40.46,40.86)
  const [p1,q1]=rota(info,0),[p2,q2]=rota(info,1)
  const [p,q]=rota(info,mover)
  const zoom=retorno?e(67.28,68.77):1
  const z=retorno?1.20-.20*zoom:1.11-.11*e(37.36,38.96)
  grupo(cx-(z-1)*(retorno?69:-192),700-(z-1)*(retorno?185:-149),z,0,()=>{
    grupo(-cx,-700,1,0,()=>{
      carta()
      cidade(...q1)
      doca(...p1)
      navio(932-2*(t-(retorno?67:37)),1070,.32,-2.04)
      alpha(.32+.68*e(.03,.85,mover),()=>navio(p2[0],p2[1]-48,1))
      const op=retorno?.74:1-.35*mover
      alpha(op,()=>{
        caminho(p1,q1,mostrar,risco,false)
        rotulo('LAND PAD',p1[0],431)
        rotulo('TOWN',q1[0],407,risco)
        alpha(retorno?1:e(39.28,39.81),()=>zona(...q1,info.raio,risco,mover<.5))
        alpha(descartar,()=>grupo(...q1,1.28-.28*descartar,0,()=>{
          circ(0,0,59,'#281915F5',risco,4)
          for(const j of [-1,1])linha(-24,-j*24,24,j*24,risco,12)
        }))
      })
      if(!retorno&&mover<.05)alpha(1-descartar,()=>{
        const u=fr((t-37.22)*1.1)
        brilho(...p1,95,V,.2)
        circ(...p1,54+12*u,null,V,3)
      })
      alpha(retorno?1:e(42.21,42.73),()=>{
        if(mover<1){
          for(const x of [p[0],q[0]])tracos([8,13],-t*37,()=>linha(x,p1[1]+118,x,p2[1]-138,neve,3))
        }
        caminho(p,q,1,V)
        if(!retorno&&mover>0&&mover<1){
          zona(...q,info.raio,V,false)
          circ(...p,42,'#121D25D1',V,3)
          sinal(...p,6)
        }
      })
      alpha(retorno?1:e(45.24,45.78),()=>{
        zona(...q2,info.raio,V,true)
        rotulo('SHIP',p2[0],1044,W)
        rotulo(retorno?'STAGE 01':'KEEP CLEAR',q2[0],1065,V)
        const u=fr((t-.15)*1.2)
        if(!retorno)for(let i=-1;i<2;i++){
          const d=new Path2D()
          for(let j=0;j<67;j++){
            const a=j-33,b=16*i+4*sin(.16*j-5*t)
            d[j?'lineTo':'moveTo'](q2[0]+a,q2[1]+b)
          }
          curva(d,null,neve,3)
        }
        if(retorno){
          alpha(1-e(69.36,69.87),()=>brilho(...q2,150,V,.30))
          // Volta ao mesmo grupo do GLB dentro da área de queda.
          const angulo=-1.59+(t-67.11)*.61
          quadro({navio:false,mar:false,plataforma:false,isolado:true,alvo:[0,0,0],
            foguete:[-6*sin(angulo),-6*cos(angulo),0],angulo,yaw:.06,dist:163,
            offset:540-q2[0],offy:648-q2[1]})
          alpha(e(69.42,70.03),()=>{
            brilho(...p2,140,V,.46)
            circ(...p2,51+9*u,null,V,4)
          })
        }
      })
    })
  })
  rect(0,142,1080,359,grad(0,142,0,391,B,B+'CF',B+'00'))
  pista('EXAMPLE  /  TOP VIEW',cx,277,neve,30)
}

let costas
// Projeção equiretangular. Os círculos representam regiões costeiras, sem coordenadas de lançamento.
export function missoes({cfg,costa}){
  const [a,b]=cfg.missoes
  const u=e(62.6,64.56)
  const z=1.18-.18*u
  const x=496+45*(1-u),y=719-148*(1-u)
  const projetar=([lon,lat])=>[x+(lon-116)*35*z,y-(lat-28)*40*z]
  if(!costas){
    costas=new Path2D()
    for(const linha of costa){
      if(!linha.some(([lon,lat])=>lon>89&&lon<142&&lat>8&&lat<50))continue
      linha.forEach(([lon,lat],i)=>costas[i?'lineTo':'moveTo'](35*(lon-116),40*(28-lat)))
      costas.closePath()
    }
  }
  rect(0,137,1080,1077,radial(700,772,788,'#184861','#112B3B','#091720'))
  grupo(x,y,z,0,()=>{
    curva(costas,'#2C3B41','#8FC3D3',2.7)
    for(let i=-7;i<8;i++){
      const x=i*105,y=i*120
      linha(x,-720,x,650,'#9DC4D71F',1.7)
      linha(-712,y,712,y,'#9DC4D71F',1.7)
      for(let j=-5;j<6;j++)mais(x,j*120,5,'#9DC4D741',1.4)
    }
    mono('C H I N A',-175,-33,37,'#AECAD6')
  })
  rect(0,962,1080,247,grad(0,962,0,1180,B+'00',B))
  rect(0,100,1080,361,grad(0,164,0,420,B,B+'DE',B+'00'))
  pista('KINETICA-1   /   DEC 2026',cx,276,neve,31)
  function info(m,primario){
    const k=primario?solta(60.07,60.46):solta(64.22,64.68)
    if(!k)return
    const [xx,yy]=projetar(m.pontoIlustrativo)
    const cor=primario&&u>.94?frio:V
    const n=primario?1:-1,px=primario?xx+306:xx-304, py=primario?yy-79:yy+7
    alpha(k,()=>{
      const d=fr((t-(primario?60.07:64.31))*.92)
      brilho(xx,yy,129,cor,.16)
      circ(xx,yy,39,cor+'22',cor,2.8)
      alpha(1-d,()=>circ(xx,yy,41+47*d,null,cor,3.3))
      sinal(xx,yy,8,cor)
      curva(`M${xx+n*39} ${yy} l${n*48} 0 L${px-n*145} ${py}`,null,cor,3)
      grupo(px,py,.85+.15*k,0,()=>{
        rect(-147,-99,294,198,'#0C161DF7',cor,2,11)
        mono(primario?'DEC 01':'DEC 16',0,-62,32,cor)
        palavra(m.regiao.toUpperCase(),0,-8,239,41)
        const z=m.satelites
        for(let i=0;i<z;i++)alpha(solta(primario?60.23+i*.21:64.42+i*.21,primario?60.56+i*.21:64.75+i*.21),()=>{
          grupo((i-(z-1)/2)*80,54,1,-.19,()=>{
            rect(-35,-10,70,20,'#507C93',neve,1.6)
            for(let j=-2;j<=2;j++)linha(13*j,-10,13*j,10,neve,1)
            rect(-11,-16,22,32,'#E5AE6E',W,2)
          })
        })
      })
    })
  }
  info(a,true)
  info(b,false)
  alpha(e(62.54,62.86)*(1-e(63.98,64.29)),()=>{
    grupo(680,565-54*u,1,0,()=>{
      rect(-174,-67,348,136,'#0D171DD9',prata,2,8)
      palavra('+15 DAYS',0,0,267,66,neve)
      for(let i=0;i<3;i++)grupo(0,-90-24*i-24*fr(t*2),1,0,()=>curva('M-16 6 L0 -6 L16 6',null,V,4.5))
    })
  })
  mono('APPROXIMATE LAUNCH AREAS',cx,1102,29,neve)
}
