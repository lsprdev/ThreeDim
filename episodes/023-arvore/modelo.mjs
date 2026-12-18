// Os mesmos centros alimentam as instâncias, o desenho, as setas e os mapas.
import * as THREE from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {g,t,sin,PI,lim} from './pulso.mjs'
import {cx} from './arte.mjs'
const H=1320, v=(...p)=>new THREE.Vector3(...p)
export let mol
let cena,cam,render,pivo,grupo,ouro,ponta,folha,dobra,fio,hidrogenio,ch,luz,metal
const vertice=`
varying vec3 N,P,local;
varying vec3 ponto;
void main(){
  local=position;
  mat4 mundo=modelViewMatrix;
  vec3 n=normal;
  #ifdef USE_INSTANCING
    mundo*=instanceMatrix;
    mat3 q=mat3(instanceMatrix);
    n=q*(n/vec3(dot(q[0],q[0]),dot(q[1],q[1]),dot(q[2],q[2])));
  #endif
  #ifdef USE_INSTANCING
    ponto=(instanceMatrix*vec4(position,1.)).xyz;
  #else
    ponto=position;
  #endif
  N=normalize(normalMatrix*n);
  P=(mundo*vec4(position,1.)).xyz;
  gl_Position=projectionMatrix*vec4(P,1.);
}`
const estudio=`
varying vec3 N,P,local;
varying vec3 ponto;
uniform sampler2D sombra;
uniform float comAmostra;
uniform vec3 pigmento;
uniform float tipo,calor,relevo;
float luz(vec3 n,vec3 l){return max(0.,dot(n,normalize(l)));}
float caja(float w,float x){return 1.-smoothstep(w*.68,w,abs(x));}
void main(){
  vec3 n=normalize(N),v=normalize(-P),r=reflect(-v,n);
  float y=clamp(.42+n.y*.58,0.,1.);
  float f=pow(1.-max(.0,dot(v,n)),2.72);
  float d=luz(n,vec3(-.74,.84,.53));
  float lado=luz(n,vec3(.77,.53,.14));
  float base=luz(n,vec3(-.90,-.63,-.21));
  vec3 dif=pigmento*(.129+1.02*d+.39*lado+.3*base);
  vec3 color=dif;
  float superior=caja(.65,r.x+.51)*caja(.142,r.y-.61+r.x*.23)*smoothstep(-.55,.14,r.z);
  float ventana=caja(.123,r.x-.885)*caja(.626,r.y-.11);
  float punto=pow(luz(r,vec3(-.46,.47,.71)),24.);
  vec3 reflex=vec3(.8,.94,1.)*(.77*superior+.58*punto)
             +vec3(1.,.77,.55)*ventana*.66+vec3(.42,.72,.89)*pow(base,3.)*.62;
  if(tipo==1.){
    color+=vec3(.031,.62,.35)*pow(luz(n,vec3(0.,-.74,.36)),5.)*.64;
    color+=.66*reflex+vec3(.51,.97,.82)*f*.71;
  }else if(tipo==2.){
    color=color*vec3(.87,.95,1.)+.55*reflex+f*.35;
  }else if(tipo==3.){
    color*=.69+.24*sin(13.*r.y+2.7*r.x);
    color+=reflex*.76+f*.22+vec3(.17,.24,.21)*pow(lado,5.);
  }else{
    vec3 tinte=mix(vec3(1.,.57,.119),vec3(1.,.24,.039),calor);
    float reflexo=pow(luz(r,vec3(-.57,.74,.6)),10.);
    float liso=.06+.19*pow(max(0.,n.y),2.)+.29*d+.14*calor;
    vec3 oro=tinte*liso+vec3(1.,.69,.235)*reflexo*.62;
    oro+=tinte*(f*.16+.094*base+ventana*.17)+vec3(.84,.45,.11)*pow(lado,9.);
    oro+=vec3(1.,.84,.37)*superior*.75;
    oro+=vec3(1.,.71,.26)*pow(luz(n,vec3(-.18,.62,.76)),13.)*.77;
    float contato=texture2D(sombra,(ponto.xy-vec2(.29,-.35))/16.+.5).r;
    float borda=smoothstep(-.1,1.,local.y);
    float vinheta=1.-.61*smoothstep(3.8,11.,length(ponto.xy));
    color=oro*relevo*(.38+.62*borda)*vinheta*(1.-comAmostra*.72*contato);
  }
  gl_FragColor=vec4(color,1.);
  #include <colorspace_fragment>
}`
const cuticula=`
varying vec3 N,P,local;
float hash(float n){return fract(137.512*sin(n*79.33));}
void main(){
  vec3 n=normalize(N),v=normalize(-P);
  float x=atan(local.x,-local.z),y=local.y;
  float hebras=sin(208.*x+sin(7.*y))*sin(46.*x+y*.5);
  float u=y*6.1+.98*sin(x*.82)+.17*sin(6.*x+y)+.024*sin(34.*x+y*5.);
  float capa=fract(u);
  float escama=.85-.42*smoothstep(.81,.98,capa)+.17*hash(floor(u))+.14*hebras;
  float brillo=pow(max(0.,dot(n,normalize(vec3(-.5,.2,1.)))),21.);
  float franja=pow(max(0.,dot(n,normalize(vec3(.74,0.,1.)))),15.);
  vec3 c=vec3(.31,.112,.048)*(.2+.81*n.z)+vec3(.53,.31,.21)*brillo+vec3(.42,.21,.09)*franja;
  c=c*escama+vec3(.19,.11,.07)*(1.-smoothstep(0.,.067,capa))*abs(n.z);
  c+=vec3(.34,.19,.13)*pow(1.-abs(dot(n,v)),3.);
  gl_FragColor=vec4(c,1.);
  #include <colorspace_fragment>
}`
function material(tipo,cor,fragmento=estudio){
  return new THREE.ShaderMaterial({vertexShader:vertice,fragmentShader:fragmento,uniforms:{
    tipo:{value:tipo},pigmento:{value:new THREE.Color(cor)},calor:{value:0},relevo:{value:1}
  }})
}
// Mancha de contato calculada uma vez no plano do substrato, em coordenadas da molécula.
function oclusao(){
  const papel=new OffscreenCanvas(640,640)
  const m=papel.getContext('2d')
  m.fillStyle='#000'
  m.fillRect(0,0,640,640)
  m.translate(320,320)
  m.scale(40,-40)
  m.fillStyle='#FFF'
  m.filter='blur(13px)'
  for(const [x,y] of mol.c){m.beginPath();m.arc(x,y,.61,0,PI*2);m.fill()}
  for(const [,x,y] of mol.ch){m.beginPath();m.arc(x,y,.39,0,PI*2);m.fill()}
  return new THREE.CanvasTexture(papel)
}
function instanciar(fonte,nome,mat,posicoes){
  const origem=fonte.getObjectByName(nome).children[0]
  const p=new THREE.InstancedMesh(origem.geometry,mat,posicoes.length)
  const z=new THREE.Object3D()
  posicoes.forEach(([x,y,h=0,s=1,ate],i)=>{
    z.position.set(x,y,h)
    z.scale.setScalar(s)
    if(ate){
      const dir=v(...ate).sub(z.position)
      z.position.addScaledVector(dir,.5)
      z.scale.y=dir.length()
      z.quaternion.setFromUnitVectors(v(0,1,0),dir.normalize())
    }
    z.updateMatrix()
    if(!z.matrix.elements.every(Number.isFinite))throw Error(nome+' com posição inválida')
    p.setMatrixAt(i,z.matrix)
  })
  grupo.add(p)
  return p
}

export async function inicializar(d){
  mol=d.md.parametros
  render=new THREE.WebGLRenderer({antialias:true,alpha:true,powerPreference:'high-performance',preserveDrawingBuffer:true})
  render.setSize(g.canvas.width,g.canvas.width*H/1080,false)
  render.setClearColor(0,0)
  render.debug.onShaderError=(gl,p,vs,fs)=>{throw Error(gl.getProgramInfoLog(p)+' '+gl.getShaderInfoLog(vs)+' '+gl.getShaderInfoLog(fs))}
  cena=new THREE.Scene()
  cam=new THREE.PerspectiveCamera(28,1080/H,.03,500)
  const b=Uint8Array.from(atob(d.modelo),c=>c.charCodeAt(0))
  const {scene:fonte}=await new GLTFLoader().parseAsync(b.buffer,'')
  fonte.traverse(p=>{
    if(!p.isMesh)return
    p.material.metalness*=.61
    if(['Lâmina','LED'].includes(p.material.name)){
      p.material.emissive.copy(p.material.color)
      p.material.emissiveIntensity=.42
    }
  })
  pivo=new THREE.Group()
  grupo=new THREE.Group()
  pivo.add(grupo)
  cena.add(pivo)
  cena.add(new THREE.HemisphereLight('#F2FAFF','#C6C4D1',1.24))
  function acender(c,k,x,y,z){
    const a=new THREE.DirectionalLight(c,k)
    a.position.set(x,y,z)
    cena.add(a)
    return a
  }
  luz=acender('#FFEFDB',2.33,-3,5,6)
  acender('#D1E5FF',1.24,5,1,2)
  acender('#D3E5FF',3.31,1,4,-2)
  acender('#FFAA60',1.59,-1,-3,-1.5)
  const elo=material(3,'#CFE8DF')
  instanciar(fonte,'Carbono',material(1,'#087660'),mol.c)
  instanciar(fonte,'Elo',elo,mol.cc.map(([i,j])=>[...mol.c[i],0,1,[...mol.c[j],0]]))
  hidrogenio=instanciar(fonte,'Hidrogenio',material(2,'#E4EFF5'),mol.ch.map(([,x,y])=>[x,y]))
  ch=instanciar(fonte,'Elo',elo,mol.ch.map(([i,x,y])=>[...mol.c[i],0,.68,[x,y,0]]))
  const au=[]
  for(let j=-10;j<=10;j++)for(let i=-10;i<=10;i++)au.push([(i+.5*(j%2))*2.026,j*1.754,-1.72])
  metal=material(4,'#CE9941')
  metal.uniforms.sombra={value:oclusao()}
  metal.uniforms.comAmostra={value:0}
  ouro=instanciar(fonte,'Ouro',metal,au)
  const pegar=nome=>{
    const p=fonte.getObjectByName(nome)
    p.rotation.x=PI/2
    grupo.add(p)
    return p
  }
  ponta=pegar('Ponta')
  folha=pegar('Pagina')
  dobra=new THREE.Group()
  const tampa=pegar('Capa')
  dobra.add(tampa)
  grupo.add(dobra)
  tampa.position.x=3.35
  dobra.position.set(-3.35,0,.15)
  fio=pegar('Fio')
  fio.rotation.x=0
  fio.children[0].material=material(0,'#FFFFFF',cuticula)
}
export function quadro({x=cx,y=702,ppm=79,rx=0,ry=0,rz=0,foco=[0,0,0],
  h=true,base=0,calor=0,tip,cartao,cabelo=false,estrutura=cartao===undefined&&!cabelo,
  alpha=1,clip=null}={}){
  const dist=(H/2)/(ppm*Math.tan(cam.fov*PI/360))
  cam.position.set(0,0,dist)
  cam.setViewOffset(1080,H,540-x,H/2-y,1080,H)
  cam.updateMatrixWorld()
  pivo.rotation.set(rx,ry,rz,'ZXY')
  grupo.position.set(-foco[0],-foco[1],-(foco[2]||0))
  for(const p of grupo.children)p.visible=estrutura
  hidrogenio.visible=ch.visible=h&&estrutura
  ouro.visible=base>0
  metal.uniforms.calor.value=calor
  metal.uniforms.relevo.value=base
  metal.uniforms.comAmostra.value=estrutura?1:0
  ponta.visible=!!tip
  if(tip)ponta.position.set(...tip)
  folha.visible=dobra.visible=cartao!==undefined
  dobra.rotation.y=-(cartao||0)*PI*.974
  fio.visible=cabelo
  luz.position.x=-3+sin(t)*.36
  render.render(cena,cam)
  g.save()
  g.globalAlpha*=lim(alpha)
  if(clip){g.beginPath();g.rect(...clip);g.clip()}
  g.drawImage(render.domElement,0,0,1080,H)
  g.restore()
  const mundo=grupo.matrixWorld.clone()
  const perspectiva=new THREE.Matrix4().multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse).multiply(mundo)
  const pt=(x=0,y=0,z=0)=>{
    const p=v(x,y,z).applyMatrix4(perspectiva)
    return [(p.x+1)*540,(1-p.y)*H/2]
  }
  return {pt,c:mol.c.map(a=>pt(...a)),h:mol.ch.map(([,x,y])=>pt(x,y)),ponta:tip?pt(...tip):null,ppm}
}
