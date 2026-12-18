// O Blender fornece toda a malha. A dobradiça do tecido e as peças rígidas
// compartilham as mesmas duas rotações, inclusive nos planos em câmera lenta.
import * as THREE from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {g,t,cos,sin,tau,PI,lim} from './pulso.mjs'
import {vertice as verticeMar,fragmento as tintaMar} from './oceano.mjs'
import {articular} from './antena.mjs'
import {cx,e} from './arte.mjs'
const H=1320, v=(...p)=>new THREE.Vector3(...p)
const vertice=`
uniform vec2 angulo;
uniform vec2 dim;
uniform float folhas;
varying vec3 trama;
varying float frente;
void main(){
  vec2 dir=normalize(position.xz);
  float u=clamp((length(position.xz)-dim.x)/dim.y,0.,2.);
  vec2 segmentos=vec2(min(1.,u),max(0.,u-1.));
  float r=dim.x+dim.y*dot(segmentos,cos(angulo));
  float h=.04+dim.y*dot(segmentos,sin(angulo));
  float a=atan(-dir.y,dir.x);
  float pregas=sin(folhas*.5*a);
  vec3 p=vec3(r*dir.x,h,r*dir.y);
  p.y+=.018*pregas*pregas*sin(3.14159*u)*sin(3.14159*u);
  trama=vec3(dir,u);
  vec4 vista=modelViewMatrix*vec4(p,1.);
  frente=dot(normalize(-vista.xyz),normalMatrix*vec3(0.,1.,0.));
  gl_Position=projectionMatrix*vista;
}`
const fragmento=`
uniform float tempo;
uniform float pulso;
uniform float folhas;
varying vec3 trama;
varying float frente;
const float tau=6.283185307;
float fio(float x,float px){
  float fw=max(fwidth(x),.00001);
  float d=abs(fract(x+.5)-.5);
  return 1.-smoothstep(max(0.,px-.55),px+.55,d/fw);
}
void main(){
  float u=trama.z*.5;
  float a=atan(-trama.y,trama.x)/tau;
  // Derivada sem salto no meridiano.
  a=mix(a,atan(trama.y,-trama.x)/tau+.5,step(.31,abs(a)));
  float raios=fio(a*folhas,.68);
  float tramaFina=fio(u*72.,.19)*.115+fio(a*folhas*6.,.21)*.10;
  float anel=fio(u*10.,.62);
  float borda=1.-smoothstep(1.3,2.8,(1.-u)/max(.00001,fwidth(u)));
  float onda=pow(max(0.,1.-abs(u-pulso)*4.),2.);
  float luz=.5+.5*cos(a*tau+tempo*.78-.7);
  float setor=sin(a*folhas*tau);
  float brilho=.52+.25*luz+.12*setor+.16*u;
  float reflexo=pow(luz,24.)*(.45+.55*setor);
  float lado=smoothstep(.02,.55,abs(frente));
  vec3 corpo=vec3(.47,.54,.14)*brilho+vec3(.19,.20,.09)*(reflexo+onda);
  float peso=max(max(raios,anel*.82),borda);
  vec3 fioVerde=vec3(.74,.86,.17)*(.68+.31*brilho+.24*onda);
  vec3 cor=mix(corpo,fioVerde,peso);
  cor+=tramaFina*.34;
  cor=mix(cor,vec3(.88,1.,.23),borda);
  float alpha=clamp(.225+.075*setor+.14*(1.-lado)+.30*reflexo+tramaFina+.28*onda+.68*peso,0.,1.);
  gl_FragColor=vec4(cor,alpha);
}`
let cena,cam,render,sol,fonte,tecido,modulo,carro,conchas,foguete,asas,cabos,bracos
let raio,L,N,mar,barco,apoio,motor,oceano
async function abrir(s){
  const b=Uint8Array.from(atob(s),c=>c.charCodeAt(0))
  const {scene}=await new GLTFLoader().parseAsync(b.buffer,'')
  scene.traverse(p=>{
    if(!p.isMesh)return
    const m=p.material
    m.metalness*=.50
    m.roughness=Math.max(.38,m.roughness)
    if(['Raio','Faixa','Luz','Junta'].includes(m.name)){
      m.emissive.copy(m.color)
      m.emissiveIntensity=m.name==='Junta'?.14:.36
      if(m.name==='Raio')m.color.set('#7E9621')
    }
    if(m.name==='Tela')m.color.set('#22374B')
  })
  return scene
}
function instancias(p,n,grupo){
  const conjunto=[]
  for(const x of p.children){
    const m=new THREE.InstancedMesh(x.geometry,x.material,n)
    m.frustumCulled=false
    m.instanceMatrix.setUsage(THREE.DynamicDrawUsage)
    conjunto.push(m)
    grupo.add(m)
  }
  return conjunto
}
function aplicar(lista,i,z){
  for(const p of lista){p.setMatrixAt(i,z);p.instanceMatrix.needsUpdate=true}
}
export async function inicializar(d){
  ;({raio,braco:L,hastes:N}=d.md.parametros)
  render=new THREE.WebGLRenderer({antialias:true,alpha:true,powerPreference:'high-performance',preserveDrawingBuffer:true})
  render.setSize(g.canvas.width,g.canvas.width*H/1080,false)
  render.setClearColor(0,0)
  render.debug.onShaderError=(gl,p,vs,fs)=>{throw Error(gl.getProgramInfoLog(p)+' '+gl.getShaderInfoLog(vs)+' '+gl.getShaderInfoLog(fs))}
  cena=new THREE.Scene()
  cam=new THREE.PerspectiveCamera(31,1080/H,.015,400)
  const base=await abrir(d.modelo)
  const parte=n=>{
    const p=base.getObjectByName(n)
    p.position.set(0,0,0)
    return p
  }
  modulo=new THREE.Group()
  carro=parte('Modulo')
  tecido=parte('Pano')
  // A peça neutra existente aceita um material de campanha em outra montagem.
  // Neste episódio preservamos o acabamento de fábrica do GLB.
  const suporte=carro.getObjectByName('Modulo_Isolante')
  if(!suporte?.isMesh)throw Error('Falta o painel lateral do módulo.')
  suporte.userData.funcao='espaco-neutro'
  fonte=new THREE.ShaderMaterial({
    side:THREE.DoubleSide,vertexShader:vertice,fragmentShader:fragmento,
    transparent:true,depthWrite:false,forceSinglePass:true,
    uniforms:{tempo:{value:0},pulso:{value:-10},angulo:{value:new THREE.Vector2()},
      folhas:{value:N},dim:{value:new THREE.Vector2(raio,L)}}})
  tecido.children[0].material=fonte
  tecido.children[0].frustumCulled=false
  tecido.children[0].renderOrder=3
  modulo.add(carro,tecido)
  bracos=['Raiz','Ponta'].map(n=>instancias(parte(n),N,modulo))
  asas=instancias(parte('Asa'),6,modulo)
  cabos=instancias(parte('Cabo'),4,modulo)
  const tipo=parte('Concha')
  conchas=[tipo,tipo.clone()]
  const anterior=await abrir(d.plataforma)
  foguete=anterior.getObjectByName(d.md.reuso.grupo)
  foguete.position.set(0,0,0)
  foguete.getObjectByName('Ogiva').visible=false
  foguete.getObjectByName('Identificador').visible=false
  for(const p of conchas)foguete.add(p)
  barco=anterior.getObjectByName('Navio')
  apoio=anterior.getObjectByName('Berco')
  apoio.position.set(-47,6.67,0)
  mar=anterior.getObjectByName('Oceano')
  oceano=new THREE.ShaderMaterial({uniforms:{tempo:{value:0},claridade:{value:1},ignicao:{value:0},lancamento:{value:0}},
    vertexShader:verticeMar,fragmentShader:tintaMar,side:THREE.DoubleSide,depthWrite:false})
  mar.traverse(o=>{o.frustumCulled=false;o.renderOrder=-90;if(o.isMesh)o.material=oceano})
  motor=new THREE.PointLight(0xff9c4f,0,102,1.45)
  cena.add(modulo,foguete,barco,mar,motor)
  sol=new THREE.DirectionalLight(0xffefd1,2.55)
  const recorte=new THREE.DirectionalLight(0xbadfff,3.25)
  recorte.position.set(3,2,-4)
  const fill=new THREE.DirectionalLight(0xccedff,.92)
  fill.position.set(3,-.1,4)
  cena.add(sol,recorte,fill,new THREE.HemisphereLight(0xe0edff,0x7f96ae,1.48))
}

const matriz=()=>new THREE.Matrix4()
const X=a=>matriz().makeRotationX(a),Y=a=>matriz().makeRotationY(a),Z=a=>matriz().makeRotationZ(a)
const pos=(...p)=>matriz().makeTranslation(...p)
function orientar({abertura:u=1,painel=u,onda=-1,isolada=false,soHastes=false}){
  const {a,b,inicio:base,junta,ponta}=articular(raio,L,u)
  fonte.uniforms.tempo.value=t
  fonte.uniforms.angulo.value.set(a,b)
  fonte.uniforms.pulso.value=onda
  const inicio=pos(...base,0).multiply(Z(a)),fim=pos(...junta,0).multiply(Z(b))
  for(let i=0;i<N;i++){
    const r=Y(i*tau/N)
    aplicar(bracos[0],i,matriz().multiplyMatrices(r,inicio))
    aplicar(bracos[1],i,matriz().multiplyMatrices(r,fim))
  }
  for(const lista of bracos)for(const p of lista)p.count=isolada?1:N
  tecido.visible=!(isolada||soHastes)
  carro.visible=!isolada
  for(const c of cabos)c.visible=!isolada&&u>.30
  for(let i=0;i<4;i++){
    const x=junta[0]+L*.50*cos(b), y=junta[1]+L*.50*sin(b)-1.36
    const m=Y((i+.5)*PI/2).multiply(pos(0,1.36,0))
      .multiply(Z(Math.atan2(y,x))).scale(v(Math.hypot(x,y),e(.30,.78,u),e(.30,.78,u)))
    aplicar(cabos,i,m)
  }
  for(const p of asas)p.visible=!isolada
  for(let i=0;i<2;i++){
    const giro=Y(i*PI).multiply(pos(.737,-1.019,0)).multiply(X((i?-1:1)*.58*e(.72,1,painel)))
    let x=0,y=0
    for(let j=0;j<3;j++){
      const c=(j===1?-1:1)*1.497*(1-painel)
      const m=pos(x,y,0).multiply(Z(c))
      aplicar(asas,3*i+j,matriz().multiplyMatrices(giro,m))
      x+=.914*cos(c)
      y+=.914*sin(c)
    }
  }
  return {ponta,junta}
}
function projetar(obj,x=0,y=0,z=0){
  const p=obj.localToWorld(v(x,y,z)).project(cam)
  return [(p.x+1)*540,(1-p.y)*H/2]
}
// A escala é dada em pixels por unidade no plano do alvo. A projeção se mantém
// nas provas reduzidas, na capa e nos quadros finais de 1080 px.
export function quadro(op={}){
  const {x=cx,y=703,ppm=132,alvo=[0,0,0],yaw=-.28,alt=.44,roll=-.15,fov=29,
    rot=[0,0,0],giro=0,sat=true,rocket=false,dentro=false,soltar=0,subir=0,
    abrir=0,cascas=true,raioSol=-2,plataforma=false,ignicao=0,opacidade=1,recorte=false}=op
  const centro=v(...alvo), dist=H/2/ppm/Math.tan(fov*PI/360)
  cam.position.copy(centro).addScaledVector(v(sin(yaw)*cos(alt),sin(alt),cos(yaw)*cos(alt)),dist)
  cam.up.set(0,1,0)
  cam.lookAt(centro)
  cam.rotateZ(roll)
  cam.fov=fov
  cam.near=Math.max(.035,dist*.087)
  cam.updateProjectionMatrix()
  cam.projectionMatrix.elements[8]=(540-x)/540
  cam.projectionMatrix.elements[9]=(y-H/2)/(H/2)
  cam.updateMatrixWorld(true)
  sol.position.set(raioSol,2.6,3)
  modulo.visible=sat
  modulo.rotation.set(...rot,'ZYX')
  modulo.position.set(0,dentro?24.52+soltar+subir:0,0)
  modulo.scale.setScalar(dentro?1.24:1)
  const {ponta,junta}=orientar(op)
  foguete.visible=rocket
  barco.visible=plataforma
  mar.visible=plataforma
  oceano.uniforms.tempo.value=t
  oceano.uniforms.lancamento.value=subir
  oceano.uniforms.ignicao.value=ignicao
  foguete.position.set(plataforma?-47:0,(plataforma?8.62:0)+subir,0)
  motor.intensity=ignicao*425
  motor.position.set(-47,9.63+subir,1.22)
  for(const [i,p] of conchas.entries()){
    const k=i?-1:1
    p.visible=cascas
    p.position.set(k*(abrir*4),22.75-abrir*1.78,0)
    p.rotation.set(0,i*PI,k*(-abrir*.37),'ZXY')
  }
  render.render(cena,cam)
  g.save()
  g.globalAlpha*=lim(opacidade)
  if(recorte){
    g.beginPath()
    g.rect(...recorte)
    g.clip()
  }
  g.drawImage(render.domElement,0,0,1080,H)
  g.restore()
  const ponto=(r,h,phi=0)=>projetar(modulo,r*cos(phi),h,-r*sin(phi))
  return {ponto,extremo:phi=>ponto(...ponta,phi),ponta:ponto(...ponta,giro),junta:ponto(...junta,giro),inicio:ponto(raio,.04,giro),
    topo:ponto(0,1.55),centro:ponto(0,.05),base:ponto(0,-1.24),bocal:projetar(foguete),
    ogiva:projetar(foguete,0,30),plataforma:projetar(barco,-47,8.62)}
}
