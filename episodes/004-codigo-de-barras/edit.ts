export const fps = 30,
  seconds = 41,
  frames = fps * seconds
export const voiceHash = '1c5aad440f74ee881a5d00bdb994a6daf09fda8901724b402872f82e7117181d'
export const lead = 0.24
// Os intervalos abaixo são da tomada seca. Uma única compensação alinha todos os textos.
const phrases: [number, number, string][] = [
  [0, 1.31, 'Ontem, esse suco'],
  [1.31, 3.06, 'custava R$ 8,90.'],
  [3.12, 4.94, 'Hoje, R$ 5,90.'],
  [4.99, 6.26, 'Mas o código de barras'],
  [6.26, 7.36, 'continua igual.'],
  [7.41, 8.4, 'Como o caixa sabe'],
  [8.4, 9.63, 'que o preço mudou?'],
  [9.89, 10.97, 'Olha o que acontece'],
  [10.97, 12.86, 'quando o laser passa|pela embalagem.'],
  [12.93, 14.2, 'Os espaços brancos'],
  [14.2, 15.62, 'refletem mais luz.'],
  [15.68, 16.91, 'As barras pretas,'],
  [16.91, 17.81, 'bem menos.'],
  [17.86, 18.94, 'Dentro do leitor,'],
  [18.94, 20.2, 'um sensor transforma'],
  [20.2, 21.45, 'essa variação de luz'],
  [21.45, 22.84, 'em um sinal elétrico.'],
  [22.89, 24.32, 'Pela largura das barras'],
  [24.32, 25.28, 'e dos espaços,'],
  [25.28, 26.65, 'o leitor decifra o número'],
  [26.65, 28.16, 'que identifica o produto.'],
  [28.26, 29.35, 'É com esse número'],
  [29.35, 30.43, 'que o caixa consulta'],
  [30.43, 31.47, 'o cadastro da loja'],
  [31.47, 32.67, 'e encontra o preço.'],
  [32.76, 34.36, 'Por isso, pra colocar'],
  [34.36, 35.36, 'esse suco em promoção,'],
  [35.36, 37.22, 'basta mudar o valor|no sistema.'],
  [37.26, 38.56, 'A caixinha continua'],
  [38.56, 40.23, 'exatamente a mesma.'],
]
export const captions = phrases.map(([a, b, text]) => ({ start: a + lead, end: b + lead, text }))
const cuts: [number, string][] = [
  [0, 'Ontem'],
  [3.29, 'Hoje'],
  [5.13, 'A mesma embalagem'],
  [7.59, 'O número impresso'],
  [9.91, 'A janela do leitor'],
  [11.22, 'O feixe'],
  [13.12, 'Reflexão'],
  [15.88, 'Absorção'],
  [18.01, 'Por dentro do leitor'],
  [19.76, 'O sensor'],
  [21.54, 'O sinal'],
  [23.09, 'Larguras'],
  [25.46, 'O número'],
  [28.42, 'Busca'],
  [31.52, 'O preço'],
  [32.96, 'A promoção'],
  [35.45, 'Atualização'],
  [37.46, 'A mesma caixinha'],
]
export const shots = cuts.map(([start, name]) => ({ start, name }))
function timestamp(t: number) {
  return new Date(Math.round(t * 1000)).toISOString().slice(11, 23).replace('.', ',')
}
export function subtitles() {
  return captions
    .map(({ start, end, text }, i) =>
      [i + 1, timestamp(start) + ' --> ' + timestamp(end), text.replace('|', '\n'), ''].join('\n'),
    )
    .join('\n')
}
