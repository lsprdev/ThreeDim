const fs=require('fs'),world=require('../mundo.cjs'),frame=world.documentary()
const timeline=JSON.parse(fs.readFileSync('montagem.json')).shots
const [width,height,first,last,mode]=process.argv.slice(2)
const w=+width,h=+height,out=process.stdout
const read=p=>fs.readFileSync(p,'utf8')
const int=n=>out.write(Buffer.from(new Int32Array([n]).buffer))
const send=b=>{int(b.length);return out.write(b)}
int(w);int(h)
const original=read('../scene.frag')
const mask=original.slice(original.indexOf(' if(k>=17.'),original.indexOf(' rgb+=ice*.038')).replace('k>=17.', 'k>=17.&&k<=20.')
for(const s of [read('../scene.vert'),read('luz.frag').replace('// MASK',mask),read('../lens.vert'),read('lente.frag')])send(Buffer.from(s))
int(world.meshes.length)
for(const a of world.meshes)send(Buffer.from(a.buffer))
async function run(){
 for(const shot of timeline){
  if(shot.id < +first || shot.id > +last)continue
  const n=shot.end-shot.start
  const times=mode==='sample'?[.52]:mode==='edges'?[.04,.5,.96]:Array.from({length:n},(_,i)=>i/(n-1))
  for(const u of times){
   const t=(shot.start+u*(n-1))/24
   const {plan,list,eye,focus}=frame(shot,t,u)
   const a=[...world.camera.matrixWorldInverse.elements,...world.camera.projectionMatrix.elements,...eye,t,plan,w,h,focus]
   if(!a.every(Number.isFinite)||!list.every(l=>l.every(Number.isFinite)))throw Error('Invalid transform '+shot.key)
   int(1);out.write(Buffer.from(new Float32Array(a).buffer))
   for(const l of list)if(!send(Buffer.from(new Float32Array(l).buffer)))await new Promise(r=>out.once('drain',r))
  }
  console.error(shot.key,shot.id, times.length)
 }
}
run()
