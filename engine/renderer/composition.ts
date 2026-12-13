import { execFileSync } from 'node:child_process'
import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { hash, type Format, type Plan } from './timeline.ts'

export function rockstarComposition(root: string, style: string, fmt: Format, plans: Plan[]) {
  const ranges = plans.map(s => [s.start, s.frames])
  const approved = [[0, 54], [54, 94], [148, 62], [210, 45], [255, 45]]
  if (fmt.width !== 720 || fmt.height !== 1280 || fmt.fps !== 30 ||
      JSON.stringify(ranges) !== JSON.stringify(approved)) {
    throw Error('A narração da Rockstar exige 720 × 1280 a 30 fps por 10 s. Use preview para outros formatos.')
  }
  const dir = join(root, 'episodes/001-rockstar/reels')
  const script = join(dir, 'finalizar.sh')
  const audio = join(dir, 'rockstar-vertical.mp4')
  if (!existsSync(audio)) {
    throw Error('A finalização requer episodes/001-rockstar/reels/rockstar-vertical.mp4 na máquina de produção. Use pnpm threedim preview rockstar para revisar a imagem.')
  }
  const sources = [script, join(dir, 'card.swift'), audio].map(file => hash(readFileSync(file)))
  const signature = hash(JSON.stringify([style, sources, plans.map(s => s.key)]))

  function compose(work: string, clips: Buffer[]) {
    execFileSync('bash', [script, style], {
      cwd: work,
      input: Buffer.concat(clips),
      stdio: ['pipe', 'ignore', 'inherit'],
    })
  }
  function audioHash(file: string) {
    return execFileSync('ffmpeg', ['-v', 'error', '-xerror', '-i', file, '-map', '0:a:0',
      '-c:a', 'copy', '-f', 'hash', 'pipe:1'], { encoding: 'utf8' })
  }
  function validate(file: string) {
    const { streams } = JSON.parse(execFileSync('ffprobe', [
      '-v', 'error', '-count_frames', '-show_entries',
      'stream=codec_name,width,height,avg_frame_rate,nb_read_frames,start_time,duration',
      '-of', 'json', file,
    ], { encoding: 'utf8' }))
    const [video, sound] = streams
    if (streams.length !== 2 || video.codec_name !== 'h264' || sound.codec_name !== 'aac' ||
        video.width !== fmt.width || video.height !== fmt.height || video.avg_frame_rate !== '30/1' ||
        Number(video.nb_read_frames) !== 300 ||
        [video, sound].some(s => Number(s.start_time) !== 0 || Number(s.duration) !== 10) ||
        audioHash(file) !== audioHash(audio)) {
      throw Error('O Reel falhou na conferência de imagem, duração ou áudio. A entrega anterior foi preservada.')
    }
  }
  return { signature, compose, validate }
}
