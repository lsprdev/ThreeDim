// Luz de estúdio, escala dos modelos e fotografia desta prévia.
import * as T from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { g } from './pulso.mjs'

export const P=([x,y,z])=>new T.Vector3(x,z,-y)
export const objetos={}, materiais={}
export let cena,cam,gpu
let foto,tela,alvo,uniformes,sol,luz,recorte,larg,alt
export const por=(nome,pt=[0,0,0],z=0,s=1,rx=0)=>{
  const a=objetos[nome]
  if(!a)throw Error('Grupo ausente em laboratorio.glb / '+nome)
  a.position.copy(P(pt))
  a.rotation.set(rx,z,0,'YXZ')
  a.scale.setScalar(s)
  a.visible=true
  return a
}
export function projetar(p,no) {
  const w=P(p)
  if(no)objetos[no].localToWorld(w)
  const pt=w.project(cam)
  return [(pt.x+1)*960,(1-pt.y)*540]
}
export const pegar=(grupo,material)=>materiais[grupo+'_'+material]

// As janelas estreitas e o rebatedor grande se refletem nos metais.
// O panorama é calculado em luminância linear e não contém fotos.
function galpao(){
  const w=1024,h=512,pixels=new Float32Array(w*h*4)
  const paineis=[
    [-.81,.54,.4,.38,.55,4.3,3.75,3.0],
    [.96,.22,.24,.11,.85,1.3,1.75,2.2],
    [.89,.22,.45,.028,.67,4.2,4.9,5.1],
    [-.5,.7,-.5,.72,.095,2.7,3.6,4.7],
    [.62,.62,-.6,.32,.6,1.4,2.6,3.9],
    [0,.93,.37,1.2,.04,5.7,6.2,6.4],
    [.17,.02,.97,.58,.05,1.05,.87,.67],
    [-.78,.12,-.59,.11,.84,3.6,2.6,1.3],
    [-.83,-.4,.3,.64,.065,.28,.39,.49],
    [.5,-.3,.8,.06,.60,.44,.37,.28],
    [-.15,.17,-.96,.68,.07,1.5,2,3],
  ].map(([x,y,z,...a])=>{
    const n=new T.Vector3(x,y,z).normalize()
    const xx=n.clone().cross(new T.Vector3(0,1,0)).normalize()
    return [n,xx,n.clone().cross(xx),...a]
  })
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){
    const p=(j/h-.5)*Math.PI,t=(i/w-.5)*Math.PI*2
    const d=new T.Vector3(Math.cos(t)*Math.cos(p),Math.sin(p),Math.sin(t)*Math.cos(p))
    let base=.017+.07*Math.max(0,d.y)+.023*Math.max(0,-d.y)
    let r=base*.84,b=base*1.05,v=base
    for(const [n,xx,yy,sx,sy,rr,gg,bb] of paineis){
      const a=d.dot(n)
      if(a<.38)continue
      const x=d.dot(xx)/a/sx,y=d.dot(yy)/a/sy
      const w=Math.max(0,Math.min(1,14*(1-Math.max(Math.abs(x),Math.abs(y)))))
      r+=rr*w;v+=gg*w;b+=bb*w
    }
    pixels.set([r,v,b,1],(j*w+i)*4)
  }
  const pano=new T.DataTexture(pixels,w,h,T.RGBAFormat,T.FloatType)
  pano.mapping=T.EquirectangularReflectionMapping
  pano.needsUpdate=true
  const pmrem=new T.PMREMGenerator(gpu)
  cena.environment=pmrem.fromEquirectangular(pano).texture
  pano.dispose();pmrem.dispose()
}
const fragmentShader=/* glsl */`
precision highp float;
varying vec2 v;
uniform sampler2D foto,zmap;
uniform vec2 dim;
uniform vec4 dist,colorir;
float z(vec2 p) {
  return dist.x*dist.y/(dist.y-texture2D(zmap,p).x*(dist.y-dist.x));
}
vec3 cor(vec2 p){return min(vec3(12.),texture2D(foto,p).rgb);}
float coc(float d){return min(17.,dist.w*abs(d-dist.z)/max(.1,d));}
float contato(vec2 p,float d,float r){
  float t=(d-z(p))/r;
  return clamp(t,-1.,1.)/(1.+.10*t*t);
}
vec3 curva(vec3 x) {
  x=max(vec3(0.),x-.003);
  return clamp((x*(2.05*x+.25))/(x*(1.95*x+.97)+.19),0.,1.);
}
void main(){
  vec2 px=vec2(1./1920.,1./1080.);
  float d=z(v),r=coc(d);
  vec3 base=cor(v),l=base,s=vec3(0.);
  float total=1.,oc=0.;
  vec2 delta=vec2(1.,0.);
  mat2 rot=mat2(-.73737,.67549,-.67549,-.73737);
  for(int i=0; i<9; i++) {
    float k=1.6+float(i*i)*.23;
    vec2 p=px*delta*k;
    float w=k*d*.00058;
    float cont=contato(v+p,d,w)+contato(v-p,d,w);
    oc+=max(0.,cont-.04);
    delta=rot*delta;
  }
  if(r>.52){
    for(int i=0;i<37;i++){
      float q=sqrt((float(i)+.52)/37.);
      vec2 p=v+px*delta*(q*r);
      float d2=z(p),r2=coc(d2);
      vec3 c=cor(p);
      float w=mix(1.,smoothstep(q*r*.3-.1,q*r+.3,r2),step(d2,d));
      w*=1.+.5*dot(c,vec3(.25,.6,.15));
      total+=w;
      l+=c*w;
      delta=rot*delta;
    }
    l/=total;
  }
  for(int i=0;i<18;i++){
    float k=(float(i)+1.)/18.;
    vec3 c=cor(v+delta*px*(1.+k*k*44.));
    s+=max(vec3(0.),c-.83)*(.082-.054*k);
    delta=rot*delta;
  }
  float vig=1.-colorir.y*dot(v-.5,v-.5)*1.9;
  l*=1.-min(.48,oc*.086)/(1.+r*.3);
  l+=s*colorir.z;
  l=curva(l*colorir.x*vig);
  float lum=dot(l,vec3(.26,.6,.14));
  l=mix(vec3(lum),l,1.08);
  l=l*vec3(1.0,1.,.988)+vec3(.0035,.006,.0075)*(1.-lum);
  gl_FragColor=vec4(mix(l*12.92,pow(max(vec3(0.),l),vec3(1./2.4))*1.055-.055,step(vec3(.0031308),l)),1.);
}
`

function lente(m){
  alvo=new T.WebGLRenderTarget(larg,alt,{
    samples:4,type:T.HalfFloatType,
    depthTexture:new T.DepthTexture(larg,alt,T.UnsignedIntType),
  })
  uniformes={
    foto:{value:alvo.texture},zmap:{value:alvo.depthTexture},
    dim:{value:new T.Vector2(larg,alt)},dist:{value:new T.Vector4()},
    colorir:{value:new T.Vector4()}
  }
  foto=new T.Scene()
  tela=new T.OrthographicCamera(-1,1,1,-1,.01,10)
  tela.position.z=1
  m.material=new T.ShaderMaterial({
    uniforms:uniformes,depthTest:false,depthWrite:false,
    vertexShader:'varying vec2 v; void main(){v=uv; gl_Position=vec4(2.0*uv-1.0,0.,1.);}',
    fragmentShader,side:T.DoubleSide
  })
  m.frustumCulled=false
  foto.add(m)
}

function revestir(m,nome){
  const c=m.name
  if(['Fria','Lampada','Led','Indicador','Nucleo'].includes(c)){
    m.emissive.copy(m.color)
    m.emissiveIntensity={Fria:2.1,Lampada:3.7,Led:1.6,Indicador:1.4,Nucleo:2}[c]
  }
  if(c==='Volt') {m.emissive.copy(m.color);m.emissiveIntensity=.18}
  if(c==='Ouro'){m.color.set(0xffbc55);m.roughness=.215}
  if(c==='Espelho')m.roughness=.15
  if(c==='Patrocinio')m.color.set(0x233740)
  if(c==='Silicio')m.roughness=.21
  if(['Aco','Ferro','Mesa','Piso','Parede','Aluminio','Grafite','Latão','Ouro','Fio','Cobre','Papel','Regua','Fibra','Niobio','Patina','Marfim','Borracha','Madeira','Carbono','BaseOptica','Mostarda','Prova'].includes(c)){
    const madeira=c==='Madeira',papel=['Prova','Papel'].includes(c)
    const ruim=['Piso','Mesa','Madeira','Regua','Ferro','Carbono','Parede','Papel','Prova','Grafite','Patina'].includes(c)
    m.customProgramCacheKey=()=>[madeira,papel,ruim].join()
    m.onBeforeCompile=sh=>{
      sh.vertexShader='varying vec3 mil;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n mil=position*1000.;')
      sh.fragmentShader=[
        'varying vec3 mil;',
        'float h27(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+33.33);return fract((p.x+p.y)*p.z);}',
        'float n27(vec3 p){vec3 i=floor(p),d=fract(p);d=d*d*(3.-2.*d);',
        'return mix(mix(mix(h27(i),h27(i+vec3(1,0,0)),d.x),mix(h27(i+vec3(0,1,0)),h27(i+vec3(1,1,0)),d.x),d.y),',
        'mix(mix(h27(i+vec3(0,0,1)),h27(i+vec3(1,0,1)),d.x),mix(h27(i+vec3(0,1,1)),h27(i+1.),d.x),d.y),d.z)-.5;}'
      ].join('\n')+'\n'+sh.fragmentShader.replace('#include <roughnessmap_fragment>',[
        '#include <roughnessmap_fragment>',
        'float ff=length(fwidth(mil));',
        'float rug=n27(mil*.075)*.35 + n27(mil*.45)*.34 + n27(mil*2.85)*.5/(1.+3.*ff) + n27(mil*10.)/(1.+10.*ff);',
        'roughnessFactor=clamp(roughnessFactor+rug*'+(ruim?'.25':'.12')+',.08,1.);',
        'diffuseColor.rgb*=1.+rug*'+(ruim?'.24':'.095')+';',
        madeira?'diffuseColor.rgb*=1.+.38*n27(mil*vec3(.01,.5,1.2)+.4*n27(mil*.043));':'',
        papel?'diffuseColor.rgb*=1.+.13*n27(mil*4.2)/(1.+ff);':''
      ].join('\n'))
    }
  }
  materiais[nome]=m
}
export async function montar({glb,fone,extensao}){
  larg=g.canvas.width;alt=g.canvas.height
  cena=new T.Scene()
  cena.background=new T.Color(0x0c1416)
  cam=new T.PerspectiveCamera(30,16/9,.1,5000)
  gpu=new T.WebGLRenderer({powerPreference:'high-performance',alpha:false,antialias:false})
  gpu.setSize(larg,alt,false)
  gpu.shadowMap.enabled=true;gpu.shadowMap.type=T.PCFShadowMap
  galpao()
  const loader=new GLTFLoader()
  for(const [arquivo,eFone] of [[glb,false],[fone,true],[extensao,false]]){
    if(!arquivo)continue
    const {scene}=await loader.parseAsync(Uint8Array.fromBase64(arquivo).buffer,'')
    for(const pai of [...scene.children]){
      if(eFone&&!['Telefone','Vidro'].includes(pai.name))continue
      if(pai.name==='Plano'){lente(pai.children[0]);continue}
      if(objetos[pai.name])throw Error('Pivô repetido '+pai.name)
      const p=new T.Group()
      cena.add(p);p.add(pai);pai.scale.setScalar(1000)
      if(eFone)pai.rotation.x=-Math.PI/2
      objetos[pai.name]=p
      pai.traverse(o=>{
        if(!o.isMesh)return
        o.material=o.material.clone()
        revestir(o.material,pai.name+'_'+o.material.name)
        o.castShadow=true;o.receiveShadow=true
        if(eFone&&o.material.name==='Tela'){
          const a=o.geometry.attributes.position
          const uv=new Float32Array(a.count*2)
          for(let i=0;i<a.count;i++){uv[2*i]=.5+a.getX(i)/.0693;uv[2*i+1]=.5+a.getY(i)/.1472}
          o.geometry.setAttribute('uv',new T.BufferAttribute(uv,2))
        }
      })
    }
  }
  sol=new T.DirectionalLight(0xffe7c9,2.1)
  sol.castShadow=true
  sol.shadow.mapSize.set(2048,2048)
  sol.shadow.radius=3.25;sol.shadow.bias=-.00012
  recorte=new T.DirectionalLight(0xb9e5ff,2.1)
  recorte.position.set(1,.62,-1)
  luz=new T.PointLight(0xffdcb7,0,0,2)
  cena.add(sol,sol.target,recorte,luz,new T.HemisphereLight(0xcddde3,0xcab69a,.45))
}
export function esconder(){
  for(const grupo of Object.values(objetos))grupo.visible=false
}
export function fotografar({
  de,para,angulo=31,foco=para,abertura=15,expo=1,roll=0,
  norte=false,area=530,direcao=[-.65,-.25,1.1],chave=2.18,contorno=1.4,
  lampada=[0,0,300],forca=0,cor=0xffddab,ambiente=1,vinheta=.34,halo=.06,
}){
  const a=P(de),b=P(para)
  const d=a.distanceTo(b)
  cam.near=Math.max(.04,d*.027);cam.far=Math.max(3000,d*6.5)
  cam.fov=angulo
  cam.position.copy(a)
  cam.up.set(0,norte?0:1,norte?-1:0)
  cam.lookAt(b);cam.rotateZ(roll)
  cam.updateProjectionMatrix();cam.updateMatrixWorld()
  cena.environmentIntensity=ambiente
  sol.intensity=chave;recorte.intensity=contorno
  sol.position.copy(P(direcao).normalize().multiplyScalar(area*3).add(b))
  sol.target.position.copy(b)
  const s=sol.shadow
  s.normalBias=area*.00065
  Object.assign(s.camera,{left:-area,right:area,top:area,bottom:-area,near:area*.08,far:area*6})
  s.camera.updateProjectionMatrix()
  luz.position.copy(P(lampada));luz.intensity=forca;luz.color.set(cor)
  const ponto=P(foco).sub(a).dot(b.clone().sub(a).normalize())
  uniformes.dist.value.set(cam.near,cam.far,ponto,abertura)
  uniformes.colorir.value.set(expo,vinheta,halo,d)
  gpu.setRenderTarget(alvo);gpu.render(cena,cam)
  gpu.setRenderTarget(null);gpu.render(foto,tela)
  g.drawImage(gpu.domElement,0,0,1920,1080)
}
