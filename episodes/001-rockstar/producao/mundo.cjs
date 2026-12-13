// World units are metres. Lens is vertical fov. +Z faces the street.
const T=require('./vendor/three.js')
const {sin,cos,PI,min,max,abs,sqrt,pow}=Math,tau=2*PI
const mix=(a,b,f)=>a+(b-a)*f, clamp=a=>max(0,min(1,a)),smooth=f=>clamp(f)**2*(3-2*clamp(f))
const v=a=>new T.Vector3(...a), lerp=(a,b,f)=>v(a).lerp(v(b),f).toArray()
let seed=8
const rand=()=> (seed=seed*16807%2147483647)/2147483647
const meshes=[],names={}
function add(name,g){
 if(g.index)g=g.toNonIndexed()
 const p=g.attributes.position.array,n=g.attributes.normal.array
 const data=new Float32Array(p.length*2)
 for(let j=0;j<p.length;j+=3){data.set(p.subarray(j,j+3),2*j);data.set(n.subarray(j,j+3),2*j+3)}
 names[name]=meshes.length;meshes.push(data)
}
add('box',new T.BoxBufferGeometry(2,2,2))
add('sphere',new T.SphereBufferGeometry(1,32,24))
add('dot',new T.SphereBufferGeometry(1,10,8))
add('rod',new T.CylinderBufferGeometry(1,1,2,14))
add('shade',new T.CylinderBufferGeometry(.64,1,2,36))
function param(name,n,m,sample){
 let p=[],ix=[]
 for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){
  p.push(...sample(i/n,j/m))
  let k=i+j*(n+1)
  if(j&&i)ix.push(k-n-2,k-n-1,k,k-n-2,k,k-1)
 }
 let g=new T.BufferGeometry();g.addAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(ix);g.computeVertexNormals()
 add(name,g)
}
// Rounded edge furniture, devices, bedding
for(let [name,b] of [['pillow',.46],['soft',.19],['device',.10],['case',.04]]){
 let g=new T.BoxBufferGeometry(2,2,2,8,8,8),p=g.attributes.position,n=g.attributes.normal
 for(let j=0;j<p.count;j++){
 let x=new T.Vector3().fromBufferAttribute(p,j)
 x.toArray().forEach((f,i)=>x.setComponent(i,Math.sign(f)*(1-b*(1-abs(f))*1.3)))
 let inside=x.clone().clampScalar(b-1,1-b),dir=x.sub(inside).normalize()
 n.setXYZ(j,dir.x,dir.y,dir.z)
 inside.addScaledVector(dir,b);p.setXYZ(j,inside.x,inside.y,inside.z)
 }
 add(name,g)
}
function profile(name,arr,fn=(x,y,z)=>[x,y,z],n=44,m=44){
 const path=new T.CatmullRomCurve3(arr.map(v),false,'catmullrom',.38)
 param(name,n,m,(u,f)=>{
 let a=u*tau,{x:w,y,z:r}=path.getPoint(f)
 return fn(w*cos(a),y,r*sin(a),a,f)
 })
}
profile('sweat',[[.24,-.08,.16],[.278,.025,.206],[.255,.17,.17],[.28,.354,.166],[.295,.444,.154],[.194,.52,.132],[.076,.556,.068]],(x,y,z,a,f)=>{
 let r=.007*sin(a*9+f*7)+.013*sin(y*56+x*12+cos(5*a))*(1-f)+.006*sin(3*a+f*3)
 return [x+r*cos(a),y+.006*cos(a*6),z+r*sin(a)+.064*f*f]
})
for(let [name,k] of [['sleeve',.084],['pants',.044]])profile(name,[[.2,-1,.2],[.86,-.94,.86],[1,-.68,1],[.9,.31,.9],[.76,.85,.76],[.55,1,.54]],(x,y,z,a,f)=>{
 let r=k*(sin(6*a+5*f)*.52+cos(y*21+sin(2*a)*2.5)+.53*sin(y*33+cos(a)))
 return [x*(1+r),y,z*(1+r)]
},26,42)
param('curtain',56,20,(u,f)=>[u*2-1,f*2-1,.06*sin(u*32+f*.7)+.027*cos(66*u-f)])
param('quilt',70,65,(u,f)=>[u*2-1,.012*cos(35*u+12*f)+.007*sin(26*f+6*sin(u*9))-.165*pow(abs(f*2-1),16)-.068*pow(u,20),f*2-1])
let root=new T.Matrix4(),list
// Section tags are only used to isolate the production meshes for asset review.
let part, filter=null
function section(key){part=key}
const Q=(rot=[])=>rot instanceof T.Quaternion?rot:new T.Quaternion().setFromEuler(new T.Euler(...rot))
function matrix(p,r,s){return new T.Matrix4().compose(v(p),Q(r),v(s)).premultiply(root)}
function group(p,r,fn,s=[1,1,1]){let old=root;root=matrix(p,r,s);fn();root=old}
function obj(name,p,s,c,k=0,r=[]){
 if(filter && !filter(part,p,s))return
 let m=matrix(p,r,s).elements
 list[names[name]].push(m[0],m[1],m[2],m[12],m[4],m[5],m[6],m[13],m[8],m[9],m[10],m[14],(c>>16)/255,((c>>8)&255)/255,(c&255)/255,k)
}
const box=(...a)=>obj('box',...a),ball=(...a)=>obj('sphere',...a),soft=(...a)=>obj('soft',...a),dot=(p,s,c,k)=>obj('dot',p,[s,s,s],c,k)
function link(a,b,w,c,k=0,name='rod',d=w){
 let y=v(b).sub(v(a)),q=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),y.clone().normalize())
 obj(name,lerp(a,b,.5),[w,y.length()*.5,d],c,k,q)
}
function cord(points,w,c,k=0,n=23){
 let curve=new T.CatmullRomCurve3(points.map(v)),last=points[0]
 for(let i=1;i<=n;i++){let next=curve.getPoint(i/n).toArray();link(last,next,w,c,k);last=next}
}
const black=0x11151e,steel=0x495368,white=0xdfebfa,red=0xed2225,cloth=0x202331,ink=0x0e1018,grey=0x686879,oak=0x654a3c,blue=0x5bcaff,sides=[-1,1]
const drape=2,metal=1,emit=3,wood=4,screen=5
function phone(){
 obj('device',[0,0,0],[.04,.080,.0055],steel,1)
 obj('device',[0,0,.004],[.0385,.079,.003],black,1)
 obj('device',[0,0,.0072],[.036,.075,.0008],blue,8)
 box([0,.073,.0084],[.013,.002,.001],black)
 obj('device',[0,0,-.006],[.0385,.078,.001],0x111923,1)
 soft([.019,.058,-.009],[.015,.017,.002],steel,1)
 for(let k of sides)ball([.018,.058+.007*k,-.011],[.006,.006,.002],ink,1)
}
const drawMask=require('./mascara.cjs')({param,obj,ball})
const skin=0xdbe5ed
function person(t){
 let lift=smooth((t-15.25)/3.36)*(1-smooth((t-20)/2.8))
 let lean=.174+.048*sin(t*1.4)+.044*lift-.081*smooth((t-22.6)/2.8)
 const h=.49+.075*sin(t*.81)-.34*smooth((t-22)/2.4)+.15*lift
 group([-.718,.571,-.47],[0,PI/2,0],()=>{
  for(let i of sides){
   let hip=[.147*i,.028,-.13],knee=[.203*i,-.078,.431],heel=[.205*i,-.474,.331]
   link(hip,knee,.134,grey,2,'pants',.119)
   ball(knee,[.112,.115,.105],grey,2)
   link(knee,heel,.099,grey,2,'pants')
   soft([i*.205,-.511,.411],[.1,.061,.165],ink,2)
   soft([i*.205,-.559,.416],[.105,.021,.174],steel,2)
  }
  group([0,.022,-.095],[lean,0,0],()=>{
   obj('sweat',[0,0,0],[1,1,1],cloth,2)
   ball([0,.53,.084],[.196,.087,.18],ink,2)
   if(t<18||t>=19.95)group([0,.694+.005*sin(t*2),.142],[h-lean,-.172+.144*sin(.9*t)+.25*smooth((t-23)/2),-.042*sin(t)],()=>{
    drawMask()
   })
   for(let i of sides){
    cord([[i*.103,.556,.19],[i*.081,.43,.22],[i*.079,.319+i*.027,.242]],.0048,grey,2,9)
    link([i*.079,.319+i*.027,.242],[i*.079,.285+i*.027,.24],.005,steel,1)
   }
   link([0,.03,.189],[0,.33,.23],.004,black,1)
  })
  let pos=[-.067,.156+.182*lift+.013*sin(t*3),.568+.04*lift]
  group(pos,[-.42+.12*lift,PI+.16,-.063],phone)
  for(let i of sides){
   let a=[i*.256,.429,.037+lean*.48],b=[i*.282,.098+.077*lift,.368],c=[pos[0]+i*.085,pos[1]-.072,pos[2]-.052]
   ball(a,[.113,.115,.115],cloth,2)
   link(a,b,.105,cloth,2,'sleeve')
   ball(b,[.09,.09,.097],cloth,2)
   link(b,c,.089,cloth,2,'sleeve')
   link(lerp(b,c,.78),c,.067,black,2)
   group(c,[0,-i*.4,0],()=>{
    ball([0,.02,.032],[.034,.038,.065],skin,9)
    for(let j=0;j<4;j++){
     let p=[-i*.008,.011+j*.014,.059],q=[-i*.034,.018+j*.014,.093-.003*j]
     link(p,q,.009,skin,9);dot(q,.009,skin,9)
     link(q,[-i*.051,q[1]+.004,q[2]-.004],.007,skin,9)
    }
    let tip=[-i*.048,.073+.013*sin(4*t+i),.028]
    link([0,.032,.002],tip,.013,skin,9);dot(tip,.013,skin,9)
   })
  }
 })
}
function room(t,occupied=true){
 section('shell')
 // walls
 box([0,-.055,0],[2.9,.055,3.1],0x4b3b41,2)
 box([0,3,0],[2.88,.05,3.1],0xb6a899)
 box([0,1.48,-3.06],[2.9,1.5,.05],0x93847b,13)
 for(let i of sides){
  box([i*2.9,1.48,0],[.05,1.5,3.08],i<0?0x695957:0x9a8880,13)
  box([i*2.815,.068,0],[.04,.068,3],oak,4)
  box([i*2.808,2.83,0],[.056,.03,3],steel)
  box([i*2.118,1.5,2.74],[.73,1.5,.08],0xa49e9a)
  obj('curtain',[i*1.47,1.47,2.52],[.44,1.42,1],0x413745,2)
 }
 box([0,.38,2.73],[1.5,.38,.08],0x817475)
 box([0,2.74,2.73],[1.5,.273,.08],0x817475)
 box([0,.76,2.68],[1.45,.033,.17],white)
 for(let j=0;j<30;j++)box([j*.067-.94,.388,2.535],[.031,.271,.042],0xb4b9c0)
 if(t>10)box([0,1.478,2.93],[1.65,1.33,.008],0x17243c,14)
 box([.91,1.098,-2.982],[.56,1.098,.038],black)
 box([.91,1.065,-2.933],[.495,1.065,.021],oak,4)
 box([.91,.021,-2.899],[.514,.015,.006],0xff6338,emit)
 box([.42,1.081,-2.893],[.006,1.056,.004],0xd05a28,emit)
 box([1.305,1.042,-2.869],[.041,.114,.027],steel,1)
 link([1.32,1.031,-2.824],[1.19,1.031,-2.824],.017,steel,1)
 box([.91,1.55,-2.909],[.108,.154,.005],0xa89e8b)
 for(let i=0;i<6;i++)box([.91,1.65-.031*i,-2.899],[.083,.004,.006],steel)
 section('wardrobe')
 // wardrobe, headboard & artwork
 box([-2.118,1.25,-2.65],[.663,1.25,.342],oak,4)
 for(let i of sides){
 box([-2.118+i*.317,1.25,-2.285],[.303,1.17,.027],0x63483e,4)
 link([-2.118+i*.072,1,-2.237],[-2.118+i*.072,1.43,-2.237],.014,steel,1)
 }
 section('bed')
 box([-2.74,.843,-.47],[.083,.602,1.704],oak,4)
 for(let j=-3;j<=3;j++)soft([-2.63,.965,-.47+j*.435],[.079,.394,.207],0x63494a,2)
 section('picture')
 box([-2.77,2.06,-.47],[.033,.394,.854],black)
 box([-2.723,2.06,-.47],[.015,.35,.801],0x8c959d,15)
 section('bed')
 soft([-1.648,.201,-.47],[1.09,.17,1.022],0x372334,2)
 soft([-1.648,.421,-.47],[1.09,.133,1.019],0xa7abac,2)
 obj('quilt',[-1.615,.555,-.47],[1.088,1,1.073],0xbdc6d6,2)
 obj('quilt',[-.988,.59,-.47],[.45,1,1.083],0x552b37,2)
 for(let i of sides){
 section('bed')
  obj('pillow',[-2.327,.709,-.47+i*.462],[.344,.119,.436],0xe6ded5,2,[.02,.055*i,.255])
 section('nightstand')
  box([-2.372,.246,-.47+i*1.396],[.32,.24,.288],oak,4)
  box([-2.372,.496,-.47+i*1.396],[.349,.024,.316],oak,4)
 section('lamp')
  obj('rod',[-2.357,.539,-.47+i*1.396],[.138,.021,.138],black,1)
  obj('rod',[-2.357,.765,-.47+i*1.396],[.019,.206,.019],steel,1)
  obj('shade',[-2.357,1.018,-.47+i*1.396],[.189,.153,.189],i<0?0xff8050:0x6b5350,i<0?3:2)
 }
 section('desk')
 // desk
 box([2.473,.716,-.45],[.379,.037,1.81],0x704f3e,4)
 for(let i of sides)box([2.476,.336,-.45+i*1.69],[.342,.35,.04],oak,4)
 section('tv')
 box([2.648,1.427,-.453],[.054,.496,.845],black,1)
 box([2.59,1.427,-.453],[.015,.456,.809],blue,5)
 dot([2.586,.946,.258],.005,red,3)
 for(let i of sides)link([2.648,.932,-.45+.535*i],[2.48,.757,-.45+.66*i],.016,ink,1)
 section('cable')
 cord([[2.69,1.04,-.386],[2.65,.799,-.42],[2.612,.77,-.29],[2.262,.767,-.079]],.007,ink)
 section('stick')
 group([2.274,.769,-.07],[0,-.28,0],()=>{
  obj('device',[0,0,0],[.056,.0095,.021],black,1)
  box([-.064,0,0],[.009,.004,.008],0xb4aba1,1)
  box([-.074,0,0],[.001,.002,.006],black)
  box([-.037,.01,0],[.003,.0009,.0014],0xff5821,3)
  for(let j=0;j<5;j++)box([.029+j*.004,.0099,0],[.00078,.0004,.009],0x3a363a,1)
 })
 section('remote')
 group([2.314,.769,.122],[0,.069,0],()=>{
  soft([0,0,0],[.116,.013,.026],black)
  for(let j=0;j<9;j++)for(let k=-1;k<=1;k++)box([-.089+j*.021,.014,.014*k],[.007,.002,.005],j===0?0x953536:steel)
 })
 section('desk')
 obj('shade',[2.38,.833,-1.375],[.057,.081,.057],white)
 for(let j=0;j<4;j++)box([2.36,.759+j*.007,-1.744],[.111,.003,.164],0xc1ad96,0,[0,.051*j,0])
 section('person')
 if(occupied)person(t)
}
function hotel(t){
 section('pavement')
 // Deep masonry, a row of sash windows, eaves and wet pavement.
 box([0,-3.424,5.7],[60,.06,19],0x343742,11)
 box([0,-3.325,3.84],[18,.05,1.678],0x606674,11)
 box([0,-3.291,5.5],[18,.063,.05],0x79746f)
 section('hotel')
 for(let k=-1;k<=1;k++){
  const y=1.605+k*3.295
  for(let i=-4;i<=4;i++){
   let x=i*3.57
   box([x+1.784,y,2.765],[.465,1.648,.154],0x855047,6)
   for(let sign of sides){
    box([x,y+1.237*sign,2.765],[1.324,.412,.154],0x855047,6)
    box([x,y+.865*sign,2.942],[1.432,.061,.148],0xb1a8a4)
    box([x+1.317*sign,y,2.869],[.065,.805,.082],0xc1bebe)
    box([x+1.041*sign,y,2.863],[.026,.78,.089],0x394857,1)
    box([x,y+.794*sign,2.88],[1.267,.034,.080],0x989a9d)
   }
   if(k||i){
    let shade=rand()
    box([x,y,2.822],[1.31,.804,.017],shade<.28?0xffb471:shade<.42?0x6c9dcc:0x101e38,7)
    box([x,y,2.857],[.045,.81,.07],0x1a2031)
   }
  }
  box([0,y+1.52,2.8],[15,.079,.26],0x767b83)
 }
 for(let i of [-3,2,4,-1])obj('rod',[i*3.57+1.62,1.63,3.002],[.058,5.1,.058],steel,1)
 box([0,6.614,2.17],[15,.238,1.16],0x1c2031)
 box([0,6.574,3.342],[15,.012,.021],0xe3432c,3)
 for(let i of [-8,-3,2,11])box([i,6.96,1.78],[.42,.83,.311],0x533534,6)
 // entrance with red marquee
 box([-3.57,-1.844,3.074],[1.351,1.46,.135],black)
 for(let i of sides){
  box([-3.57+i*.574,-1.927,3.225],[.526,1.329,.04],0xdf8044,7)
  box([-3.57+i*.123,-1.9,3.27],[.018,.371,.041],steel,1)
 }
 box([-3.57,-.29,3.811],[1.76,.16,1.212],black)
 box([-3.57,-.23,5.033],[1.77,.033,.014],0xff2924,3)
 box([-3.57,-.31,5.033],[1.77,.011,.014],0xec3128,3)
 section('sign')
 // hand-built vertical sign
 group([-5.157,2.571,3.49],[0,.39,0],()=>{
 box([0,0,0],[.485,2.14,.083],0x2c1922,1)
 for(let i of sides)box([i*.412,0,.093],[.012,2.09,.017],0xff1127,3)
 const bitmap=['101101111101101','111101101101111','111010010010010','111100111100111','100100100100111']
 bitmap.forEach((a,j)=>[...a].forEach((q,l)=>{if(q==='1')box([((l%3)-1)*.158,1.636-j*.82-Math.floor(l/3)*.123+.246,.109],[.085,.064,.022],0xff3436,3)}))
 })
 section('street')
 for(let x of [4.6,-8.74]){
 obj('rod',[x,-1.05,5.254],[.05,2.36,.05],ink,1)
 link([x,1.29,5.254],[x+.47,1.605,5.37],.046,ink)
 soft([x+.47,1.558,5.37],[.284,.046,.123],0xd2eaff,3)
 }
 for(let i=-3;i<4;i++)box([i*3,-3.362,7.79],[.756,.002,.04],0xad9e86)
}
function exhibit(){
 box([0,-.03,0],[2,.03,2],0x616774,1)
 section('laptop')
 group([0,.005,0],[0,-.31,0],()=>{
  obj('case',[0,.01,0],[.204,.009,.138],0x414655,1)
  obj('case',[0,.022,0],[.204,.004,.138],0x292b33,1)
  box([-.115,.0268,0],[.023,.001,.139],0xc23725,10)
  box([.122,.027,.073],[.065,.0009,.037],white)
  for(let j=0;j<36;j++)box([.069+.003*j,.028,.085],[.0003+rand()*.001,.00023,.012],black)
  for(let j=0;j<5;j++)box([.11,.028,.046+j*.005],[.041,.0001,.001],black)
  for(let i of sides)box([-.115,.014,i*.138],[.023,.013,.001],0x851912)
 })
 section('documents')
 for(let j=0;j<9;j++)box([-.33,.0018*j,.186],[.08,.0008,.119],0x8f9397,0,[0,.05*j,0])
 for(let i=0;i<2;i++)box([.279,.004+i*.045,-.103+i*.023],[.05,.004,.034],0xffc236,i?16:0,[1.03*i,.2,0])
 for(let x of [-.33,.37])cord([[x,.004,-.01],[x-.012,.015,-.18],[x+.12,.02,-.35]],.006,ink)
}
const camera=new T.PerspectiveCamera(40,16/9,.012,80)
function frame(t){
 seed=3;list=meshes.map(()=>[])
 let eye,aim,fov,plan
 function shot(id,a,b,p,q,c,d,f){
  let u=clamp((t-a)/(b-a));plan=id;fov=f;eye=lerp(p,q,u*.55+smooth(u)*.45);aim=lerp(c,d,smooth(u))
 }
 if(t<10){
  if(t<7.85)hotel(t)
  room(t)
  if(t<4.8)shot(1,0,4.8,[-8.42,-1.78,22.96],[-1.47,1.38,10.52],[-1.81,.255,3.13],[0,1.57,2.57],37)
  else shot(2,4.8,10,[.36,1.69,5.89],[.6,1.34,1.12],[-.27,1.37,0],[-.522,1.102,-.39],42)
 }else if(t<14){
  exhibit()
  shot(3,10,14,[-.24,.52,.569],[.118,.413,.469],[.026,0,0],[.008,0,-.017],34)
 }else{
  room(t)
  if(t<18)shot(4,14,18,[-1.54,1.55,.246],[-1.37,1.45,.014],[2.28,1.3,-.46],[2.3,1.28,-.45],31)
  else if(t<19.95)shot(5,18,19.95,[-.443,1.09,-.21],[-.438,1.09,-.301],[-.157,.916,-.414],[-.167,.93,-.415],28)
  else if(t<22)shot(6,19.95,22,[2.069,.9,.078],[2.071,.846,-.041],[2.26,.764,-.072],[2.278,.77,-.072],24)
  else if(t<27)shot(7,22,27,[.683,1.395,.584],[.822,1.341,-.065],[-.54,1.23,-.49],[-.5,1.257,-.47],26)
  else if(t<29.78)shot(8,27,29.78,[.382,1.451,-.425],[1.742,1.429,-.432],[2.575,1.428,-.43],[2.575,1.432,-.4],34)
  else shot(9,29.78,33.3,[-.24,1.15,2.286],[.211,1.21,2.094],[.69,1.144,-.53],[.757,1.21,-.515],48)
 }
 camera.fov=fov;camera.position.fromArray(eye);camera.lookAt(v(aim));camera.updateProjectionMatrix();camera.updateMatrixWorld(true)
 return {plan,list,eye,focus:v(eye).distanceTo(v(aim))}
}
function asset(key,time){
 seed=3;list=meshes.map(()=>[]);part=null
 filter=(section,p,s)=>{
  if(key==='room'){
   if(section==='person')return false
   if(section==='shell' && (p[1]===3 || p[2]>2.4 || p[1]>2.8))return false
   return true
  }
  if(key==='hotel')return section==='hotel'||section==='sign'
  if(key==='desk')return ['desk','cable','tv','stick','remote'].includes(section)
  if(key==='lamp')return section==='lamp'&&p[2]<0
  return section===key
 }
 try {
  if(key==='phone'){filter=null;phone()}
  else if(key==='person') {section('person');person(time)}
  else if(key==='hotel'||key==='sign')hotel(time)
  else if(key==='laptop')exhibit()
  else room(time)
  return list
 } finally {filter=null}
}
// Additional chapters share the meshes of the opening, but have their own
// timeline. Keep the 35-second render and asset inspector independent.
function documentary(){
 const build=require('./filme/cenas.cjs')({T,add,param,profile,group,obj,box,ball,link,cord,soft,room,person,phone,hotel,exhibit,drawMask,rand})
 return (shot,t,u)=>{
  seed=37;list=meshes.map(()=>[]);part=null
  const [eye,aim,fov,roll=0]=build(shot,t,u)
  camera.fov=fov;camera.position.fromArray(eye);camera.lookAt(v(aim))
  camera.rotateZ(roll);camera.updateProjectionMatrix();camera.updateMatrixWorld(true)
  return {plan:shot.id,list,eye,focus:v(eye).distanceTo(v(aim))}
 }
}
module.exports={camera,meshes,frame,asset,documentary}
