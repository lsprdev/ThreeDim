import { execFileSync } from 'node:child_process'
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  renameSync,
  rmdirSync,
  rmSync,
  unlinkSync,
  writeFileSync,
} from 'node:fs'
import { homedir } from 'node:os'
import { join } from 'node:path'
import { hash } from './timeline.ts'
import { nativeBackend, type Cache } from './render.ts'

// Apenas uma execução pode trocar a entrega ou descartar o cache do episódio.
function begin(area: string) {
  const own = mkdtempSync(join(area, 'work-' + process.pid + '-'))
  try {
    for (const item of readdirSync(area, { withFileTypes: true })) {
      const pid = /^work-(\d+)-[a-zA-Z0-9]{6}$/.exec(item.name)?.[1]
      const path = join(area, item.name)
      if (!pid || !item.isDirectory() || path === own) continue
      try {
        process.kill(Number(pid), 0)
      } catch (e) {
        if ((e as NodeJS.ErrnoException).code !== 'ESRCH') throw e
        // O processo foi interrompido. Os planos completos ficam fora desta pasta.
        rmSync(path, { recursive: true, force: true })
        continue
      }
      throw Error('Já existe uma renderização ativa para este episódio.')
    }
    return own
  } catch (e) {
    rmSync(own, { recursive: true, force: true })
    throw e
  }
}

export function workspace(root: string, episode: string) {
  if (!/^[a-z0-9_-]+$/i.test(episode)) throw Error('Identificador de episódio inválido')
  const base = join(root, '.cache', 'threedim')
  const area = join(base, episode)
  const clips = join(area, 'clips')
  mkdirSync(area, { recursive: true })
  const work = begin(area)
  const dir = join(root, 'exports', episode)
  const output = join(dir, 'reel.mp4')
  const receipt = join(area, 'final.json')
  function clipPath(key: string) {
    if (!/^[0-9a-f]{64}$/.test(key)) throw Error('Chave de cache inválida')
    return join(clips, key + '.bin')
  }
  const cache: Cache = {
    get(key) {
      const file = clipPath(key)
      if (!existsSync(file)) return
      const bytes = readFileSync(file)
      const payload = bytes.subarray(64)
      if (!payload.length || bytes.toString('latin1', 0, 64) !== hash(payload)) return
      return payload
    },
    put(key, clip) {
      const file = clipPath(key)
      mkdirSync(clips, { recursive: true })
      const tmp = join(work, key + '.tmp')
      writeFileSync(tmp, Buffer.concat([Buffer.from(hash(clip)), clip]), { flag: 'wx' })
      renameSync(tmp, file)
    },
  }
  function prune(keep: Set<string>) {
    if (!existsSync(clips)) return
    for (const file of readdirSync(clips, { withFileTypes: true })) {
      const key = /^([a-f0-9]{64})\.bin$/.exec(file.name)?.[1]
      if (file.isFile() && key && !keep.has(key)) unlinkSync(clipPath(key))
    }
    if (readdirSync(clips).length === 0) rmdirSync(clips)
  }
  function stage(name: string, data: string | Buffer) {
    const tmp = join(work, name)
    writeFileSync(tmp, data, { flag: 'wx' })
    renameSync(tmp, join(area, name))
  }
  function preview(video: Buffer, sheet: Buffer, manifest: object, keys: string[]) {
    stage('prancha.jpg', sheet)
    stage('preview.json', JSON.stringify(manifest, null, 2) + '\n')
    stage('preview.mp4', video)
    prune(new Set(keys))
    return join(area, 'preview.mp4')
  }
  function discardDraft() {
    for (const file of ['prancha.jpg', 'preview.json', 'preview.mp4']) {
      rmSync(join(area, file), { force: true })
    }
    prune(new Set())
  }
  function reuse(signature: string) {
    if (!existsSync(receipt) || !existsSync(output)) return false
    let previous
    try {
      previous = JSON.parse(readFileSync(receipt, 'utf8'))
    } catch {
      return false
    }
    if (previous?.signature !== signature || previous.sha256 !== hash(readFileSync(output))) return false
    discardDraft()
    return true
  }
  function finish(signature: string, manifest: object, validate: (file: string) => void) {
    const pending = join(work, 'reel.mp4')
    validate(pending)
    const sha256 = hash(readFileSync(pending))
    mkdirSync(dir, { recursive: true })
    // O arquivo anterior permanece disponível durante toda a composição e verificação.
    renameSync(pending, output)
    stage('final.json', JSON.stringify({ ...manifest, signature, sha256 }, null, 2) + '\n')
    discardDraft()
    return output
  }
  return { cache, work, preview, output, reuse, finish, close: () => rmSync(work, { recursive: true, force: true }) }
}

// O backend da Rockstar carrega as bibliotecas do ANGLE para macOS.
export function angleDirectory() {
  const angle =
    process.env.THREEDIM_ANGLE_DIR ||
    join(
      homedir(),
      'Library',
      'Caches',
      'ms-playwright',
      'chromium_headless_shell-1234',
      'chrome-headless-shell-mac-' + (process.arch === 'arm64' ? 'arm64' : 'x64'),
    )
  if (!existsSync(join(angle, 'libEGL.dylib')))
    throw Error('Defina THREEDIM_ANGLE_DIR com a pasta das bibliotecas do ANGLE.')
  return angle
}

export function compileRenderer(root: string, file: string, metal: boolean) {
  const flags = metal ? ['-DTHREEDIM_METAL'] : []
  const source = join(root, 'episodes/001-rockstar/producao/render.cpp')
  execFileSync('clang++', ['-std=c++17', '-O3', ...flags, source, '-o', file])
}

export function localBackend(root: string, work: string, metal = false) {
  if (metal && process.env.THREEDIM_RENDERER)
    throw Error('Remova THREEDIM_RENDERER para testar a compilação com Metal.')
  const angle = angleDirectory()
  const src = join(root, 'episodes', '001-rockstar', 'producao')
  const engine = join(root, 'engine', 'renderer')
  const digest = (folder: string, names: string[]) =>
    hash(names.map(n => hash(readFileSync(join(folder, n)))).join(''))
  const revision = digest(engine, ['timeline.ts', 'rockstar.ts', 'render.ts'])
  const native = digest(src, ['angle.h', 'render.cpp'])
  const file =
    process.env.THREEDIM_RENDERER ||
    join(root, '.cache', 'threedim', (metal ? 'metal-' : 'angle-') + process.arch + '-' + native)
  if (!process.env.THREEDIM_RENDERER && !existsSync(file)) {
    const tmp = join(work, 'renderer')
    compileRenderer(root, tmp, metal)
    renameSync(tmp, file)
  }
  return nativeBackend(file, angle, revision)
}
