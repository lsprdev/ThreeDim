import type { Page } from 'playwright-core'
import type { Treatment } from '../engine/effects/lens.ts'

type Frame = (n: number, text: boolean, look?: Partial<Treatment>) => string
declare global {
  interface Window {
    threeDimFrame: Frame
  }
}

// O navegador de captura carrega apenas o motor. Os arquivos da tomada ficam fora do servidor.
export async function prepareFilm(
  page: Page,
  url: string,
  width: number,
  height: number,
  episode = '003-mary-celeste',
  models?: Record<string, string>,
) {
  const errors: string[] = []
  page.on('pageerror', err => errors.push(err.message))
  page.on('console', m => {
    if (m.type() === 'error') errors.push(m.text())
  })
  await page.route(url + 'captura', route =>
    route.fulfill({
      contentType: 'text/html',
      body:
        '<!doctype html><link rel="icon" href="data:,"><script type="importmap">' +
        JSON.stringify({
          imports: {
            three: '/node_modules/three/build/three.module.js',
            'three/addons/': '/node_modules/three/examples/jsm/',
          },
        }) +
        '</script>',
    }),
  )
  await page.goto(url + 'captura')
  const backend = await page.evaluate(
    async ({ width, height, episode, models }) => {
      const path = '/episodes/' + episode + '/film.ts'
      window.threeDimFrame = (await (await import(path)).film(width, height, models)).frame
      const gl = document.createElement('canvas').getContext('webgl2')!
      const info = gl.getExtension('WEBGL_debug_renderer_info')
      return info ? (gl.getParameter(info.UNMASKED_RENDERER_WEBGL) as string) : 'WebGL2'
    },
    { width, height, episode, models },
  )
  async function frame(n: number, text = true, look?: Partial<Treatment>) {
    const jpg = await page.evaluate(({ n, text, look }) => window.threeDimFrame(n, text, look), {
      n,
      text,
      look,
    })
    if (errors.length) throw Error(errors.join('\n'))
    if (!jpg.startsWith('data:image/jpeg;base64,')) throw Error('Falha ao capturar quadro ' + n)
    return Buffer.from(jpg.split(',')[1], 'base64')
  }
  return { backend, frame }
}
