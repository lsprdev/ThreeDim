// A página contém os pôsteres e as trilhas AAC para alternar sem pular na fala.
import { execFileSync } from 'node:child_process'
import assert from 'node:assert/strict'
import { readFileSync, writeFileSync, renameSync, mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { lerRecurso } from '../../channels/hightechinseconds/kit.mjs'

const dir = import.meta.dirname
const { id, versoes } = JSON.parse(readFileSync(join(dir,'edicao.json')))
const out = resolve(dir,'../../exports',id)
const dados = (bytes,tipo) => 'data:'+tipo+';base64,'+bytes.toString('base64')
const svg = nome => dados(lerRecurso('02-Logos/SVG/HTIS-'+nome+'.svg'),'image/svg+xml')
const font = nome => dados(lerRecurso('04-Fontes/'+nome+'.ttf'),'font/ttf')
const nomes = {a:'Esquema', b:'Impacto', d:'Pulso'}
assert.deepEqual(Object.keys(versoes),Object.keys(nomes))
function trilhas(){
  const dir=mkdtempSync(join(tmpdir(),'threedim-escuta-'))
  try{
    const faixas=Object.values(versoes).map(nome=>{
      const aac=join(dir,nome+'.m4a')
      execFileSync('ffmpeg',['-v','error','-nostdin','-i',join(out,nome+'.mp4'),'-map','0:a:0','-c','copy',aac])
      return readFileSync(aac).toString('base64')
    })
    // O arquivo HTML embute uma única cópia da trilha comum a B e D.
    assert.equal(faixas[1]===faixas[2],true,'O AAC de D deve ser o de B')
    return faixas.slice(0,2)
  }finally{rmSync(dir,{recursive:true,force:true})}
}
const poster = file => dados(execFileSync('ffmpeg', [
  '-nostdin','-v','error','-ss','0.85','-i',join(out,file),'-an','-frames:v','1',
  '-vf','scale=540:960:flags=lanczos','-q:v','1','-f','image2pipe','-c:v','mjpeg','-'
]),'image/jpeg')
const players = Object.entries(versoes).map(([v,nome])=>{
  const file=nome+'.mp4'
  const label=v.toUpperCase()+' · '+nomes[v]
  return `<div class="opcao" data-v="${v}">
    <button class="nomes" aria-pressed="${v==='d'}" aria-label="Selecionar áudio de ${label}">
     <span class="indice">${v.toUpperCase()}</span>${nomes[v]}
     <svg class="on"><use href="#som"/></svg><svg class="off"><use href="#mudo"/></svg>
    </button>
    <a href="${file}" target="_blank" rel="noopener" title="Abrir ${label}" aria-label="Abrir ${label}"><svg><use href="#abrir"/></svg></a>
  </div>
  <button class="tela" data-v="${v}" aria-label="Reproduzir ${label}">
    <video playsinline preload="auto" muted lang="en-US" src="${file}" poster="${poster(file)}"></video>
  </button>`
}).join('\n')
const partes = {
  players, audios:JSON.stringify(trilhas()), marca:svg('Volt'), icone:svg('Perfil'),
  mono:font('DM-Mono/DMMono_400Regular'),
  texto:font('Space-Grotesk/SpaceGrotesk_400Regular'),
  forte:font('Space-Grotesk/SpaceGrotesk_700Bold')
}
const html = readFileSync(join(dir,'comparar.html'),'utf8').replace(/\{\{(\w+)\}\}/g,(_,key)=>partes[key])
writeFileSync(join(out,'comparar.html.tmp'),html)
renameSync(join(out,'comparar.html.tmp'),join(out,'comparar.html'))
// A prancha mostra o novo corte sem exigir JavaScript ou exibir a tela verde de B.
const quadros=[26,117,263,346]
const filtro=`select='${quadros.map(n=>'eq(n,'+n+')').join('+')}',scale=360:640:flags=lanczos,tile=4x1:padding=5:color=0x383c3f`
execFileSync('ffmpeg',['-nostdin','-y','-v','error','-i',join(out,versoes.d+'.mp4'),
  '-vf',filtro,'-frames:v','1','-q:v','1',join(out,'previa.jpg')])
