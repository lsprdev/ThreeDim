import { pathToFileURL } from 'node:url'
import { readFileSync } from 'node:fs'
import { parseArgs } from 'node:util'
import { resolve, relative } from 'node:path'
import { format, hash, timeline } from './timeline.ts'
import { rockstar } from './rockstar.ts'
import { assemble, board, render } from './render.ts'
import { localBackend, workspace } from './storage.ts'
import { rockstarComposition } from './composition.ts'

const usage =
  'pnpm threedim compare mary-celeste\n' +
  'pnpm threedim plan <exemplo|mary-celeste|id> [--json]\n' +
  'pnpm threedim render mary-celeste [--style ouro|gelo]\n' +
  'pnpm threedim render codigo-de-barras\n' +
  'pnpm threedim render ar-condicionado [--sem-patrocinio]\n' +
  'pnpm threedim preview mouse\n' +
  'pnpm threedim render rockstar [--style amarelo|vermelho] [--fov corredor=62]\n' +
  'pnpm threedim preview rockstar [--metal] [--format 9:16|16:9] [--width 180] [--fps 30] [--duration 10] [--scene corredor] [--fov corredor=62]'

export function request(args: string[], root: string) {
  const { values, positionals } = parseArgs({
    args,
    allowPositionals: true,
    options: {
      format: { type: 'string', default: '9:16' },
      width: { type: 'string' },
      fps: { type: 'string', default: '30' },
      duration: { type: 'string' },
      scene: { type: 'string' },
      fov: { type: 'string' },
      style: { type: 'string' },
      metal: { type: 'boolean', default: false },
    },
  })
  const [mode, name] = positionals
  if (
    positionals.length !== 2 ||
    !['preview', 'render'].includes(mode) ||
    !['rockstar', '001-rockstar'].includes(name)
  )
    throw Error(usage)
  const wide = values.format === '16:9'
  if (mode === 'render' && values.metal) throw Error('Use --metal somente com preview rockstar.')
  const width = mode === 'preview' ? (wide ? 320 : 180) : wide ? 1280 : 720
  const fmt = format(values.format, Number(values.width ?? width), Number(values.fps))
  const ep = rockstar(root)
  const edit = JSON.parse(readFileSync(resolve(root, 'episodes', ep.id, 'reels/edicao.json'), 'utf8'))
  const style: string = values.style ?? edit.style
  if (!['amarelo', 'vermelho'].includes(style)) throw Error('Use --style amarelo ou vermelho')
  if (mode === 'preview' && values.style !== undefined) throw Error('A prévia 3D não inclui legendas.')
  if (mode === 'render' && values.scene !== undefined) throw Error('Use preview para um plano isolado.')
  function identify(label: string) {
    const match = ep.shots.find((s, i) => s.id === label || String(i + 1).padStart(2, '0') === label)
    if (!match) throw Error('Plano desconhecido: ' + label)
    return match
  }
  const scene = values.scene === undefined ? undefined : identify(values.scene).id
  for (const [name, angle] of Object.entries(edit.fov)) identify(name).camera.fov = Number(angle)
  if (values.fov !== undefined) {
    const [label, angle, extra] = values.fov.split('=')
    if (!label || !angle || extra !== undefined) throw Error('Use --fov corredor=62')
    const shot = identify(label)
    if (scene && shot.id !== scene) throw Error('Selecione o mesmo plano em --scene e --fov')
    shot.camera.fov = Number(angle)
  }
  const duration = values.duration === undefined ? undefined : Number(values.duration)
  timeline(ep, fmt, 'validation', duration)
  return { mode, ep, fmt, scene, duration, style, metal: values.metal }
}

export async function main(args: string[], root = resolve(import.meta.dirname, '../..')) {
  if (args.includes('--help') || !args.length) {
    console.log(usage)
    return
  }
  if (
    args.length === 2 &&
    args[0] === 'compare' &&
    ['mary-celeste', '003-mary-celeste'].includes(args[1])
  ) {
    const { compose } = await import('../production/compose.ts')
    return compose(root)
  }
  if (args[0] === 'render' && ['ar-condicionado', '006-ar-condicionado'].includes(args[1])) {
    if (args.length !== 2 && !(args.length === 3 && args[2] === '--sem-patrocinio')) throw Error(usage)
    const { renderAir } = await import('../../episodes/006-ar-condicionado/render.ts')
    return renderAir(root, args.length === 2)
  }
  if (args[0] === 'plan') {
    if (args.length !== 2 && !(args.length === 3 && args[2] === '--json')) throw Error(usage)
    const { report } = await import('../production/read.ts')
    return report(root, args[1], args[2] === '--json')
  }
  if (args.length === 2 && args[0] === 'preview' && ['mouse', '002-mouse'].includes(args[1])) {
    const { previewMouse } = await import('../../studio/preview.ts')
    return previewMouse(root)
  }
  if (
    args.length === 2 &&
    args[0] === 'render' &&
    ['codigo-de-barras', '004-codigo-de-barras'].includes(args[1])
  ) {
    const { renderBarcode } = await import('../../episodes/004-codigo-de-barras/render.ts')
    return renderBarcode(root)
  }
  if (args[0] === 'render' && ['mary-celeste', '003-mary-celeste'].includes(args[1])) {
    if (args.length === 4 && args[2] === '--style' && (args[3] === 'ouro' || args[3] === 'gelo')) {
      const { compose } = await import('../production/compose.ts')
      return compose(root, args[3])
    }
    if (args.length !== 2) throw Error(usage)
    const { renderMary } = await import('../../episodes/003-mary-celeste/render.ts')
    return renderMary(root)
  }
  const { mode, ep, fmt, scene, duration, style, metal } = request(args, root)
  const session = workspace(root, ep.id)
  try {
    const backend = localBackend(root, session.work, metal)
    const plans = timeline(ep, fmt, backend.signature, duration)
    const final = mode === 'render' ? rockstarComposition(root, style, fmt, plans) : undefined
    if (final && session.reuse(final.signature)) {
      console.log('Entrega já verificada e sem alterações.')
      console.log(relative(root, session.output))
      return
    }
    const start = performance.now()
    const clips = await render(ep, fmt, backend, session.cache, { scene, duration })
    const assembled = performance.now()
    const frames = clips.reduce((n, c) => n + c.plan.frames, 0)
    const manifest = {
      date: new Date().toISOString(),
      episode: ep.id,
      mode,
      format: fmt,
      frames,
      seconds: frames / fmt.fps,
      three: 'r94',
      renderer: metal ? 'Metal' : process.env.THREEDIM_RENDERER ? 'externo' : 'SwiftShader',
      backend: backend.versions,
      ms: { render: Math.round(assembled - start) },
      shots: clips.map(({ plan, reused, ms, clip }) => ({
        ...plan,
        dependencies: ep.dependencies(plan),
        reused,
        ms,
        sha256: hash(clip),
      })),
    }
    let output: string
    if (final) {
      final.compose(
        session.work,
        clips.map(c => c.clip),
      )
      const ms = { ...manifest.ms, compose: Math.round(performance.now() - assembled) }
      output = session.finish(final.signature, { ...manifest, style, ms }, final.validate)
    } else {
      const video = assemble(clips, fmt)
      const sampled = performance.now()
      const sheet = board(clips, fmt)
      const ms = {
        ...manifest.ms,
        assemble: Math.round(sampled - assembled),
        board: Math.round(performance.now() - sampled),
      }
      output = session.preview(
        video,
        sheet,
        { ...manifest, ms, sha256: hash(video) },
        plans.map(s => s.key),
      )
    }
    console.table(manifest.shots.map(s => ({ plano: s.id, quadros: s.frames, cache: s.reused, ms: s.ms })))
    console.log(relative(root, output))
    return manifest
  } finally {
    session.close()
  }
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url)
  main(process.argv.slice(2)).catch(e => {
    console.error(e.message)
    process.exitCode = 1
  })
