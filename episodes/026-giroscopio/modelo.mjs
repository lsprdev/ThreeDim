// Render híbrido. Nenhum vértice nasce no player. O GLB usa metros e os planos usam mm.
import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {g,PI} from './pulso.mjs'
import {paisagem} from './ponte.mjs'
const centro=[0,0,0]
const foto={value:null},angulo={value:0}, sombraPeca={value:new T.Vector2()}

const W=1080,H=1350
let mundo,cam,gpu
const lotes={},pose=new T.Object3D(), pos=new T.Vector3(), luz=new T.Color()
const vert=`
  varying vec3 P,N,co,dados;
  void main(){
    vec4 q=instanceMatrix*vec4(position,1.);
    mat3 M=mat3(instanceMatrix);
    vec4 view=modelViewMatrix*q;
    P=view.xyz;
    N=normalize(normalMatrix*M*(normal/vec3(dot(M[0],M[0]),dot(M[1],M[1]),dot(M[2],M[2]))));
    co=position*1000.;
    dados=instanceColor;
    gl_Position=projectionMatrix*view;
  }`
const frag=`
  uniform vec3 tom;
  uniform float metal;
  uniform int tipo;
  uniform sampler2D foto;
  uniform float angulo;
  uniform vec2 sombraPeca;
  varying vec3 P,N,co,dados;
  float faixa(float x,float h) {return 1.-smoothstep(h*.38,h,abs(x));}
  float sol(vec3 n,vec3 l) {return max(0.,dot(n,normalize(l)));}
  float fio(float x,float p) {
    float w=fwidth(x)/p;
    return .5+.5*sin(x*6.2831853/p)*(1.-smoothstep(.2,.59,w));
  }
  void main(){
    vec3 n=normalize(N),v=normalize(-P),r=reflect(-v,n);
    float frente=clamp(dot(v,n),0.,1.);
    float borda=pow(1.-frente,2.65);
    float alto=sol(n,vec3(-.48,.84,.85)),lado=sol(n,vec3(.82,.38,.31));
    float frio=faixa(r.y-.58-r.x*.22,.22)*faixa(r.x+.35,.92);
    float branco=faixa(r.y-.60-r.x*.23,.053)*faixa(r.x+.35,.86);
    float janela=faixa(r.x-.76+r.y*.123,.168)*faixa(r.y-.11,.88);
    float mesa=faixa(r.y+.64+r.x*.19,.16)*faixa(r.x+.12,.82);
    float rasante=pow(sol(r,vec3(-.49,.48,.72)),22.);
    float verso=pow(sol(n,vec3(-.7,.25,-.61)),2.);
    float fill=.41+.56*alto+.17*lado+.052*n.y;
    vec3 c=tom*fill;
    vec3 reflexo=vec3(.56,.75,.92)*frio+vec3(.77,.89,.98)*branco+
      vec3(1.,.68,.39)*janela+vec3(.22,.32,.46)*mesa+vec3(.91,.93,.91)*rasante;
    vec3 contorno=(.29+.56*metal)*vec3(.38,.68,.92)*(borda+.53*verso);
    c+=contorno+reflexo*(.056+metal*.67)+max(0.,r.y)*metal*vec3(.054,.069,.083);
    if(tipo==1){
      // A abertura do vidro é física. A imagem do visor fica nivelada ao girar.
      vec2 p=co.xy;
      float a=cos(angulo),b=sin(angulo);
      vec2 uv=.5+vec2(p.x*a-p.y*b,p.x*b+p.y*a)/166.;
      c=texture2D(foto,uv).rgb;
      float aro=length(p+vec2(0.,63.8));
      c=mix(c,vec3(.05,.08,.12),.36*(1.-smoothstep(-58.,-45.,p.y)));
      c=mix(c,vec3(1.),.97*(1.-smoothstep(4.83,5.18,aro))+.89*faixa(aro-6.08,.62));
      c+=.59*faixa(p.y+70.6,.46)*(1.-smoothstep(9.,10.,abs(p.x)));
      vec2 f=abs(p)-vec2(10.,10.);
      float bord=max(f.x,f.y);
      c=mix(c,vec3(1.,.89,.38),.91*faixa(bord,.42)*smoothstep(-5.,-4.7,min(f.x,f.y)));
      float vidro=faixa(p.x-.24*p.y+27.,12.);
      c+=.047*reflexo+.13*contorno+vec3(.78,.85,1.)*(.075*vidro+.035*faixa(p.x-.24*p.y+10.,2.));
    }else if(tipo==2){
      c=tom*(.83+.23*alto)+.04*reflexo+.21*contorno;
      c+=.18*dados.g;
    }else if(tipo==3){
      float textura=fio(co.x+co.y*.174,.42);
      c=tom*(.52+.49*alto+.18*r.y+.037*textura)+reflexo*vec3(.53,.4,.35)+contorno*.38;
      c+=.059*(.5+.5*sin(co.x*.129+co.y*.088+2.*n.x));
    }else if(tipo==4){
      float d=length(co.xy-sombraPeca-vec2(1.,-1.7));
      c*=.35+.65*smoothstep(8.42,12.6,d);
      c*=1.-.19*smoothstep(50.,78.,length(co.xy));
      c+=.024*fio(length(co.xy),.31);
    }else if(tipo==5){
      c+=.036*fio(co.y,.33);
      vec2 a=abs(co.xy-sombraPeca-vec2(.88,-1.68))-vec2(20.54,18.5);
      float d=max(a.x,a.y);
      c*=.25+.75*smoothstep(-2.,4.5,d);
    }else if(tipo==6){
      c=tom*(.64+.49*alto)+reflexo*.19+contorno*.53;
    }else if(tipo==7){
      c+=.10*dados.g+.027*fio(co.y,.36);
    }
    c*=dados.r;
    gl_FragColor=vec4(c,1.);
  }`

function pintura(m,parte){
  const tipo=({Tela:1,Volt:2,Ficha:2,Silicio:3,Cobre:3,EletrodoA:6,EletrodoB:6,Dente:7,
    Titanio:7})[m.name]||(parte==='Mesa'?4:parte==='Base'?5:0)
  const u=value=>({value})
  return new T.ShaderMaterial({vertexShader:vert,fragmentShader:frag,
    uniforms:{foto,angulo,sombraPeca,tom:u(m.color.clone().convertLinearToSRGB()),metal:u(m.metalness),tipo:u(tipo)}})
}

export async function iniciarModelo(d){
  gpu=new T.WebGLRenderer({antialias:true,alpha:true,powerPreference:'high-performance',preserveDrawingBuffer:true})
  gpu.setSize(g.canvas.width,Math.round(g.canvas.width*H/W),false)
  gpu.setClearColor(0,0)
  gpu.debug.onShaderError=(gl,p,vs,fs)=>{throw Error(gl.getProgramInfoLog(p)+gl.getShaderInfoLog(vs)+gl.getShaderInfoLog(fs))}
  foto.value=new T.CanvasTexture(paisagem())
  foto.value.anisotropy=Math.min(4,gpu.capabilities.getMaxAnisotropy())
  mundo=new T.Scene()
  cam=new T.PerspectiveCamera(35,W/H,.25,12000)
  const b=Uint8Array.from(atob(d.modelo),c=>c.charCodeAt(0))
  const {scene}=await new GLTFLoader().parseAsync(b.buffer,'')
  for(const nome of d.md.grupos){
    const grupo=scene.getObjectByName(nome), lista=[]
    const n=nome.startsWith("Flexura")?4:1
    grupo.traverse(o=>{
      if(!o.isMesh)return
      const lote=new T.InstancedMesh(o.geometry,pintura(o.material,nome),n)
      lote.name=o.name
      lote.setColorAt(0,luz.setRGB(1,0,0))
      lote.frustumCulled=false
      lote.instanceMatrix.setUsage(T.DynamicDrawUsage)
      lote.instanceColor.setUsage(T.DynamicDrawUsage)
      lista.push(lote)
      mundo.add(lote)
    })
    if(!lista.length)throw Error('Grupo vazio '+nome)
    lotes[nome]=lista
  }
}

function por(nome,x=0,y=0,z=0,{giro=0,sx=1,sy=1,rx=0,ry=0,k=1,h=0}={}){
  pose.position.set(x,y,z)
  pose.rotation.set(rx,ry,giro,'YXZ')
  pose.scale.set(1000*sx,1000*sy,1000)
  pose.updateMatrix()
  luz.setRGB(k,h,0)
  for(const p of lotes[nome]){
    if(p.count>=p.instanceMatrix.count)throw Error('Lotação em '+nome)
    p.setMatrixAt(p.count,pose.matrix)
    p.setColorAt(p.count++,luz)
  }
}

function aparelho({giro,abrir=0,realce=0}){
  angulo.value=giro
  por('Telefone',0,0,0,{giro})
  por('Patrocinio',0,0,0,{giro})
  por('Circuito',0,0,0,{giro,h:realce})
  if(abrir<1)por('Vidro',-25*abrir,159*abrir**1.6,58*abrir,{giro,rx:-.18*abrir,ry:.08*abrir})
}
function plataforma({x,y,mesa,camera}){
  por('Mesa',0,0,0,{giro:mesa})
  por('Ficha',x,y,0,{giro:-camera})
  sombraPeca.value.set(x*Math.cos(mesa)+y*Math.sin(mesa),y*Math.cos(mesa)-x*Math.sin(mesa))
}
function sensor({x,y,tampa=1,foco=0}){
  sombraPeca.value.set(x,y)
  por('Base')
  por('Moldura',0,y,0,{h:foco})
  por('Massa',x,y)
  if(tampa<1)por('Tampa',-52*tampa**2,209*tampa**1.6,68*tampa,{rx:-.42*tampa,ry:.14*tampa})
  for(const s of [-1,1]){
    const giro=s<0?PI:0
    for(const i of [-1,1]){
      por('FlexuraY',26*i,s*36+y,0,{giro,sy:1-s*y/15})
      por('FlexuraX',s*21+x,i*10+y,0,{giro,sx:1-s*x/17.05})
    }
  }
}

export function projetar(x,y,z){
  const v=pos.set(x,y,z).project(cam)
  return [(v.x+1)*W/2,(1-v.y)*H/2]
}
export function filmar({alvo=centro,largura=160,x=504,y=708,ang=0,alto=.1,roll=0,
     lente=2,telefone=null,mesa=null,chip=null,sombra=true}){
  for(const m of mundo.children)m.count=0
  if(telefone)aparelho(telefone)
  if(mesa)plataforma(mesa)
  if(chip)sensor(chip)
  if(!Number.isFinite(largura)||largura<8)throw Error('Campo de visão inválido')
  const dist=largura*lente
  cam.fov=2*Math.atan(H/(W*2*lente))*180/PI
  cam.setViewOffset(W,H,W/2-x,H/2-y,W,H)
  cam.rotation.set(-alto,ang,roll,'YXZ')
  cam.position.set(0,0,dist).applyQuaternion(cam.quaternion).add(pos.set(...alvo))
  cam.near=Math.max(.25,dist*.003)
  cam.far=dist+1500
  cam.updateProjectionMatrix()
  cam.updateMatrixWorld()
  for(const m of mundo.children){
    m.visible=!!m.count
    if(m.visible)m.instanceMatrix.needsUpdate=m.instanceColor.needsUpdate=true
  }
  gpu.render(mundo,cam)
  if(sombra){
    g.save()
    g.shadowColor='rgba(0,0,0,.76)'
    g.shadowBlur=33*g.canvas.width/1080
    g.shadowOffsetY=24*g.canvas.width/1080
    g.drawImage(gpu.domElement,0,0,W,H)
    g.restore()
  }else g.drawImage(gpu.domElement,0,0,W,H)
  return projetar
}
