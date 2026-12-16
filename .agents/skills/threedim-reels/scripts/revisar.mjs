// Uso na raiz do ThreeDim. A revisão não invoca o renderizador nem serviços de voz.
import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { createReadStream, mkdtempSync, readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'

const usage = 'node revisar.mjs <id> (--sem-patrocinio | --insercao <início> <fim>) [--pranchas]'
const read = path => readFileSync(path, 'utf8').replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n')
const sponsor = /\bpatrocinador\b/iu
function check(ok, message) {
  if (!ok) throw Error(message)
}
function timestamp(s) {
  const m = /^(\d{2}):([0-5]\d):([0-5]\d),(\d{3})$/.exec(s)
  check(m, 'Tempo SRT inválido em ' + s)
  return Number(m[1]) * 3600 + Number(m[2]) * 60 + Number(m[3]) + Number(m[4]) / 1000
}
function captions(path, seconds) {
  let last = 0
  return read(path).trim().split(/\n[ \t]*\n+/).map((block, i) => {
    const [index, range, ...lines] = block.split('\n')
    const times = range?.trim().split(/\s+-->\s+/)
    const text = lines.join(' ').trim()
    check(Number(index) === i + 1 && times?.length === 2 && text, 'Bloco SRT inválido em ' + (i + 1))
    const [start, end] = times.map(timestamp)
    check(start >= last && end > start && end <= seconds + 0.001, 'Revise os tempos da legenda ' + index)
    last = end
    return { start, end, text }
  })
}
function insertion(args, cues, post, starts, fps, seconds) {
  const identified = cues.filter(c => sponsor.test(c.text))
  if (args.length === 1 && args[0] === '--sem-patrocinio') {
    check(!identified.length && !/#publi\b/iu.test(post), 'Confira possíveis vestígios de publicidade no SRT ou no post.')
    return 'sem inserção'
  }
  check(args.length === 3 && args[0] === '--insercao', usage)
  const [a, b] = args.slice(1).map(s => Number(s.replace(',', '.')))
  check(a > 0 && b < seconds && b - a >= 5 - 1e-6 && b - a <= 8 + 1e-6,
    'Reserve de 5 a 8 s com história antes e depois da inserção.')
  check([a, b].every(s => starts.some(n => Math.abs(n / fps - s) < 0.001)),
    'A inserção deve começar e terminar no corte dos planos. Use os tempos dos quadros.')
  check(/^#publi\b/iu.test(post), 'A descrição precisa começar com #publi.')
  const inside = cues.filter(c => c.end > a + 0.001 && c.start < b - 0.001)
  check(inside.every(c => c.start >= a - 0.001 && c.end <= b + 0.001),
    'Uma legenda atravessa o corte do anúncio.')
  check(identified.length && identified.every(c => inside.includes(c)),
    'Confira a palavra “patrocinador” dentro da inserção e somente nela.')
  if (/link na descrição/iu.test(inside.map(c => c.text).join(' ')))
    check(/https?:\/\/[^\s/]+/iu.test(post), 'Falta o link prometido na descrição.')
  return (b - a).toFixed(3) + ' s de inserção, ' + inside.length + ' legendas no trecho'
}
function sheets(movie, starts, frames) {
  const picks = starts.flatMap((first, i) => {
    const last = (starts[i + 1] ?? frames) - 1
    return [first, Math.floor((first + last) / 2), last]
  })
  check(new Set(picks).size === picks.length, 'Plano com menos de 3 quadros. Revise o corte individualmente.')
  const out = mkdtempSync(join('.cache', 'revisao-reel-'))
  // Uma soma linear de centenas de amostras estoura o limite de profundidade do FFmpeg.
  function escolher(quadros) {
    if (quadros.length <= 16) return quadros.map(n => 'eq(n\\,' + n + ')').join('+')
    const meio = Math.floor(quadros.length / 2)
    return '(' + escolher(quadros.slice(0, meio)) + ')+(' + escolher(quadros.slice(meio)) + ')'
  }
  const filter = 'select=' + escolher(picks) +
    ',scale=180:320,tile=6x4:padding=4:color=0x222831'
  execFileSync('ffmpeg', ['-v', 'error', '-xerror', '-nostdin', '-i', movie, '-an', '-vf', filter,
    '-fps_mode', 'passthrough', '-q:v', '2', join(out, '%03d.jpg')])
  const count = readdirSync(out).length
  check(count === Math.ceil(starts.length / 8), 'Faltaram imagens na revisão. Confira ' + out)
  console.log(count + ' prancha(s) em ' + out + ' · início, meio e fim de cada plano, dois planos por linha.')
}
async function main() {
  const [id, ...args] = process.argv.slice(2)
  check(/^\d+-[a-z0-9-]+$/.test(id ?? ''), usage)
  const review = args.at(-1) === '--pranchas'
  if (review) args.pop()
  const ep = join('episodes', id)
  const movie = join('exports', id, 'reel.mp4')
  const meta = JSON.parse(read(join('.cache', 'threedim', id, 'final.json')))
  const { frames, seconds, cuts, format } = meta
  const { fps, width, height } = format
  check(meta.episode === id && width * 16 === height * 9 && fps > 0 &&
    Number.isInteger(frames) && Math.abs(seconds * fps - frames) < 0.001, 'Manifesto 9:16 inconsistente.')
  const starts = cuts.map(c => c.frame)
  check(starts[0] === 0 && starts.every((n, i) => Number.isInteger(n) && n < frames && (!i || n > starts[i - 1])),
    'Cortes sem ordem ou fora do vídeo.')
  const cues = captions(join(ep, 'legendas.srt'), seconds)
  const post = read(join(ep, 'descricao.txt'))
  check(post.trim().length, 'Descrição vazia.')
  const ad = insertion(args, cues, post, starts, fps, seconds)
  const hash = createHash('sha256')
  for await (const buf of createReadStream(movie)) hash.update(buf)
  check(hash.digest('hex') === meta.sha256, 'Este MP4 não corresponde ao manifesto local.')
  const { streams } = JSON.parse(execFileSync('ffprobe',
    ['-v', 'error', '-show_streams', '-of', 'json', movie], { encoding: 'utf8' }))
  const video = streams.find(s => s.codec_type === 'video')
  const audio = streams.find(s => s.codec_type === 'audio')
  const [num, den] = (video?.avg_frame_rate ?? '').split('/').map(Number)
  check(video?.codec_name === 'h264' && video.width === width && video.height === height &&
    num / den === fps && Number(video.nb_frames) === frames && Math.abs(video.duration - seconds) < 0.001,
    'Formato, quadros ou duração do vídeo divergentes.')
  check(audio?.codec_name === 'aac' && audio.channels === 2 && Number(audio.sample_rate) === 48000 &&
    Math.abs(audio.duration - seconds) < 0.025, 'Áudio ausente, fora do formato ou com duração incorreta.')
  if (review) sheets(movie, starts, frames)
  console.log([id, width + '×' + height, fps + ' fps', seconds + ' s', starts.length + ' planos',
    cues.length + ' legendas', ad].join(' · '))
  console.log('Confira a locução, as imagens e o destino das chamadas no player.')
}
main().catch(err => {
  console.error(err.message)
  process.exitCode = 1
})
