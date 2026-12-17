import assert from 'node:assert/strict'
import { randomInt } from 'node:crypto'
import { readFileSync, renameSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { workspace } from '../../../engine/renderer/storage.ts'

const ler = arquivo => JSON.parse(readFileSync(arquivo, 'utf8'))
const identificador = /^[a-z0-9]+(?:[-_][a-z0-9]+)*$/

// A ordem é a da primeira montagem de cada episódio, mesmo que o roteiro mude depois.
export function escolher(episodio, ids, historico, indice = randomInt) {
  assert(ids.length > 1 && new Set(ids).size === ids.length, 'Confira os finais aprovados.')
  const gravados = new Map()
  const usados = new Set()
  let ultimo
  for (const registro of historico) {
    const { episodio: anterior, final } = registro
    assert(identificador.test(anterior) && !gravados.has(anterior), 'Episódio inválido ou repetido na rotação.')
    assert(ids.includes(final) && !usados.has(final) && final !== ultimo, 'Confira o histórico dos finais.')
    gravados.set(anterior, final)
    usados.add(final)
    if (usados.size === ids.length) usados.clear()
    ultimo = final
  }
  if (gravados.has(episodio)) return gravados.get(episodio)
  const livres = ids.filter(id => !usados.has(id) && id !== ultimo)
  return livres[indice(livres.length)]
}

export function comEncerramento(raiz, episodio, montar) {
  assert(typeof episodio === 'string' && identificador.test(episodio), 'Informe o ID do episódio HTIS.')
  const canal = join(raiz, 'channels/hightechinseconds')
  const perfil = ler(join(canal, 'canal.json'))
  const { endingSelection, endingProject } = perfil.motion
  assert.equal(endingSelection.mode, 'shuffle')
  assert(identificador.test(endingProject) && episodio !== endingProject)
  const edicao = id => ler(join(raiz, 'episodes', id, 'edicao.json'))
  const corpo = edicao(episodio)
  const finais = edicao(endingProject)
  assert(corpo.id === episodio && finais.id === endingProject)
  assert(corpo.channel === perfil.id && finais.channel === perfil.id, 'Episódio de outro canal.')
  const opcoes = new Map(finais.opcoes.map(op => [op.id, op]))
  assert(endingSelection.ids.every(id => opcoes.has(id)), 'Falta um dos finais aprovados.')

  // O bloqueio do ThreeDim evita que duas montagens gravem a mesma posição.
  const trava = workspace(raiz, 'htis-rotacao')
  try {
    const arquivo = join(canal, 'motion/rotacao.json')
    const historico = ler(arquivo)
    const final = escolher(episodio, endingSelection.ids, historico)
    const opcao = opcoes.get(final)
    const resultado = montar({ perfil, corpo, finais, opcao })
    if (!historico.some(item => item.episodio === episodio)) {
      const novo = join(trava.work, 'rotacao.json')
      historico.push({ episodio, final })
      writeFileSync(novo, JSON.stringify(historico, null, 2) + '\n')
      renameSync(novo, arquivo)
    }
    return resultado
  } finally {
    trava.close()
  }
}
