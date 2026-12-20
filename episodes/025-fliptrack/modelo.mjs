// Render híbrido. Nenhum vértice nasce no player. O GLB usa metros e os planos usam mm.
import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {g,PI} from './pulso.mjs'
import {X,Y,centro,pixel,aberto,nivelPino,eixoBobina,conjunto} from './mecanica.mjs'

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
    if(tipo==1 || tipo==2){
      // Fibras da impressão e vinheta de contato nas capas.
      float camada=fio(co.y,.22);
      vec2 u=tipo==1?vec2(-co.z+1.44,co.y):vec2(co.x-1.44,co.y);
      float canto=1.-smoothstep(4.81,6.38,max(abs(u.x)*1.055,abs(u.y)));
      if(tipo==1){
        c=tom*(.74+.33*alto+.052*lado+.041*camada)+.072*reflexo+contorno*.54;
        c*=mix(.14,1.,smoothstep(.08,.55,frente)+(.99-smoothstep(.08,.55,frente))*dados.b);
      }else{
        c+=vec3(.03,.039,.045)*camada+.041*canto;
        c+=.02*sin(co.x*.332+co.y*.571);
      }
      c*=.84+.16*canto;
    }else if(tipo==3){
      c=tom*(.39+.55*alto+.16*r.y)+reflexo*vec3(.76,.48,.34)+contorno*.47;
      c+=dados.g*vec3(.23,.18,.042);
    }else if(tipo==4){
      c=mix(vec3(.06,.16,.13),tom*1.14,dados.g);
    }else if(tipo==5){
      c=mix(c,vec3(.83,.97,.11)*(.75+.31*alto)+.27*reflexo,dados.g*.86);
    }else if(tipo==6){
      c+=.035*fio(co.y,.24);
    }else if(tipo==7){
      c+=dados.g*vec3(.30,.33,.06);
    }
    c*=dados.r;
    gl_FragColor=vec4(c,1.);
  }`

function pintura(m,parte){
  const tipo=({Volt:1,Pastilha:2,Cobre:3,Impulso:4,Carvao:6,Cunha:7})[m.name]||
    (parte==='Pino'||parte==='Mola'?5:0)
  const u=value=>({value})
  return new T.ShaderMaterial({vertexShader:vert,fragmentShader:frag,
    uniforms:{tom:u(m.color.clone().convertLinearToSRGB()),metal:u(m.metalness),tipo:u(tipo)}})
}

export async function iniciarModelo(d){
  gpu=new T.WebGLRenderer({antialias:true,alpha:true,powerPreference:'high-performance',preserveDrawingBuffer:true})
  gpu.setSize(g.canvas.width,Math.round(g.canvas.width*H/W),false)
  gpu.setClearColor(0,0)
  gpu.debug.onShaderError=(gl,p,vs,fs)=>{throw Error(gl.getProgramInfoLog(p)+gl.getShaderInfoLog(vs)+gl.getShaderInfoLog(fs))}
  mundo=new T.Scene()
  cam=new T.PerspectiveCamera(35,W/H,.25,12000)
  const b=Uint8Array.from(atob(d.modelo),c=>c.charCodeAt(0))
  const {scene}=await new GLTFLoader().parseAsync(b.buffer,'')
  for(const nome of d.md.grupos){
    const grupo=scene.getObjectByName(nome), lista=[]
    const n=({Distante:450,Eixo:450,Pixel:64})[nome]||10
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
function por(nome,x,y,z,ry=0,k=1,h=0,livre=0,s=1,sx=1,rx=0,rz=0){
  pose.position.set(x,y,z)
  pose.rotation.set(rx,ry,rz,'YXZ')
  pose.scale.set(1000*s*sx,1000*s,1000*s)
  pose.updateMatrix()
  luz.setRGB(k,h,livre)
  for(const p of lotes[nome]){
    if(p.count>=p.instanceMatrix.count)throw Error('Lotação em '+nome)
    p.setMatrixAt(p.count,pose.matrix)
    p.setColorAt(p.count++,luz)
  }
}
function matriz({seis=16,girar=null,erro=0,moldura=true,trilho=true,isolado=false,linha=false,
                 separa=0,extrai=0,inclina=0,foco=0,detalhe=0,livre=0,base=1,faixa=0,dobra=0}){
  if(moldura&&!linha&&!isolado)por('Chassi',...centro,0,base)
  if(trilho&&!linha&&!isolado){
    por('Trilho',...centro,0,base)
    por('Patrocinio',...centro,0,base)
  }
  const total=isolado?0:linha?Math.round(linha):50
  for(let r=1;r<=9;r++){
    if((isolado||linha)&&r!==4)continue
    for(let c=Math.max(1,35-total);c<=Math.min(50,35+total);c++){
      let valor=pixel(c,r,seis),k=base
      const central=c===35&&r===4, perto=Math.abs(c-35)<=3&&Math.abs(r-4)<=2
      if(central&&girar!==null)valor=girar
      if(c===36&&r===4)valor=erro
      if(central)k=base+(1-base)*foco
      else k*=r===4?1:.999-.69*faixa
      const x=X(c), y=Y(r), z=central?extrai:0
      const prox=(perto&&detalhe>0)||(linha&&Math.abs(c-35)<=7)||isolado
      por(prox?'Pixel':'Distante',x,y,z,-valor*PI/2+(central?inclina:0),k,
          central?foco:0,central?livre:0,1,1,central?dobra:0)
      if(prox||faixa>0)por('Eixo',x,y+(central?separa:0),z,0,k,0,0,1,1,central?dobra:0)
    }
  }
}

function carro({x,abertura=0,soUm=false,mostrarChassi=true,soMotor=false,corpo=true,seleciona=0,
                pulsos=()=>0,afasta=0,pulso=0,mola=0,base=1,rodar=0}){
  if(mostrarChassi&&!soUm){
    por('Carro',x,Y(5),-afasta,0,base)
    por('Polia',x+35,Y(5)-88,-110-afasta,0,base,0,0,1,1,0,x/9.2+rodar)
  }
  if(soMotor)return
  for(let r=1;r<=9;r++){
    if(soUm&&r!==4)continue
    const s=pulsos(r)||(r===4?pulso:0),y=Y(r)*(1+abertura*.24)
    const pot=(r===4?1:1-.67*seleciona)*base
    const {ang,pivo,pino,mola:origem,comprimento}=conjunto(x,s)
    const a=-aberto-afasta,z=a-nivelPino-abertura*14
    if(corpo)por('Suporte',pivo,y,a,0,pot)
    por('Braco',pivo,y,a,ang,pot)
    por('Pivo',pivo,y,a,0,pot)
    por('Bobina',pivo+eixoBobina,y,z,0,pot,s)
    por('Pino',pino,y,z,0,pot,Math.max(s,r===4?seleciona:0))
    por('Mola',origem,y,z,0,pot,r===4?mola:0,0,1,comprimento/8)
  }
}
export function projetar(x,y,z){
  const v=pos.set(x,y,z).project(cam)
  return [(v.x+1)*W/2,(1-v.y)*H/2]
}
export function filmar({alvo=centro,largura=160,x=504,y=708,ang=0,alto=.1,roll=0,
     lente=2,painel={},carreta=null,sombra=true}){
  for(const m of mundo.children)m.count=0
  if(painel)matriz(painel)
  if(carreta)carro(carreta)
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
