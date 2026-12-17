import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { comEncerramento, escolher } from './rotacao.mjs'
import { legendas } from './finalizar.mjs'
import { aquecimento, duracao, legivel } from '../../../episodes/020-gpu/calor.mjs'

const raiz = resolve(import.meta.dirname, '../../..')
const canal = 'channels/hightechinseconds'
const ler = caminho => JSON.parse(readFileSync(join(raiz, caminho), 'utf8'))
const perfil = ler(canal + '/canal.json')
const ids = perfil.motion.endingSelection.ids
const arquivo = 'episodes/' + perfil.motion.endingProject + '/edicao.json'
const finais = ler(arquivo)
const anc = ler('episodes/017-anc/edicao.json')

test('os três finais podem abrir a série e só voltam após o trio, sem repetição na virada', () => {
  assert.deepEqual(ids, finais.opcoes.map(op => op.id))
  const ordens = new Set()
  function simular(historico) {
    const episodio = 'curto-' + historico.length
    if (historico.length === 6) {
      const ordem = historico.map(item => item.final)
      assert.deepEqual(new Set(ordem.slice(0, 3)), new Set(ids))
      assert.deepEqual(new Set(ordem.slice(3)), new Set(ids))
      assert.notEqual(ordem[2], ordem[3])
      ordens.add(ordem.join('/'))
      return
    }
    let total
    for (let i = 0; i === 0 || i < total; i++) {
      const final = escolher(episodio, ids, historico, n => { total = n; return i })
      simular([...historico, { episodio, final }])
    }
  }
  simular([])
  assert.equal(ordens.size, 6 * 4)
})

test('um episódio já registrado não usa o sorteio e um histórico inválido é rejeitado', () => {
  const historico = ids.map((final, i) => ({ episodio: 'teste-' + i, final }))
  assert.equal(escolher('teste-1', ids, historico, () => assert.fail('novo sorteio')), ids[1])
  assert.throws(() => escolher('novo', ids, [...historico, historico[1]]), /repetido/)
  assert.throws(() => escolher('novo', ids, [{ episodio: 'video', final: 'antigo' }]), /histórico/)
})

test('o registro persiste entre montagens, respeita o canal e ignora falhas', t => {
  const base = mkdtempSync(join(tmpdir(), 'htis-teste-'))
  t.after(() => rmSync(base, { recursive: true, force: true }))
  const gravar = (nome, dados) => {
    const local = join(base, nome)
    mkdirSync(dirname(local), { recursive: true })
    writeFileSync(local, JSON.stringify(dados))
  }
  const registro = canal + '/motion/rotacao.json'
  const lista = () => JSON.parse(readFileSync(join(base, registro), 'utf8'))
  gravar(canal + '/canal.json', perfil)
  gravar(arquivo, finais)
  gravar(registro, [])
  const preparar = (id, channel = perfil.id) => gravar('episodes/' + id + '/edicao.json', { id, channel })
  preparar('outro', 'observeacena')
  preparar('video-0')
  const montar = ({ opcao }) => opcao.id
  assert.throws(() => comEncerramento(base, '../teste', montar), /ID/)
  assert.throws(() => comEncerramento(base, 'outro', montar), /outro canal/)
  assert.throws(() => comEncerramento(base, 'video-0', () => { throw Error('Falha de render') }), /Falha de render/)
  assert.deepEqual(lista(), [])
  for (let i = 0; i < 6; i++) {
    const id = 'video-' + i
    preparar(id)
    const escolhido = comEncerramento(base, id, montar)
    assert.equal(comEncerramento(base, id, montar), escolhido)
  }
  const historico = lista()
  assert.equal(historico.length, 6)
  assert.equal(comEncerramento(base, 'video-0', montar), historico[0].final)
  assert.deepEqual(lista(), historico)
})

test('os três SRTs preservam a última fala da D e fecham em 598 quadros', () => {
  assert.equal(anc.finalizacao.quadros + finais.quadros, 598)
  for (const opcao of finais.opcoes) {
    const srt = legendas(anc, finais, opcao)
    const corpo = readFileSync(join(raiz, 'episodes/017-anc/legendas.srt'), 'utf8')
    assert(srt.startsWith(corpo.replace('17,760', '17,733') + '\n11\n00:00:17,733 --> '))
    assert(srt.endsWith(' --> 00:00:19,933\n' + opcao.legendagem.at(-1)[2] + '\n'))
    assert.equal(srt.match(/ --> /g).length, 12)
    const curto = { ...anc, finalizacao: { quadros: 451 } }
    assert.throws(() => legendas(curto, finais, opcao), /corte/)
  }
})

test('o segundo da Starship dura 30 quadros e a fala termina antes do convite', () => {
  const corpo = ler('episodes/019-starship/edicao.json')
  const { primeiroCorte, segundoCorte, pulsoInicio, pulsoFim } = corpo.demonstracoes
  assert.equal(corpo.fps, 30)
  assert.equal(segundoCorte - primeiroCorte, corpo.fps)
  assert.equal(pulsoFim - pulsoInicio, corpo.fps)
  assert.equal(corpo.voo15.cortePlanejado - corpo.voo16.cortePlanejado, 1)
  assert.equal(corpo.finalizacao.quadros, corpo.legendas.at(-1)[1] * corpo.fps)
  for (const opcao of finais.opcoes) {
    const srt = legendas(corpo, finais, opcao)
    assert(srt.includes('other half home.\n\n46\n00:01:14,400 --> '))
    assert(srt.endsWith(' --> 00:01:16,600\n' + opcao.legendagem.at(-1)[2] + '\n'))
    assert.equal(srt.match(/ --> /g).length, 47)
  }
})

test('a simulação das GPUs conserva a energia e separa o ideal do exemplo com perda', () => {
  const { simulacao } = ler('episodes/020-gpu/edicao.json')
  const a = aquecimento(simulacao)
  assert.equal(a.potencia, 900)
  assert.equal(a.wattsUteis, 720)
  assert.equal(Math.round(a.primeiroGrau), 489)
  assert.equal(a.emUmaHora.toFixed(1), '89.4')
  assert.deepEqual(duracao(a.ideal), [2, 27])
  assert.deepEqual(duracao(a.parcial), [3, 3])
  assert(Math.abs(a.wattsUteis * a.parcial - a.energia) < 1e-6)
  assert.equal(aquecimento({ ...simulacao, placas: 1 }).ideal, a.ideal * 2)
  assert.throws(() => aquecimento({ ...simulacao, aproveitamentoParcial: 0 }))
})

test('o Short das GPUs usa a faixa do HTIS e preserva a narração e o convite', () => {
  const corpo = ler('episodes/020-gpu/edicao.json')
  const voz = ler('episodes/020-gpu/audio.json').items.find(item => item.id === 'voz')
  const faixa = perfil.formats[corpo.format].targetSeconds
  const tempo = (corpo.finalizacao.quadros + finais.quadros) / corpo.fps
  assert.deepEqual(faixa, [45, 180])
  assert(tempo >= faixa[0] && tempo <= faixa[1])
  assert.equal(tempo, 70.9)
  assert.equal(corpo.legendas.map(([, , frase]) => legivel(frase)).join(' '), voz.text)
  for (const opcao of finais.opcoes) {
    const srt = legendas(corpo, finais, opcao)
    assert(srt.includes('a backup heater.\n\n44\n00:01:08,700 --> '))
    assert(srt.endsWith(' --> 00:01:10,900\n' + opcao.legendagem.at(-1)[2] + '\n'))
    assert.equal(srt.match(/ --> /g).length, 45)
  }
})
