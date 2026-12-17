import * as THREE from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {g,t,rect,grad,B,K} from './pulso.mjs'
import {vertice,fragmento} from './oceano.mjs'

const H=1296
const vec=(...a)=>new THREE.Vector3(...a)
let stage,cam,rend,luzSol,aux,sky,canal,node,agua,shader,raiz,corpo,cabeca,apoio,sat,barco
export async function inicializar(d){
  stage=new THREE.Scene()
  cam=new THREE.PerspectiveCamera(36,1080/H,.09,2500)
  rend=new THREE.WebGLRenderer({antialias:true,alpha:true,powerPreference:'high-performance',preserveDrawingBuffer:true})
  rend.setSize(g.canvas.width,g.canvas.width*H/1080,false)
  rend.setClearColor(0,0)
  rend.debug.onShaderError=(gl,program,vs,fs)=>{throw Error(gl.getShaderInfoLog(vs)+' '+gl.getShaderInfoLog(fs))}
  const bin=Uint8Array.from(atob(d.modelo),v=>v.charCodeAt(0))
  const {scene}=await new GLTFLoader().parseAsync(bin.buffer,'')
  node=name=>scene.getObjectByName(name)
  stage.add(scene)
  barco=node('Navio')
  apoio=node('Berco')
  raiz=node('Kinetica')
  corpo=node('Estagio1')
  cabeca=node('Ogiva')
  sat=node('Satelite')
  agua=node('Oceano')
  barco.add(raiz)
  shader=new THREE.ShaderMaterial({uniforms:{tempo:{value:0},claridade:{value:1},ignicao:{value:0},lancamento:{value:0}},
    vertexShader:vertice,fragmentShader:fragmento,side:THREE.DoubleSide,depthWrite:false})
  agua.traverse(x=>{x.frustumCulled=false;x.renderOrder=-100;if(x.isMesh)x.material=shader})
  scene.traverse(o=>{
    if(!o.isMesh||o.material===shader)return
    const mat=o.material
    mat.roughness=Math.max(.31,mat.roughness)
    mat.metalness*=.52
    if(['Luz','Faixa','Aviso'].includes(mat.name)){
      mat.emissive.copy(mat.color)
      mat.emissiveIntensity=mat.name==='Aviso'?.14:.95
    }
    if(mat.name==='Vidro')mat.emissive.set('#163C4E')
  })
  sky=new THREE.HemisphereLight(0xd3edff,0x9bb7d1,1.23)
  luzSol=new THREE.DirectionalLight(0xffe0bc,2.04)
  luzSol.position.set(112,82,55)
  aux=new THREE.DirectionalLight(0xc0e5ff,1.17)
  aux.position.set(-120,35,-68)
  canal=new THREE.PointLight(0xff8b44,0,100,1.45)
  planeta(d.costa)
  stage.add(luzSol,aux,sky,canal)
  const info=rend.getContext(),dbg=info.getExtension('WEBGL_debug_renderer_info')
  if(dbg) d.gpu=info.getParameter(dbg.UNMASKED_RENDERER_WEBGL)
}

export function ponto(obj,x=0,y=0,z=0){
  const p=obj.localToWorld(vec(x,y,z)).project(cam)
  return [(p.x+1)*540,(1-p.y)*H/2]
}
export function quadro({alvo=[-47,22,0],yaw=-.7,alt=.08,dist=80,fov=36,
  roll=0,navio=true,mar=true,propulsor=true,satelite=false,nota=true,
  foguete=[-47,8.62,0],angulo=0,subida=0,motor=0,berco=0,capuz=[0,0,0],som=1,
  etapa=[0,0,0],queda=0,orbita=[0,0,0],rot=[.18,.4,-.04],tamanho=1,
  base=0,plataforma=true,offset=0,offy=0,globo=false,spin=0,isolado=false}={}){
  // Cada amostra volta à pose de referência. Nenhuma dependência do quadro anterior.
  const p=vec(...alvo)
  cam.position.copy(p).addScaledVector(vec(Math.sin(yaw)*Math.cos(alt),Math.sin(alt),Math.cos(yaw)*Math.cos(alt)),dist)
  cam.up.set(0,1,0)
  cam.lookAt(p)
  cam.rotateZ(roll)
  cam.fov=fov
  cam.updateProjectionMatrix()
  cam.projectionMatrix.elements[8]=offset/540
  cam.projectionMatrix.elements[9]=-offy/(H/2)
  cam.updateMatrixWorld(true)
  node('Terra').visible=globo
  node('Terra').rotation.set(.39,spin,0,'XYZ')
  node('Estrutura').visible=navio
  apoio.visible=plataforma
  raiz.visible=propulsor
  node('Identificador').visible=nota
  barco.rotation.set(base,0,base*.11)
  barco.position.y=navio?.13*Math.sin(t*1.52):0
  raiz.position.set(foguete[0],foguete[1]+subida,foguete[2])
  raiz.rotation.set(-base*Math.min(1,subida/5),0,-angulo)
  corpo.position.set(...etapa)
  corpo.rotation.z=queda
  cabeca.position.set(...capuz)
  cabeca.visible=!isolado
  node('Superior').visible=!isolado
  apoio.position.set(-47+berco,6.67,0)
  agua.visible=mar
  sat.visible=satelite
  sat.scale.setScalar(tamanho)
  sat.position.set(...orbita)
  sat.rotation.set(...rot,'YXZ')
  shader.uniforms.tempo.value=t
  shader.uniforms.claridade.value=som
  shader.uniforms.ignicao.value=motor
  shader.uniforms.lancamento.value=subida
  canal.position.set(-47,Math.max(11.25,7.8+subida),2)
  canal.intensity=motor*295
  sky.intensity=mar?1.27:1.14
  rend.render(stage,cam)
  g.drawImage(rend.domElement,0,0,1080,H)
  if(mar){
    rect(0,0,1080,H,grad(0,0,0,H,B+'9A',B+'00',B+'00',B+'00',B+'23',B))
    rect(0,0,1080,H,grad(0,0,1080,0,K+'56',K+'00',K+'00',K+'00',K+'50'))
  }
  return {bocal:ponto(corpo),topo:ponto(corpo,0,11.65),inicio:ponto(corpo,0,1),
    ogiva:ponto(cabeca,0,30),baseSuperior:ponto(raiz,0,10.62),ombro:ponto(raiz,0,22.72),
    base:ponto(barco,-47,8.62),lado:ponto(corpo,1.33,6),meio:ponto(corpo,0,6),sat:ponto(sat)}
}
export function recorte(p,escala=1){
  const [x,y]=p.meio
  const a=Math.atan2(p.topo[1]-p.inicio[1],p.topo[0]-p.inicio[0])+Math.PI/2
  const h=Math.hypot(p.inicio[0]-p.topo[0],p.inicio[1]-p.topo[1])
  return {x,y,a,h:h*escala}
}

// O litoral é público, sem fronteiras políticas. Os paralelos são orientativos.
function planeta(litoral){
  const c=document.createElement('canvas')
  c.width=3072
  c.height=1536
  const g=c.getContext('2d')
  g.fillStyle='#102734'
  g.fillRect(0,0,c.width,c.height)
  const p=new Path2D()
  for(const linha of litoral){
    if(linha.length<6)continue
    for(let j=0;j<linha.length;j++){
      const [lon,lat]=linha[j]
      p[j?'lineTo':'moveTo']((lon+180)/360*c.width,(90-lat)/180*c.height)
    }
    p.closePath()
  }
  g.shadowColor='#5ADCF6'
  g.shadowBlur=14
  g.fillStyle='#577C86';g.fill(p)
  g.shadowBlur=0
  g.strokeStyle='#C8E8EF';g.lineWidth=1.45;g.stroke(p)
  g.strokeStyle='#B5E7FE61';g.lineWidth=1.45
  for(let i=0;i<24;i++){
    g.beginPath();g.moveTo(i*128,0);g.lineTo(i*128,1536);g.stroke()
    g.beginPath();g.moveTo(0,i*128);g.lineTo(3072,i*128);g.stroke()
  }
  const tex=new THREE.CanvasTexture(c)
  tex.wrapS=THREE.RepeatWrapping
  tex.anisotropy=4
  node('Esfera').material=new THREE.ShaderMaterial({
    uniforms:{mapa:{value:tex}},
    vertexShader:`
    varying vec3 pos,normalVista;
    void main(){
      pos=position;
      normalVista=normalMatrix*normal;
      gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
    }`,
    fragmentShader:`
    varying vec3 pos,normalVista;
    uniform sampler2D mapa;
    void main(){
      vec3 n=normalize(normalVista);
      vec3 p=normalize(pos);
      vec2 uv=vec2(.5+atan(p.x,p.z)*.159154943,.5+asin(p.y)*.31830989);
      vec3 c=texture2D(mapa,uv).rgb;
      float dia=max(0.,dot(n,normalize(vec3(-1.,1.,.48))));
      float r=1.-clamp(n.z,0.,1.);
      c*=.24+.94*pow(dia,.63);
      c+=vec3(.28,.66,.85)*(.36+.96*dia)*pow(r,3.);
      c+=vec3(.23,.52,.64)*pow(r,12.);
      gl_FragColor=vec4(c,1.);
    }`
  })
}
