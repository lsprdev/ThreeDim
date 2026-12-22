// O GLB guarda tanto o relógio quanto a máscara da fonte de luz incidente.
import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {g} from './pulso.mjs'
import {face,visor} from './mostrador.mjs'

const vert=`
varying vec3 P,N,E;
void main(){
  P=position*1000.;
  vec4 pt=modelViewMatrix*vec4(position,1.);
  N=normalMatrix*normal;
  E=-pt.xyz;
  gl_Position=projectionMatrix*pt;
}`
const frag=`
uniform int tipo;
uniform vec3 base;
uniform float metal,dia,fundo,mao,altura,borda;
uniform sampler2D mapa, silhueta;
varying vec3 P,N,E;
float faixa(float a,float w){return exp(-a*a/(w*w));}
float ruido(vec2 p){
  vec3 p3=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));
  p3+=dot(p3,p3.yzx+33.33);
  return fract((p3.x+p3.y)*p3.z);
}
float linha(float d,float w){return 1.-smoothstep(0.,w,abs(d));}
void main(){
  vec3 n=normalize(N),v=normalize(E),r=reflect(-v,n);
  float fres=pow(1.-clamp(dot(n,v),0.,1.),3.);
  vec3 luz=normalize(vec3(-.65,.98,.87));
  float sol=max(0.,dot(n,luz));
  vec2 proj=P.xy-vec2(.44,-.31)*P.z;
  vec2 st=vec2(proj.x-mao+10.,50.-proj.y+altura)/96.;
  float sombra=texture2D(silhueta,st).r;
  float visibilidade=1.-sombra;
  float reflexo=clamp(.72+.22*n.z+.16*n.y,0.,1.12);
  float inclina=r.x+.43*r.y;
  float br1=faixa(inclina+.49,.14)*smoothstep(.03,.5,r.z);
  float br2=faixa(inclina-.75,.065);
  float br3=faixa(r.y+.66-.2*r.x,.062);
  float topo=faixa(r.y+.09*r.x-.59,.28);
  float recorte=faixa(r.y+.09*r.x-.46,.011);
  float brilho=pow(max(0.,dot(r,luz)),19.);
  vec3 janela=vec3(.78,.91,1.)*(br1+.62*br2+.39*topo+recorte*.66)+
          vec3(1.,.90,.70)*(br3*.8+brilho*.82)+vec3(.6,.81,1.)*fres;
  vec3 iluminacao=(vec3(.19,.23,.31)+vec3(.92,.85,.70)*visibilidade)*dia;
  float aa=max(fwidth(P.x),fwidth(P.y));
  vec3 c;
  if(tipo==1){
    vec2 uv=P.xy/vec2(25.12,28.6368)+.5;
    vec2 grid=uv*vec2(200.,228.);
    vec2 dentro=abs(fract(grid)-.5);
    float passo=max(fwidth(grid.x),fwidth(grid.y));
    float bordaPixel=max(dentro.x,dentro.y);
    // A malha só se torna visível quando o vão ocupa pixels suficientes.
    // Nas demais escalas, integrar a transição entre dois texels vizinhos.
    float macro=1.-smoothstep(.022,.116,passo);
    float moldura=smoothstep(.416-.28*passo,.477+.28*passo,bordaPixel)*macro;
    vec2 limite=floor(grid+.5);
    vec2 centro=limite+clamp((grid-limite)/max(fwidth(grid),vec2(.0001)),-.5,.5);
    vec3 p=texture2D(mapa,centro/vec2(200.,228.)).rgb;
    // Cada pixel recebe duas contribuições independentes. O bloqueio frontal
    // age apenas na luz do ambiente. Os coeficientes são escolhas de arte.
    vec3 diaRGB=mix(vec3(.15,.17,.21),vec3(1.03,.995,.878),visibilidade);
    vec3 ambiente=dia*reflexo*diaRGB;
    vec3 interna=fundo*vec3(.72,.919,1.06);
    vec3 leituras=min(ambiente+interna,vec3(1.,1.,1.03));
    vec3 tinta=mix(vec3(.05,.075,.103),vec3(.985,1.,.994),p);
    c=tinta*leituras;
    c=mix(c,vec3(.046,.067,.078)*max(dia,fundo),moldura*.72);
    c+=min(1.,dia+fundo)*.021*faixa(bordaPixel-.395,.017)*macro;
    c+=.045*macro*vec3(.59,.84,1.)*moldura;
    c+=dia*vec3(.78,.92,1.)*(.055*br1+.04*br2+.035*fres+.036*topo)*(.23+.77*visibilidade);
    c+=dia*.013*vec3(.96,.96,.97)*(1.-smoothstep(-4.,-3.6,P.x-P.y*.67));
  } else if(tipo==2){
    // Vidro preto com a faixa de luz do estúdio se deslocando sobre o bisel.
    c=base*(.50+.6*sol)+.11*janela+.071*max(r.y,0.)+.24*fres;
    c*=iluminacao;
    c+=.017*fundo;
  } else if(tipo==3){
    float grao=ruido(floor(P.xy*9.5))-.5;
    float a=1.-.37*exp(-max(0.,abs(P.y)-19.)*.62);
    float b=1.-.16*smoothstep(.70,1.,abs(P.x)/11.);
    c=(base*(.42+.88*sol+.19*n.z+.059*grao)+.065*janela+.24*fres*vec3(.42,.88,1.))*iluminacao*a*b;
    c+=.072*base*fundo;
  } else {
    float liso=smoothstep(.17,.67,metal);
    float textura=sin(P.y*172.+.73*sin(P.x*6.))*.026*(1.-smoothstep(.012,.057,aa));
    float reflexoAco=.59+.19*sol+.117*r.y-.15*faixa(r.x-.27,.18);
    vec3 aco=base*(reflexoAco+textura)+.52*janela+vec3(.72,.78,.91)*.43*fres;
    aco+=.06*vec3(1.,.91,.74)*faixa(r.x-.02,.16);
    c=mix(base*(.43+.71*sol)+.046*janela,aco,liso)*iluminacao;
    c+=.038*base*fundo;
  }
  // Filete editorial na escuridão. O painel permanece preto.
  if(tipo!=1) c+=borda*vec3(.31,.5,.68)*(.14+pow(1.-abs(dot(n,v)),1.28));
  gl_FragColor=vec4(clamp(c,0.,1.),1.);
}`

const u=value=>({value})
const estados={dia:u(1),fundo:u(0),mao:u(44),altura:u(0),borda:u(0),mapa:u(null),silhueta:u(null)}
let gpu, mundo, lente, relogio, paleta

function sombraDe(malha){
  // Projeção ortogonal da máscara editável. O recorte de cada raio é consultado
  // nas coordenadas do objeto, antes da rotação, para repetir as passagens.
  const c=document.createElement('canvas'),r=document.createElement('canvas')
  c.width=c.height=r.width=r.height=1152
  const z=c.getContext('2d'),ctx=r.getContext('2d')
  z.scale(12,12)
  z.fillStyle='#fff'
  z.beginPath()
  const a=malha.geometry.getAttribute('position'), ind=malha.geometry.getIndex()
  for(let i=0;i<ind.count;i++){
    const j=ind.getX(i), x=10+1000*a.getX(j), y=50-1000*a.getY(j)
    if(i%3===0)z.moveTo(x,y)
    else z.lineTo(x,y)
    if(i%3===2)z.closePath()
  }
  z.fill()
  ctx.fillStyle='black'
  ctx.fillRect(0,0,r.width,r.height)
  ctx.filter='blur(6.5px)'
  ctx.drawImage(c,0,0)
  const textura=new T.CanvasTexture(r)
  textura.flipY=false
  return textura
}

export async function carregar(d){
  gpu=new T.WebGLRenderer({alpha:true,antialias:true,powerPreference:'high-performance',preserveDrawingBuffer:true})
  gpu.setSize(g.canvas.width,g.canvas.height,false)
  gpu.setClearColor(0,0)
  gpu.debug.onShaderError=(gl,p,vs,fs)=>{throw Error(gl.getProgramInfoLog(p)+gl.getShaderInfoLog(vs)+gl.getShaderInfoLog(fs))}
  mundo=new T.Scene()
  lente=new T.PerspectiveCamera(29,9/16,.015,1000)
  const bytes=Uint8Array.from(atob(d.glb),c=>c.charCodeAt(0))
  const {scene}=await new GLTFLoader().parseAsync(bytes.buffer,'')
  relogio=scene
  relogio.scale.setScalar(1000)
  const sombra=scene.getObjectByName('SombraDaMao')
  estados.silhueta.value=sombraDe(sombra.children[0])
  sombra.visible=false
  paleta=face()
  const tex=new T.CanvasTexture(paleta)
  tex.magFilter=T.LinearFilter
  tex.minFilter=T.LinearFilter
  tex.generateMipmaps=false
  estados.mapa.value=tex
  if(!d.md.grupos.every(id=>scene.getObjectByName(id)))throw Error('Objeto ausente no GLB')
  if(d.md.visorMm.some((v,i)=>v!==visor[i]))throw Error('Abertura do LCD divergente')
  scene.traverse(o=>{
    if(!o.isMesh)return
    const m=o.material
    const tipo=({LCD:1,Vidro:2,Cristal:2,Azul:3,Silicone:3,Neutro:3})[m.name]||0
    o.material=new T.ShaderMaterial({vertexShader:vert,fragmentShader:frag,uniforms:{
      ...estados,base:u(m.color.clone().convertLinearToSRGB()),metal:u(m.metalness),tipo:u(tipo)}})
  })
  mundo.add(scene)
}
export function projetar(x,y,z=0){
  const p=new T.Vector3(x*.001,y*.001,z*.001).applyMatrix4(relogio.matrixWorld).project(lente)
  return [(1+p.x)*540,(1-p.y)*960]
}
export function filmar({x=502,y=747,campo=48,alvo=[0,0],rx=0,ry=0,rz=0,mao=46,altura=0,dia=1,fundo=0,borda=0}={}){
  for(const [k,v] of Object.entries({mao,altura,dia,fundo,borda}))estados[k].value=v
  relogio.rotation.set(rx,ry,rz,'YXZ')
  relogio.position.set(-alvo[0],-alvo[1],0).applyQuaternion(relogio.quaternion)
  lente.position.z=campo*8/9/Math.tan(29*Math.PI/360)
  // A posição do plano próximo acompanha a macro. No plano geral uma folga de
  // 0,026 mm entre o vidro e o LCD também precisa caber no buffer de profundidade.
  lente.near=.31*lente.position.z
  lente.far=lente.position.z+165
  lente.updateProjectionMatrix()
  lente.projectionMatrix.elements[8]=1-x/540
  lente.projectionMatrix.elements[9]=y/960-1
  gpu.render(mundo,lente)
  g.drawImage(gpu.domElement,0,0,1080,1920)
}
