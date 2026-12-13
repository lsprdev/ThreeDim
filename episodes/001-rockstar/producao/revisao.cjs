// Build static GLBs, offline previews and browser data from the same poses.
const fs=require('node:fs'),path=require('node:path')
const model=require('./mundo.cjs'), viewFor=require('../assets/camera.js')
const dir=path.resolve(__dirname,'../assets')
const defs=[
 ['person','Manequim','Personagem',25.85,66,11,1.32,'Máscara inspirada no Anonymous, capuz, postura e mãos.'],
 ['hotel','Fachada do hotel','Cenário',1.19,-17,8,1.17,'Volume da fachada, marquise e janelas.'],
 ['room','Quarto','Cenário',8.54,12,33,1.54,'Vista em corte, sem a parede da janela, o teto e o personagem.'],
 ['sign','Letreiro','Fachada',1.53,46,4,1.30,'Letras em relevo e iluminação vermelha.'],
 ['bed','Cama','Quarto',7.68,59,23,1.31,'Cabeceira, travesseiros e dobras da colcha.'],
 ['lamp','Abajur','Quarto',8.36,7,13,1.24,'Cúpula acesa, haste e base metálica.'],
 ['desk','Bancada','Quarto',16.21,-55,17,1.35,'Móvel, cabos, tela e objetos sobre a mesa.'],
 ['tv','Televisão','Eletrônicos',28.09,-113,10,1.35,'Tela com as 90 miniaturas abstratas e os dois pés.'],
 ['phone','Celular','Eletrônicos',18.95,-32,11,1.28,'Tela, moldura e módulo de câmeras na parte traseira.'],
 ['stick','Dispositivo HDMI','Eletrônicos',21.04,-45,27,1.33,'Conector, indicador e ranhuras da caixa.'],
 ['remote','Controle remoto','Eletrônicos',16.92,-29,49,1.38,'Teclas e perfil do controle sobre a mesa.'],
 ['laptop','Notebook lacrado','Evidências',11.73,-47,40,1.25,'Tampa, fita de lacre e etiqueta de evidência.']
]
const assets=defs.map(([key,label,category,t,yaw,tilt,pad,tip],i)=>{
 const list=model.asset(key,t),lo=[Infinity,Infinity,Infinity],hi=lo.map(x=>-x)
 let count=0
 list.forEach((a,j)=>{
  let g=model.meshes[j]
  for(let k=0;k<a.length;k+=16){
   count++
   for(let l=0;l<g.length;l+=6)for(let r=0;r<3;r++){
    let value=a[k+r]*g[l]+a[k+4+r]*g[l+1]+a[k+8+r]*g[l+2]+a[k+4*r+3]
    lo[r]=Math.min(lo[r],value);hi[r]=Math.max(hi[r],value)
   }
  }
 })
 const center=lo.map((x,i)=>(x+hi[i])/2),size=lo.map((x,i)=>hi[i]-x),radius=Math.hypot(...size)*.5
 const frame=pad*.5*Math.max(size[1],Math.hypot(size[0],size[2])/1.72)
 const item={key,id:String(i+1).padStart(2,'0'),label,category,t,yaw,tilt,tip,center,size,radius,frame,count,list}
 if(key==='person'){
  // Pivot close to the middle of the hood. The orbit follows the head pose.
  const face=list.find(a=>a[15]===17)
  const pivot=[0,1,2].map(k=>face[k*4+3]+.085*face[k+8]+.013*face[k+4])
  item.portrait={center:pivot,radius:.61,frame:.297,yaw:76,tilt:1}
 }
 return item
})
function glb(item){
 const gltf={asset:{version:'2.0',generator:'Three.js / The Rockstar Hacker'},scene:0,scenes:[{name:item.label,nodes:[]}],nodes:[],meshes:[],materials:[],accessors:[],bufferViews:[],buffers:[{}]}
 const data=[],cache=new Map();let offset=0
 item.list.forEach((a,j)=>{
  if(!a.length)return
  let g=model.meshes[j],buf=Buffer.from(g.buffer),min=[Infinity,Infinity,Infinity],max=min.map(x=>-x)
  for(let i=0;i<g.length;i+=6)for(let k=0;k<3;k++){min[k]=Math.min(min[k],g[i+k]);max[k]=Math.max(max[k],g[i+k])}
  const view=gltf.bufferViews.push({buffer:0,byteOffset:offset,byteLength:buf.length,byteStride:24,target:34962})-1
  data.push(buf);offset+=buf.length
  const accessor={bufferView:view,componentType:5126,count:g.length/6,type:'VEC3'}
  const attr={POSITION:gltf.accessors.push({...accessor,byteOffset:0,min,max})-1,NORMAL:gltf.accessors.push({...accessor,byteOffset:12})-1}
  // Keep the cheek tint in external viewers, which don't run the film shader.
  if(a[15]===17){
   const blush=Buffer.alloc(accessor.count*4,255)
   for(let i=0;i<accessor.count;i++){
    const x=(Math.abs(g[i*6])/.132-.68)/.194,y=(g[i*6+1]/.159+.088)/.15
    const tint=1-.62*.66*Math.exp(-x*x-y*y)
    blush[4*i+1]=blush[4*i+2]=Math.round(255*Math.pow(tint,2.2))
   }
   const bv=gltf.bufferViews.push({buffer:0,byteOffset:offset,byteLength:blush.length,target:34962})-1
   attr.COLOR_0=gltf.accessors.push({bufferView:bv,componentType:5121,normalized:true,count:accessor.count,type:'VEC4'})-1
   data.push(blush);offset+=blush.length
  }
  for(let k=0;k<a.length;k+=16){
   let id=j+'/'+a.slice(k+12,k+16).join(',')
   if(!cache.has(id)){
    const color=a.slice(k+12,k+15).map(v=>Math.pow(v,2.2)),m=a[k+15]
    const material=gltf.materials.push({doubleSided:true,pbrMetallicRoughness:{baseColorFactor:[...color,1],metallicFactor:m===1?.42:0,roughnessFactor:m===1?.33:m===17?.48:.76},emissiveFactor:[3,5,7,8].includes(m)?color:[0,0,0]})-1
    cache.set(id,gltf.meshes.push({primitives:[{attributes:attr,material}]})-1)
   }
   const matrix=[...a.slice(k,k+3),0,...a.slice(k+4,k+7),0,...a.slice(k+8,k+11),0,...item.center.map((c,i)=>a[k+4*i+3]-c),1]
   gltf.scenes[0].nodes.push(gltf.nodes.push({mesh:cache.get(id),matrix})-1)
  }
 })
 gltf.buffers[0].byteLength=offset
 const json=Buffer.from(JSON.stringify(gltf)),padding=Buffer.alloc((4-json.length%4)%4,32)
 const length=json.length+padding.length
 function uint(...a){return Buffer.from(new Uint32Array(a).buffer)}
 fs.writeFileSync(path.join(dir,'glb',item.key+'.glb'),Buffer.concat([uint(0x46546c67,2,28+length+offset,length,0x4e4f534a),json,padding,uint(offset,0x004e4942),...data]))
}
const get=name=>fs.readFileSync(path.join(__dirname,name),'utf8')
const vert=get('scene.vert'),frag=get('scene.frag').replace(' color=vec4(rgb,1.);',get('estudio.glsl'))
const post=get('revisao.frag')
const geometry=model.meshes.map(m=>Buffer.from(m.buffer))
if(process.argv.includes('--build')){
 assets.forEach(glb)
 const pack=data=>Buffer.from(data.buffer).toString('base64')
 fs.writeFileSync(path.join(dir,'dados.js'),'const galeria='+JSON.stringify({
  assets:assets.map(obj=>({...obj,list:obj.list.map(a=>pack(new Float32Array(a)))})),
  geom:model.meshes.map(pack),vert,frag,post,quad:get('lens.vert')
 })+';\n')
 console.table(assets.map(({key,size,frame,count})=>({key,size:size.map(n=>n.toFixed(2)).join(' × '),frame,count})))
}else{
 const W=+process.argv[2],H=+process.argv[3]
 const num=n=>process.stdout.write(Buffer.from(new Uint32Array([n]).buffer))
 const packet=b=>{num(b.length);process.stdout.write(b)}
 num(W);num(H)
 for(const s of [vert,frag,get('lens.vert'),post])packet(Buffer.from(s))
 num(geometry.length);geometry.forEach(packet)
 const subject=assets.find(item=>item.portrait)
 const views=process.argv.includes('--portrait')?[{...subject,...subject.portrait}]:assets
 for(const item of views){
  const {eye,view,projection}=viewFor(item,item.yaw,item.tilt,1,W,H)
  num(1);process.stdout.write(Buffer.from(new Float32Array([...view,...projection,...eye,item.t,0,W,H,item.radius]).buffer))
  item.list.forEach(b=>packet(Buffer.from(new Float32Array(b).buffer)))
 }
}
