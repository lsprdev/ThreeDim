// Valores de publicação e fonética da tomada. As unidades de cena do modelo
// são ilustrativas, separadas das medidas que a MinoSpace divulgou.
export const pisoFt2 = 20 * 16
export const limiteFt2 = 30 / (0.3048 ** 2)
export const alturaRelativa = 1 - 45 / 100

export function nomes(texto) {
  return texto.replace(/\n/g, ' ').replace('20-by-16-foot', 'twenty by sixteen foot')
    .replace('Taijing-6', 'Tai Jing Six').replace('MinoSpace', 'Mino Space')
    .replace('Kinetica-1', 'Kinetica One').replace('45%', 'forty-five percent')
}

export function articular(raio, comprimento, abertura) {
  const a = 1.531 + (.133 - 1.531) * abertura
  const b = -1.51 + (.387 + 1.51) * abertura
  const inicio = [raio, .04]
  function mover([x, y], angulo) {
    return [x + comprimento * Math.cos(angulo), y + comprimento * Math.sin(angulo)]
  }
  const junta = mover(inicio, a)
  const ponta = mover(junta, b)
  return { a, b, inicio, junta, ponta }
}
