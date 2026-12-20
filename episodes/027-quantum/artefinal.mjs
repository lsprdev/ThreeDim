// Uma única capa e uma prancha. O capítulo de abertura já contém a foto usada.
import {existsSync,mkdirSync,writeFileSync,mkdtempSync,renameSync,rmSync,statSync} from 'node:fs'
import {join} from 'node:path'
import {execFileSync} from 'node:child_process'
import assert from 'node:assert/strict'
import {abrirPulso} from '../../channels/hightechinseconds/motion/render.mjs'
import {ep,out,cache} from './cronologia.mjs'
const filme=join(out,'reel.mp4')
const origem=existsSync(filme)?filme:join(cache,'preview.mp4')
const destino=process.argv[2]??out
mkdirSync(destino,{recursive:true})
const dir=mkdtempSync(join(destino===out?cache:destino,'imprensa-'))
const ff=args=>execFileSync('ffmpeg',['-nostdin','-v','error','-xerror',...args],{maxBuffer:16*1024*1024})
try{
  const still=ff(['-ss','108.94','-i',origem,'-map','0:v:0','-frames:v','1','-f','image2pipe','-c:v','png','-'])
  const pintor=await abrirPulso({modulos:{'capa.mjs':join(ep,'capa.mjs')},entrada:'capa.mjs',
    formato:'16:9',largura:1920,dados:{},imagens:{lab:'data:image/png;base64,'+still.toString('base64')}})
  try{writeFileSync(join(dir,'arte.png'),await pintor.quadro('capa',0))}finally{await pintor.fechar()}
  const arte=join(dir,'capa.jpg')
  ff(['-i',join(dir,'arte.png'),'-frames:v','1','-q:v','2','-pix_fmt','yuvj444p',arte])
  assert(statSync(arte).size<2*1024*1024)
  renameSync(arte,join(destino,'capa.jpg'))
  if(origem===filme){
    const quadros=[33.93,108.94,266.1,331.1,409.58,530.59]
    const args=quadros.flatMap(t=>['-ss',String(t),'-i',filme])
    const canais=quadros.map((_,i)=>'['+i+':v]scale=640:360:flags=lanczos,setsar=1[p'+i+']')
    const painel=join(dir,'previa.jpg')
    canais.push('[p0][p1][p2][p3][p4][p5]xstack=inputs=6:layout=0_0|640_0|1280_0|0_360|640_360|1280_360[grade]')
    ff([...args,'-filter_complex',canais.join(';'),'-map','[grade]','-frames:v','1','-q:v','2','-pix_fmt','yuvj444p',painel])
    renameSync(painel,join(destino,'previa.jpg'))
  }
}finally{rmSync(dir,{recursive:true,force:true})}
