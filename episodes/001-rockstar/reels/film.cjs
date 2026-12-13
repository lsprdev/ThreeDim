const fs=require('fs'),src=process.env.SRC,F=require(src+'/mundo.cjs'),doc=F.documentary(),T=require(src+'/vendor/three.js')
const plan=require('./planos.json'),[w,n,quick]=process.argv.slice(2).map(Number),h=w*16/9,stream=process.stdout
const num=n=>stream.write(Buffer.from(new Int32Array([n]).buffer))
function send(b){num(b.length);return stream.write(b)}
const get=p=>fs.readFileSync(src+'/'+p,'utf8')
num(w);num(h)
const mask=get('scene.frag').split(' if(k>=17.')[1].split(' rgb+=ice*.038')[0]
const hall=n===3
for(let str of [get('scene.vert'),hall?get('filme/luz.frag').replace('// MASK',' if(k>=17.&&k<=20.'+mask):get('scene.frag'),get('lens.vert'),hall?get('filme/lente.frag').replace('.5625,1.','1.7778,1.'):get('lens.frag').replace('225.-a*64.','105.-a*23.')])send(Buffer.from(str))
num(F.meshes.length)
for(let a of F.meshes)send(Buffer.from(a.buffer))
const [start,end,ta,tb,a,b,c,d,fov]=plan[n],count=end-start
async function run(){
 for(let i of quick?[1,Math.floor(count*.5),count-2]:Array.from({length:count},(_,j)=>j)){
 const u=i/(count-1),s=u*.68+.32*u*u*(3-2*u),t=ta+(tb-ta)*u
 const {plan:id,list}=hall?doc({key:'hall',id:32},t,(t-170)/(166/24)):F.frame(t)
 const mix=(a,b)=>new T.Vector3(...a).lerp(new T.Vector3(...b),s)
 const eye=mix(a,b),aim=mix(c,d)
 const cam=F.camera;cam.aspect=w/h;cam.fov=fov;cam.position.copy(eye);cam.lookAt(aim);cam.updateProjectionMatrix();cam.updateMatrixWorld(true)
 const frame=[...cam.matrixWorldInverse.elements,...cam.projectionMatrix.elements,...eye.toArray(),t,id,w,h,eye.distanceTo(aim)]
 num(1);stream.write(Buffer.from(new Float32Array(frame).buffer))
 for(let l of list)if(!send(Buffer.from(new Float32Array(l).buffer)))await new Promise(r=>stream.once('drain',r))
 }
}
run()
