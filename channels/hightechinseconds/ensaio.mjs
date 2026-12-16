// Ensaio local da identidade. O arquivo empacotado dispensa servidor e instalação de fontes.
const id = n => document.getElementById(n)
const cfg = JSON.parse(id('config').textContent)
const kit = id('badge').querySelector('img').getAttribute('src').split('/')[0]
const pressed = (node, value) => node.setAttribute('aria-pressed', String(value))
const message = s => { id('error').textContent = s }
let tall = false, cover = false, playing = false, sound = false, clock = 0, start = 0
let animation, render
const [motor, seekSound] = cfg.som.map(src => src && new Audio(src))
if (motor) { motor.loop = true; motor.volume = .42 }
if (seekSound) seekSound.volume = .63
const auditions = cfg.vozes.map(({key,papel,name,demo}) => {
  const audio = new Audio()
  audio.preload = 'none'
  audio.src = demo
  const button = document.createElement('button')
  button.className='voice'
  button.innerHTML = '<i></i><b></b><span class="part"></span>'
  button.querySelector('b').textContent = name
  button.querySelector('.part').textContent = papel
  button.setAttribute('aria-label','Amostra de ' + name)
  pressed(button,false)
  id('voices').append(button)
  audio.onpause = audio.onended = () => pressed(button,false)
  button.onclick = async () => {
    const active = !audio.paused
    stop()
    stopVoices()
    if (!active) {
      try { audio.currentTime = 0; await audio.play(); pressed(button,true) }
      catch { message('Amostra indisponível. Confira a voz pelo nome no ElevenLabs.') }
    }
  }
  return {key,name,audio,button}
})
function stopVoices() {
  for (const {audio,button} of auditions) { audio.pause(); pressed(button,false) }
}
function effects() {
  if (!sound || !playing) { motor?.pause(); seekSound?.pause(); return }
  const falha = () => message('Não foi possível tocar os efeitos locais.')
  motor.currentTime = clock % (motor.duration || 6)
  motor.play().catch(falha)
  if (clock < .6) { seekSound.currentTime = clock; seekSound.play().catch(falha) }
}
function stop() {
  playing = false
  cancelAnimationFrame(animation)
  pressed(id('play'),false)
  id('play').setAttribute('aria-label','Reproduzir cena')
  effects()
}
function setTime(t) {
  clock = Math.max(0,Math.min(6,t))
  if (clock >= .6 && seekSound && !seekSound.paused) seekSound.pause()
  id('time').textContent = clock.toFixed(1)
  id('seek').value = String(Math.round(clock*1000))
  id('seek').style.setProperty('--pos', clock/6*100+'%')
  id('seek').setAttribute('aria-valuetext', clock.toFixed(1)+' segundos')
  const phase = clock < 1.1 ? 0 : clock < 5.25 ? 1 : 2
  const title = ['JUST<span>MISSED IT</span>', 'ONE MORE<span>TURN</span>', 'DATA<span>FOUND</span>'][phase]
  if (id('headline').innerHTML !== title) id('headline').innerHTML = title
  id('metric').textContent = phase === 0 ? '7,200 RPM' :
    phase === 1 ? 'WAIT  /  ' + ((clock-.6)*1000/(120*4.8)).toFixed(2) + ' ms' : 'WAIT  /  8.07 ms'
  if (!cover) render?.(clock, tall)
}
function step(now) {
  setTime((now-start)/1000)
  if (clock === 6) stop()
  else animation = requestAnimationFrame(step)
}
id('play').onclick = () => {
  if (playing) return stop()
  stopVoices()
  if (clock >= 6) setTime(0)
  start = performance.now()-clock*1000
  playing = true
  pressed(id('play'),true)
  id('play').setAttribute('aria-label','Pausar cena')
  effects()
  animation = requestAnimationFrame(step)
}
id('sound').onclick = () => { sound=!sound; pressed(id('sound'),sound); effects() }
id('seek').oninput = e => { stop(); setTime(Number(e.target.value)/1000) }
function layout() {
  stop()
  const key=tall?'9:16':'16:9'
  const {width,height}=cfg.formatos[key]
  id('frame').dataset.tall=String(tall)
  const alias=cfg.porFormato[key] || cfg.padrao
  for(const v of auditions) v.button.classList.toggle('current',v.key===alias)
  id('size').textContent=key+'  /  '+width+' × '+height+(cover?'':'  /  '+cfg.fps+' fps')
  id('caption').textContent=cover?'Kit Volt 1.0':'Three.js  /  HD 014'
  id('hook').textContent=tall?'“The arm’s already there. What’s it waiting for?”':'“That yellow dot marks the data we need. Watch what happens when the arm gets here a beat too late.”'
  id('role').textContent=' / '+auditions.find(v => v.key===alias).name
  id('cover').src=kit+'/07-Modelos/'+(tall?'Shorts':'Thumbnail')+'.png'
  id('cover').hidden=!cover
  id('transport').hidden=cover
  for (const [name,value] of Object.entries({wide:!tall,tall,motion:!cover,art:cover})) pressed(id(name),value)
  setTime(clock)
}
id('tall').onclick=()=>{tall=true;layout()}
id('wide').onclick=()=>{tall=false;layout()}
id('motion').onclick=()=>{cover=false;layout()}
id('art').onclick=()=>{cover=true;layout()}
document.addEventListener('visibilitychange',()=>{ if(document.hidden){stop();stopVoices()} })
layout()

async function carregar() {
  const base64=id('model').textContent.trim()
  if(!base64) throw Error('Falta o HD.glb local do episódio 014.')
  const [T,{GLTFLoader}]=await Promise.all([import('three'),import('gltf')])
  const bytes=Uint8Array.from(atob(base64),c=>c.charCodeAt(0))
  const {scene:model}=await new GLTFLoader().parseAsync(bytes.buffer,'')
  const rotor=model.getObjectByName('Rotor'), arm=model.getObjectByName('Atuador')
  for (const n of ['Tampa','Fixadores']) model.getObjectByName(n).visible=false
  const renderer=new T.WebGLRenderer({canvas:id('webgl'),antialias:true,alpha:true,powerPreference:'high-performance'})
  renderer.toneMapping=T.ACESFilmicToneMapping
  renderer.toneMappingExposure=.93
  const scene=new T.Scene(),cam=new T.PerspectiveCamera(32,1,.1,3500)
  const {sin,cos,PI,hypot,atan2}=Math
  const rad=PI/180
  cam.up.set(0,0,1)
  const world=new T.Group()
  world.scale.setScalar(1000)
  world.rotation.x=PI/2
  world.add(model)
  scene.add(world)
  // Luz de estúdio por reflexão, sem introduzir malhas na cena.
  const w=512,h=256,pixels=new Float32Array(w*h*4)
  for(let y=0;y<h;y++) for(let x=0;x<w;x++){
    const a=(x/w-.5)*2*PI,b=(y/h-.5)*PI
    const u=cos(a)*cos(b),v=sin(b),z=sin(a)*cos(b)
    const band=(x,y,dx,dy)=>Math.exp(-((x/dx)**8)-((y/dy)**8))
    const white=z>0 ? 4.5*band(u+.45,v-.08,.21,.69)+6*band(u-.32,v-.26,.5,.095):0
    const cool=band(z-.24,v+.13,.06,.67), warm=band(u+.15,z-.46,.59,.11)
    const base=.12+.22*Math.max(0,z)+white
    pixels.set([base+3*cool+4*warm,base+5*cool+4.8*warm,base+7*cool+.45*warm,1],(y*w+x)*4)
  }
  const env=new T.DataTexture(pixels,w,h,T.RGBAFormat,T.FloatType)
  env.mapping=T.EquirectangularReflectionMapping
  env.needsUpdate=true
  const gen=new T.PMREMGenerator(renderer)
  scene.environment=gen.fromEquirectangular(env).texture
  scene.environmentIntensity=.72
  gen.dispose()
  env.dispose()
  const light=(color,power,x,y,z)=>{
    const l=new T.DirectionalLight(color,power)
    l.position.set(x,y,z)
    scene.add(l)
  }
  light(0xfff6dc,2.1,-32,-86,114)
  light(0xc0def9,2.25,60,70,22)
  scene.add(new T.HemisphereLight(0xd8e5ff,0x817982,.48))
  const overlay=id('info'), ctx=overlay.getContext('2d')
  const vec=(...p)=>new T.Vector3(...p)
  const ease=x=>{ x=Math.max(0,Math.min(1,x));return x*x*(3-2*x) }
  // Cinemática e dimensões em mm do gerador armazenamento.py.
  const head=a=>[-12+46*cos(a),-35+46*sin(a)]
  const [hx,hy]=head(46*rad)
  const radius=hypot(hx,hy-21),reference=atan2(hy-21,hx)
  let last
  return (t,portrait)=>{
    const {width:W,height:H}=cfg.formatos[portrait?'9:16':'16:9']
    if(last!==portrait){
      renderer.setSize(W,H,false)
      overlay.width=W;overlay.height=H
      last=portrait
    }
    const armAngle=(32+14*ease(t/.6))*rad
    arm.rotation.set(0,armAngle,0)
    // O setor passa em 0,45 s, a cabeça se alinha em 0,60 s e lê em 5,25 s.
    // Depois do contato, a imagem congela e a espera medida fica na tela.
    const elapsed=Math.min(t,5.25)
    const angle=reference-2*PI*((elapsed-.45)/4.8)
    rotor.rotation.y=angle
    const f=ease(elapsed/5.25),elev=(30-17*f)*rad,az=(-23+31*f)*rad
    const distance=(portrait?217-43*f:138-35*f)/(2*Math.tan(16*rad))
    const target=vec(4+4*f,8+5*f,11)
    cam.position.copy(target).add(vec(distance*sin(elev)*sin(az),-distance*sin(elev)*cos(az),distance*cos(elev)))
    cam.setViewOffset(W,H,portrait?0:-W*.225,portrait?-H*.11:-H*.005,W,H)
    cam.lookAt(target)
    cam.updateMatrixWorld()
    renderer.render(scene,cam)
    ctx.clearRect(0,0,W,H)
    const project=(x,y,z)=>{
      const p=vec(x,y,z).project(cam)
      return [(1+p.x)*W/2,(1-p.y)*H/2]
    }
    const track=a=>project(radius*cos(a),21+radius*sin(a),14.03)
    ctx.beginPath()
    for(let k=0;k<=240;k++)ctx.lineTo(...track(2*PI*k/240))
    ctx.strokeStyle='rgba(0,0,0,.56)';ctx.lineWidth=7;ctx.stroke()
    ctx.strokeStyle='rgba(214,251,4,.8)';ctx.lineWidth=3;ctx.stroke()
    const [x,y]=track(angle)
    const [ax,ay]=project(...head(armAngle),14.2)
    const circle=(x,y,r,fill,color,width)=>{
      ctx.beginPath();ctx.arc(x,y,r,0,2*PI)
      if(fill){ctx.fillStyle=fill;ctx.fill()}
      ctx.lineWidth=width;ctx.strokeStyle=color;ctx.stroke()
    }
    circle(ax,ay,28,null,'#000',9)
    circle(ax,ay,28,null,'#F5F6F2',4)
    circle(x,y,16,'#D6FB04','#000',5)
    overlay.dataset.offset=String(Math.round(hypot(x-ax,y-ay)))
    if (t>=5.25) circle(x,y,34+24*ease((t-5.25)/.6),null,'#D6FB04',4)
  }
}
try {
  render=await carregar()
  id('play').disabled=false
  id('seek').disabled=false
  id('sound').disabled=!cfg.som.every(Boolean)
  setTime(0)
  document.body.dataset.ready='3d'
} catch(e) {
  console.warn(e)
  cover=true
  id('motion').disabled=true
  layout()
  message('As capas estão disponíveis. Para ver a cena, confira o modelo HD.glb e o suporte a WebGL 2.')
  document.body.dataset.ready='capa'
}
