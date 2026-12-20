// Cena com peças exportadas do Blender. Todas as poses dependem do tempo absoluto do corte.
import * as THREE from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {g,PI} from './pulso.mjs'
import {cx} from './arte.mjs'
import {matrizes,tambores} from './gravura.mjs'

const H=1320, W=1080
let cena,cam,render,pivo,prensa,rolo,lamina,mostrador,vidro,telas
const conjunto=[]
const vertice=`
  varying vec3 P,N;
  varying vec2 uvImp;
  uniform vec4 caixa;
  uniform float dobra;
  void main(){
    vec3 q=position;
    vec2 a=vec2(position.x,-position.z);
    uvImp=(a-caixa.xy)/caixa.zw+.5;
    vec3 nn=normal;
    if(abs(dobra)>0.00001){
      // Curvatura cilíndrica ao sair do rolo. O comprimento de arco permanece constante.
      float theta=-q.z*dobra;
      q.y+=(1.-cos(theta))/dobra;
      q.z=-sin(theta)/dobra;
      nn.yz=mat2(cos(theta),sin(theta),-sin(theta),cos(theta))*nn.yz;
    }
    P=(modelViewMatrix*vec4(q,1.)).xyz;
    N=normalize(normalMatrix*nn);
    gl_Position=projectionMatrix*vec4(P,1.);
  }`
const fragmento=`
  varying vec3 P,N;
  varying vec2 uvImp;
  uniform int tipo;
  uniform float metal,faixa,sombra;
  uniform vec3 base;
  uniform sampler2D mapa;
  float foco(vec3 n,vec3 l){return max(0.,dot(n,normalize(l)));}
  float faixaLuz(float w,float x){return 1.-smoothstep(w*.49,w,abs(x));}
  void main(){
    vec3 n=normalize(N),v=normalize(-P),r=reflect(-v,n),c=base;
    float u=foco(n,vec3(-.6,.67,.84)), d=foco(n,vec3(.7,.4,.28));
    float f=pow(clamp(1.-dot(v,n),0.,1.),2.6);
    float topo=faixaLuz(.19,r.y-.42-r.x*.3)*faixaLuz(.72,r.x+.33);
    float dir=faixaLuz(.143,r.x-.73)*faixaLuz(.8,r.y+.26);
    float baixo=faixaLuz(.14,r.y+.636-r.x*.17)*faixaLuz(.87,r.x+.08);
    if(tipo==0){
      vec3 brilho=vec3(.42,.61,.73)*topo+vec3(.86,.62,.31)*dir+
                  vec3(.25,.4,.49)*baixo+vec3(1.,.9,.76)*pow(foco(r,vec3(-.63,.62,.72)),33.);
      c=base*(.46+.54*u+.27*d+.13*r.y);
      c+=metal*(brilho*.6+f*vec3(.31,.44,.5)+vec3(.11,.125,.14)*max(.0,r.y));
    } else if(tipo==1){
      vec2 p=uvImp;
      c=texture2D(mapa,p).rgb;
      float quente=smoothstep(.740,.753,p.x)*(1.-smoothstep(.84,.86,p.x))*faixa;
      float crista=faixaLuz(.107,r.x+.58*p.y-.82*p.x+.13);
      float vinco=.974+.028*sin(11.*p.x-3.*p.y);
      float luz=(.75+.27*u+.093*d)*vinco;
      c=c*luz+.078*crista*(1.-quente)+vec3(.24,.24,.042)*crista*quente;
      c*=1.-.4*sombra*smoothstep(.32,.89,p.y);
      c+=.086*f;
    } else if(tipo==2){
      c=texture2D(mapa,uvImp).rgb;
      c+=.027*topo;
    } else if(tipo==3){
      c=texture2D(mapa,uvImp).rgb;
      c*=.78+.33*u+.073*d;
    }
    gl_FragColor=vec4(c,1.);
  }`

function tinta(p,tipo=0,mapa=null,area=[0,0,6,3]){
  const f=(x)=>({value:x})
  return new THREE.ShaderMaterial({vertexShader:vertice,fragmentShader:fragmento,
    uniforms:{base:f(p.material.color.clone().convertLinearToSRGB()),tipo:f(tipo),
      metal:f(p.material.metalness),faixa:f(0),mapa:f(mapa),caixa:f(new THREE.Vector4(...area)),
      dobra:f(0),sombra:f(0)}})
}
export async function inicializar(d){
  render=new THREE.WebGLRenderer({antialias:true,alpha:true,powerPreference:'high-performance',preserveDrawingBuffer:true})
  render.setSize(g.canvas.width,g.canvas.width*H/W,false)
  render.setClearColor(0,0)
  render.debug.onShaderError=(gl,p,vs,fs)=>{throw Error(gl.getProgramInfoLog(p)+' '+gl.getShaderInfoLog(vs)+' '+gl.getShaderInfoLog(fs))}
  estudio()
  const b=Uint8Array.from(atob(d.modelo),c=>c.charCodeAt(0))
  const {scene:fonte}=await new GLTFLoader().parseAsync(b.buffer,'')
  const artes=matrizes()
  mostrador=artes.visor
  function tecer(c){
    const x=new THREE.CanvasTexture(c)
    x.anisotropy=Math.min(8,render.capabilities.getMaxAnisotropy())
    return x
  }
  vidro=tecer(mostrador.canvas)
  telas={topo:tecer(artes.topo),topoComum:tecer(artes.topoComum),marcada:tecer(artes.folha),comum:tecer(artes.comum),verso:tecer(artes.verso),cinta:tecer(artes.cinta)}
  fonte.traverse(p=>{
    if(!p.isMesh)return
    const k=p.material.name
    p.material=k==='Gravura'?tinta(p,1,telas.marcada):
      k==='Visor'?tinta(p,2,vidro,[0,.66,6.52,1.16]):
      k==='Cinta'?tinta(p,3,telas.cinta,[-.49,0,1.76,3.02]):
      k==='Verso'?tinta(p,1,telas.verso):tinta(p)
    p.userData.acabamento=k
  })
  function peca(id,pai){
    const obj=new THREE.Group(),b=fonte.getObjectByName(id).clone()
    b.rotation.x=PI/2
    b.scale.setScalar(100)
    obj.add(b);pai.add(obj)
    return obj
  }
  prensa=peca('Prensa',pivo)
  rolo=peca('Rolo',prensa)
  lamina=peca('Lamina',prensa)
  for(let i=0;i<d.md.instancias;i++){
    const pai=new THREE.Group()
    pivo.add(pai)
    const folha=peca('Acao',pai), pilha=peca('Pilha',pai)
    const papeis=[]
    folha.traverse(o=>{
      if(!o.isMesh)return
      const m=o.material
      o.material=m.clone()
      o.material.uniforms.mapa.value=m.uniforms.mapa.value
      papeis.push([o.userData.acabamento,o.material.uniforms])
    })
    conjunto.push({pai,folha,pilha,papeis})
  }
}
function estudio(){
  cena=new THREE.Scene()
  cam=new THREE.PerspectiveCamera(28,W/H,10,24000)
  pivo=new THREE.Group()
  cena.add(pivo)
}
function posicionar(p,{x=0,y=0,z=0,rx=0,ry=0,rz=0,s=1}){
  p.position.set(x,-y,z)
  p.rotation.set(rx,ry,-rz,'ZYX')
  p.scale.setScalar(s)
}
export function filmar({x=cx,y=680,s=1,rx=0,ry=0,rz=0,distancia=2870,maquina,folhas=[]}={}){
  cam.fov=360/PI*Math.atan(H/(2*distancia))
  cam.position.z=distancia
  cam.setViewOffset(W,H,W/2-x,H/2-y,W,H)
  cam.updateProjectionMatrix()
  posicionar(pivo,{rx,ry,rz,s})
  prensa.visible=!!maquina
  if(maquina){
    const {visor='$6',k=1,volta=0,corte=0}=maquina
    posicionar(prensa,maquina)
    posicionar(rolo,{y:88,z:36,rx:volta})
    posicionar(lamina,{y:126+corte*21,z:27-corte*18})
    tambores(mostrador,visor,k)
    vidro.needsUpdate=true
  }
  for(const [i,{pai,papeis,pilha}] of conjunto.entries()){
    const p=folhas[i]
    pai.visible=!!p
    if(!p)continue
    posicionar(pai,p)
    pilha.visible=!!p.pilha
    if(pilha.visible){
      pilha.scale.z=Math.max(.01,p.pilha)
      pilha.position.z=(1-pilha.scale.z)*.75
    }
    for(const [k,u] of papeis){
      u.dobra.value=p.dobra||0
      u.sombra.value=p.sombra||0
      if(k==='Gravura'){
        u.mapa.value=p.pilha?(p.comum?telas.topoComum:telas.topo):(p.comum?telas.comum:telas.marcada)
        u.faixa.value=p.comum?0:1
      }
    }
  }
  render.render(cena,cam)
  g.drawImage(render.domElement,0,0,W,H)
  return (i=0,dx=0,dy=0,z=0)=>{
    const ponto=new THREE.Vector3(dx,-dy,z)
    conjunto[i].pai.localToWorld(ponto).project(cam)
    return [(1+ponto.x)*W/2,(1-ponto.y)*H/2]
  }
}
