// Os grupos de óptica e o criostato nunca formam um único aparelho.
import * as T from 'three'
import { por,fotografar,projetar,objetos,pegar } from './lente.mjs'
import { t,V,W,g,rect,linha,alpha,mix,grad,circ,lim,radial,brilho,tracos } from './pulso.mjs'
import {
  ponto,carimbo,legenda,titulo,branco,chumbo,mira,repetir,textura,letra,caixa,
  pontoLuz,grade,fio,caminho,quatro,rotulo,A,sair,tempo,
} from './arte.mjs'

const focos=[-63,-21,21,63]
export function abrirLaboratorio(){
  for(const tipo of ['Feixe','Atomo'])repetir(tipo,focos.map((_,i)=>tipo+i))
  // O feixe usa o raio hiperbólico da malha. O brilho máximo coincide com o foco.
  for(let i=0;i<4;i++){
    objetos['Feixe'+i].traverse(o=>{
      if(!o.isMesh)return
      o.material=new T.ShaderMaterial({
        uniforms:{fase:{value:0},a:{value:0}},
        vertexShader:[
          'varying vec3 p; varying vec3 n; varying vec3 look;',
          'void main(){p=position*1000.;n=normalMatrix*normal;',
          'vec4 mv=modelViewMatrix*vec4(position,1.);look=-mv.xyz;',
          'gl_Position=projectionMatrix*mv;}'
        ].join('\n'),
        fragmentShader:[
          'varying vec3 p; varying vec3 n; varying vec3 look; uniform float fase;uniform float a;',
          'void main(){float d=abs(p.y);float l=abs(dot(normalize(n),normalize(look)));',
          'float r=pow(l,2.7);float pulso=.94+.06*sin(fase+d*.66);',
          'float v=pulso*(.04+.5*r+.08*pow(1.-l,2.))*(1.-smoothstep(48.,97.,d));',
          'v*=.35+1.7*exp(-d*.068); gl_FragColor=vec4(vec3(.105,.58,1.28)*v*a,1.);}'
        ].join('\n'),depthWrite:false,transparent:true,blending:T.AdditiveBlending,
      })
    })
    const m=pegar('Atomo'+i,'Nucleo')
    m.color.set(0xe9fa18)
    m.emissive.set(0xdcff18)
    m.emissiveIntensity=.48
    m.roughness=.16;m.metalness=.27
  }
}
function laboratorioOptico(s,p){
  const abrir=A(92.46,93.86)
  por('Sala',[0,0,0])
  por('BancadaOptica');por('Vacuo')
  if(abrir<1)por('Tampa',[39*abrir,-74*abrir,-282*abrir],-.09*abrir)
  const escala=A(93,94.38)
  focos.forEach((x,i)=>{
    if(s==='atomo'&&i!==2)return
    const q=A(92.91+i*.13,93.46+i*.13)
    const raiz=por('Feixe'+i,[x,0,181])
    raiz.traverse(o=>{
      if(!o.isMesh)return
      o.material.uniforms.a.value=A(93.79,95.87)
      o.material.uniforms.fase.value=t*4
    })
    por('Atomo'+i,[x,0,181],0,Math.max(.0001,q))
  })
  const opt={
    camara:{de:ponto([244,-978,283],[-21,-472,199],p),para:[0,0,181],foco:ponto([0,-119,181],[0,0,181],abrir),angulo:29-5*p,abertura:30-17*p},
    pincas:{de:ponto([-57,-287,193],[12,-223,179],p),para:[0,0,181],angulo:25.1-p*.7,abertura:16},
    atomo:{de:ponto([24,-134,188],[14,-91,184],p),para:ponto([44,0,181],[43,0,181],p),foco:[21,0,181],angulo:24,abertura:18},
    bit:{de:ponto([-32,-304,204],[-78,-743,228],p),para:[0,0,173],angulo:27.5,abertura:27,foco:[0,0,181]}
  }[s]
  const a=escala*(s==='bit'?1-A(.21,1,p)*.62:1)
  fotografar({area:s==='camara'||s==='bit'?452:184,contorno:1.7,ambiente:.94-.74*a,
    expo:.82-.22*a,chave:1.35-.96*a,vinheta:.58,halo:.11,lampada:[21,-98,202],
    cor:0x85dbff,forca:4650-2900*a,direcao:[-.5,.3,1],...opt})
  for(let i=0;i<4;i++){
    if(s==='atomo'&&i!==2)continue
    const [x,y]=projetar([focos[i],0,181])
    const [ex,ey]=projetar([focos[i]+4.86,0,181])
    const r=Math.hypot(x-ex,y-ey)
    const a=A(92.99+i*.13,93.71+i*.13)
    brilho(x,y,r*2.4,V,.27*a)
    brilho(x,y,r*.79,branco,.54*a)
  }
  if(s!=='bit'){
    carimbo('SCHEMATIC',107,91)
    if(s==='camara'){
      titulo('NEUTRAL ATOMS',113,910,85,sair(91.51,92.18)*(1-A(93.77,94.58)))
    }else if(s==='pincas'){
      titulo('OPTICAL TWEEZERS',960,913,69,sair(94.86,95.61),branco,'center')
    }else{
      const [x,y]=projetar([21,0,181])
      const a=A(99.76,100.5)
      alpha(a,()=>{
        rect(867,0,1053,1080,grad(867,0,1401,0,'#07121900','#071219ec','#071219fe'))
        caminho(g,[[x+100,y],[896,y],[1011,y-126],[1120,y-126]],'#c1d2d8',2.4,a)
        caminho(g,[[896,y],[1011,y+126],[1120,y+126]],'#c1d2d8',2.4,a)
      })
      for(const i of [0,1]){
        const k=A(i?102.22:101.34,i?102.62:101.84)
        const h=y+(1-2*i)*126
        alpha(a,()=>{
          linha(1120,h,1557,h,k>.16?V:branco,6)
          circ(1338,h,14*k,V)
          legenda(String(i),1629,h,87,k>.16?V:branco,1,'center')
        })
      }
    }
  }else{
    const a=sair(103.58,104.21)
    const b=sair(105.72,106.23)
    alpha(a,()=>rect(0,731,1920,349,grad(0,731,0,1080,'#07121900','#061016e9')))
    titulo('A QUANTUM BIT',969,921,89,a,branco,'right')
    titulo('= A QUBIT',999,921,89,b,V)
  }
}

function criostato(s,p){
  por('Diluicao');por('Sala');por('Capsula',[0,-53,-34])
  pegar('Sala','Lampada').emissiveIntensity=1.13
  const q=A(113.78,116.38)
  const planos={
    ouro:{de:ponto([-502,-1580,112],[144,-1549,258],p),para:ponto([19,0,336],[4,0,307],p),
      angulo:37-p*2,abertura:36,area:1066,foco:[0,-166,287]},
    maquina:{de:ponto([-203,-587,284],[28,-554,174],p),para:ponto([17,-165,312],[9,-145,191],p),
      angulo:34-p,abertura:34,area:460,foco:[-11,-155,261]},
    pacote:{de:ponto([-106,-606,-49],[1,-216,-34],q*.54+p*.46),para:ponto([54,-55,10],[5,-59,-34],q),
      angulo:27-2*q,abertura:20+6*q,area:335,foco:[0,-60,-34]}
  }[s]
  fotografar({expo:.76,ambiente:.94,chave:1.29,contorno:1.5,vinheta:.61,
    direcao:[-.83,-.31,1],lampada:[-143,-238,175],forca:43800,cor:0xffc273,halo:.071,...planos})
  if(s==='maquina'){
    alpha(A(110.98,111.3),()=>rect(0,715,1920,365,grad(0,715,0,1080,'#09161900','#081014ed')))
    titulo('A DIFFERENT DESIGN',104,915,79,sair(111.13,111.64))
  }
  if(s==='pacote'){
    const [x,y]=projetar([0,-8,-1],'Capsula')
    const [x2,y2]=projetar([33,-8,-1],'Capsula')
    const a=A(113.37,114.08)
    const r=Math.hypot(x-x2,y-y2)
    mira(x,y,r,a,V)
    const fim=1-A(115.84,116.39)
    const b=sair(113.32,113.76)*fim
    alpha(b,()=>rect(0,0,1920,399,grad(0,43,0,384,'#040c12ed','#040c1200')))
    carimbo('IBM',107,89,b)
    titulo('SUPERCONDUCTING CIRCUITS',107,176,51,sair(114.13,114.57)*fim)
  }
}
export function laboratorio(s,p,c){
  if(c===8||s==='bit')return laboratorioOptico(s,p)
  if(c===9)return criostato(s,p)
  if(c===10)return fabricar(s,p)
  energia(s,p)
}

// Textura microscópica repetida na placa. A luz que percorre os dados de
// fabricação separa depósito e corrosão. A película intermediária é didática.
const fabrica={deposito:{value:0},gravacao:{value:0},reflexo:{value:0}}
function prepararDisco(){
  textura('Disco','Wafer',3300,3300,(c,w,h)=>{
    c.fillStyle='#141c29';c.fillRect(0,0,w,h)
    c.save();c.translate(w/2,h/2)
    for(let i=-8;i<=8;i++)for(let j=-8;j<=8;j++){
      if(i*i+j*j>89)continue
      c.save();c.translate(i*210,j*210)
      caixa(c,-102,-102,204,204,.3,'#606579','#d1d2d3',1.18)
      caixa(c,-97,-97,194,194,.3,'#233448','#969fa9',3.4)
      for(let k=-3;k<=3;k++){
        for(const d of [-1,1]){
          caixa(c,k*23-5,d*85-6,10,12,1,'#e7cf85')
          caixa(c,d*85-6,k*23-5,12,10,1,'#c8ced0')
          caminho(c,[[23*k,d*86],[23*k,d*73],[k*19,d*69],[19*k,d*51]],'#acb8c7',1.8)
        }
        if(k!==3){
          caixa(c,21*k+4,-56,14,110,.5,'#5c7481')
          for(let l=-2;l<=2;l++){
            caixa(c,21*k+3,l*22-8,7.2,16,.77,'#cfd0c2')
            caixa(c,21*k+12,l*22-8,7.2,16,.77,'#cfd0c2')
            fio(c,21*k+10,l*22,21*k+13,l*22,'#ebaf38',1.7)
          }
        }
      }
      for(let k=0;k<5;k++)for(let d of [-1,1])fio(c,-73+k*1.5,d*59+k*2,73-k*1.5,d*59+k*2,'#84959d',1.11)
      c.restore()
    }
    c.restore()
  },{rug:.19,metal:.72,difusa:.93,luz:.16})
  const m=pegar('Disco','Wafer')
  if(m.userData.depositado)return
  m.userData.depositado=true
  m.customProgramCacheKey=()=>'lamina27'
  m.onBeforeCompile=sh=>{
    Object.assign(sh.uniforms,fabrica)
    sh.fragmentShader='uniform float deposito;uniform float gravacao;uniform float reflexo;\n'+sh.fragmentShader.replace(
      '#include <map_fragment>',[
        '#include <map_fragment>',
        'float x=vMapUv.x+vMapUv.y*.16;',
        'float a=1.-smoothstep(deposito-.03,deposito+.03,x);',
        'float b=1.-smoothstep(gravacao-.014,gravacao+.014,x);',
        'vec3 ir=vec3(.78)+.35*cos(7.5*x+vec3(.0,2.05,4.17)+reflexo);',
        'vec3 si=vec3(.20,.25,.31)*ir;',
        'diffuseColor.rgb=mix(mix(si,vec3(.72,.74,.79),a),diffuseColor.rgb*ir,b);',
        'diffuseColor.rgb+=exp(-92.*abs(x-deposito))*.4+exp(-114.*abs(x-gravacao))*.8;'
      ].join('\n')).replace('#include <emissivemap_fragment>',[
        '#include <emissivemap_fragment>',
        'totalEmissiveRadiance*=ir*vec3(b);',
        'totalEmissiveRadiance+=vec3(.83,.97,.14)*exp(-248.*abs(x-gravacao));'
      ].join('\n'))
  }
}
function fabricar(s,p){
  if(s==='silicio'||s==='metal'){
    por('Sala');por('Suporte')
    por('Disco',[0,0,0],.17-.09*(t-116.6))
    prepararDisco()
    fabrica.deposito.value=-.12+1.41*A(120.34,121.47)
    fabrica.gravacao.value=-.12+1.41*A(121.37,122.23)
    fabrica.reflexo.value=t*.74
    const k=s==='metal'?p:0
    const de=s==='silicio'?ponto([0,-4,611],[69,-212,534],p):ponto([-21,-327,334],[1,-31,179],p)
    fotografar({de,para:[0,0,0],norte:s==='silicio',foco:[0,0,0],angulo:34.6-5*k,abertura:17+15*k,
      area:289,ambiente:.95,contorno:2.17,expo:.88,direcao:[.48,.48,1],vinheta:.57,
      lampada:[148-360*tempo(116.6,122.66),89,141],cor:0x95caff,forca:35500})
    if(s==='silicio'){
      const [x,y]=projetar([0,0,0]),[a,b]=projetar([150,0,0])
      mira(x,y,Math.hypot(a-x,b-y),1-A(116.71,117.31))
      titulo('SILICON',109,782,76,sair(117.33,118))
      titulo('WAFER',109,869,76,sair(117.82,118.5),V)
    }
    return
  }
  if(s==='capacitor'){
    por('Pastilha')
    const k=A(123.69,124.89)
    fotografar({de:ponto([-41,-265,412],[2,-27,53],k*.84+p*.16),para:[0,0,2],
      angulo:32-3*k,area:246-206*k,norte:true,abertura:23,roll:.115*(1-k),expo:.8,ambiente:.97,vinheta:.53,
      lampada:[81-176*p,34,147],forca:8280})
    const a=sair(122.95,123.24)*(1-A(123.95,124.22))
    alpha(a,()=>{
      const [x,y]=projetar([-91,29,3.2])
      const [x2,y2]=projetar([91,29,3.2])
      rect(0,0,1920,270,grad(0,0,0,270,'#061014ee','#06101400'))
      caminho(g,[[x,y],[x,122],[758,122]],branco,3,a)
      caminho(g,[[x2,y2],[x2,122],[1162,122]],branco,3,a)
      for(const [u,v] of [[x,y],[x2,y2]]){circ(u,v,17,chumbo);circ(u,v,10,V)}
      titulo('CAPACITOR',960,122,51,1,branco,'center')
    })
    const [x,y]=projetar([0,0,2.75])
    mira(x,y,51+41*k,A(123.55,124.2))
    return
  }
  const q=A(126.4,127.95)*(1-A(129.35,130.96))
  const rot=A(124.78,126.96)
  por('Substrato',[0,0,-.2-27*q])
  por('MetalBaixo',[0,0,-3.385-21*q])
  por('MetalCima',[0,0,3.385+21*q])
  por('Barreira')
  const final=s==='juncao'
  const de=final?ponto([-41,-173,23],[34,-135,17],p):ponto([-8,-72,178],[23,-199,27],rot)
  fotografar({de,para:[0,0,0],foco:[0,-17,0],angulo:final?28:31+3*q,abertura:16,area:161,vinheta:.48,expo:.88,
    ambiente:.86,chave:1.68,contorno:1.54,forca:9305,cor:0xb7ddfe,lampada:[-55,-159,23]})
  carimbo('NOT TO SCALE')
  if(!final){
    const b=A(126.56,127.27)
    rotulo('SUPERCONDUCTOR','MetalCima',[11,-16,3],[716,234],b,8,branco,40)
    rotulo('SUPERCONDUCTOR','MetalBaixo',[-11,-17,0],[1204,861],b,8,branco,40)
    rotulo('INSULATOR','Barreira',[4,-16,0],[1359,458],A(127.42,128.33),8,V,45)
  }else{
    const [x,y]=projetar([0,-17,0])
    const k=A(129.98,130.57)
    mira(x,y,161-11*p,k)
    titulo('JOSEPHSON JUNCTION',960,904,78,sair(129.99,130.49),branco,'center')
  }
}


function energia(s,p){
  const h=A(132.35,133.48),esc=A(134.36,135.88)
  let destino,origem
  if(s==='degraus'){
    por('Substrato',[0,0,-.2]);por('MetalBaixo',[0,0,-3.385]);por('MetalCima',[0,0,3.385]);por('Barreira')
    fotografar({de:ponto([34,-135,17],[22,-164,54],p),para:ponto([0,0,0],[33,-4,0],h),
      foco:[0,-15,0],angulo:28+p*2,abertura:21,area:171,vinheta:.61,expo:.76,
      ambiente:.95,contorno:1.84,forca:9105,cor:0xb7ddfe,lampada:[-55,-159,23]})
    destino=projetar([0,-17,0])
    carimbo('SCHEMATIC',107,91)
  }else{
    por('Diluicao');por('Sala');por('Capsula',[0,-53,-34])
    pegar('Sala','Lampada').emissiveIntensity=1.13
    const a=s==='pulso'?A(136.52,139.93):s==='controle'?p:1
    const parte={
      pulso:{de:ponto([370,-1546,122],[263,-1290,155],a),para:ponto([433,15,214],[326,-19,161],a),foco:[15,-65,0],area:935,angulo:37},
      controle:{de:ponto([36,-678,-9],[-58,-441,-61],a),para:ponto([127,-28,31],[97,-42,-14],a),foco:[0,-60,-29],area:383,angulo:31},
      par:{de:ponto([24,-312,-33],[8,-272,-32],p),para:ponto([76,-45,-31],[69,-44,-31],p),foco:[0,-61,-34],area:224,angulo:31}
    }[s]
    fotografar({expo:.64,ambiente:.88,chave:1.22,contorno:1.62,abertura:28,vinheta:.63,halo:.073,
      lampada:[-137,-271,141],forca:69880,cor:0xffc578,direcao:[-.94,-.24,1],...parte})
    destino=projetar([0,-8,0],'Capsula')
    origem=projetar([-754,258,437],'Sala')
    alpha(1,()=>rect(0,0,984,183,grad(0,0,0,183,'#071116dc','#07111600')))
    carimbo('SCHEMATIC',107,91)
  }
  // Escala comparativa. O segundo intervalo encurta sem apagar o nível 2.
  const niveis=[828,542,256+esc*42]
  const seleciona=A(138.13,139.72),trans=A(140.21,141.89)
  const [dx,dy]=destino
  const pulso=tempo(136.92,139.73)
  if(s==='pulso'){
    const [x,y]=origem
    const pts=[[Math.max(42,x),y],[Math.max(95,x+51),y],[dx-112,dy-86],[dx-112,dy],[dx,dy]]
    caminho(g,pts,'#b7cfe387',3,A(136.57,137.3))
    caminho(g,pts,V,4,pulso)
    const i=Math.floor(Math.min(3.99999,pulso*4)),e=ponto(pts[i],pts[i+1],lim(pulso*4-i))
    brilho(...e,57,V,.67);circ(...e,8,branco)
  }
  const e=A(136.48,136.98)
  alpha(e,()=>{
    mira(dx,dy,s==='pulso'?26:s==='controle'?70:109,.996)
    caminho(g,[[dx+4,dy],[852,dy],[978,672],[1105,672]],'#c6d8c990',2.7,e)
  })
  alpha(h,()=>{
    g.save();g.translate(94*(1-h),0)
    rect(770,0,1150,1080,grad(770,0,1110,0,'#09111400','#091114cd','#0b1115fa'))
    for(let x=1070;x<1850;x+=36)for(let y=98;y<1000;y+=36)circ(x,y,1.36,'#293133')
    // Eixo e pequenos traços de comparação ficam no mesmo sistema de coordenadas.
    const x0=1181,x1=1678
    linha(1112,871,1112,216,'#869091',2)
    caminho(g,[[1101,232],[1112,212],[1123,232]],'#869091',3)
    for(let i=0;i<=20;i++){
      const y=niveis[0]-i*28.6
      linha(1113,y,i%10===0?1144:1124,y,i%10===0?branco:'#697473',2)
    }
    legenda('ENERGY',1117,130,43,branco)
    if(esc>0){
      tracos([9,9],0,()=>linha(1152,256,x1,256,'#71818586',2))
      caminho(g,[[1582,261],[1582,niveis[2]-5]],'#829193',2)
      if(esc>.53)caminho(g,[[1574,niveis[2]-15],[1582,niveis[2]-5],[1590,niveis[2]-15]],'#829193',2)
    }
    for(let i=0;i<3;i++){
      const y=niveis[i]
      const apagar=i===2?1-.61*seleciona:1
      alpha(apagar,()=>{
        const s=A(132.58+i*.29,133.24+i*.29)
        const ativo=i!==2&&seleciona>.45
        linha(x0,y,mix(x0,x1,s),y,ativo?V:branco,6)
        legenda(String(i),1763,y,86,ativo?V:branco,s,'center')
      })
    }
    alpha(seleciona,()=>{
      caminho(g,[[1223,814],[1223,557]],V,4)
      caminho(g,[[1211,572],[1223,556],[1235,572]],V,4)
      caminho(g,[[1211,799],[1223,815],[1235,799]],V,4)
    })
    const liga=A(136.64,137.24)
    if(liga){
      const fase=(t-136.64)*9
      const a=.83-.56*trans
      const onda=Array.from({length:251},(_,j)=>{
        const u=j/250
        return [1262+408*u,685+Math.cos(u*Math.PI*10-fase)*104*Math.exp(-((u-.5)**2)*17)*a]
      })
      alpha(liga,()=>{
        linha(1261,685,1669,685,'#3d4849',1.62)
        caminho(g,onda,V,4.14,liga)
        legenda('MICROWAVE CONTROL',1441,949,41,branco,1,'center')
      })
    }
    // A indicação passa de 0 a 1, sem subir ao terceiro nível.
    alpha(e,()=>{
      const u=A(144,144.6)
      for(let i=0;i<2;i++){
        const peso=t<143.5?i===0?1-trans:trans:i===0?u:1
        const y=niveis[i]
        brilho(1463,y,66,V,.46*peso)
        circ(1463,y,6+15*peso,chumbo,peso>.05?V:'#818486',4)
        circ(1463,y,11*peso,branco)
      }
    })
    g.restore()
  })
}
