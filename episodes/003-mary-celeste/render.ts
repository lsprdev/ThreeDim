import { renderVertical } from '../../engine/renderer/vertical.ts'
import { fps, seconds, voiceHash, shots, subtitles } from './edit.ts'
import { mix } from './mix.ts'

export function renderMary(root: string) {
  const episode = '003-mary-celeste'
  return renderVertical(root, {
    episode,
    fps,
    seconds,
    voiceHash,
    shots,
    subtitles,
    mix,
    sources: [
      'engine/animation/motion.ts',
      'engine/shapes.ts',
      'engine/cameras/cinematic.ts',
      'engine/lighting/atmosphere.ts',
      'library/objects/brigantine.ts',
      'library/environments/ocean.ts',
      'library/environments/kit.ts',
      'library/environments/sea.ts',
      ...['edit', 'mix', 'interiors', 'film', 'render'].map(
        name => 'episodes/' + episode + '/' + name + '.ts',
      ),
    ],
  })
}
