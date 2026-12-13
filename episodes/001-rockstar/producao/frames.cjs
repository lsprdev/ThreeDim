const fs=require('fs'),F=require('./mundo.cjs')
const [w,h,...args]=process.argv.slice(2).map(Number),stream=process.stdout
const num=n=>stream.write(Buffer.from(new Int32Array([n]).buffer))
function send(b){num(b.length);return stream.write(b)}
num(w);num(h)
for(let file of ['scene.vert','scene.frag','lens.vert','lens.frag'])send(fs.readFileSync(file))
num(F.meshes.length)
for(let a of F.meshes)send(Buffer.from(a.buffer))
async function run(){
 const times=args.length?args:Array.from({length:840},(_,i)=>i/24)
 for(let t of times){
 const {plan,list,eye,focus}=F.frame(t)
 const a=[...F.camera.matrixWorldInverse.elements,...F.camera.projectionMatrix.elements,...eye,t,plan,w,h,focus]
 if(!a.every(Number.isFinite)||!list.every(l=>l.every(Number.isFinite)))throw Error('NaN')
 num(1);stream.write(Buffer.from(new Float32Array(a).buffer))
 for(let l of list)if(!send(Buffer.from(new Float32Array(l).buffer)))await new Promise(r=>stream.once('drain',r))
 }
}
run()
