import { readFileSync } from 'node:fs'
// As grafias originais permanecem nas legendas e na descrição.
export const linhas = readFileSync(new URL('narracao.txt', import.meta.url), 'utf8')
  .trim()
  .split(/\n+/)
export const fala = (s) => s.replaceAll('NFC', 'êne éfe cê').replaceAll('Octopus', 'Óctopus')
export const texto = linhas.map(fala).join('\n')
