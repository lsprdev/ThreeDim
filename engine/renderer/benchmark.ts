import { spawn } from 'node:child_process'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { once } from 'node:events'
import { pathToFileURL } from 'node:url'
import { request } from './cli.ts'
import { angleDirectory, compileRenderer } from './storage.ts'
import { timeline } from './timeline.ts'

const modes = ['SwiftShader', 'Metal'] as const
type Mode = (typeof modes)[number]
type Sample = { id: string; frames: number; bytes: number; input: Buffer }
const round = (n: number) => Number(n.toFixed(2))

// A leitura de RGBA sincroniza a GPU. Consumir exatamente a mesma saída nos dois casos.
// O pico medido pelo time é do processo nativo, sem incluir Node e sem somar memória de GPU.
async function measure(binary: string, mode: Mode, angle: string, sample: Sample, collect: boolean) {
  const { id, frames, bytes, input } = sample
  const positions = collect ? [0, Math.floor(frames / 2), frames - 1].map(i => i * bytes) : []
  const pixels = Buffer.alloc(positions.length * bytes)
  const start = performance.now()
  const child = spawn('/usr/bin/time', ['-l', '/usr/bin/env', 'DYLD_LIBRARY_PATH=' + angle, binary], {
    env: { LC_ALL: 'C' },
  })
  const done = once(child, 'close')
  let log = '',
    offset = 0,
    first = 0
  child.stderr.setEncoding('utf8').on('data', text => {
    log += text
  })
  // Se a inicialização do ANGLE falhar antes dos pacotes, preservar o diagnóstico do filho.
  child.stdin.on('error', err => {
    log += '\n' + err.message
  })
  child.stdin.end(input)
  for await (const data of child.stdout) {
    const end = offset + data.length
    if (!first && end >= bytes) first = performance.now() - start
    for (const [i, pos] of positions.entries()) {
      const left = Math.max(offset, pos),
        right = Math.min(end, pos + bytes)
      if (right > left) data.copy(pixels, i * bytes + left - pos, left - offset, right - offset)
    }
    offset = end
  }
  const [status] = await done
  const ms = performance.now() - start
  const driver = log.match(/^renderer (.+)$/m)?.[1]
  const rss = Number(log.match(/(\d+)\s+maximum resident set size/)?.[1])
  if (status !== 0 || !driver?.includes(mode) || !rss || offset !== frames * bytes) {
    throw Error('Medição inválida em ' + id + ' com ' + mode + '\n' + log)
  }
  return { id, ms, first, rss, pixels, driver }
}

function difference(a: Buffer, b: Buffer) {
  let absolute = 0,
    squared = 0
  for (let i = 0; i < a.length; i++) {
    if (i % 4 === 3) continue
    const delta = a[i] - b[i]
    absolute += Math.abs(delta)
    squared += delta * delta
  }
  const channels = (a.length * 3) / 4
  return {
    erroMedioRGB: round(absolute / channels),
    psnrDb: round(10 * Math.log10((255 ** 2 * channels) / squared)),
  }
}

export async function benchmark() {
  if (process.platform !== 'darwin') throw Error('A comparação com Metal requer macOS.')
  const root = resolve(import.meta.dirname, '../..')
  const angle = angleDirectory()
  const work = mkdtempSync(join(tmpdir(), 'threedim-benchmark-'))
  try {
    const now = performance.now()
    const { ep, fmt } = request(['render', 'rockstar'], root)
    const samples = timeline(ep, fmt, 'benchmark').map(plan => ({
      id: plan.id,
      frames: plan.frames,
      bytes: fmt.width * fmt.height * 4,
      input: Buffer.concat([...ep.packets(plan, fmt)]),
    }))
    const total = samples.reduce((n, s) => n + s.frames, 0)
    console.log({
      ...fmt,
      quadros: total,
      pacotesMs: round(performance.now() - now),
      node: process.version,
    })
    const binary = (mode: Mode) => join(work, mode)
    for (const mode of modes) {
      const start = performance.now()
      compileRenderer(root, binary(mode), mode === 'Metal')
      console.log(mode, 'compilação em ms', round(performance.now() - start))
    }

    const runs = []
    const images = new Map<Mode, Buffer[]>()
    for (let pass = 1; pass <= 3; pass++) {
      for (const mode of pass % 2 ? modes : [...modes].reverse()) {
        const results = []
        for (const sample of samples)
          results.push(await measure(binary(mode), mode, angle, sample, pass === 1))
        if (pass === 1) {
          console.log(results[0].driver)
          images.set(
            mode,
            results.map(r => r.pixels),
          )
        }
        const ms = results.reduce((n, s) => n + s.ms, 0)
        const run = {
          modo: mode,
          rodada: pass,
          ms: round(ms),
          msPorQuadro: round(ms / total),
          atePrimeirosQuadrosMs: round(results.reduce((n, s) => n + s.first, 0)),
          picoMiB: round(Math.max(...results.map(s => s.rss)) / 2 ** 20),
          ...Object.fromEntries(results.map(s => [s.id, round(s.ms)])),
        }
        runs.push(run)
        console.log(mode, 'rodada', pass, run.ms, 'ms')
      }
    }
    console.table(runs)
    console.table(
      samples.map(({ id }, i) => ({
        plano: id,
        ...difference(images.get('SwiftShader')![i], images.get('Metal')![i]),
      })),
    )
    return { images, fmt, runs }
  } finally {
    rmSync(work, { recursive: true, force: true })
  }
}
if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) await benchmark()
