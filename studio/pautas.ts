import type { DatabaseSync } from 'node:sqlite'
import { z } from 'zod'

const referencia = z.strictObject({
  data: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  id: z.string().regex(/^[a-z0-9-]{1,128}$/),
})
const campo = z.enum(['favorita', 'produzida'])
const operacao = z.union([
  referencia.extend({ campo, valor: z.boolean() }),
  z.strictObject({ importar: z.array(referencia).max(300), campo: campo.default('favorita') }),
])
type Ficha = { id: string; edicao?: string; video?: unknown }
type Resolver = (data: string, id: string) => Ficha | undefined

export function lerPautas(db: DatabaseSync) {
  if (!db.prepare("SELECT 1 FROM sqlite_master WHERE type='table' AND name='pautas_htis'").get()) return []
  return db.prepare('SELECT ficha, favorita, produzida FROM pautas_htis WHERE favorita=1 OR produzida=1 ORDER BY atualizado DESC, rowid DESC')
    .all().map(row => ({
      ficha: JSON.parse(String(row.ficha)) as Ficha,
      favorita: row.favorita === 1,
      produzida: row.produzida === 1,
    }))
}

export function guardarPautas(db: DatabaseSync) {
  // Uma marca removida vale 0. NULL permite importar a marca antiga somente uma vez.
  db.exec(`CREATE TABLE IF NOT EXISTS pautas_htis (
    id TEXT PRIMARY KEY, ficha TEXT NOT NULL, favorita INTEGER, produzida INTEGER,
    atualizado INTEGER NOT NULL
  )`)
  const gravar = db.prepare(`INSERT INTO pautas_htis (id, ficha, favorita, produzida, atualizado)
    VALUES (?, ?, ?, ?, ?) ON CONFLICT(id) DO UPDATE SET
      favorita=coalesce(excluded.favorita,pautas_htis.favorita),
      produzida=coalesce(excluded.produzida,pautas_htis.produzida),
      atualizado=excluded.atualizado`)
  const buscar = db.prepare('SELECT ficha FROM pautas_htis WHERE id=? AND (favorita=1 OR produzida=1)')
  function arquivada(data: string, id: string) {
    const row = buscar.get(id)
    if (!row) return
    const ficha = JSON.parse(String(row.ficha)) as Ficha
    if (ficha.edicao === data && ficha.id === id) return ficha
  }
  const importar = db.prepare(`INSERT INTO pautas_htis (id, ficha, favorita, produzida, atualizado)
    VALUES (?, ?, ?, ?, ?) ON CONFLICT(id) DO UPDATE SET
      favorita=coalesce(pautas_htis.favorita,excluded.favorita),
      produzida=coalesce(pautas_htis.produzida,excluded.produzida)
    WHERE (pautas_htis.favorita IS NULL AND excluded.favorita IS NOT NULL)
       OR (pautas_htis.produzida IS NULL AND excluded.produzida IS NOT NULL)`)
  function alterar(entrada: unknown, resolver: Resolver) {
    const op = operacao.parse(entrada)
    if ('importar' in op) {
      const favorita = op.campo === 'favorita'
      const fichas = op.importar.map(({data,id}) => resolver(data,id)).filter(f => f !== undefined)
      if (!fichas.length) return
      db.exec('BEGIN IMMEDIATE')
      try {
        for (const ficha of fichas) {
          if (!favorita && ficha.video) continue
          importar.run(ficha.id, JSON.stringify(ficha), favorita ? 1 : null, favorita ? null : 1, Date.now())
        }
        db.exec('COMMIT')
      } catch (erro) {
        db.exec('ROLLBACK')
        throw erro
      }
    } else {
      const ficha = resolver(op.data, op.id) ?? arquivada(op.data, op.id)
      if (!ficha || (ficha.video && op.campo === 'produzida')) throw Error('Pauta indisponível para esta alteração.')
      gravar.run(ficha.id, JSON.stringify(ficha),
        op.campo === 'favorita' ? Number(op.valor) : null,
        op.campo === 'produzida' ? Number(op.valor) : null, Date.now())
    }
  }
  return { listar: () => lerPautas(db), alterar }
}
