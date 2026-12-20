// Montagem horizontal. Antes de substituir a entrega, decodificar o filme e
// comparar os hashes de cada quadro, inclusive nos sete pontos de junção.
import assert from 'node:assert/strict'
import {execFileSync,spawnSync} from 'node:child_process'
import {join,relative} from 'node:path'
import {readFileSync,writeFileSync,renameSync,statSync} from 'node:fs'
import {hash} from '../../engine/renderer/timeline.ts'
import {workspace} from '../../engine/renderer/storage.ts'
import {validateVideo} from '../../engine/renderer/vertical.ts'
import {comEncerramento} from '../../channels/hightechinseconds/motion/rotacao.mjs'
import {legendar,srt} from './legendas.mjs'
import {raiz,cache,ler,filme,cfg,trilha,fps,out,ep,abertura} from './cronologia.mjs'

const area=join(cache,'planos')
const lerJSON=p=>JSON.parse(readFileSync(p,'utf8'))
const dados=p=>JSON.parse(execFileSync('ffprobe',['-v','error','-show_streams','-show_data_hash','sha256','-of','json',p])).streams
const sha=p=>hash(readFileSync(p))
const segundos=n=>+(n/fps).toFixed(6)
function pacotes(path){
  const txt=execFileSync('ffprobe',['-v','error','-select_streams','v:0','-show_packets','-show_data_hash','sha256',
    '-show_entries','packet=pts,data_hash','-of','csv=p=0',path],{encoding:'utf8',maxBuffer:8*1024*1024})
  return txt.trim().split('\n').map(s=>s.split(',')).sort(([a],[b])=>a-b).map(([pts,id],i)=>{
    assert(+pts===512*i&&/^SHA256:[0-9a-f]{64}$/.test(id),path+' '+i)
    return id
  })
}
function volume(path){
  const a=spawnSync('ffmpeg',['-nostdin','-xerror','-hide_banner','-nostats','-i',path,'-vn',
    '-af','loudnorm=print_format=json','-f','null','-'],{encoding:'utf8'})
  assert.equal(a.status,0,a.stderr)
  const l=JSON.parse(a.stderr.slice(a.stderr.lastIndexOf('\n{'),a.stderr.lastIndexOf('}')+1))
  const lufs=Number(l.input_i),pico=Number(l.input_tp)
  assert(lufs>=-18&&lufs<=-13&&pico< -1)
  return {lufs,pico}
}
function plano(nome,inicio,fim){
  const arquivo=join(area,nome+'.mp4')
  const [v]=dados(arquivo)
  const sha256=sha(arquivo)
  assert.equal(+v.nb_frames,fim-inicio,nome)
  assert.equal(v.time_base,'1/15360')
  assert.equal(v.avg_frame_rate,fps+'/1')
  assert.equal(v.color_space,'bt709')
  const meta=nome==='abertura'?{}:lerJSON(join(area,nome+'.json'))
  if(meta.sha256){
    assert.equal(sha256,meta.sha256)
    assert.equal(meta.fim-meta.inicio,fim-inicio)
  }
  return {nome,inicio,fim,sha256,segundos:meta.segundos,config:v.extradata_hash}
}
function montar({opcao,finais,perfil}){
  const {width,height}=perfil.formats['16:9']
  const frames=filme.total,seconds=segundos(frames)
  const format={width,height,fps,frames,seconds}
  assert(filme.fim===cfg.finalizacao.quadros&&frames===filme.fim+finais.quadros&&seconds<=600)
  const legendas=legendar(opcao),texto=srt(legendas)
  const trechos=[plano('abertura',0,cfg.abertura)]
  for(let i=3;i<9;i++)trechos.push(plano('cap'+(i+1),filme.capitulos[i][0],filme.capitulos[i+1]?.[0]??filme.fim))
  trechos.push(plano(opcao.id,filme.fim,frames))
  assert.equal(new Set(trechos.map(p=>p.config)).size,1,'Parâmetros do H.264 incompatíveis')
  const sons=[[join(cache,'mix.wav'),cfg.abertura]]
  for(const [nome,v] of Object.entries(trilha.tomadas)){
    sons.push([join(cache,'som',nome+'-mix.wav'),v.fim-v.inicio])
  }
  sons.push([join(raiz,'exports',finais.id,opcao.arquivo+'.mp4'),finais.quadros])
  assert.equal(sons.reduce((n,[,q])=>n+q,0),frames)
  for(const [path,quadros] of sons){
    const faixa=dados(path).find(v=>v.codec_type==='audio')
    assert(+faixa.sample_rate===48000&&faixa.channels===2&&+faixa.duration>=quadros/fps-.000002)
  }
  const info={episode:cfg.id,seconds,audio:true,format,final:opcao.id,voz:trilha.voz,
    cenas:filme.cenas.length,planos:filme.planos.length+abertura.planos.length,legendas:legendas.length,
    capitulos:filme.capitulos,trechos,sons:sons.map(([p,q])=>({sha256:sha(p),quadros:q}))}
  const signature=hash(JSON.stringify([info,sha(import.meta.filename),texto]))
  const job=workspace(raiz,cfg.id)
  try{
    const srtTmp=join(job.work,'reel.srt')
    writeFileSync(srtTmp,texto)
    if(!job.reuse(signature)){
      const tic=performance.now()
      const lista=trechos.map(p=>"file '"+relative(job.work,join(area,p.nome+'.mp4'))+"'\nduration "+(p.fim-p.inicio)/fps+'\n').join('')
      writeFileSync(join(job.work,'planos.txt'),lista)
      const audio=sons.map(([,q],i)=>{
        const n=q*48000/fps
        const cauda=i?'':',afade=t=out:ss='+(n-960)+':ns=960'
        return '['+(i+1)+':a]atrim=end_sample='+n+',asetpts=PTS-STARTPTS'+cauda+'[s'+i+']'
      })
      audio.push(sons.map((_,i)=>'[s'+i+']').join('')+'concat=n='+sons.length+':v=0:a=1[som]')
      execFileSync('ffmpeg',['-v','error','-nostdin','-xerror','-f','concat','-safe','0','-auto_convert','0','-i','planos.txt',
        ...sons.flatMap(([p])=>['-i',p]),'-filter_complex',audio.join(';'),'-map','0:v:0','-map','[som]',
        '-c:v','copy','-c:a','aac','-b:a','256k','-ar','48000','-ac','2','-movflags','+faststart',
        '-metadata','title='+ler('projeto').title,'-metadata','artist=High Tech In Seconds','-metadata:s:a:0','language=eng','reel.mp4'],{cwd:job.work})
      info.montagem=+((performance.now()-tic)/1000).toFixed(2)
      console.log('Montagem em',info.montagem,'s. Conferindo a entrega.')
      job.finish(signature,info,path=>{
        validateVideo(path,format)
        const [v]=dados(path)
        assert.equal(v.color_space,'bt709')
        const saida=pacotes(path)
        assert.equal(saida.length,frames)
        for(const p of trechos){
          const parte=pacotes(join(area,p.nome+'.mp4'))
          assert.equal(parte.length,p.fim-p.inicio)
          assert(parte.every((id,j)=>id===saida[p.inicio+j]),p.nome)
        }
        info.medicao=volume(path)
        info.bytes=statSync(path).size
        console.log('Quadros e áudio verificados',info.medicao)
      })
    }
    renameSync(srtTmp,join(out,'reel.srt'))
    return {opcao:opcao.id,format,legendas:legendas.length,entrega:relative(raiz,job.output)}
  }finally{job.close()}
}
if(import.meta.main)console.log(comEncerramento(raiz,cfg.id,montar))
