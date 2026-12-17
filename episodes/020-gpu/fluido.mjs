// Um marcador acompanha uma pequena porção do fluido em todo o circuito.
// As setas âmbar que atravessam a placa representam apenas energia.
import {g,t,grupo,alpha,circ,arco,linha,curva,rect,grad,radial,escala,tracos,sinal,brilho,janela,disco,
  parafuso,PI,tau,cos,sin,lim,mix,V,W,S,K,A,B} from './pulso.mjs'
import {neve,prata,aco,frio,morno,cx,rnd,fr,e,solta,m,bat,mono,palavra,pista,alvo,seta,ondas} from './arte.mjs'
import {cromado,porca,ducha,processador} from './hardware.mjs'

function gota(x,y,r,q=0,foco=true){
  const a=Math.round(mix(115,255,q)),b=Math.round(mix(197,142,q)),c=Math.round(mix(237,50,q))
  const cor='rgb('+[a,b,c].join(',')+')'
  const p='M0 -1.23 C-.24 -.68 -.84 -.17 -.84 .29 A.84 .84 0 1 0 .84 .29 C.84 -.17 .24 -.68 0 -1.23Z'
  brilho(x,y,r*2.1,q>.5?morno:frio,.15)
  grupo(x,y,r,0,()=>{
    curva(p,grad(-.72,-.7,.42,.91,'#F7FDFF',cor,q>.5?'#83401F':'#253442',q>.5?'#4A2618':'#0F2028',cor),'#E4F5FA',.043)
    curva('M0 -.97 C-.26 -.48 -.70 -.03 -.70 .33 Q-.53 .08 .03 -.06 Q.55 -.2 0 -.97Z',
      grad(0,-.85,0,.26,'#D1F1FFBC','#A1D0EC08'))
    curva('M-.59 .1 Q-.29 -.31 .22 -.09 Q.55 .07 .65 .40 Q.54 .95 -.10 .97 Q-.87 .78 -.59 .1Z',
      radial(.30,.53,.98,cor,'#20394A22'))
    curva('M-.25 -.42 Q-.73 .13 -.57 .56',null,'#FFFFFFC4',.051)
    curva('M-.36 .88 Q.15 1.14 .52 .77',null,'#FFFFFFB6',.044)
    curva('M.24 -.54 Q.58 -.04 .71 .10',null,'#FFFFFF63',.033)
    grupo(-.44,-.09,.082,.48,()=>circ(0,0,1,W),.179)
    circ(-.52,.20,.046,W)
    circ(.34,.61,.074,'#F0FEF9B3')
  })
  if(foco){
    const z=1+.07*sin(6*t)
    for(let i=0;i<4;i++)arco(x,y,r*1.58*z,i*PI/2+.34+.15*t,i*PI/2+.96+.15*t,V,Math.min(4,.085*r))
    sinal(x+1.44*r*cos(.81*t),y+1.44*r*sin(.81*t),Math.min(5,.085*r))
  }
}

function tubo(d,r,c,vel=226){
  curva(d,null,'#050A0D',r+15)
  curva(d,null,prata,r+10)
  curva(d,null,'#151F28',r+5)
  curva(d,null,'#31424B',r)
  alpha(.22,()=>curva(d,null,c,r*.86))
  curva(d,null,'#0A1118AA',r*.74)
  tracos([r*.44,r*.69],-vel*t,()=>curva(d,null,c,Math.max(3.5,r*.091)))
}
function bomba(x,y,s){
  grupo(x,y,s,0,()=>{
    rect(-160,-160,320,320,grad(-138,-181,149,145,'#73818B','#172129','#343C41'),neve,2.7,38)
    rect(-149,-149,298,298,'#10161A',aco,2,26)
    for(const k of [-1,1])for(const l of [-1,1])parafuso(129*k,l*129,10,.48*k)
    circ(0,0,144,cromado(-135,-146,157,58),neve,2)
    circ(0,0,128,'#0D151C',aco,2)
    for(let j=0;j<12;j++)grupo(0,0,1,j*tau/12,()=>porca(0,-135,6))
    circ(0,0,119,radial(0,0,119,'#83BED5','#1B2D36','#264354','#14202A'),neve,1.5)
    grupo(0,0,1,6*t,()=>{
      for(let k=0;k<7;k++)grupo(0,0,1,k*tau/7,()=>{
        curva('M-11 18 Q41 57 16 110 Q-12 110 -19 100 Q37 60 -20 30Z',
          grad(-10,15,19,115,'#839CA4','#41515C','#BFE4F2'),neve,1.8)
      })
      circ(0,0,36,cromado(0,-30,17,22),neve,1.9)
      porca(0,0,18)
    })
    arco(0,0,121,-1.28+2*t,1.4+2*t,frio,4)
    curva('M-92 -49 A108 108 0 0 1 78 -73 Q12 -92 -92 -49Z','#FFFFFF63')
  })
}

function lente(){
  const z=solta(21.95,22.71)
  grupo(cx,654,1.34-.34*z,0,()=>{
    const r=353
    for(let i=0;i<2;i++)circ(0,0,r+33-i*18,i?K:cromado(-r,-r,r,r),prata,3)
    escala(r+11,96,8,prata,12,t*.029)
    circ(0,0,r-8,radial(-38,-54,395,'#304756','#172630','#08131B'),prata,3)
    disco(0,0,r-11,()=>{
      for(let j=0;j<66;j++){
        const x=-370+fr(rnd(144+j)+t*(.11+.082*rnd(j)))*760,y=-303+610*rnd(j*4)+11*sin(t*4+j*11)
        const a=4+15*rnd(7*j)
        alpha(.09+.19*rnd(j),()=>{
          circ(x,y,a,radial(x,y,a,frio+'00',frio+'1D',frio+'5E'),frio,1.3)
          arco(x,y,a*.58,-2.85,-1.19,W,2)
        })
      }
      for(let j=0;j<9;j++){
        const p=`M-434 ${-271+j*72} q246 -85 461 0 t448 -18`
        tracos([75,180],-t*322+11*j,()=>curva(p,null,'#D3F4FC32',2))
      }
    })
    for(let k=0;k<8;k++)grupo(0,0,1,k*PI/4,()=>parafuso(0,-369,9,k))
    alpha(z,()=>gota(0,17*sin(3*t),115+38*solta(22.59,23.22)+13*bat(23.12)))
    arco(0,0,332,-2.54,-1.26,'#F7FBFF57',10)
  })
  alpha(z,()=>{
    pista('COOLANT',cx,1114,frio,33)
    for(let k=0;k<2;k++)sinal(cx+(k?344:-344),654,6,V)
  })
}
function impulsor(){
  const u=solta(24.22,24.85)
  grupo(0,15*sin(2*t),1,0,()=>{
    tubo('M-175 676 H1209',118,frio,273)
    for(const x of [112,562,922])rect(x-27,589,52,174,cromado(0,592,0,768),neve,2.3,11)
    bomba(489-175*u,676,1.14)
    pista('PUMP',320,366)
    for(let i=0;i<3;i++)seta(577+111*i,533,646+111*i,533,frio,5,15)
    const x=452+540*e(24.43,25.42)
    gota(x,675,44)
  })
}

// Corte transversal do contato térmico. O chip permanece sob o bloco.
function bloco(){
  const q=e(26.36,27.51)
  const x=m(25.19,26.42,31,477)+m(26.51,28.21,0,462)
  grupo(cx,660,.90+solta(25.29,25.97)*.12,0,()=>{
    rect(-502,203,1014,58,'#293E3D',prata,3,4)
    for(let i=0;i<39;i++){
      const px=-470+24*i
      rect(px,207,14,14,'#11171D',aco,1)
      linha(px,252,px+16,252,i%5===0?V:prata,2.4)
      if(i>6&&i<33)circ(px,187,8,cromado(px-7,180,px+7,193),S,1)
    }
    rect(-329,125,658,53,'#21332C',prata,2.7,5)
    rect(-245,60,490,64,grad(0,58,0,124,'#F3CE9D','#AF6540','#54281D'),morno,2.5,4)
    for(let i=0;i<31;i++)rect(-241+15.59*i,72,9,37,'#412E23',morno,1.05)
    brilhoChip(q)
    // Placa de cobre, cavidade de refrigeração e canais internos.
    rect(-407,-202,814,258,grad(-380,-190,306,60,'#9B7257','#64452F','#CD8B5B','#71381F'),neve,2.6,22)
    rect(-416,-225,833,48,cromado(0,-226,0,-175),prata,2.4,8)
    for(let k=0;k<8;k++)parafuso(-378+k*108,-201,8,k)
    const d='M-672 -84 H702'
    tubo(d,135,grad(-360,0,342,0,frio,frio,morno,morno),195)
    for(let i=0;i<20;i++)rect(-292+i*30,-32,15,72,grad(1,-32,1,39,'#FBD4A5','#78452E'),morno,1.5,3)
    for(let i=0;i<5;i++){
      const y=fr(i*.21+t*.95)
      const xx=-217+i*107
      alpha((.28+.68*q)*sin(PI*y),()=>seta(xx,98-100*y,xx,33-105*y,morno,6,18))
    }
    for(let k of [-1,1])rect(412*k-22,-173,44,182,cromado(0,-175,0,9),prata,2,5)
    alpha(1-e(27.75,28.28),()=>gota(x-cx,-91,42,q))
  })
  pista('COLD PLATE',cx,342)
  mono('GPU',cx,1030,42,W)
  linha(cx,967,cx,914,prata,2.5)
  sinal(cx,912,4.2)
  alpha(q,()=>{
    palavra('HEAT',846,1009,157,51,morno)
    seta(718,1052,718,953,morno,5,19)
  })
  function brilhoChip(energia){
    brilho(0,82,266,morno,.22+.21*energia)
    alpha(.28+.38*energia,()=>rect(-240,70,484,37,'#FFB471AC'))
  }
}
function curvaTubo(){
  const u=e(28.04,29.84),r=220
  const ponto=180
  const dist=u*(511+PI/2*r+219)
  const a=lim((dist-511)/(r*PI/2))*PI/2
  const px=ponto+Math.min(dist,511)+r*sin(a),py=494+r*(1-cos(a))+Math.max(0,dist-511-r*PI/2)
  const x=416+207*u,y=574+194*u
  grupo(x,y,1.07+.23*u,0,()=>{
    g.translate(-px,-py)
    const caminho='M-810 494 H691 A220 220 0 0 1 911 714 V1530'
    tubo(caminho,219,morno,303)
    for(let j=0;j<5;j++){
      const rad=(j-2)*33
      const p=`M-810 ${494+rad} H691 A${220-rad} ${220-rad} 0 0 1 ${911-rad} 714 V1520`
      tracos([47,132],-447*t-j*30,()=>curva(p,null,'#FFE2C952',3.5))
    }
    for(let i=0;i<4;i++)rect(-313+302*i,349,42,289,cromado(0,353,0,639),prata,2.5,10)
    rect(769,1012,285,53,cromado(774,0,1045,0),prata,3,10)
    gota(px,py,52,1)
  })
  alpha(e(28.06,28.44),()=>{
    alvo(x,y,320,336,V,36*solta(28.15,28.54))
    rect(255,251,514,76,grad(255,0,769,0,B+'00',B,B,B,B+'00'))
    pista('FOLLOW THIS DROP',cx,288)
  })
}

function circuitos(volta){
  const fase=volta?e(37.24,39.25):e(29.82,32.39)
  const z=volta?1.04+.245*e(38.46,39.73):1.04-.08*fase
  grupo(504+(volta?58*e(38.46,39.73):0),693,z,0,()=>{
    g.translate(-504,-693)
    // Circuito fechado e tanque separados, com o trocador no centro.
    const esquerdo='M217 729 V485 Q217 405 296 405 H358 Q451 405 451 497 V907 Q451 961 395 961 H300 Q217 961 217 873 V725'
    tubo(esquerdo,49,grad(0,507,0,832,morno,morno,frio,frio),133)
    rect(555,481,352,472,grad(559,0,907,0,'#344652','#10212B','#2C4A5C'),prata,2.6,62)
    rect(570,495,322,442,grad(0,496,0,945,'#714D38','#314651','#162C37'),frio,1.2,50)
    for(let i=0;i<11;i++)linha(833,571+i*29,833+(i%3?17:33),571+i*29,'#CFE8F888',2)
    for(let j=0;j<17;j++){
      const y=908-fr(t*.073+rnd(j))*354,x=670+133*rnd(j+8)
      circ(x+6*sin(t*2+j),y,3+rnd(j)*4,null,'#B8D7E860',1.4)
    }
    tubo('M648 478 V408 Q648 353 703 353 H758',28,frio)
    grupo(827,392,.216,0,()=>ducha(.65))
    rect(396,545,219,295,grad(395,532,628,861,'#526064','#1D2A32','#39444B'),neve,2,22)
    rect(418,530,64,321,grad(0,529,0,850,'#9C6040','#253643','#406884'),prata,2,7)
    rect(540,530,62,321,grad(0,529,0,850,'#88573D','#334453','#1D414F'),prata,2,7)
    rect(499,546,26,293,cromado(496,0,525,0),W,1.57,5)
    for(const k of [0,1,2]){
      const y=579+k*104
      seta(453,y,453,y+52,morno,3.9,10)
      seta(572,y+52,572,y,frio,3.9,10)
    }
    for(const x of [299,355])seta(x-20,405,x+11,405,morno,3,10)
    for(const x of [292,349])seta(x+15,961,x-15,961,frio,3,10)
    grupo(217,580,.57,0,()=>processador(1,.79))
    bomba(217,819,.45)
    rect(152,431,129,38,B+'F3',null,0,10)
    mono('GPU',216,450,28,W)
    rect(147,896,139,42,B+'F3',null,0,10)
    mono('PUMP',216,918,27,neve)
    mono('TANK',744,733,34,neve)
    const mostrar=volta?1-e(37.6,38.67):1
    alpha(mostrar,()=>{
      mono('COOLANT',275,1067,36,frio)
      mono('WATER',752,1067,36,frio)
      tracos([10,13],0,()=>{
        linha(513,309,513,521,prata,2.4)
        linha(513,869,513,1075,prata,2.4)
      })
      pista('TWO CIRCUITS',cx,274)
    })
    let x=451,y=509
    if(!volta){
      x=304+64*solta(29.84,30.61)+83*sin(e(30.56,31.26)*PI/2)
      y=405+83*(1-cos(e(30.56,31.26)*PI/2))+105*e(31.18,32.47)
      const foco=e(30.68,31.47)
      alpha(foco,()=>{
        alvo(829,391,166,172,neve,20)
        linha(592,414,764,414,'#839599',1.8)
        grupo(516,438,.98,0,()=>{
          circ(0,0,36,B,neve,2.2)
          linha(-13,-13,13,13,neve,4)
          linha(13,-13,-13,13,neve,4)
        })
      })
    }else{
      const d=fase*718
      if(d<122){x=451;y=791+d}
      else if(d<197.4){const a=(d-122)/48;x=403+48*cos(a);y=913+48*sin(a)}
      else if(d<311.4){x=403-(d-197.4);y=961}
      else if(d<424.5){const a=(d-311.4)/72;x=289-72*sin(a);y=889+72*cos(a)}
      else{x=217;y=889-(d-424.5)}
      alpha(e(38.59,39.04),()=>{
        brilhoVolta()
        alvo(217,580,187,187,V,19)
      })
    }
    function brilhoVolta(){brilho(217,580,155,V,.17)}
    alpha(volta?1-e(39.04,39.45):1,()=>gota(x,y,28+3*sin(3.7*t),volta?0:1))
  })
}

// A placa metálica separa os canais em contracorrente.
function troca(){
  const u=e(32.69,37.29),q=e(34.23,36.32),y=405+485*u
  const z=solta(32.65,33.38)
  grupo(cx,706,1.14-.14*z,0,()=>{
    rect(-382,-301,764,626,grad(-387,-331,339,292,'#617583','#222B31','#0E171E','#5A6B75'),neve,3.3,42)
    for(const k of [-1,1])for(const h of [-1,1])parafuso(k*346,301*h+12,11,k*h*.5)
    for(const lado of [-1,1]){
      const x=lado===-1?-315:48,c=lado===-1?'#A5673C':'#6F5947'
      rect(x-7,-315,283,652,'#0D1214',prata,3,16)
      rect(x,-310,269,640,grad(0,-312,0,333,c,'#3F4345','#1F4050'),aco,1.5,9)
      janela(x,-309,267,638,()=>{
        for(let j=0;j<8;j++){
          const xx=x+21+32*j
          const p=`M${xx} -397 q-32 99 -6 174 t0 188 t0 188 t0 188 t0 188`
          curva(p,null,'#131F2855',13)
          tracos([19+j*6,135],lado*t*136-j*11,()=>curva(p,null,'#F0EAE669',3))
        }
        for(let j=0;j<31;j++){
          const x0=x+rnd(j)*257,y=fr(rnd(j+4)-lado*t*(.12+rnd(j)*.098))*706-352
          circ(x0+5*cos(y*.037+j),y,2.5+rnd(j+4)*7,null,'#C4E8F469',1.5)
        }
        for(let j=0;j<3;j++){
          const y=j*229-206
          seta(lado*265,y,lado*265,y-lado*85,neve,5,17)
        }
        if(lado===1){
          alpha(.8*q,()=>brilho(120,-74,214,morno,.57))
          alpha(e(35.68,36.32),()=>ondas(165,35,35,216,t,morno))
        }
      })
    }
    rect(-32,-342,64,706,cromado(-32,0,32,0),neve,2.5,4)
    for(let j=0;j<72;j++)linha(-29,-329+j*9,31,-320+j*9,'#141A2033',2)
    alpha(q,()=>brilho(-17,-24,178,morno,.34))
    for(let j=0;j<3;j++){
      const h=solta(34.19+j*.16,34.95+j*.18)
      const y=-108+108*j
      if(h>0){
        linha(-88,y,-88+h*206,y,K,12)
        seta(-88,y,-88+h*206,y,morno,7,16)
        const v=fr((t-34.19)*1.41+j*.32)
        if(t>34.93)sinal(-87+187*v,y,4,morno)
      }
    }
    gota(-174,y-706,46,1-q)
  })
  mono('COOLANT',cx-205,288,34,morno)
  mono('WATER',cx+202,288,34,frio)
  alpha(1-e(34.08,34.39),()=>pista('SEPARATE FLOWS',cx,1124))
  alpha(e(34.11,34.42),()=>{
    palavra('HEAT',cx-44,1126,160,47,morno)
    seta(cx+65,1126,cx+160,1126,morno,4.6,15)
  })
}
export function circuito(i){
  if(i===13)lente()
  else if(i===14)impulsor()
  else if(i<17)bloco()
  else if(i===17)curvaTubo()
  else if(i===18||i===21)circuitos(i===21)
  else troca()
}
