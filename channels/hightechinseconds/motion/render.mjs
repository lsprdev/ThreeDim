// Render local de motion para o canal. O episódio fornece a cena e a mixagem.
import { spawn } from 'node:child_process'
import { once } from 'node:events'
import { readFileSync,mkdirSync,mkdtempSync,renameSync,rmdirSync,statSync } from 'node:fs'
import { join } from 'node:path'
import assert from 'node:assert/strict'
import { openBrowser } from '../../../studio/browser.ts'
import { validateVideo } from '../../../engine/renderer/vertical.ts'
import { lerRecurso } from '../kit.mjs'

const uri=(caminho,tipo)=>'data:'+tipo+';base64,'+lerRecurso(caminho).toString('base64')
const ttf=(familia,nome)=>uri('04-Fontes/'+familia+'/'+nome+'.ttf','font/ttf')
const svg=nome=>uri('02-Logos/SVG/'+nome+'.svg','image/svg+xml')
const ler=p=>readFileSync(p,'utf8')
export async function abrirPulso({modulos,entrada,formato,largura,dados,imagens={},three=false,metal=false}){
  const perfil=JSON.parse(ler(join(import.meta.dirname,'../canal.json')))
  const {width,height}=perfil.formats[formato]
  const altura=largura*height/width
  assert(Number.isInteger(altura)&&largura>=180&&largura<=width)
  const recursos={
    fontes:[
      ['Sprint',ttf('HTIS-Sprint','HTIS-Sprint'),'400'],
      ['Grotesk',ttf('Space-Grotesk','SpaceGrotesk_400Regular'),'400'],
      ['Grotesk',ttf('Space-Grotesk','SpaceGrotesk_700Bold'),'700'],
      ['Mono',ttf('DM-Mono','DMMono_400Regular'),'400']
    ],
    simbolos:{...imagens,volt:svg('HTIS-Volt'),branco:svg('HTIS-Branco'),preto:svg('HTIS-Preto')}
  }
  const browser=await openBrowser(metal)
  try{
    const pagina=await browser.newPage()
    const falhas=[]
    pagina.on('pageerror',e=>falhas.push(e.message))
    console.log('Chromium',browser.version(),largura,'×',altura)
    // Origem virtual privada. Nenhuma leitura fora dos módulos selecionados.
    const fontes=new Map([...Object.entries(modulos),['pulso.mjs',join(import.meta.dirname,'pulso.mjs')]])
    // Os planos híbridos usam os mesmos módulos locais do Studio, sem CDN.
    const imports={}
    if(three){
      const base=join(import.meta.dirname,'../../../node_modules/three')
      for(const nome of ['three.module.js','three.core.js'])fontes.set('three/'+nome,join(base,'build',nome))
      for(const nome of ['loaders/GLTFLoader.js','utils/BufferGeometryUtils.js','utils/SkeletonUtils.js']){
        fontes.set('addons/'+nome,join(base,'examples/jsm',nome))
      }
      imports.three='/three/three.module.js'
      imports['three/addons/']='/addons/'
    }
    await pagina.route('**/*',r=>{
      const url=new URL(r.request().url())
      if(url.origin!=='http://127.0.0.1')return r.abort()
      if(url.pathname==='/')return r.fulfill({contentType:'text/html',
        body:'<!doctype html><meta charset=utf-8><script type="importmap">'+JSON.stringify({imports})+'</script><canvas></canvas>'})
      const arquivo=fontes.get(url.pathname.slice(1))
      if(!arquivo)return r.abort()
      return r.fulfill({contentType:'text/javascript',body:ler(arquivo)})
    })
    await pagina.goto('http://127.0.0.1/')
    await pagina.evaluate(async({recursos,perfil,formato,entrada,dados,largura,altura})=>{
      for(const [familia,src,weight] of recursos.fontes){
        const font=new FontFace(familia,'url('+src+')',{weight})
        document.fonts.add(await font.load())
      }
      await document.fonts.ready
      const imgs={}
      for(const [key,src] of Object.entries(recursos.simbolos)){
        const img=new Image()
        img.src=src
        await img.decode()
        imgs[key]=img
      }
      const canvas=document.querySelector('canvas')
      canvas.width=largura
      canvas.height=altura
      const {iniciar,desenhar}=await import('./pulso.mjs')
      iniciar(canvas,imgs,perfil,formato)
      const {cena,preparar}=await import('./'+entrada)
      if(preparar)await preparar(dados)
      window.pintar=([chave,frame])=>{
        desenhar(frame,perfil.fps,()=>cena(chave,dados))
        return canvas.toDataURL('image/png').split(',')[1]
      }
    },{recursos,perfil,formato,entrada,dados,largura,altura})
    return {
      quadro:async(chave,n)=>{
        const png=await pagina.evaluate(arg=>window.pintar(arg),[chave,n])
        assert.deepEqual(falhas,[])
        return Buffer.from(png,'base64')
      },
      width:largura,height:altura,fps:perfil.fps,fechar:()=>browser.close()
    }
  }catch(e){await browser.close();throw e}
}

export async function exportar(pintor,{cache,out,chave,frames,mix,arquivo,maxKbps}){
  const {width,height,fps}=pintor
  assert(statSync(mix).isFile())
  mkdirSync(cache,{recursive:true})
  mkdirSync(out,{recursive:true})
  const tmp=mkdtempSync(join(cache,'render-'))
  const video=join(tmp,'previa.mp4')
  const limite=maxKbps ? ['-maxrate',maxKbps+'k','-bufsize',maxKbps*1.5+'k'] : []
  const ff=spawn('ffmpeg',[
    '-v','error','-nostdin','-f','image2pipe','-c:v','png','-framerate',String(fps),'-i','pipe:0',
    '-i',mix,'-map','0:v:0','-map','1:a:0',
    '-vf','scale=out_color_matrix=bt709:in_range=full:out_range=tv,format=yuv420p',
    '-c:v','libx264','-crf','15','-preset','fast','-g','60','-threads','5',
    ...limite,
    '-color_primaries','bt709','-color_trc','bt709','-colorspace','bt709',
    '-bsf:v','h264_metadata=colour_primaries=1:transfer_characteristics=1:matrix_coefficients=1:video_full_range_flag=0',
    '-c:a','aac','-ar','48000','-ac','2','-b:a','256k','-movflags','+faststart',video
  ],{stdio:['pipe','ignore','inherit']})
  const fim=once(ff,'close')
  try{
    for(let f=0;f<frames;f++){
      if(!ff.stdin.write(await pintor.quadro(chave,f)))await once(ff.stdin,'drain')
    }
  }finally{ff.stdin.end()}
  assert.equal((await fim)[0],0)
  // FFprobe informa seis casas decimais, inclusive quando o corte cai em 1/30 s.
  const seconds=Number((frames/fps).toFixed(6))
  validateVideo(video,{width,height,fps,frames,seconds})
  assert(statSync(video).size<100*2**20)
  renameSync(video,join(out,arquivo+'.mp4'))
  rmdirSync(tmp)
}
