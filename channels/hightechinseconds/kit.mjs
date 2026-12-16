// A partir da raiz ou pelo caminho deste módulo. Nunca altera o kit de origem.
import { createHash } from 'node:crypto'
import { existsSync, lstatSync, mkdirSync, mkdtempSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { homedir } from 'node:os'

const canal = dirname(fileURLToPath(import.meta.url))
const raiz = resolve(canal, '../..')
export const pasta = join(raiz, 'local/channels/hightechinseconds')
const kit = JSON.parse(readFileSync(join(canal, 'kit.json')))
export const marca = join(pasta, kit.id)
const sha = bytes => createHash('sha256').update(bytes).digest('hex')

export function lerRecurso(rel, diretorio = marca) {
  if (!rel || rel.startsWith('/') || rel.includes('..') || !Object.hasOwn(kit.sha256, rel))
    throw Error('Caminho inválido no manifesto.')
  if (lstatSync(diretorio).isSymbolicLink()) throw Error('Verifique a pasta da marca.')
  const arquivo = join(diretorio, rel)
  const bytes = existsSync(arquivo) && lstatSync(arquivo).isFile() && readFileSync(arquivo)
  if (!bytes || sha(bytes) !== kit.sha256[rel])
    throw Error('Kit ' + kit.id + ' incompleto ou alterado em ' + rel + '. Preserve a versão anterior.')
  return bytes
}

export function conferir(diretorio) {
  for (const rel of Object.keys(kit.sha256)) lerRecurso(rel, diretorio)
  return Object.keys(kit.sha256).length
}

export function importar(fonte) {
  conferir(fonte)
  if (existsSync(marca)) return conferir(marca)
  mkdirSync(pasta, {recursive:true})
  const tmp = mkdtempSync(join(pasta,'.kit-'))
  try {
    for (const rel of Object.keys(kit.sha256)) {
      const arquivo = join(tmp,rel)
      mkdirSync(dirname(arquivo), {recursive:true})
      writeFileSync(arquivo, readFileSync(join(fonte,rel)), {flag:'wx'})
    }
    const total = conferir(tmp)
    renameSync(tmp, marca)
    return total
  } finally {
    rmSync(tmp, {recursive:true,force:true})
  }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const [op = '--conferir', origem] = process.argv.slice(2)
  if (op === '--importar') {
    console.log(importar(origem || join(homedir(), 'Downloads/HTIS')), 'originais conferidos na cópia local.')
  } else if (op === '--conferir' || op === '--painel') {
    if (!existsSync(marca)) throw Error('Importe o kit com --importar e o caminho da pasta HTIS.')
    console.log(conferir(marca), 'arquivos da identidade ' + kit.id + ' conferidos.')
    if (op === '--painel') {
      const { criarPainel } = await import('./painel.mjs')
      console.log(criarPainel(pasta, marca))
    }
  } else throw Error('Use --conferir, --importar [pasta] ou --painel.')
}
