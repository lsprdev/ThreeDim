// Draw the Three.js instance buffers with the same two GLSL passes as the studio stills.
function createInspector(canvas){
 const gl=canvas.getContext('webgl2',{antialias:false,alpha:false})
 if(!gl)throw Error('WebGL 2 indisponível')
 function program(vertex,fragment){
  const program=gl.createProgram()
  for(const [type,src] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]){
   const shader=gl.createShader(type)
   gl.shaderSource(shader,src);gl.compileShader(shader)
   if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(shader))
   gl.attachShader(program,shader);gl.deleteShader(shader)
  }
  gl.linkProgram(program)
  if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program))
  return program
 }
 const scene=program(galeria.vert,galeria.frag),post=program(galeria.quad,galeria.post)
 const uniform=(p,key)=>gl.getUniformLocation(p,key)
 const decode=str=>{
  const raw=atob(str), bytes=new Uint8Array(raw.length)
  for(let i=0;i<raw.length;i++)bytes[i]=raw.charCodeAt(i)
  return bytes
 }
 const meshes=galeria.geom.map(str=>{
  const data=decode(str),vao=gl.createVertexArray()
  gl.bindVertexArray(vao)
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer())
  gl.bufferData(gl.ARRAY_BUFFER,data,gl.STATIC_DRAW)
  for(let i=0;i<2;i++){
   gl.enableVertexAttribArray(i)
   gl.vertexAttribPointer(i,3,gl.FLOAT,false,24,i*12)
  }
  const instances=gl.createBuffer()
  gl.bindBuffer(gl.ARRAY_BUFFER,instances)
  for(let i=0;i<4;i++){
   gl.enableVertexAttribArray(i+2)
   gl.vertexAttribPointer(i+2,4,gl.FLOAT,false,64,i*16)
   gl.vertexAttribDivisor(i+2,1)
  }
  gl.bindVertexArray(null)
  return {vao,instances,vertices:data.byteLength/24,count:0}
 })
 const framebuffer=gl.createFramebuffer()
 const textures=[gl.createTexture(),gl.createTexture()]
 gl.useProgram(post)
 gl.uniform1i(uniform(post,'rgb'),0);gl.uniform1i(uniform(post,'dep'),1)
 function resize(width,height){
  canvas.width=width;canvas.height=height
  gl.viewport(0,0,width,height)
  gl.bindFramebuffer(gl.FRAMEBUFFER,framebuffer)
  textures.forEach((texture,i)=>{
   gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,texture)
   gl.texImage2D(gl.TEXTURE_2D,0,i?gl.DEPTH_COMPONENT24:gl.RGBA8,width,height,0,i?gl.DEPTH_COMPONENT:gl.RGBA,i?gl.UNSIGNED_INT:gl.UNSIGNED_BYTE,null)
   for(const param of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,param,gl.CLAMP_TO_EDGE)
   for(const param of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,param,i?gl.NEAREST:gl.LINEAR)
   gl.framebufferTexture2D(gl.FRAMEBUFFER,i?gl.DEPTH_ATTACHMENT:gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,texture,0)
  })
  if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)throw Error('Falha na criação do quadro')
 }
 let current
 return (item,yaw,tilt,zoom,pan)=>{
  if(!canvas.clientWidth||!canvas.clientHeight)return
  const dpr=Math.min(devicePixelRatio||1,2,1920/canvas.clientWidth)
  const w=Math.round(canvas.clientWidth*dpr),h=Math.round(canvas.clientHeight*dpr)
  if(w!==canvas.width||h!==canvas.height||!current)resize(w,h)
  if(item!==current){
   meshes.forEach((m,i)=>{
    const data=decode(item.list[i])
    m.count=data.byteLength/64
    if(!m.count)return
    gl.bindBuffer(gl.ARRAY_BUFFER,m.instances)
    gl.bufferData(gl.ARRAY_BUFFER,data,gl.DYNAMIC_DRAW)
   })
   current=item
  }
  const camera=viewFor(item,yaw,tilt,zoom,w,h,pan)
  const mood=[item.t,0,w,h]
  gl.bindFramebuffer(gl.FRAMEBUFFER,framebuffer);gl.useProgram(scene);gl.enable(gl.DEPTH_TEST)
  gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
  gl.uniformMatrix4fv(uniform(scene,'viewMatrix'),false,camera.view)
  gl.uniformMatrix4fv(uniform(scene,'projectionMatrix'),false,camera.projection)
  gl.uniform3fv(uniform(scene,'eye'),camera.eye)
  gl.uniform4fv(uniform(scene,'mood'),mood)
  for(const m of meshes){
   if(!m.count)continue
   gl.bindVertexArray(m.vao);gl.drawArraysInstanced(gl.TRIANGLES,0,m.vertices,m.count)
  }
  gl.bindVertexArray(null);gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.disable(gl.DEPTH_TEST)
  gl.useProgram(post);gl.uniform4fv(uniform(post,'mood'),mood)
  gl.uniform1f(uniform(post,'focus'),item.radius)
  gl.drawArrays(gl.TRIANGLES,0,3)
  if(gl.getError()!==gl.NO_ERROR)throw Error('Falha no WebGL')
 }
}
