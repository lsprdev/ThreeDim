// Surface and details share the same face coordinates, including in the GLB.
// Local +Z points out of the hood. All dimensions below are in metres.
module.exports = function buildMask({param,obj,ball}) {
 const {sin,cos,PI,exp,sqrt,abs,max,min}=Math
 const tau=PI*2, unit=[1,1,1], origin=[0,0,0]
 const sat=x=>min(1,max(0,x)), sq=x=>x*x, ease=x=>sq(sat(x))*(3-2*sat(x))
 const W=.132, H=.159
 const span=y=>sqrt(max(0,1-y*y))*(1+.168*y+.17*y*y-.046*exp(-sq((y-.32)/.23)))
 const grin=x=>-.472+.141*sq(x/.65)+.026*(x/.65)**6
 const eye=x=>.137+.048*ease((x-.15)/.6)
 function face(x,y,offset=0) {
  const a=abs(x), radius=max(.0001,span(y))
  const oval=sqrt(max(0,(1-sq(x/radius))*(1-y*y)))
  const bump=(cx,cy,w,h)=>exp(-sq((a-cx)/w)-sq((y-cy)/h))
  let z=.128+.023*y+.009*x*x+.089*oval
  // Brow bone, recessed sockets, orbital rim and cheekbones.
  z+=.010*bump(.411,.352,.302,.141)-.019*bump(.445,eye(a),.313,.129)
  const socket=sq((a-.445)/.327)+sq((y-eye(a))/.123)
  z+=.0026*exp(-sq((socket-1.18)/.65))
  z+=.016*bump(.625,-.067,.25,.15)+.007*bump(.732,.018,.176,.137)
  // Nasal bridge, tip, nostril wings and philtrum.
  z+=.018*bump(0,.074,.125,.302)+.021*bump(0,-.088,.141,.12)
  z+=.010*bump(.134,-.145,.09,.068)-.004*bump(.079,-.169,.052,.033)
  z-=.004*bump(0,-.221,.058,.05)
  // Raised lip, smile crease, dimples and pointed chin.
  z+=.009*bump(0,-.35,.441,.153)-.007*bump(.65,-.275,.106,.084)
  z+=.005*bump(.733,-.21,.063,.135)
  z+=.006*bump(.19,grin(a)-.069,.3,.051)-.005*bump(.32,grin(a),.369,.035)
  z+=.012*bump(0,-.76,.316,.183)-.004*bump(0,-.59,.253,.055)
  return [x*W,y*H,z+offset]
 }
 param('porcelain',116,144,(u,v)=>{
  const y=sin((v-.5)*(PI-.006))
  return face(sin((u-.5)*PI)*span(y),y)
 })
 // Rolled outer edge returns to the black lining instead of a paper-thin plane.
 param('shellEdge',152,8,(u,v)=>{
  const a=u*tau,y=.999995*sin(a),x=Math.sign(cos(a))*span(y)
  const [X,Y,Z]=face(x,y)
  return [X*(1-.08*v*v)+.002*sin(PI*v)*cos(a),Y*(1-.06*v*v)+.002*sin(PI*v)*sin(a),Z-.018*v]
 })
 const marks=[]
 function band(name,steps,rows,curve,color=0x12121a,material=18,offset=.0011) {
  param(name,steps,rows,(u,v)=>{
   const [x,y,raise=0]=curve(u,v)
   return face(x,y,offset+raise)
  })
  marks.push([name,color,material])
 }
 const bell=(u,p=.72)=>max(.0001,sin(PI*u))**p
 // Each brushstroke is a tapered curved patch over the sculpture, mirrored
 // around the nose. The inset blacks remain visible in neutral studio light.
 band('socket',66,13,(u,v)=>{
  const x=.137+.628*u
  return [x,eye(x)+(.114*v-.080*(1-v))*bell(u,.74)-.014*cos(PI*u)*sin(PI*u)]
 },0x05050b,19,.00135)
 band('brow',65,8,(u,v)=>{
  const x=.085+.756*u
  const y=.337+.174*sin(PI*u*.97)-.088*u+.014*sin(2*PI*u)
  return [x,y+(v-.5)*(.158-.097*u)*bell(u,.55),.0007*sin(v*PI)]
 })
 band('nostril',27,4,(u,v)=>{
  const x=.038+.149*u
  return [x,-.184+.024*u+.016*sin(u*PI)+(v-.5)*.026*bell(u)]
 },0x332732)
 band('moustache',96,10,(u,v)=>{
  const x=.00001+.714*u
  const y=-.258-.058*sin(u*PI*.97)+.149*u**4
  const w=.015*(1-u)+.104*bell(u,.92)
  return [x,y+(v-.5)*w,.0008*sin(PI*v)]
 })
 band('lip',62,6,(u,v)=>{
  const x=.00001+.502*u
  return [x,grin(x)-(.017+.036*v)*(1-u*u),.0003*sin(PI*v)]
 },0x914044,20,.0011)
 band('smile',80,7,(u,v)=>{
  const x=.00001+.65*u
  return [x,grin(x)+(v-.5)*(.046-.016*u)*sqrt(1-.999*u)]
 },0x0b0b13,18,.0018)
 band('goatee',64,8,(u,v)=>{
  const y=-.601-.393*u
  const width=.131*(1-.83*u**.57)+.019*sin(PI*u)**4
  return [.00001+v*width,y+.024*(1-u)*v*v,.0005*(1-v)]
 })
 // Soft shell in rings, from the gathered back to the projecting fabric lip.
 // The opening follows the jaw and shades the forehead.
 function hoodPoint(a,t) {
  const x=cos(a),y=sin(a)
  const bag=sin(PI*t),fold=.006*sin(8*a+3*t)+.004*cos(13*a-2*t)+.002*sin(19*a+4*t)
  const width=.149+.018*y
  const shaping=sin(t*PI*.5)**.408
  const w=shaping*(width+.072*bag)+.002+fold*shaping*(1-.76*t)
  const h=shaping*(.185+.062*bag)+.002+fold*shaping
  const z=-.255+.419*t+.067*y*t*t+.021*bag*y-.015*cos(2*a)*t*t
  return [x*w, y*h+.006+.018*bag-.012*x*x*t,z+.55*fold*shaping]
 }
 param('hood',96,45,(u,t)=>hoodPoint(tau*u,t))
 param('lining',96,13,(u,t)=>{
  const [x,y,z]=hoodPoint(tau*u,1)
  return [x*(1-.38*t),y*(1-.38*t),z-.113*t]
 })
 function welt(name,r1,r2,push,steps) {
  param(name,120,steps,(u,v)=>{
   const a=tau*u,b=tau*v, [x,y,z]=hoodPoint(a,1)
   return [x+cos(a)*r1*cos(b),y+sin(a)*r1*cos(b),z+push+r2*sin(b)]
  })
 }
 welt('hem',.013,.014,0,16)
 welt('piping',.00125,.0011,.014,7)
 return function drawMask() {
  obj('hood',origin,unit,0x202433,2)
  obj('lining',origin,unit,0x0a0c13,2)
  obj('hem',origin,unit,0x171a27,2)
  obj('piping',origin,unit,0x41424d,2)
  ball([0,0,.061],[.137,.172,.114],0x05070c,2)
  obj('porcelain',origin,unit,0xe8dfce,17)
  obj('shellEdge',origin,unit,0xaaa193,17)
  for(const [name,color,k] of marks)for(const sign of [-1,1])
   obj(name,origin,[sign,1,1],color,k)
 }
}
