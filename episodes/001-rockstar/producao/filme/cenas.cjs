// All coordinates in metres. The rig faces +Z, with the pelvis at the origin.
module.exports=api=>{
 const {T,add,group,obj,box,ball,profile,link,soft,rand,drawMask,cord}=api
 const {sin,cos,PI}=Math, both=[-1,1], black=0x101724, navy=0x24304b, gray=0x677484, white=0xe7f2fc, wood=0x986041, ice=0x65c8ff,red=0xfd2a18, amber=0xffb055
 const dot=(p,s,c,k,r)=>obj('dot',p,s,c,k,r)
 const bar=(a,b,r,c,k)=>link(a,b,r,c,k,'box')
 const ring=(p,r,c,k=3,rot=[0,0,0])=>obj('ring',p,[r,r,r],c,k,rot)
 add('ring',new T.TorusBufferGeometry(1,.016,6,72))
 profile('head',[[0,-.132,0],[.048,-.124,.061],[.083,-.07,.091],[.098,.012,.115],[.085,.099,.1],[.052,.135,.064],[0,.147,0]],(x,y,z)=>[x,y,z-y*.18],22,17)
 profile('blazer',[[.153,-.055,.11],[.19,.04,.122],[.162,.216,.112],[.216,.411,.129],[.186,.471,.108],[.066,.518,.071]],(x,y,z,a,l)=>[x+.003*sin(a*9+l*5),y,z+.003*sin(41*y+a*2)],18,16)
 profile('arm',[[.28,-1,.35],[.95,-.79,.95],[.97,-.34,1],[.79,.63,.78],[.74,.95,.72],[.22,1,.28]],(x,y,z)=>[x,y,z],10,9)
 function actor(t,role='desk',phase=0){
  const formal=role==='suit'||role==='judge',cop=role==='cop',hood=role==='hood',walk=cop||hood,desk=role==='desk'||role==='masked',sit=desk||role==='jury'||role==='judge'
  let wave=t*5.4+phase,beat=sin(t*2+phase)
  const coat=hood||role==='masked'?0x191c27:cop?0x1b3157:formal?0x292734:[0x566981,0x424454,0x3a4e69,0x68403b][phase%4]
  for(const i of both){
   let hip=[i*.093,0,0],knee=[i*.124,sit?-.05:-.411,sit?.408:walk?.065+i*.123*sin(wave):.04],ankle=[i*.123,sit?-.398:-.788+(walk?.084*Math.max(0,i*cos(wave)):0),sit?.365:walk?i*.262*sin(wave):.045*i]
   let col=hood?gray:navy
   link(hip,knee,.105,col,2,'arm');link(knee,ankle,.086,col,2,'arm')
   dot(knee,[.076,.078,.077],col,2)
   dot([ankle[0],ankle[1]-.054,ankle[2]+.05],[.081,.063,.156],black,2)
  }
  group([0,.005*beat,0],[desk?.13+.02*beat:0,walk?.109*sin(wave):.02*beat,0],()=>{
   obj('blazer',[0,0,0],[1,1,1],coat,2)
   if(hood){
    dot([0,.474,0],[.216,.103,.167],black,2)
    for(let i of both)link([i*.091,.51,.16],[i*.081,.29,.143],.005,gray,2)
   }
   link([0,.48,0],[0,.61,.02],.061,white,9)
   group([0,.666,.022],[.104+.08*beat+(hood?.2:0),.16*sin(.86*t+phase),.018*beat],()=>{
    if(hood||role==='masked'){group([0,0,-.04],[],drawMask,[.84,.84,.84]);return}
    obj('head',[0,0,0],[1,1,1],white,9)
    if(desk&&phase%2===0){
     for(let i of both){
      dot([i*.105,.005,-.014],[.023,.059,.053],black,1)
      dot([i*.123,.005,-.014],[.009,.036,.034],ice,7)
     }
     for(let j=0;j<9;j++){
      const at=k=>[.112*cos(k*PI/9),.156*sin(k*PI/9),-.014]
      link(at(j),at(j+1),.014,black,1)
     }
    }
   })
   if(formal||role==='jury'){
    for(let i of both){
     bar([i*.079,.488,.084],[0,.302,.126],.026,white,9)
     bar([i*.112,.465,.087],[0,.213,.126],.026,0x494b58,2)
    }
    bar([0,.453,.128],[0,.29,.137],.022,role==='judge'?white:0x7b1918,2)
   }
   if(cop){
    box([0,.305,.1],[.186,.172,.054],black,2)
    box([0,.31,-.114],[.192,.158,.045],black,2)
    for(let i of both)for(let j=-5;j<=5;j++) box([.031*j,.38,i*.163],[.015,.019,.003],j%2?ice:white,7)
    box([0,.08,0],[.203,.038,.144],black,2)
   }
   for(let i of both){
    let x=i*.204,swing=walk?-i*.175*sin(wave):0
    let shoulder=[x,.409,0],elbow=[x*1.16,.158,.035+.72*swing]
    let wrist=desk?[i*.127,.224+.009*sin(t*12+i*6+phase),.386]:sit?[i*.119,.095,.324]:[i*.233,-.09,.125+1.54*swing]
    dot(shoulder,[.077,.085,.078],coat,2)
    link(shoulder,elbow,.082,coat,2,'arm');link(elbow,wrist,.069,coat,2,'arm')
    dot(elbow,[.061,.06,.067],coat,2)
    dot([wrist[0],wrist[1]-(sit?.016:.059),wrist[2]+(sit?.061:0)],[.048,sit?.03:.082,sit?.086:.038],white,9)
   }
  })
 }
 function screen(x,y,z,w,mode,angle=0){
  group([x,y,z],[0,angle,0],()=>{
   box([0,0,0],[w+.016,.563*w+.017,.021],black,1)
   box([0,0,.021],[w,.563*w,.0014],ice,mode)
   box([w-.021,-w*.562-.008,.022],[.008,.001,.001],red,3)
  })
 }
 function desk(t,phase=0,mode=25,pair=false){
  box([0,.723,0],[.91,.03,.401],0x615558,4)
  for(let i of both)box([i*.85,.36,0],[.028,.36,.364],gray,1)
  for(let i of pair?both:[0]){
   let x=i*.369
   box([x,.763,-.219],[.109,.009,.091],black,1)
   box([x,.91,-.251],[.026,.162,.023],gray,1)
   screen(x,1.084,-.19,.356,i<0?22:mode,-.17*i)
  }
  box([0,.766,.244],[.219,.011,.079],black,1)
  for(let j=0;j<5;j++)for(let i=-7;i<=7;i++)box([i*.027,.779,.195+j*.027],[.012,.004,.012],gray,1)
  obj('rod',[.53,.817,.154],[.046,.064,.046],white,9)
  obj('rod',[.53,.881,.154],[.039,.001,.039],black)
  ring([.58,.821,.154],.032,white,9)
  box([-.466,.762,.18],[.092,.008,.119],white,0,[0,-.28,0])
  group([0,.516,.739],[0,PI,0],()=>actor(t,phase===99?'masked':'desk',phase))
  box([0,.44,.77],[.241,.05,.232],black,2)
  box([0,.704,.969],[.24,.262,.046],navy,2,[.11,0,0])
  link([0,.1,.777],[0,.46,.777],.04,gray,1)
  for(let i=0;i<5;i++)bar([0,.12,.777],[.303*sin(i*1.257),.052,.777+.303*cos(i*1.257)],.026,black,1)
 }
 function skyline(){
  for(let i=-11;i<=11;i++){
   let h=1+rand()*8,x=i*1.53,z=-12-rand()*5
   box([x,h-6,z],[.718,6,.7],navy,1)
   for(let j=0;j<15;j++)box([x,h-.46*j-.215,z+.71],[.585,.039,.012],rand()>.67?amber:0x487aaa,rand()>.85?3:7)
   box([x,h+.025,z],[.043,.043,.043],red,3)
  }
 }
 function office(t){
  skyline()
  for(let i of both) for(let j=0;j<7;j++){
   box([i*1.77,3.76,-8.3+2.41*j],[.016,.013,1.1],ice,7)
   box([i*3.89,3.66,-8.3+2.41*j],[.172,.144,1.19],navy,1)
  }
  box([0,-.056,-1],[9,.053,9],0x313545,27)
  box([0,3.85,-1],[9,.057,9],0x313446,1)
  for(let x=-9;x<=9;x+=1.5)box([x,1.93,-9],[.045,1.94,.065],black,1)
  for(let y of [.56,2.74])box([0,y,-9],[9,.044,.065],black,1)
  for(let i=-2;i<=1;i++){
   let z=i*3.21
   for(let j=-3;j<=3;j++){
    if(j===0||Math.abs(j)>2&&i===1)continue
    let x=j*1.98
    box([x,3.37,z],[.769,.045,.103],ice,3)
    for(let s of both)box([x+s*.71,3.61,z],[.008,.239,.008],gray)
    group([x,0,z],[],()=>desk(t,(i+3)*7+j,j===1?26:25,true))
   }
   for(let s of both){
    box([s*5.036,1.91,z-1.21],[.148,1.91,.164],gray,1)
    box([s*4.993,1.91,z-1.039],[.011,1.77,.007],amber,3)
   }
  }
 }
 function lab(t,mode=24){
  box([0,1.71,-1.92],[4,1.95,.07],gray,6)
  box([0,-.063,0],[4,.062,4],0x815849,4)
  for(let i of both){
   box([1.53*i,1.54,-1.817],[.28,.469,.018],black,1)
   screen(i*1.53,1.542,-1.786,.244,26)
   for(let k=0;k<5;k++)box([i*2.42,k*.52,-1.45],[.561,.025,.42],wood,4)
   for(let k=0;k<48;k++)box([i*2.42+(k%12-6)*.074,.225+Math.floor(k/12)*.52,-1.43],[.036,.142+.08*rand(),.133],rand()<.4?navy:wood)
  }
  box([3.18,1.41,0],[.035,2,3],0x413f52,2)
  for(let i=0;i<16;i++)box([3.117,1.4,.018+i*.124],[.02,1.4,.018],0x986b62,4)
  obj('shade',[-.681,1.17,-.017],[.119,.123,.119],amber,3)
  link([-.681,.755,-.017],[-.681,1.13,-.017],.012,gray,1)
  desk(t,mode===22?99:0,mode)
 }
 function capture(t){
  box([0,-.026,0],[6,.025,6],0x1e2f40,27)
  for(let i=-10;i<=10;i++)for(let j of [0,1])box([j?0:i*.5,0,j?i*.5:0],[j?5:.003,.002,j?.003:5],0x356481,7)
  for(let r of [.8,1.17,2.68])ring([0,.014,0],r,ice,7,[PI/2,0,0])
  for(let j=0;j<20;j++){
   let a=PI*j/10
   box([4*sin(a),1.58,4*cos(a)],[.022,1.58,.022],j%4===0?red:ice,3)
  }
  let w=t*4.35
  group([0,.962+.03*cos(2*w),0],[.13,.079*sin(w),0],()=>{
   dot([0,.655,0],[.108,.139,.118],white,9)
   link([0,0,0],[0,.505,0],.152,navy,2,'arm')
   for(let i of both){
    const ankle=[.105*i,-.861+.117*Math.max(0,i*cos(w)),.36*i*sin(w)]
    for(const p of [[[0,.42,0],[i*.217,.417,0],[.245*i,.18,-.211*i*sin(w)],[.206*i,.035,.164-.31*i*sin(w)]],[[0,0,0],[.1*i,0,0],[.1*i,-.39,.142+.188*i*sin(w)],ankle,[.117*i,ankle[1],ankle[2]+.166]]]){
     p.forEach((a,j)=>{
      if(j) link(p[j-1],a,.054,0x4f6a84,1,'arm')
      dot(a,[.046,.046,.046],j===2?red:ice,3)
     })
    }
   }
  })
 }
 // Relief model of Great Britain. Axes are longitude scaled at 52° and latitude.
 const coast=[[-5.7,50.06],[-5.1,50.4],[-4.38,50.21],[-3.7,50.22],[-3.51,50.66],[-2.36,50.57],[-1.27,50.82],[-.16,50.74],[.99,50.95],[1.44,51.35],[.35,51.49],[1.16,51.84],[1.76,52.44],[1.56,52.86],[.57,52.99],[.21,52.8],[.35,53.3],[-.09,53.65],[.06,54.06],[-.71,54.49],[-1.31,54.68],[-1.6,55.33],[-2,55.84],[-2.64,56.05],[-3.44,56],[-2.58,56.31],[-1.88,57.49],[-3.04,57.68],[-4.28,57.54],[-3.95,58.05],[-3.08,58.65],[-4.96,58.55],[-5.75,57.86],[-5.47,57.17],[-6.27,56.7],[-5.35,56.53],[-5.78,55.31],[-4.92,55.95],[-4.62,55.36],[-5.16,54.72],[-3.96,54.85],[-3.22,54.97],[-3.61,54.52],[-3.03,54.02],[-2.86,53.41],[-3.76,53.27],[-4.67,53.34],[-4.1,53.02],[-4.76,52.8],[-4.06,52.91],[-4.08,52.32],[-5.19,51.93],[-4.94,51.66],[-4.26,51.53],[-3.65,51.41],[-2.61,51.65],[-3.22,51.16],[-4.2,51.19],[-4.58,50.69],[-5.69,50.24]]
 const uk=new T.Shape(coast.map(([x,y])=>new T.Vector2((x+1.18)*.618,y-51.9)))
 add('uk',new T.ExtrudeBufferGeometry(uk,{depth:.075,bevelEnabled:false}))
 let ext
 return (shot,t,u)=>{
  const k=shot.key,f=.63*u+.37*u*u*(3-2*u)
  const blend=(a,b)=>a.map((e,i)=>e+(b[i]-e)*f)
  const cam=(a,b,c,d,F=39,r=0)=>[blend(a,b),blend(c,d||c),F,r]
  if(['studio','rows','anim','screen','night','damage'].includes(k))office(t)
  if(k==='studio')return cam([0,2.27,6.61],[.27,1.58,2.4],[0,1.53,-3],[.35,1.27,-3],43)
  if(k==='rows')return cam([.62,1.46,2.93],[.66,1.38,-1.26],[2.28,1.07,.22],[2.39,1.11,-3.51],34,-.034)
  if(k==='anim')return cam([1.42,1.38,.78],[1.813,1.248,.375],[2.29,1.058,-.2],[2.343,1.094,-.18],31)
  if(k==='mocap'){capture(t);return cam([2.95,1.17,1.35],[1.97,.669,2.8],[0,.93,0],null,37,-.045)}
  if(k==='screen')return cam([1.22,1.19,.323],[1.665,1.071,.27],[1.93,1.14,.64],[1.977,1.172,.67],35)
  if(k==='night')return cam([-.48,2.34,-6.73],[1.21,1.65,-7.94],[.69,2.62,-13],[1.9,2.39,-13],43)
  if(k==='fan'){lab(t);return cam([-1.82,1.66,2.3],[-.837,1.295,1.529],[0,1.035,.24],[.023,1.1,.12],39)}
  if(k==='damage')return cam([.299,3.32,-.86],[-.55,3.26,-2.86],[2.66,.778,-2],[1.17,.77,-3.17],48,-.14)
  if(!ext)ext=require('./sequencias.cjs')
  return ext({...api,actor,desk,office,screen,lab,skyline,cam,dot,ring,bar,both,black,navy,gray,white,wood,ice,red,amber},shot,t,u)
 }
}
