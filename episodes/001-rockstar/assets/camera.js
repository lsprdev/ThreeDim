// Shared by the contact sheets and the interactive viewer.
function viewFor(item, yaw, elevation, zoom, width, height, offset=[0,0]){
 const rad=Math.PI/180,turn=yaw*rad,tilt=elevation*rad
 const c=Math.cos(turn),s=Math.sin(turn),h=Math.cos(tilt),v=Math.sin(tilt)
 const z=[s*h,v,c*h],x=[c,0,-s],y=[-s*v,h,-c*v]
 const dist=item.radius*4.6, aspect=width/height
 const yscale=dist/(item.frame*Math.max(1,1.57/aspect))*zoom
 const dot=(a,b)=>a.reduce((sum,k,i)=>sum+k*b[i],0)
 const eye=z.map((a,i)=>item.center[i]+dist*a)
 const near=item.radius*.012,far=item.radius*14
 const view=[x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,-dot(eye,x),-dot(eye,y),-dot(eye,z),1]
 const projection=[yscale/aspect,0,0,0,0,yscale,0,0,-offset[0],-offset[1],(far+near)/(near-far),-1,0,0,2*near*far/(near-far),0]
 return {eye,view,projection}
}
if(typeof module!=='undefined')module.exports=viewFor
