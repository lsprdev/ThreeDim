import assert from 'node:assert/strict'
import { mkdtempSync, readFileSync, readdirSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import test from 'node:test'
import { revisar } from './revisar.mjs'

const modelo = 'claude-opus-5-5'
const roteiro = {
  format: '9:16',
  cenas: [
    { fala: 'Did I miss it?', tela: 'REC', imagem: 'A balloon pops.', segundos: 3 },
    { fala: 'My camera kept the last three seconds.', imagem: 'Three thumbnails enter the clip.' },
  ],
}
const aprovado = {
  veredito: 'APROVADO', reconto: 'A memória guarda o momento.',
  pergunta: 'Perdi o estouro?', resposta: 'A câmera conservou os três segundos anteriores.', ajustes: [],
}
const ajuste = { cena: 2, duvida: 'O que o botão salva?', correcao: 'Mostrar a memória.' }
const resposta = (parecer = aprovado) => ({
  is_error: false, subtype: 'success', modelUsage: { [modelo]: { outputTokens: 20 } },
  structured_output: parecer, result: 'texto livre ignorado', session_id: 'fora-do-parecer',
})
function pasta(t) {
  const diretorio = mkdtempSync(join(tmpdir(), 'htis-revisao-'))
  t.after(() => rmSync(diretorio, { recursive: true, force: true }))
  return diretorio
}
const semRede = () => assert.fail('Uma verificação local não pode chamar o Claude.')

test('Reutiliza o parecer exato e invalida a aprovação quando muda o corte, a fala ou a tela', t => {
  const diretorio = pasta(t)
  const local = { diretorio, conferir: true, enviar: semRede }
  assert.throws(() => revisar(roteiro, local), /ainda não foi revisada/)
  const salvo = revisar(roteiro, { diretorio, enviar: () => resposta() })
  assert.equal(salvo.parecer.veredito, 'APROVADO')
  assert.equal(revisar(roteiro, { diretorio, enviar: semRede }).reutilizado, true)
  assert.equal(revisar(roteiro, local).hash, salvo.hash)
  const texto = readFileSync(join(diretorio, salvo.hash + '.json'), 'utf8')
  assert.doesNotMatch(texto, /fora-do-parecer|texto livre|Did I miss it/)
  const [a,b] = roteiro.cenas
  for (const modificado of [
    { ...roteiro, format: '16:9' },
    { ...roteiro, cenas: [b,a] },
    ...[{ tela: 'Pause' }, { imagem: 'Nothing visible.' }, { fala: 'What?' }, { segundos: 1 }]
      .map(diferenca => ({ ...roteiro, cenas: [{ ...a, ...diferenca },b] })),
  ]) assert.throws(() => revisar(modificado, local), /ainda não foi revisada/)
})

test('Uma nova leitura recebe apenas o vídeo corrigido, sem interpretação anterior ou dados internos', t => {
  const diretorio = pasta(t)
  const revisarCena = { ...aprovado, veredito: 'REVISAR', ajustes: [ajuste] }
  const primeira = revisar(roteiro, { diretorio, enviar: () => resposta(revisarCena) })
  assert.equal(primeira.parecer.veredito, 'REVISAR')
  assert.equal(revisar(roteiro, { diretorio, enviar: semRede }).parecer.veredito, 'REVISAR')
  const correcao = { format: '16:9', cenas: [{ fala: 'It was already filming.', imagem: 'A moving timeline.' }] }
  const nova = revisar(correcao, { diretorio, enviar: entrada => {
    assert.deepEqual(JSON.parse(entrada), { format: '16:9', cenas: [{ ...correcao.cenas[0], tela: '' }] })
    return resposta()
  } })
  assert.notEqual(nova.hash, primeira.hash)
  assert.equal(nova.parecer.veredito, 'APROVADO')
  for (const invalida of [
    { ...roteiro, briefing: 'Resposta esperada' },
    { ...roteiro, cenas: [{ fala: 'Intro', fonte: 'Referência interna' }] },
    { ...roteiro, cenas: [{ fala: ' ' }] },
    { ...roteiro, cenas: [] },
  ]) assert.throws(() => revisar(invalida, { diretorio, enviar: semRede }), { name: 'ZodError' })
})

test('Rejeita outro modelo, respostas incompletas ou ambíguas e falhas sem salvar aprovação', t => {
  const diretorio = pasta(t)
  const ok = resposta()
  for (const invalida of [
    null, { ...ok, is_error: true }, { ...ok, subtype: 'error' },
    { ...ok, modelUsage: {} }, { ...ok, modelUsage: { opus: {} } },
    { ...ok, modelUsage: { ...ok.modelUsage, outro: {} } },
    { ...ok, result: 'APROVADO', structured_output: undefined },
    resposta({ ...aprovado, reconto: ' ' }),
    resposta({ ...aprovado, ajustes: [ajuste] }),
    resposta({ ...aprovado, veredito: 'REVISAR', ajustes: [{ ...ajuste, cena: 99 }] }),
    resposta({ ...aprovado, veredito: 'REVISAR' }),
  ]) assert.throws(() => revisar(roteiro, { diretorio, enviar: () => invalida }))
  let chamadas = 0
  assert.throws(() => revisar(roteiro, { diretorio, enviar: () => { chamadas++; throw Error('Sem resposta') } }))
  assert.equal(chamadas, 1)
  assert.deepEqual(readdirSync(diretorio), [])
})

test('Confere as falas na ordem do ElevenLabs sem enviar efeitos ou consultar o modelo', t => {
  const diretorio = pasta(t)
  revisar(roteiro, { diretorio, enviar: () => resposta() })
  const local = { diretorio, conferir: true, enviar: semRede }
  const audio = { channel: 'hightechinseconds', format: '9:16', items: [
    { type: 'speech', text: roteiro.cenas[0].fala },
    { type: 'effect', text: 'Private sound design' },
    { type: 'speech', text: roteiro.cenas[1].fala },
  ] }
  assert.equal(revisar(roteiro, { ...local, audio }).parecer.veredito, 'APROVADO')
  const unica = { type: 'speech', text: roteiro.cenas.map(c => c.fala).join('\n') }
  assert.equal(revisar(roteiro, { ...local, audio: { ...audio, items: [unica] } }).reutilizado, true)
  for (const outro of [
    { ...audio, format: '16:9' },
    { ...audio, items: audio.items.toReversed() },
    { ...audio, items: [{ ...unica, text: unica.text.replace('three', 'thirty') }] },
  ]) assert.throws(() => revisar(roteiro, { ...local, audio: outro }), /divergem/)
})
