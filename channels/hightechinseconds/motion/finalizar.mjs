// Um corte, uma chamada e um SRT. Somente arquivos locais já aprovados.
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { readFileSync, renameSync, statSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { workspace } from '../../../engine/renderer/storage.ts'
import { hash } from '../../../engine/renderer/timeline.ts'
import { validateVideo } from '../../../engine/renderer/vertical.ts'
import { comEncerramento } from './rotacao.mjs'

const tempo = s => new Date(Math.round(s * 1000)).toISOString().slice(11, 23).replace('.', ',')
export function legendas(corpo, finais, opcao) {
  const { fps, finalizacao: { quadros } } = corpo
  const blocos = corpo.legendas.map(([a, b, texto]) => [a, Math.min(b, quadros / fps), texto])
  let inicio = 0
  for (const [a, b, texto] of opcao.legendagem) {
    assert(a === inicio && b > a && b <= finais.quadros)
    blocos.push([(quadros + a) / fps, (quadros + b) / fps, texto])
    inicio = b
  }
  assert.equal(inicio, finais.quadros)
  return blocos.map(([a, b, texto], i) => {
    assert(a >= (blocos[i - 1]?.[1] ?? 0) && a < b, 'O corte remove uma legenda ou há sobreposição.')
    assert(texto.trim() && texto.split('\n').length <= 2)
    return `${i + 1}\n${tempo(a)} --> ${tempo(b)}\n${texto}\n`
  }).join('\n')
}

function midia(raiz, edicao, nome) {
  assert(/^[a-z0-9_-]+$/.test(nome) && nome !== 'reel', 'Informe o MP4 de origem, sem o final.')
  const pasta = edicao.finalizacao?.temporario === true ? '.cache/threedim' : 'exports'
  const arquivo = join(raiz, pasta, edicao.id, nome + '.mp4')
  const { streams: [video, audio] } = JSON.parse(execFileSync('ffprobe', [
    '-v', 'error', '-show_streams', '-show_data_hash', 'sha256', '-of', 'json', arquivo,
  ]))
  assert(video.codec_name === 'h264' && video.avg_frame_rate === edicao.fps + '/1')
  assert(Number(video.nb_frames) === edicao.quadros && Number(video.start_time) === 0)
  assert(audio.channels === 2 && Number(audio.sample_rate) === 48000)
  return { arquivo, video, sha256: hash(readFileSync(arquivo)) }
}

function juntar(work, corpo, final, corte, duracao, fps) {
  // Copiar pacotes só é seguro quando nenhum quadro precisa de uma referência após o corte.
  const ffmpeg = (...args) => execFileSync('ffmpeg', ['-v', 'error', '-xerror', '-nostdin', ...args], { cwd: work })
  ffmpeg('-i', corpo, '-map', '0:v:0', '-c', 'copy', '-frames:v', String(corte), 'corpo.mp4')
  ffmpeg('-i', final, '-map', '0:v:0', '-c', 'copy', 'final.mp4')
  writeFileSync(join(work, 'lista.txt'), `file corpo.mp4\nduration ${corte / fps}\nfile final.mp4\n`)
  const amostras = corte * 48000 / fps
  const cauda = duracao * 48000 / fps
  assert(Number.isInteger(amostras) && Number.isInteger(cauda))
  // Últimos 15 ms do efeito de saída. A fala já terminou antes do corte.
  const audio = [
    `[1:a]atrim=end_sample=${amostras},asetpts=PTS-STARTPTS,afade=t=out:ss=${amostras - 720}:ns=720[a]`,
    `[2:a]atrim=end_sample=${cauda},asetpts=PTS-STARTPTS[b]`,
    '[a][b]concat=n=2:v=0:a=1[som]',
  ].join(';')
  ffmpeg('-f', 'concat', '-auto_convert', '0', '-i', 'lista.txt', '-i', corpo, '-i', final,
    '-filter_complex', audio, '-map', '0:v:0', '-map', '[som]', '-c:v', 'copy',
    '-c:a', 'aac', '-b:a', '256k', '-ar', '48000', '-ac', '2', '-movflags', '+faststart', 'reel.mp4')
}

// Na ordem de exibição, confira se até o último quadro é o que estava no original.
function pacotes(mp4) {
  const csv = execFileSync('ffprobe', ['-v', 'error', '-select_streams', 'v:0', '-show_packets',
    '-show_data_hash', 'sha256', '-show_entries', 'packet=pts,data_hash', '-of', 'csv=p=0', mp4],
    { encoding: 'utf8', maxBuffer: 8 * 1024 * 1024 })
  return csv.trim().split('\n').map(linha => linha.split(',')).sort(([a], [b]) => a - b).map(([, id]) => id)
}

export function finalizar(raiz, episodio) {
  return comEncerramento(raiz, episodio, ({ perfil, corpo, finais, opcao }) => {
    const { fps, format, finalizacao } = corpo
    assert(format === finais.format && fps === finais.fps, 'Ajuste a composição do final ao formato do vídeo.')
    const { width, height, maxBytesExclusive } = perfil.formats[format]
    const corte = finalizacao.quadros
    assert(Number.isInteger(corte) && corte > 0 && corte <= corpo.quadros)
    const frames = corte + finais.quadros
    const seconds = Number((frames / fps).toFixed(6))
    assert(seconds <= (finalizacao.limiteSegundos ?? Infinity), 'Duração acima do limite do episódio.')
    const srt = legendas(corpo, finais, opcao)
    const a = midia(raiz, corpo, finalizacao.corpo)
    const b = midia(raiz, finais, opcao.arquivo)
    assert(a.video.extradata_hash === b.video.extradata_hash && a.video.time_base === b.video.time_base,
      'As duas imagens precisam da mesma configuração H.264 para a junção sem recompressão.')
    const ficha = { episodio, final: opcao.id, corte, fps, frames, corpo: a.sha256, chamada: b.sha256 }
    const assinatura = hash(JSON.stringify({ ...ficha, receita: hash(readFileSync(import.meta.filename)) }))
    const entrega = workspace(raiz, episodio)
    try {
      const previa = join(entrega.work, 'reel.srt')
      writeFileSync(previa, srt)
      const reuso = entrega.reuse(assinatura)
      if (!reuso) {
        juntar(entrega.work, a.arquivo, b.arquivo, corte, finais.quadros, fps)
        // O Studio lê estes campos também nos projetos verticais, sem abrir o vídeo.
        const recibo = { ...ficha, episode: episodio, seconds, audio: true, format: { width, height, fps } }
        entrega.finish(assinatura, recibo, mp4 => {
          validateVideo(mp4, { width, height, fps, frames, seconds })
          assert(statSync(mp4).size < (maxBytesExclusive ?? Infinity))
          const origem = [...pacotes(a.arquivo).slice(0, corte), ...pacotes(b.arquivo)]
          assert(pacotes(mp4).every((id, i) => id === origem[i]), 'O corte alterou a sequência de imagens.')
        })
      }
      renameSync(previa, join(dirname(entrega.output), 'reel.srt'))
      return { episodio, final: opcao.nome, frames, seconds, reuso }
    } finally {
      entrega.close()
    }
  })
}

if (import.meta.main) {
  assert.equal(process.argv.length, 3, 'Use node channels/hightechinseconds/motion/finalizar.mjs <id>.')
  console.log(finalizar(resolve(import.meta.dirname, '../../..'), process.argv[2]))
}
