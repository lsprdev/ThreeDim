// Este painel toca os MP4 independentes no navegador. Não gera uma montagem.
import {execFileSync} from 'node:child_process'
import {readFileSync,writeFileSync,renameSync} from 'node:fs'
import {join,resolve} from 'node:path'
import {lerRecurso} from '../../channels/hightechinseconds/kit.mjs'
import assert from 'node:assert/strict'
const base=import.meta.dirname
const ler=s=>readFileSync(join(base,s),'utf8')
const {id,opcoes,quadros,fps}=JSON.parse(ler('edicao.json'))
const out=resolve(base,'../../exports',id)
const imagens=(bytes,tipo='image/jpeg')=>'data:'+tipo+';base64,'+bytes.toString('base64')
const fonte=n=>imagens(lerRecurso('04-Fontes/'+n+'.ttf'),'font/ttf')
const icone=n=>imagens(lerRecurso('02-Logos/SVG/HTIS-'+n+'.svg'),'image/svg+xml')
const escape=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;')
const arte=[{f:13,y:695},{f:45,y:693},{f:13,y:1016}]
const poster=(i,detalhe=false)=>{
  const fp=join(out,opcoes[i].arquivo+'.mp4')
  const vf=detalhe?'crop=740:740:140:'+(arte[i].y-370)+',scale=182:182:flags=lanczos':'scale=540:960:flags=lanczos'
  return imagens(execFileSync('ffmpeg',['-nostdin','-v','error','-ss',String(arte[i].f/fps),
    '-i',fp,'-vf',vf,'-frames:v','1','-q:v','1','-f','image2pipe','-c:v','mjpeg','-']))
}
const videos=opcoes.map((op,i)=>`<video class="fim${i===0?' visivel':''}" preload="auto" playsinline lang="en" poster="${poster(i)}" src="${op.arquivo}.mp4"></video>`).join('\n')
const linhas=opcoes.map((op,i)=>`<div class="linha">
  <button type="button" class="opcao" aria-pressed="${i===0}" title="${escape(op.tom)}">
    <img alt="" src="${poster(i,true)}">
    <span><b><i>0${i+1}</i> ${escape(op.nome)} <svg><use href="#play"/></svg></b>
    <span lang="en">${escape(op.legendagem.map(p=>p[2]).join(' '))}</span></span>
  </button>
  <a href="${op.arquivo}.mp4" title="Abrir MP4 · ${escape(op.nome)}" aria-label="Abrir MP4 · ${escape(op.nome)}" target="_blank" rel="noopener"><svg><use href="#seta"/></svg></a>
</div>`).join('\n')
const aux={videos,linhas,v:icone('Volt'),fav:icone('Perfil'),duracao:quadros/fps,
  normal:fonte('Space-Grotesk/SpaceGrotesk_400Regular'),negrito:fonte('Space-Grotesk/SpaceGrotesk_700Bold'),mono:fonte('DM-Mono/DMMono_400Regular')}
const corpo=ler('comparar.html').replace(/\{\{(\w+)\}\}/g,(_,k)=>{assert(Object.hasOwn(aux,k));return aux[k]})
writeFileSync(join(out,'comparar.html.tmp'),corpo)
renameSync(join(out,'comparar.html.tmp'),join(out,'comparar.html'))
const inVideos=opcoes.flatMap(({arquivo},i)=>['-ss',String([48,45,13][i]/fps),'-i',join(out,arquivo+'.mp4')])
const vf='scale=360:640:flags=lanczos',sep=',pad=365:640:0:0:color=0x3a3d40'
execFileSync('ffmpeg',['-v','error','-y','-nostdin',...inVideos,'-filter_complex',
  `[0:v]${vf}${sep}[a];[1:v]${vf}${sep}[b];[2:v]${vf}[c];[a][b][c]hstack=inputs=3[v]`,
  '-map','[v]','-frames:v','1','-q:v','1',join(out,'previa.jpg')])
