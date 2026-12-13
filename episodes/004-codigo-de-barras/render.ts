import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { renderVertical } from '../../engine/renderer/vertical.ts'
import { localStore } from '../../studio/local.ts'
import { hash } from '../../engine/renderer/timeline.ts'
import { fps, seconds, voiceHash, shots, subtitles } from './edit.ts'
import { mix } from './mix.ts'

export function renderBarcode(root: string) {
  const episode = '004-codigo-de-barras'
  const ids = JSON.parse(readFileSync(join(root, 'episodes', episode, 'modelos.json'), 'utf8'))
  const library = localStore()
  const models: Record<string, string> = {}
  try {
    for (const name of ['Suco', 'Leitor', 'Caixa', 'Mercado']) {
      const id = ids[name],
        bytes = library.asset(id, 'glb')
      if (!bytes || 'glb-' + hash(Buffer.from(bytes)) !== id)
        throw Error('Modelo ausente ou alterado. Reimporte os GLBs do Blender. Peça: ' + name)
      models[name] = '/local/' + id + '.glb'
    }
  } finally {
    library.close()
  }
  return renderVertical(root, {
    episode,
    fps,
    seconds,
    voiceHash,
    shots,
    subtitles,
    mix,
    models,
    sources: ['render', 'film', 'mix', 'edit'].map(key => 'episodes/' + episode + '/' + key + '.ts'),
  })
}
