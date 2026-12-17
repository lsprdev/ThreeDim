// Motor 2D deste ensaio. Instante absoluto por quadro, sem relógio de parede.
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { spawn } from 'node:child_process'
import { once } from 'node:events'
import { readFileSync, mkdirSync, writeFileSync, renameSync, statSync, mkdtempSync, rmdirSync, existsSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { openBrowser } from '../../studio/browser.ts'
import { validateVideo } from '../../engine/renderer/vertical.ts'
import { lerRecurso } from '../../channels/hightechinseconds/kit.mjs'

const pasta = import.meta.dirname
const raiz = resolve(pasta,'../..')
const ler = rel => readFileSync(join(pasta, rel), 'utf8')
const config = JSON.parse(ler('edicao.json'))
const {quadros, fps, versoes, id} = config
const cache = join(raiz, '.cache/threedim', id)
const saida = join(raiz, 'exports', id)
const {items:[fala]} = JSON.parse(ler('audio.json'))
const marcacao = JSON.parse(ler('tomada/tempos.json'))
assert.equal(marcacao.characters.join(''), fala.text)
assert.equal(createHash('sha256').update(readFileSync(join(pasta,'tomada/voz.mp3'))).digest('hex'),
  'c4c2944684c57ad5c4cdc3edd681d81a48a80d5b3c1944f16c008424c0f9d264')
const termos = [...fala.text.matchAll(/\S+/g)].map(m => {
  const t = marcacao.character_start_times_seconds[m.index]
  return [t + config.voz.findLast(p => p.corte <= t).deslocamento, m[0]]
})
const ms = n => new Date(Math.round(1000*n)).toISOString().substring(11,23).replace('.',',')
const srt = config.legendas.map(([ini,fim,texto],i)=>{
  assert(ini < fim && ini >= (config.legendas[i-1]?.[1]||0) && fim <= quadros/fps)
  assert(texto.split('\n').length<=2)
  const palavras = termos.filter(([t])=>t>=ini-.035 && t<fim).map(p=>p[1])
  assert.equal(texto.replaceAll('\n',' '), palavras.join(' '))
  return `${i+1}\n${ms(ini)} --> ${ms(fim)}\n${texto}\n`
}).join('\n')
assert.equal(config.legendas.map(([,,x])=>x.replaceAll('\n',' ')).join(' '),fala.text)
assert(quadros/fps<=20 && config.format==='9:16')
const [opcao, ...args] = process.argv.slice(2)
if(opcao === '--srt'){
  writeFileSync(join(pasta,'legendas.srt'),srt)
  console.log(termos.length,'palavras ·',config.legendas.length,'blocos')
  process.exit(0)
}
assert.equal(ler('legendas.srt'),srt,'Atualize o SRT com --srt')
const nomes = {a:'esquema',b:'impacto',d:'pulso'}
assert.deepEqual(Object.keys(nomes),Object.keys(versoes))
const lista = opcao === 'todos' ? Object.keys(nomes) : [opcao]
assert(lista.every(c => Object.hasOwn(nomes, c)), 'Use a, b, d, todos ou --srt.')
const prova = args[0] === '--prova'
const tempos = prova ? args[1].split(',').map(Number) : []
const w = prova ? Number(args[2]||360) : 1080
assert(Number.isInteger(w/9) && w>=180 && w<=1080 && tempos.every(t=>t>=0&&t<quadros/fps))
const h = w*16/9
const recurso = (rel,tipo) => 'data:'+tipo+';base64,'+lerRecurso(rel).toString('base64')
const font = (pasta,arquivo) => recurso('04-Fontes/'+pasta+'/'+arquivo+'.ttf','font/ttf')
const kit = {
  fontes: [
    ['Sprint',font('HTIS-Sprint','HTIS-Sprint'),'400'],
    ['Mono',font('DM-Mono','DMMono_400Regular'),'400'],
    ['Grotesk',font('Space-Grotesk','SpaceGrotesk_400Regular'),'400'],
    ['Grotesk',font('Space-Grotesk','SpaceGrotesk_700Bold'),'700']
  ],
  marcas: ['Volt','Preto','Branco'].map(cor=>recurso('02-Logos/SVG/HTIS-'+cor+'.svg','image/svg+xml'))
}
mkdirSync(cache,{recursive:true})
const browser = await openBrowser()
console.log('Chromium',browser.version(), '·',w,'×',h,'·',fps,'fps')
try {
  for (const v of lista) {
    const inicio=performance.now()
    const page=await browser.newPage()
    const erros=[]
    page.on('pageerror',e=>erros.push(e.message))
    // A origem de teste existe só no Chromium. Nenhum servidor ou acesso à rede.
    await page.route('**/*', async route => {
      const caminho = new URL(route.request().url()).pathname.slice(1)
      if(!caminho) return route.fulfill({contentType:'text/html', body:'<!doctype html><meta charset="utf-8"><canvas></canvas>'})
      if(['desenho.mjs','fone.mjs','grafismos.mjs',nomes[v]+'.mjs'].includes(caminho))
        return route.fulfill({contentType:'text/javascript',body:ler(caminho)})
      return route.abort()
    })
    await page.goto('http://127.0.0.1/')
    await page.evaluate(async ({w,h,config,kit,termos,modulo})=>{
      for (const [nome,data,peso] of kit.fontes) {
        const f=new FontFace(nome,'url('+data+')',{weight:peso})
        await f.load()
        document.fonts.add(f)
      }
      await document.fonts.ready
      const marcas=await Promise.all(kit.marcas.map(async src=>{
        const img=new Image()
        img.src=src
        await img.decode()
        return img
      }))
      const {inicio,quadro}=await import('./desenho.mjs')
      const {cena}=await import('./'+modulo+'.mjs')
      const tela=document.querySelector('canvas')
      tela.width=w
      tela.height=h
      inicio(tela,config,termos,marcas)
      window.pintar=(f)=>{
        quadro(f,cena)
        return tela.toDataURL('image/png').split(',')[1]
      }
    },{w,h,config,kit,termos,modulo:nomes[v]})
    const quadro = async i=> Buffer.from(await page.evaluate(f=>window.pintar(f),i),'base64')
    if(prova) {
      for (const [i,t] of tempos.entries())
        writeFileSync(join(cache,v+'-'+String(i).padStart(3,'0')+'.png'),await quadro(Math.min(quadros-1,Math.round(t*fps))))
    } else {
      const tmp=mkdtempSync(join(cache,'render-'+v+'-'))
      const video=join(tmp,'previa.mp4')
      // A quarta direção usa a faixa exata da B, sem outra compressão.
      const impacto=join(saida,versoes.b+'.mp4')
      const copiar=v==='d' && existsSync(impacto)
      const som=copiar?impacto:join(cache,(v==='d'?'b':v)+'-mix.wav')
      const codec=copiar?['-c:a','copy']:['-c:a','aac','-ar','48000','-ac','2','-b:a','256k']
      assert(statSync(som).isFile())
      const ff = spawn('ffmpeg',['-nostdin','-v','error','-f','image2pipe','-framerate',String(fps),
        '-c:v','png','-i','pipe:0','-i',som,'-map','0:v:0','-map','1:a:0',
        '-vf','scale=out_color_matrix=bt709:in_range=full:out_range=tv,format=yuv420p',
        '-c:v','libx264','-preset','fast','-crf','15','-g','60','-threads','5',
        '-color_primaries','bt709','-color_trc','bt709','-colorspace','bt709',
        '-bsf:v','h264_metadata=colour_primaries=1:transfer_characteristics=1:matrix_coefficients=1:video_full_range_flag=0',
        ...codec,'-movflags','+faststart',video],
        {stdio:['pipe','ignore','inherit']})
      const fim=once(ff,'close')
      try{
        for (let i=0;i<quadros;i++){
          const png=await quadro(i)
          if(!ff.stdin.write(png)) await once(ff.stdin,'drain')
          if((i+1)%90===0) console.log(v,i+1,'/',quadros,Math.round((performance.now()-inicio)/1000)+' s')
        }
      } finally { ff.stdin.end() }
      assert.equal((await fim)[0],0)
      assert.deepEqual(erros,[])
      validateVideo(video,{width:w,height:h,fps,frames:quadros,seconds:quadros/fps})
      assert(statSync(video).size<100*2**20)
      mkdirSync(saida,{recursive:true})
      renameSync(video,join(saida,versoes[v]+'.mp4'))
      rmdirSync(tmp)
    }
    assert.deepEqual(erros,[])
    await page.close()
    console.log(versoes[v], ((performance.now()-inicio)/1000).toFixed(2),'s')
  }
} finally {await browser.close()}
