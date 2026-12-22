import test from 'node:test'
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { comEncerramento, escolher } from './rotacao.mjs'
import { legendas } from './finalizar.mjs'
import { exportar } from './render.mjs'
import { aquecimento, duracao, legivel } from '../../../episodes/020-gpu/calor.mjs'
import { fala, rota, validar } from '../../../episodes/021-mar/rota.mjs'
import { articular, alturaRelativa, limiteFt2, nomes, pisoFt2 } from '../../../episodes/022-antena/antena.mjs'
import { conjunto, fim, giro, inicio, pixel, X, Y } from '../../../episodes/025-fliptrack/mecanica.mjs'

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

test('o exemplo do navio preserva a direção e afasta a área de queda da cidade', () => {
  const corpo = ler('episodes/021-mar/edicao.json')
  validar(corpo)
  const { exemplo } = corpo
  const [pad, cidade] = rota(exemplo, 0)
  const [navio, mar] = rota(exemplo, 1)
  assert(Math.hypot(mar[0] - cidade[0], mar[1] - cidade[1]) > 2 * exemplo.raio)
  assert(navio[1] > pad[1])
  for (const k of [0, .25, .5, .75, 1]) {
    const [[x, y], [u, v]] = rota(exemplo, k)
    assert.equal(u - x, cidade[0] - pad[0])
    assert.equal(y, v)
  }
  exemplo.deslocamento[1] = exemplo.raio
  assert.throws(() => validar(corpo), /rotas/)
})

test('os arquivos de 2022 e as duas missões de 2026 têm contextos distintos', () => {
  const corpo = ler('episodes/021-mar/edicao.json')
  const { arquivo, missoes } = corpo
  assert.deepEqual(arquivo.map(a => [a.nome, a.dia, a.credito]), [
    ['Jielong-3', '2022-12-09', 'China News Service'], ['Kinetica-1', '2022-07-27', 'He Zhu'],
  ])
  assert.deepEqual(missoes.map(a => [a.regiao, a.data, a.satelites]), [
    ['Guangdong', '2026-12-01', 3], ['Rizhao', '2026-12-16', 2],
  ])
  assert.throws(() => validar({ ...corpo, arquivo: [] }), /arquivos/)
  assert.throws(() => validar({ ...corpo, missoes: missoes.slice().reverse() }), /lançamentos/)
  arquivo[0].credito = ''
  assert.throws(() => validar(corpo), /arquivos/)
})

test('o Short do navio preserva a narração e os três convites possíveis', () => {
  const corpo = ler('episodes/021-mar/edicao.json')
  const voz = ler('episodes/021-mar/audio.json').items.find(item => item.id === 'voz')
  assert.equal(corpo.legendas.map(([, , texto]) => fala(texto)).join(' '), voz.text)
  assert.equal(corpo.finalizacao.quadros, corpo.legendas.at(-1)[1] * corpo.fps)
  assert.equal(corpo.finalizacao.quadros + finais.quadros, 2241)
  for (const opcao of finais.opcoes) {
    const srt = legendas(corpo, finais, opcao)
    assert(srt.includes('CAS Space,') && !srt.includes('Cass Space'))
    assert(srt.includes('it goes up.\n\n45\n00:01:12,500 --> '))
    assert(srt.endsWith(' --> 00:01:14,700\n' + opcao.legendagem.at(-1)[2] + '\n'))
    assert.equal(srt.match(/ --> /g).length, 46)
  }
})

test('a antena dobra nas juntas sem encolher as varetas', () => {
  const { raio, braco, hastes } = ler('episodes/022-antena/modelos.json').parametros
  assert.equal(hastes,36)
  const distancia = (p,q) => Math.hypot(p[0]-q[0],p[1]-q[1])
  const fechado = articular(raio, braco, 0)
  const aberto = articular(raio, braco, 1)
  assert(fechado.ponta[1] < fechado.junta[1] && aberto.ponta[1] > aberto.junta[1])
  assert(aberto.ponta[0] > 6 * fechado.ponta[0])
  for (let i = 0; i <= 100; i++) {
    const { inicio, junta, ponta } = articular(raio, braco, i / 100)
    assert(Math.abs(distancia(inicio,junta)-braco) < 1e-10)
    assert(Math.abs(distancia(junta,ponta)-braco) < 1e-10)
    assert(junta[0] > inicio[0] && ponta[0] > junta[0])
  }
})

test('o Short da antena preserva a leitura, a simulação, as medidas e os três convites', () => {
  const base = 'episodes/022-antena/'
  const corpo = ler(base + 'edicao.json')
  const voz = ler(base + 'audio.json')
  const leitura = ler(base + 'leitura.json')
  const texto = leitura.cenas.map(c => c.fala).join(' ')
  assert.equal(voz.voice, 'liam')
  assert.equal(texto, voz.items.find(item => item.id === 'voz').text)
  assert.equal(corpo.legendas.map(([, , linha]) => nomes(linha)).join(' '), texto)
  assert.equal(pisoFt2, 320)
  assert(limiteFt2 > pisoFt2 && limiteFt2 < 323)
  assert.equal(alturaRelativa, .55)
  assert(leitura.cenas.some(c => c.fala.includes('simulated') && c.tela.includes('FLOOD SIMULATION')))
  assert.equal(corpo.finalizacao.quadros, corpo.legendas.at(-1)[1] * corpo.fps)
  assert.equal(corpo.quadros + finais.quadros, 2658)
  for (const opcao of finais.opcoes) {
    const srt = legendas(corpo, finais, opcao)
    for (const palavra of ['Taijing-6', 'MinoSpace', 'Kinetica-1', '45%', 'simulated']) assert(srt.includes(palavra))
    assert(srt.includes('were still there.\n\n55\n00:01:26,400 --> '))
    assert(srt.endsWith(' --> 00:01:28,600\n' + opcao.legendagem.at(-1)[2] + '\n'))
    assert.equal(srt.match(/ --> /g).length, 56)
  }
})

test('a árvore usa a mesma molécula no cartão, nos dois anéis do tronco e nas duas energias', () => {
  const base = 'episodes/023-arvore/'
  const { c, ch, cc, aneis, estados } = ler(base + 'modelos.json').parametros
  assert.deepEqual([c.length, ch.length, cc.length], [39, 17, 50])
  const vizinhos = c.map(() => new Set())
  for (const [i, j] of cc) {
    vizinhos[i].add(j)
    vizinhos[j].add(i)
  }
  for (const [i, adj] of vizinhos.entries()) {
    assert.equal(adj.size + ch.filter(([id]) => i === id).length, 3)
  }
  assert.deepEqual(aneis.map(ids => ids.length), [...Array(10).fill(6), 5, 6])
  for (const ids of aneis) ids.forEach((id, i) =>
    assert(vizinhos[id].has(ids[(i + 1) % ids.length])))
  assert.equal(aneis[10].filter(id => aneis[11].includes(id)).length, 2)
  const topo = c.findIndex(([, y]) => y === Math.max(...c.map(p => p[1])))
  assert.equal(topo, 0)
  for (const estado of Object.values(estados)) {
    assert.equal(estado.prob.length, 39)
    assert(estado.prob.every(p => p >= 0 && p <= 1))
    assert(Math.abs(estado.prob.reduce((a, b) => a + b) - 1) < 1e-7)
  }
  assert(estados.A.energia < estados.B.energia)
  assert.equal(estados.A.prob[topo], Math.max(...estados.A.prob))
  assert.equal(estados.B.prob[topo], 0)
  assert(estados.B.prob[2] > estados.A.prob[2])
  assert(estados.B.prob[4] > estados.A.prob[4])
})

test('o Short da árvore explica a simulação e mantém a locução e as legendas com os três finais', () => {
  const base = 'episodes/023-arvore/'
  const corpo = ler(base + 'edicao.json')
  const voz = ler(base + 'audio.json')
  const leitura = ler(base + 'leitura.json')
  const fala = leitura.cenas.map(c => c.fala).join(' ')
  assert.equal(voz.voice, 'liam')
  assert.equal(fala, voz.items.find(item => item.id === 'voz').text)
  const texto = corpo.legendas.map(([, , linha]) => linha.replaceAll('\n', ' ')).join(' ')
  assert.equal(texto.replace('39', 'Thirty-nine').replace('17', 'Seventeen').replace('50,000', 'fifty thousand'), fala)
  assert(fala.includes('in our animation') && fala.includes('our own simplified model'))
  assert(fala.includes('chance of finding an electron there'))
  assert.equal(corpo.finalizacao.quadros, corpo.legendas.at(-1)[1] * corpo.fps)
  assert.equal(corpo.quadros + finais.quadros, 2706)
  for (const opcao of finais.opcoes) {
    const srt = legendas(corpo, finais, opcao)
    assert(srt.includes('never lit up.\n\n62\n00:01:28,000 --> '))
    assert(srt.endsWith(' --> 00:01:30,200\n' + opcao.legendagem.at(-1)[2] + '\n'))
    assert.equal(srt.match(/ --> /g).length, 63)
  }
})

test('maços, desconto por ação e líquido estimado do IPO fecham com o prospecto', () => {
  const base = 'episodes/024-ipo/'
  const { oferta } = ler(base + 'edicao.json')
  const modelo = ler(base + 'modelos.json')
  const porPilha = oferta.porPilha * oferta.precoCentavos / 100
  assert.equal(modelo.instancias, 31)
  assert.equal(modelo.instancias * oferta.porPilha, oferta.acoes)
  assert.equal(oferta.acoes, 3_100_000)
  assert.equal(porPilha, 600_000)
  assert.equal(modelo.instancias * porPilha, oferta.bruto)
  assert.equal(oferta.bruto, 18_600_000)
  assert.equal(oferta.acoes * oferta.comissaoCentavos / 100, 1_209_000)
  assert.equal(oferta.precoCentavos - oferta.comissaoCentavos, 561)
  assert.equal(oferta.bruto - oferta.liquidoEstimado, 2_200_000)
  assert.equal(oferta.liquidoEstimado, 16_400_000)
})

test('o IPO distingue a revenda hipotética e preserva a resposta com os três encerramentos', () => {
  const base = 'episodes/024-ipo/'
  const corpo = ler(base + 'edicao.json')
  const voz = ler(base + 'audio.json')
  const { cenas } = ler(base + 'leitura.json')
  assert.equal(voz.voice, 'liam')
  assert.equal(cenas.map(c => c.fala).join(' '), voz.items.find(i => i.id === 'voz').text)
  assert(cenas.some(c => c.fala.includes('expected to keep about') && c.tela.includes('EST. NET')))
  assert.equal(corpo.oferta.revendaHipotetica, 10)
  assert(cenas.at(-2).fala.includes('Imagine') && cenas.at(-2).tela.includes('RESALE EXAMPLE'))
  assert(cenas.at(-1).tela.includes('LIS $0') && cenas.at(-1).tela.includes('ME $10'))
  assert.equal(corpo.finalizacao.quadros, corpo.legendas.at(-1)[1] * corpo.fps)
  assert.equal(corpo.quadros + finais.quadros, 2316)
  for (const opcao of finais.opcoes) {
    const srt = legendas(corpo, finais, opcao)
    assert(srt.includes('it was me.\n\n52\n00:01:15,000 --> '))
    assert(srt.endsWith(' --> 00:01:17,200\n' + opcao.legendagem.at(-1)[2] + '\n'))
    assert.equal(srt.match(/ --> /g).length, 53)
  }
})

test('no FlipTrack, atrasar uma coluna desloca só o ponto da linha quatro', () => {
  const {painel} = ler('episodes/025-fliptrack/edicao.json')
  const modelo = ler('episodes/025-fliptrack/modelos.json')
  assert.equal(modelo.instancias, 450)
  assert.equal(modelo.instancias, painel.linhas*painel.colunas)
  assert.deepEqual([X(painel.coluna), Y(painel.linha)], [0, 0])
  assert.equal(X(painel.coluna+painel.atraso), 17)
  const alterados = digito => {
    const posicoes = []
    for (let r=1;r<=painel.linhas;r++) for (let c=1;c<=painel.colunas;c++) {
      if (pixel(c,r,16)!==pixel(c,r,digito)) posicoes.push([r,c])
    }
    return posicoes
  }
  assert.deepEqual(alterados(18), [[4,35]])
  assert.deepEqual(alterados(-1), [[4,36]])
  const seis = [3,4,5,6,7].map(r => [33,34,35].map(c=>pixel(c,r)).join(''))
  assert.deepEqual(seis, ['111','100','111','101','111'])
  const pronto = conjunto(0,0), ativo = conjunto(0,1)
  assert(pronto.gancho[2]<-8 && ativo.gancho[2]>-5)
  assert(ativo.comprimento>0 && ativo.comprimento<pronto.comprimento)
  assert.equal(giro(inicio), 0)
  assert.equal(giro(fim), 1)
  assert(fim < inicio+painel.passo)
  for (let x=inicio;x<fim;x+=.05) assert(giro(x+.05)>=giro(x))
})

test('o Short do painel situa a reconstrução e preserva a resposta nos três finais', () => {
  const base = 'episodes/025-fliptrack/'
  const corpo = ler(base + 'edicao.json')
  const voz = ler(base + 'audio.json')
  const {cenas} = ler(base + 'leitura.json')
  assert.equal(voz.voice, 'liam')
  assert.equal(cenas.map(c=>c.fala).join(' '), voz.items[0].text)
  assert(cenas[0].tela.includes('OUR 3D MODEL') && cenas[2].fala.includes('We recreated it'))
  assert(cenas.at(-1).fala.includes('The timing picks the column.'))
  assert.equal(corpo.finalizacao.quadros, corpo.legendas.at(-1)[1]*corpo.fps)
  assert.equal(corpo.quadros + finais.quadros, 1980)
  for (const opcao of finais.opcoes) {
    const srt = legendas(corpo, finais, opcao)
    assert(srt.includes('at gate 18.\n\n50\n00:01:03,800 --> '))
    assert(srt.endsWith(' --> 00:01:06,000\n' + opcao.legendagem.at(-1)[2] + '\n'))
    assert.equal(srt.match(/ --> /g).length, 51)
  }
})

test('a pergunta do giroscópio é resolvida a 45 graus antes das três opções de convite', () => {
  const ep = 'episodes/026-giroscopio/'
  const corpo = ler(ep+'edicao.json'), voz = ler(ep+'audio.json')
  const {cenas} = ler(ep+'leitura.json')
  assert.equal(voz.voice,'liam')
  assert.equal(voz.items[0].text,cenas.map(c=>c.fala).join(' '))
  assert(cenas[0].tela.includes('SIMULATION') && cenas[0].tela.includes('90°'))
  assert(cenas.at(-1).tela.includes('REAL READINGS CAN VARY NEAR ZERO'))
  assert.deepEqual(corpo.legendas.slice(-2).map(l=>l[2]),['45°.','0°/s.'])
  assert.equal(corpo.finalizacao.quadros,corpo.legendas.at(-1)[1]*corpo.fps)
  for (const opcao of finais.opcoes) {
    const srt = legendas(corpo,finais,opcao)
    assert(srt.includes('0°/s.\n\n45\n00:01:01,000 --> '))
    assert(srt.endsWith(' --> 00:01:03,200\n'+opcao.legendagem.at(-1)[2]+'\n'))
    assert.equal(srt.match(/ --> /g).length,46)
  }
})

test('o filme horizontal reutiliza a abertura e mantém os nove capítulos em sincronia com as cinco tomadas', async () => {
  const {abertura,filme,roteiro,trilha,cfg}=await import('../../../episodes/027-quantum/cronologia.mjs')
  const voz=ler('episodes/027-quantum/audio.json')
  assert.equal(cfg.format,'16:9')
  assert.equal(voz.voice,'chris')
  assert.equal(voz.items.length,5)
  assert.equal(voz.items.map(i=>i.text).join(' '),roteiro.map(c=>c.fala).join(' '))
  assert.equal(roteiro.length,37)
  assert.equal(filme.capitulos.length,9)
  assert.equal(filme.planos.length+abertura.planos.length,166)
  assert(filme.inicio<abertura.quadros&&filme.inicio>abertura.planos.at(-1)[0])
  let q=filme.inicio
  for(const t of Object.values(trilha.tomadas)){
    assert.equal(t.inicio,q)
    assert(t.fim>q)
    q=t.fim
  }
  assert.equal(q,cfg.finalizacao.quadros)
  assert.equal(filme.total,q+finais.quadros)
  assert.equal(filme.total,16480)
  assert.equal(filme.capitulos[4][0],trilha.tomadas.interferencia.inicio)
  assert.equal(filme.capitulos[7][0],trilha.tomadas.privacidade.inicio)
  assert(filme.cenas.every((c,j)=>c.fim>c.inicio&&c.inicio===(j?filme.cenas[j-1].fim:0)))
  const aposta=filme.cenas[16]
  const fimDaPergunta=aposta.inicio+aposta.pontos.find(([s])=>s===11.45)[1]
  assert(filme.cenas[17].inicio-fimDaPergunta>=3*cfg.fps)
  const ultimo=filme.planos.at(-1)
  assert.equal(ultimo.nome,'bloquear')
  assert.equal(ultimo.fim,q)
})

test('o Pebble preserva as duas sombras, a fala aprovada e a resposta antes de cada convite', () => {
  const ep = 'episodes/028-pebble/'
  const corpo = ler(ep+'edicao.json'), audio = ler(ep+'audio.json')
  const {cenas} = ler(ep+'leitura.json')
  assert.equal(audio.voice, 'liam')
  const fala = audio.items[0].text
  assert.equal(cenas.map(c=>c.fala).join(' '), fala)
  assert.equal(corpo.legendas.map(l=>l[2].replace('\n',' ')).join(' ').replace('Time 2','Time Two'), fala)
  assert.equal(corpo.voz[0].sha256, ler(ep+'consumo.json').tomadas[0].sha256)
  assert.equal(cenas[1].tela, '10:08 / BACKLIGHT OFF')
  assert.equal(cenas[8].tela, '10:08 / BACKLIGHT ON')
  assert.equal(corpo.cenas.length, 10)
  assert(corpo.cenas.every((c,j)=>c.ini===(j?corpo.cenas[j-1].fim:0) && c.fim>c.ini))
  assert.equal(corpo.cenas.at(-1).fim, corpo.finalizacao.quadros)
  assert.equal(corpo.palavras.flat().length, fala.split(' ').length)
  for (const opcao of finais.opcoes) {
    const srt = legendas(corpo, finais, opcao)
    assert(srt.includes('lighting for you.\n\n36\n00:00:55,767 --> '))
    assert(srt.endsWith(' --> 00:00:57,967\n'+opcao.legendagem.at(-1)[2]+'\n'))
    assert.equal(srt.match(/ --> /g).length, 37)
  }
})

test('Pulso aceita um corte de duração periódica sem alterar a contagem de quadros', async t => {
  const cache = mkdtempSync(join(tmpdir(), 'htis-corte-'))
  t.after(() => rmSync(cache, { recursive: true, force: true }))
  const width=90, height=160, fps=30, frames=5
  const mix=join(cache,'mix.wav')
  const gerar = (...args) => execFileSync('ffmpeg', ['-v','error','-nostdin','-f','lavfi','-i',...args])
  gerar('anullsrc=r=48000:cl=stereo','-af','atrim=end_sample=8000',mix)
  const png=gerar('color=c=blue:s=90x160','-frames:v','1','-c:v','png','-f','image2pipe','-')
  await exportar({width,height,fps,quadro:async()=>png},
    {cache,out:cache,chave:'teste',frames,mix,arquivo:'teste'})
  const video = JSON.parse(execFileSync('ffprobe', ['-v','error','-select_streams','v:0',
    '-show_entries','stream=nb_frames,duration','-of','json',join(cache,'teste.mp4')])).streams[0]
  assert.equal(Number(video.nb_frames), frames)
  assert.equal(Number(video.duration), 0.166667)
})
