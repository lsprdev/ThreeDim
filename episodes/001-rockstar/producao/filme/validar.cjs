/* Test the local HTML and controls in a deterministic media/DOM stub. */
const fs=require('fs'),vm=require('vm'),assert=require('assert/strict')
const path=require('path')
const read=file=>fs.readFileSync(path.join(__dirname,'../..',file),'utf8')
const input=JSON.parse(read('producao/filme/montagem.json')).shots
assert.equal(input.length,42)
let cursor=840
for(const shot of input){
 assert.equal(shot.start,cursor)
 assert(shot.end>shot.start && shot.end-shot.start<=192)
 assert(shot.onset>=shot.start/24-.05)
 assert(shot.onset+(shot.outPoint-shot.inPoint)/shot.rate <=shot.end/24+.05)
 cursor=shot.end
}
assert.equal(cursor,7200)
function testPlayer(available){
 const entry='index.html',html=read(entry)
 for(const [,ref] of html.matchAll(/(?:href|src|poster)="([^"]+)"/g)){
  assert(fs.existsSync(path.join(__dirname,'../..',ref)),ref)
 }
 const elem=()=>({
  currentTime:0,readyState:1,paused:true,value:'',attrs:{},
  play(){this.paused=false;return Promise.resolve()},pause(){this.paused=true},
  setAttribute(k,v){this.attrs[k]=v},removeAttribute(k){delete this.attrs[k]},
  load(){this.currentTime=0;this.onloadedmetadata?.()},
  getBoundingClientRect(){return {top:0}},replaceChildren(){}
 })
 const dom={}
 for(const [,id] of html.matchAll(/id="([^"]+)"/g)){assert(!dom[id]);dom[id]=elem()}
 dom.mode.value='pedro'
 dom.seek.max=html.match(/id="seek"[^>]* max="(\d+)"/)[1]
 const nav=[...html.matchAll(/data-at="(\d+)"/g)].map(([,at])=>({...elem(),dataset:{at}}))
 assert.equal(nav.length,7)
 const downloads=[...html.matchAll(/hidden data-optional="([^"]+)"/g)].map(([,optional])=>({dataset:{optional},hidden:true}))
 assert.equal(downloads.length,2)
 const controls={'[value="browser"]':{disabled:true},'[value="music"]':{disabled:true}}
 dom.mode.querySelector=k=>controls[k]
 let raf,spoken=''
 const speechSynthesis={getVoices:()=>[],speak(u){spoken=u.text},cancel(){},addEventListener(){}}
 const page=vm.createContext({
  SpeechSynthesisUtterance:class{constructor(text){this.text=text}},
  window:{addEventListener(){},speechSynthesis},
  document:{getElementById:id=>dom[id],querySelectorAll:k=>k==='[data-at]' ? nav : downloads,
   createElement:()=>({set src(file){if(available(file))this.onloadedmetadata()}}),addEventListener(){}},
  requestAnimationFrame:fn=>{raf=fn},cancelAnimationFrame(){},setTimeout(){},clearTimeout(){}
 })
 for(const [,name] of html.matchAll(/<script src="([^"]+)"/g))vm.runInContext(read(name),page)
 for(const item of downloads){
  assert.equal(item.hidden,!available(item.dataset.optional))
  if(!item.hidden)assert.equal(item.href,item.dataset.optional)
 }
 for(const option of Object.values(controls))assert.equal(option.disabled,!available('rockstar-trilha.mp4'))
 assert.equal(page.window.falas.length,50)
 assert.equal(page.window.falas[0].inicio,.65)
 dom.watch.onclick();assert.equal(dom.film.paused,false)
 for(const el of nav){
  el.onclick()
  assert.equal(dom.film.currentTime,+el.dataset.at)
  assert.equal(el.attrs['aria-current'],'true')
  assert.equal(nav.filter(e=>e.attrs['aria-current']).length,1)
 }
 if(available('rockstar-trilha.mp4')){
  const pos=dom.film.currentTime
  dom.mode.value='music';dom.mode.onchange()
  assert.equal(dom.film.src,'rockstar-trilha.mp4')
  assert.equal(dom.film.currentTime,pos)
  dom.mode.value='browser';dom.mode.onchange()
  dom.film.currentTime=pos+1;raf();assert(spoken.length>1)
  dom.mode.value='pedro';dom.mode.onchange()
  assert.equal(dom.film.src,'rockstar.mp4')
  assert.equal(dom.film.currentTime,pos+1)
 }
 dom.film.onended()
 assert.equal(dom.time.textContent,'05:00 / 05:00')
 dom.back.onclick();assert.equal(dom.film.currentTime,0)
}
testPlayer(file=>fs.existsSync(path.join(__dirname,'../..',file)))
testPlayer(()=>false)
testPlayer(()=>true)
console.log('Player e capítulos OK, com e sem as duas exportações opcionais')
