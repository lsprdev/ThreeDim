// Fonética só para o sintetizador. Os nomes oficiais permanecem nas legendas.
import { readFileSync } from 'node:fs'
export const linhas = readFileSync(new URL('narracao.txt', import.meta.url), 'utf8')
  .trim()
  .split(/\n+/)
export function fala(s) {
  return s
    .replaceAll('HD', 'agá dê')
    .replaceAll('SSDs', 'ésse ésse dês')
    .replaceAll('SSD', 'ésse ésse dê')
    .replaceAll('IBM', 'i bê ême')
    .replaceAll('RAM', 'ram')
    .replaceAll('NAND', 'nénd')
    .replaceAll('SunDisk', 'Sân Dísk')
    .replaceAll('1956', 'mil novecentos e cinquenta e seis')
    .replaceAll('1987', 'mil novecentos e oitenta e sete')
}
export const texto = linhas.map(fala).join('\n')
