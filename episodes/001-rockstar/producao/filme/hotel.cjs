module.exports=(api,shot,t,u)=>{
 const {group,obj,box,ball,link,soft,rand,cord,actor,screen,cam,dot,ring,bar,both,black,navy,gray,white,wood,ice,red,amber,room,exhibit,phone}=api
 const {sin,cos,PI}=Math,k=shot.key
 function door(a,clinical){
  let color=clinical?0x74a3ad:wood
  for(let s of both)box([s*.577,1.115,0],[.06,1.115,.101],black,1)
  box([0,2.245,0],[.636,.052,.109],black,1)
  box([0,1.146,-1.36],[1.72,1.33,.032],clinical?0xd6edf7:0xdf6936,3)
  group([-.525,0,0],[0,a,0],()=>{
   box([.522,1.088,0],[.524,1.083,.044],color,4)
   box([.892,1.073,.05],[.047,.147,.011],gray,1)
   box([.885,1.15,.067],[.017,.007,.007],red,3)
   link([.89,1.06,.067],[.89,1.06,.137],.029,gray,1)
   link([.89,1.06,.14],[.743,1.06,.14],.019,gray,1)
   box([.52,1.597,.051],[.118,.069,.005],black,1)
   for(let j=0;j<3;j++)box([.463+j*.058,1.597,.059],[.015,.029,.004],amber,7)
   if(clinical)box([.52,1.576,.065],[.163,.365,.024],0x334854,1)
  })
 }
 function passage(clinical=false){
  let skin=clinical?0x91afb4:0x916755
  box([0,-.071,0],[1.67,.069,12],clinical?0x6d7177:0x432139,27)
  box([0,2.841,0],[1.67,.067,12],gray)
  for(let s of both){
   box([s*1.516,1.391,0],[.081,1.409,12],skin,2)
   box([s*1.378,.932,0],[.039,.034,12],clinical?white:wood,4)
   box([s*1.364,.068,0],[.082,.07,12],black,1)
   box([s*1.169,.007,0],[.013,.004,12],clinical?ice:amber,7)
   for(let j=-3;j<4;j++){
    let z=j*3.5
    box([s*1.399,1.106,z],[.073,1.106,.601],black)
    box([s*1.319,1.074,z],[.009,1.074,.551],clinical?0x84c6cb:wood,4)
    box([s*1.306,.011,z],[.007,.009,.493],clinical?ice:amber,3)
    box([s*1.302,1.057,z+.373],[.013,.116,.033],gray,1)
    box([s*1.277,1.057,z+.423],[.019,.018,.092],gray,1)
    box([s*1.351,1.984,z+1.132],[.086,.22,.061],clinical?ice:0xff7545,3)
    if(s===1)box([0,2.753,z],[.329,.023,clinical?.831:.136],clinical?0xc8efff:ice,3)
   }
  }
  box([0,1.391,-10.684],[1.47,1.407,.051],skin)
  group([0,0,-10.521],[],()=>door(0,clinical))
 }
 if(k==='hall'){
  passage()
  const z=-6.3+u*5.18
  for(let i=-1;i<=1;i++){
   let phase=i===0?0:i===-1?2:4
   group([.73*i,.91+.013*sin(t*10.8+phase*2),z-.316*Math.abs(i)],[0,-i*.04,0],()=>actor(t,i?'cop':'hood',phase))
  }
  return cam([.07,1.298,-1.365],[-.09,1.161,1.261],[0,1.17,z],[0,1.314,z],39)
 }
 if(k==='door'){
  for(let i of both)box([1.106*i,1.48,-.017],[.525,1.48,.057],0xb69982,2)
  box([0,2.59,-.017],[1,.325,.057],gray)
  box([0,-.032,0],[2,.03,4],0x521f32,2)
  let a=Math.min(1,u*1.59)
  door(1.324*(1-a*a*(3-2*a)),false)
  return cam([1.073,1.426,1.689],[.743,1.14,.911],[.185,1.194,.01],[.354,1.099,.026],37,-.036)
 }
 if(['tv','devices','profile','message','threat','empty','last'].includes(k)){
  room(22.14+(t-170)*.32,k!=='last'&&k!=='empty'&&k!=='devices')
  if(k==='tv')return cam([-.91,1.436,.574],[.759,1.348,-.036],[2.523,1.333,-.501],[2.575,1.385,-.493],36)
  if(k==='devices'){
   group([2.232,.762,-.248],[-PI/2,0,.31],phone)
   return cam([2.025,1.083,-.337],[2.091,.889,.018],[2.228,.771,-.239],[2.275,.769,-.076],31,.019)
  }
  if(k==='profile')return cam([.277,1.293,-1.39],[.702,1.265,-.78],[-.513,1.206,-.489],[-.491,1.253,-.451],27,.017)
  if(k==='message')return cam([1.341,1.371,.59],[1.681,1.537,-.117],[2.551,1.417,-.422],[2.552,1.41,-.419],37,.041)
  if(k==='threat')return cam([-.093,1.91,-2.719],[.382,1.282,-2.069],[.253,1.048,-.253],[.202,1.113,-.46],56)
  if(k==='empty')return cam([1.764,1.133,1.752],[.173,1.512,2.436],[-1.318,.956,-.897],[-.641,1.096,-.615],49)
  return cam([-.695,1.149,.463],[1.864,1.412,-.467],[2.592,1.308,-.472],[2.575,1.432,-.451],36)
 }
 if(k==='timer'){
  // In-camera clock. The red segment ticks down over the cut.
  for(let r of [1.14,.94,.84])ring([0,0,0],r,0x497698,7)
  for(let j=0;j<120;j++){
   let a=j*PI/60
   group([0,0,0],[0,0,-a],()=>box([0,1.029,0],[.006,j%5===0?.082:.041,.018],j<120*u?0x536375:red,j<120*u?7:3))
  }
  return cam([-.535,.037,3.47],[.34,.179,2.854],[0,0,0],null,41,-.041)
 }
 if(k==='evidence'){
  exhibit()
  group([.231,.016,.183],[-PI/2,0,-.187],phone)
  return cam([.424,.411,.463],[-.013,.669,.443],[.103,.036,.062],[.008,.026,.026],43,-.069)
 }
 if(k==='hospital'){
  passage(true)
  return cam([-.19,1.49,2.317],[.084,1.32,-2.914],[0,1.098,-10.232],null,42)
 }
 if(k==='morning'){
  passage(true)
  let a=Math.min(1,u*1.02)
  // The clinical doors open onto a bright landing.
  box([0,1.153,-10.377],[1.176,1.157,.084],0xf8b772,7)
  for(let x of [-.86,-.394,.394,.86])box([x,1.145,-10.274],[.014,1.146,.006],0xc4a479,1)
  for(let j=0;j<8;j++)box([0,.551+j*.212,-10.322],[1.14,.009,.012],0xfad8b9,7)
  for(let s of both)group([s*1.125,0,-10.264],[0,s*a*1.52,0],()=>{
   box([-.565*s,1.144,0],[.572,1.141,.059],gray,1)
   box([-.591*s,1.64,.064],[.31,.48,.018],0x8fa6ab,1)
   link([-.938*s,.72,.121],[-.938*s,1.25,.121],.024,white,1)
  })
  return cam([0,1.124,-6.121],[.101,1.369,-8.218],[0,1.264,-10.32],null,41)
 }
 return require('./tribunal.cjs')(api,shot,t,u)
}
