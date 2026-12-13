import { execFileSync } from 'node:child_process'
import { readFileSync, writeFileSync } from 'node:fs'
import { join, relative } from 'node:path'
import { z } from 'zod'
import { renderVertical } from '../../engine/renderer/vertical.ts'
import { localStore } from '../../studio/local.ts'
import { hash } from '../../engine/renderer/timeline.ts'
import { fps, voiceHash, span, subtitles, timeline, type Campaign } from './edit.ts'
import { mix } from './mix.ts'

const config = z.strictObject({
  name: z.string().min(1).max(43),
  site: z.string().regex(/^[a-zA-Z0-9.-]{3,60}$/),
  color: z.string().regex(/^#[\da-fA-F]{6}$/),
  logo: z.string().regex(/^[\w-]+\.(svg|png|jpg)$/),
  voice: z
    .string()
    .regex(/^[\w-]+\.(mp3|wav)$/)
    .optional(),
  cues: z
    .array(
      z.strictObject({
        start: z.number().nonnegative(),
        end: z.number().positive(),
        text: z.string().min(1).max(42),
      }),
    )
    .min(1)
    .optional(),
})
const episode = '006-ar-condicionado'
function campaign(root: string) {
  const folder = join(root, 'local', episode)
  const { logo, voice, ...ad } = config.parse(
    JSON.parse(readFileSync(join(root, 'episodes', episode, 'campanha.json'), 'utf8')),
  )
  if (
    !!voice !== !!ad.cues ||
    (!voice && (ad.name !== 'China Brasil' || ad.site !== 'atcchinabrasil.com' || logo !== 'atc.svg'))
  )
    throw Error('Uma nova campanha exige a fala e as legendas correspondentes.')
  const file = voice ? join(folder, voice) : undefined
  if (file && ad.cues) {
    const duration = Number(
      execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', file], {
        encoding: 'utf8',
      }),
    )
    if (
      !(duration >= 5 && duration <= span + 0.00001) ||
      ad.cues.some(
        (c, i, a) => c.end > span + 0.00001 || c.start >= c.end || c.start < (a[i - 1]?.end ?? 0),
      ) ||
      !ad.cues.some(c => /\bpatrocinador\b/i.test(c.text))
    )
      throw Error('Confira a identificação do patrocinador e os limites da inserção de 6,3 segundos.')
  }
  const bytes = readFileSync(join(folder, logo))
  const type = logo.endsWith('.svg') ? 'svg+xml' : logo.endsWith('.png') ? 'png' : 'jpeg'
  const brand: Campaign = { ...ad, logo: 'data:image/' + type + ';base64,' + bytes.toString('base64') }
  return { brand, file }
}
export async function renderAir(root: string, withSponsor = true) {
  const folder = join(root, 'episodes', episode)
  const ids: Record<string, string> = JSON.parse(readFileSync(join(folder, 'modelos.json'), 'utf8'))
  const { brand, file } = withSponsor ? campaign(root) : { brand: null, file: undefined }
  const edit = timeline(brand)
  const store = localStore()
  const models: Record<string, string> = { campanha: JSON.stringify(brand) }
  try {
    for (const [name, id] of Object.entries(ids)) {
      const glb = store.asset(id, 'glb')
      if (!glb || 'glb-' + hash(Buffer.from(glb)) !== id)
        throw Error('Modelo ausente ou alterado em ' + name)
      models[name] = name === 'Davi' ? id : '/local/' + id + '.glb'
    }
  } finally {
    store.close()
  }
  const srt = subtitles(edit.cues)
  const result = await renderVertical(root, {
    episode,
    fps,
    seconds: edit.seconds,
    voiceHash,
    shots: edit.shots,
    subtitles: () => srt,
    generateSrt: true,
    mix: (voice, work) => mix(voice, work, withSponsor, file),
    models,
    sources: [
      ...['render', 'film', 'mix', 'edit', 'graphics'].map(k => 'episodes/' + episode + '/' + k + '.ts'),
      'engine/animation/parts.ts',
      'library/turno.ts',
      'library/characters/acoes.json',
      'library/catalog.ts',
      ...(file ? [relative(root, file)] : []),
    ],
  })
  writeFileSync(join(folder, 'legendas.srt'), srt)
  return result
}
