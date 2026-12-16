# Primeiros vídeos do @HighTechInSeconds

[Perfil e formatos](README.md) · [Guia de ganchos](../../.agents/skills/hightechinseconds/references/ganchos.md)

**Escolha da semana.** A [pesquisa de 16/12](pautas/2026-12-16.md) sugere começar pelo aquecedor com GPUs. A Starship pode passar à frente se o prazo do voo 16 apertar. A ordem deve ser revista no dia da produção.

## Proposta de 17 a 23 de dezembro

Na [grade semanal](pautas/2026-12-16.md#semana), os dois curtos diários são independentes dos três longos. O plano começa na quinta-feira seguinte à pesquisa. Sábado, segunda e quarta dão espaço entre os longos. A escolha dos dias é ajustável no [painel de pautas](README.md#pautas).

| Dia proposto | Longo no YouTube | Primeira verificação |
|---|---|---|
| 19/12 · 9 min | [IA no próprio PC](pautas/2026-12-16.md#pauta-local) | Confirmar hardware, versões e licenças. Comparar o que cabe com o que responde em tempo útil. |
| 21/12 · 8 min 40 s | [O que o carro aprende](pautas/2026-12-16.md#pauta-openpilot) | Construir duas curvas fictícias. Explicar a diferença entre exemplo de treino e previsão, deixando claros os limites da assistência. |
| 23/12 · 8 min 20 s | [Linux no ritmo](pautas/2026-12-16.md#pauta-linux) | Ouvir a batida fora do prazo e refazer a comparação olhando a linha do tempo. Identificar os dados simulados. |

Antes de gravar, confirme a viabilidade das três demonstrações. Separe o tempo de produção da duração final. Na primeira semana, meça o esforço de apuração, animação, renderização e revisão dos 17 vídeos.

**Piloto atemporal — “Why Does a Hard Drive Have to Wait?”** O HD do kit Volt e o modelo articulado do [014](../../episodes/014-hd-ssd/modelos.json) já estão disponíveis. Dá para demonstrar um fenômeno em uma tomada contínua e testar o visual e a voz do canal. A pergunta é mais específica que o comparativo HD × SSD. É uma proposta de produção, sem postagem agendada.

## 01 · A volta perdida

Comece com o braço chegando à trilha logo depois de o setor passar. Acompanhe um ponto Volt até reencontrar a cabeça. A pessoa que presta atenção ao ponto pode prever o momento da leitura. A marca representa o setor, o relógio representa o tempo no disco e o movimento aparece em câmera lenta.

| Tempo proposto | Fala do Liam | Imagem, corte e som |
|---|---|---|
| 0–3 s | “The arm’s already there. What’s it waiting for?” | Comece com o ponto escapando da ponta do braço. Um estalo curto termina quando a cabeça estabiliza. |
| 3–8 s | “That yellow dot marks the data we need. It just went by.” | Abra o plano com a mesma rotação. Uma única seta localiza o setor, sem encobri-lo. |
| 8–14 s | “The arm picks a track. The spinning disk brings the data to the reader.” | Vista superior. Destaque a trilha, retire a seta e deixe o ponto continuar. Som constante do motor. |
| 14–21 s | “This disk spins seventy-two hundred times a minute. That's one hundred twenty turns a second.” | Deixe aparecer `7,200 RPM` e depois `120 REV/S` enquanto a câmera acompanha o movimento. |
| 21–28 s | “Miss it by a hair, and you wait almost a full turn. About eight milliseconds.” | Mostre o relógio se aproximar de 8 ms. Tire o som por um instante antes do encontro. |
| 28–34 s | “There it is. Now the drive can read that block.” | O ponto passa sob o leitor, toca o sinal ilustrativo e o bloco é preenchido. Termine na posição da abertura com o identificador discreto. |

O tempo proposto é 34 s, 1.020 quadros a 30 fps. Ajuste a divisão à leitura real. Teste também “Watch the yellow dot. It just missed the reader.” como alternativa de abertura. Escolha depois de conferir se dá para localizar o ponto e a cabeça num telefone sem som. A versão de ensaio do painel ilustra a mecânica e não contém a locução final.

**Base factual.** O [manual da Seagate, p. 9](https://www.seagate.com/www-content/product-content/barracuda-fam/desktop-hdd/barracuda-7200-14/en-us/docs/100686584aa.pdf#page=9) descreve o ST1000DM003 a 7.200 RPM. A [IBM](https://www.redbooks.ibm.com/redbooks/pdfs/sg247071.pdf#page=303) distingue deslocamento da cabeça e espera de rotação. Consulta em 16/12/2026. Uma volta leva 60.000 ÷ 7.200 ≈ 8,33 ms. O exemplo quase perde uma volta inteira. O manual lista média de 4,16 ms. Assuma leitura física de um bloco fora do cache. Não apresente esse intervalo como tempo total para abrir uma foto.

## 02 · O jogo adiantado

**“How did my neighbor see the touchdown first?”** Outra hipótese é abrir com “My phone just spoiled the game. My TV still says live.” Para uma audiência americana, teste um lance de futebol americano fictício e duas experiências de assistir. Mantenha a mesma jogada e o mesmo relógio. Mostre o primeiro grito, a câmera do estádio, dois caminhos de vídeo e um pequeno trecho em reserva no aparelho. Repita o som quando o segundo caminho chegar ao touchdown.

Parta da [pesquisa sobre transmissões](../observeacena/tecnologia/pautas.md#p03) e do [guia sobre latência do YouTube](https://support.google.com/youtube/answer/7444635?hl=en), consultado em 16/12/2026. A reserva de reprodução ajuda a absorver oscilações e pode aumentar a espera. Atraso varia por serviço, caminho e configuração. Use uma simulação sem marcas de times e sem trechos de partidas. Não transfira estatísticas brasileiras para a audiência americana.

**Para Shorts e Reels**, mostre os dois apartamentos empilhados. A torcida de cima espanta quem ainda vê a bola no ar. Bella pergunta “Wait, is my Wi-Fi slow?” Liam acompanha um quadro marcado em Volt até a fila do player. Uma breve falha de rede interrompe a chegada de imagens. A TV continua exibindo os quadros que guardou. Volte ao grito da abertura, agora na TV de baixo. Use o mesmo áudio, primeiro abafado pelo teto e depois em primeiro plano.

**Se render um vídeo horizontal**, dê outra escolha ao espectador. Chris abre com “Pick a screen. One shows the touchdown first. The other keeps playing when the connection drops.” Na capa, duas TVs lado a lado e “BOTH LIVE?” na arte Volt. Provoque a mesma interrupção curta nos dois caminhos simulados e varie só a quantidade de vídeo já guardada. Bella pode perguntar “Why not just make the buffer smaller?” Teste de novo para mostrar o custo dessa escolha.

Antes de produzir, confira a licença da televisão `tv` v1 na [Library](../../library/catalog.json). Os direitos comerciais ainda estão em revisão. Uma alternativa é criar um televisor simples no Blender. A jogada pode ser animada uma vez e aplicada às duas telas pelo Three.js com relógios controlados.

## 03 · Um teste em YouTube convencional

Este ensaio de 5 min com Chris é uma alternativa compacta ao plano semanal. Título proposto em inglês — “Why Hard Drives Get Slower When Files Are Scattered”. Na thumbnail, o mesmo braço atravessa trilhas e a chamada é “ONE FILE. MANY STOPS.” No começo, mostre dois pedidos com o mesmo total de dados e movimentos de braço diferentes.

| Intervalo | Descoberta |
|---|---|
| 0:00–0:25 | Comparar duas distribuições do mesmo conteúdo. Uma leitura termina primeiro na simulação. |
| 0:25–1:10 | Abrir o disco. Separar a busca da espera por rotação. |
| 1:10–2:10 | Voltar à trilha. Mostrar o que muda quando o leitor acabou de perder um setor. |
| 2:10–3:15 | Juntar blocos vizinhos e contar os deslocamentos do braço num caso ilustrativo. |
| 3:15–4:20 | Repetir a tarefa com memória flash. Dar à Bella a pergunta “So what does an SSD have to wait for?” |
| 4:20–5:00 | Voltar aos dois pedidos. Isolar o que foi demonstrado e o que depende de cache, sistema e unidade. |

São 300 s projetados, 9.000 quadros a 30 fps. Reapurar desempenho e controle de cache antes de produzir, registrar o método caso haja medição e identificar dados simulados. Pode reaproveitar o GLB com nova direção, mantendo o episódio 014 intacto.

## Como decidir o que vem depois

1. Revisar as capas e as amostras. Para a estreia, testar o plano mais difícil com a marca e reservar o som para o corte que sobreviver à revisão.
2. Produzir um vídeo por vez. Comparar aberturas na prévia mudando uma variável. Depois de uma publicação autorizada, observar dados de 24 h e de 7 dias quando disponíveis, sem confundir visualizações brutas com retenção.
3. Escolher entre aprofundar a pauta e testar outra área com base na retenção, em comentários sobre o mecanismo e nos recursos necessários. Reaproveitar as [20 fichas](../observeacena/tecnologia/pautas.md) como pesquisa, inclusive GPU, Starlink e litografia. Confirmar o interesse em inglês antes de transportar uma pauta.
4. Medir idioma e origem da audiência. O inglês amplia a hipótese de alcance. A aprovação depende dos [critérios do Programa de Parcerias](https://support.google.com/youtube/answer/72851?hl=en) e das [políticas de monetização](https://support.google.com/youtube/answer/1311392?hl=en). A [geografia dos espectadores afeta a concorrência por anúncios](https://support.google.com/youtube/answer/9314357?hl=en). Compare receita apenas quando houver dados suficientes, separando Shorts e vídeos tradicionais. Referências consultadas em 16/12/2026.
