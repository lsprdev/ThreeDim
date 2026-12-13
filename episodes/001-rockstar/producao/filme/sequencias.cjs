module.exports=(api,shot,t,u)=>{
 const {T,group,obj,box,ball,link,soft,rand,cord,actor,desk,screen,lab,skyline,cam,dot,ring,bar,both,black,navy,gray,white,wood,ice,red,amber}=api
 const {sin,cos,PI,pow}=Math,k=shot.key
 function wall(mode){
  for(let j=-2;j<=2;j++)for(let i=-4;i<=4;i++){
   let a=i*.29
   group([4*sin(a),j*.734,4-4*cos(a)],[0,-a,0],()=>{
    screen(0,0,0,.559,mode||[22,25,26,24,23][(j*3+i+10)%5])
    for(let s of both)box([s*.57,0,.017],[.004,.23,.01],ice,7)
   })
  }
  box([0,-1.86,2],[7,.01,5],gray,27)
 }
 if(k==='post'||k==='alias'){
  lab(t)
  if(k==='post')return cam([.55,1.34,.932],[.351,1.188,.477],[.041,1.062,-.188],[.021,1.11,-.188],34,.05)
  return cam([-.31,1.135,.382],[-.066,1.112,.31],[-.041,1.097,-.18],[.008,1.103,-.187],33,-.011)
 }
 if(k==='grid'){
  screen(0,0,0,1.2,23)
  return cam([.036,.029,2.986],[0,0,1.905],[0,0,0],null,39)
 }
 if(k==='files'){
  wall()
  return cam([2.38,-.676,2.975],[-.16,.05,1.61],[.178,.039,0],[-.743,-.081,0],42,-.095)
 }
 if(k==='city'){
  box([0,2.1,-8],[17,8.86,.05],black,26)
  for(let i=-9;i<=9;i++){
   const x=i*1.186+rand()*.26,z=-5+rand()*1.1,h=.74+rand()*(Math.abs(i-1.5)<2?.74:4)
   box([x,h/2,z],[.478,h/2,.491],0x352e57,1)
   box([x,h,z],[.489,.017,.511],i%3?0xee5185:ice,3)
   for(let j=.2;j<h-.16;j+=.23)for(let w=-2;w<=2;w++){
    if(rand()>.51)box([x+.177*w,j,z+.496],[.057,.041,.007],rand()>.4?amber:ice,7)
   }
  }
  box([0,-.075,0],[21,.075,11],0x583359,32)
  for(let i of both)group([i*2.78,0,1.32],[0,0,i*.102],()=>{
   link([0,0,0],[0,3.42,0],.102,0x27182b,2,'shade')
   for(let n=0;n<13;n++){
    let a=n*2.4,stretch=1.18+rand()*.91,h=rand()*1.23
    let prev=[0,3.42,0]
    for(let j=1;j<=9;j++){
     let s=j/9,l=s*stretch
     let p=[l*cos(a),3.42+s*h-s*s*1.46+.033*sin(t+a)*s,l*sin(a)]
     link(prev,p,.073*(1.26-s),black,2,'box')
     for(let q of both)bar(p,[p[0]+.183*cos(a+q),p[1]-.197*(1-s),p[2]+.183*sin(a+q)],.032,black,2)
     prev=p
    }
   }
  })
  return cam([-1.52,1.139,6.78],[-.31,.73,5.42],[.47,1.99,-2.61],[1.242,2.05,-3.82],36)
 }
 if(k==='spread'){
  wall()
  return cam([.117,.734,2.672],[-.132,.26,4.76],[0,.02,0],null,47,.061*(1-u))
 }
 if(k==='confirm'){
  // A page on a press desk, facing up
  box([0,-.061,0],[2,.06,2],wood,4)
  for(let i=3;i>=0;i--)group([.011*i,.002*(4-i),.021*i],[-PI/2,0,-.134*i+.062],()=>{
   box([0,0,0],[.138,.181,.0009],white,9)
   box([0,.111,.001],[.103,.001,.0003],red,7)
   for(let j=0;j<23;j++)box([-.009,.087-j*.009,.001],[j%6===5?.068:.096,.0015,.0004],gray)
   box([-.07,.137,.001],[.034,.012,.0003],navy)
  })
  for(let i=0;i<2;i++)link([.183+i*.012,.008,-.086],[.201+i*.026,.008,.086],.005,i?gray:navy,1)
  group([-.226,.043,-.086],[],()=>{
   obj('rod',[0,0,0],[.058,.046,.058],gray,1)
   obj('rod',[0,.046,0],[.053,.001,.053],black)
   ring([.061,0,0],.025,gray,1)
  })
  return cam([-.264,.396,.392],[.045,.47,.237],[0,.012,0],null,36,-.064)
 }
 return require('./lugares.cjs')(api,shot,t,u)
}
