// Grafia para o Pedro. Preservar as letras das placas nas legendas.
import { readFileSync } from 'node:fs'
export const linhas = readFileSync(new URL('narracao.txt', import.meta.url), 'utf8')
  .trim()
  .split(/\n+/)
export const fala = (s) => s.replace(/\bB\b/g, 'bê').replace('No A,', 'No á,').replace('A ou', 'Á ou')
export const texto = linhas.map(fala).join('\n')
