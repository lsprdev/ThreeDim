# High Tech In Seconds

[@HighTechInSeconds no YouTube](https://www.youtube.com/@HighTechInSeconds) · [Instagram](https://www.instagram.com/hightechinseconds/) · [Skill](../../.agents/skills/hightechinseconds/SKILL.md) · [Perfil de produção](canal.json)

O canal mostra em inglês americano o mecanismo escondido numa situação cotidiana. Uma boa história começa com uma coisa que alguém reconhece, entra no objeto ou no sistema e volta para resolver a dúvida. No ThreeDim, mantenha a conversa e os registros internos em português. Tudo o que chegar à audiência sai em en-US.

Ao terminar cada roteiro, faça a [revisão de contexto](../../.agents/skills/hightechinseconds/SKILL.md#contexto) e a [leitura independente pelo Claude Opus 5.5](#leitura) antes da animação e da geração de mídia. Quem vê o tema pela primeira vez deve conseguir explicar a proposta, quem está por trás dela e a utilidade do resultado só com o que viu e ouviu. O [caso do I2C](../../.agents/skills/hightechinseconds/references/ganchos.md#contexto) mostra como um cálculo correto pode deixar essa dúvida em aberto.

<a id="semana"></a>
## Meta semanal

Planeje **2 vídeos curtos por dia e 3 longos por semana no YouTube**. São 17 produções em sete dias. Cada curto conta uma vez, mesmo quando também vai para o Instagram. A configuração está em `publishingGoals` e `formats` no [perfil](canal.json).

| Formato ideal | O que a pauta pede | Duração de referência |
|---|---|---|
| Curto · Liam | Uma pergunta com uma ação que revela a resposta. No exemplo do aquecedor, siga o calor das placas até o tanque e mostre quando a água armazenada será usada. | 45 s a 3 min, incluindo o encerramento. O tema determina o ritmo. |
| Longo · Chris | Experimento, contexto, comparação e limites em capítulos. Na IA local, compare a previsão de memória com o que realmente cabe e com a velocidade obtida. | Até 10 min. Mire 8–10 min quando cada etapa acrescentar uma descoberta. |
| Ambos | Escolha um formato principal. Para a segunda versão, mude a pergunta, o enquadramento e o desfecho. A resposta do curto precisa ficar completa. | Estime cada montagem separadamente. |

A [grade de 23 a 29/12](pautas/2026-12-22.md#semana) mantém 14 curtos e três longos em 40 min 33 s. Comece pelo escape do relógio e confira a rede britânica antes do Natal. Se o áudio da Apollo ficar pendente, a primeira reserva é a [perna robótica](pautas/2026-12-22.md#pauta-perna-chips). Se faltar acesso ao Kimi para testar vídeo, o [longo sobre trens](pautas/2026-12-22.md#pauta-fim-dos-fios) cabe no dia 24.

A [grade de 21 a 27/12](pautas/2026-12-20.md#semana) prevê 14 min 40 s de curtos e 26 min 9 s de longos. Abra a segunda com o solstício em Washington e o painel de 450 pixels. Os longos da terça, quinta e sábado exploram a leitura de código por som, a compressão de GIFs e a busca de fotos sem legenda. As propostas de [18 a 24/12](pautas/2026-12-17.md#semana) e [17 a 23/12](pautas/2026-12-16.md#semana) continuam no histórico. Os tempos estimam a duração dos vídeos. Ainda falta medir a capacidade de produção. Reconfira as notícias, os testes e os direitos sobre as imagens antes de gravar.

<a id="pautas"></a>
## Como escolher o assunto

Peça “Use $pautas-tech para buscar assuntos desta semana para o HTIS e montar uma tier list”. A [skill de pesquisa](../../.agents/skills/pautas-tech/SKILL.md) funciona para vários canais. O [método de coleta](../../.agents/skills/pautas-tech/references/fontes.md) separa o interesse observado da qualidade da demonstração e da evidência disponível.

Na raiz do ThreeDim, rode **`make painel`**. O comando inicia o servidor local ou aproveita o Studio atualizado na mesma porta. Se uma versão anterior estiver rodando, o terminal indica o painel na porta seguinte. Ao voltar à porta original com o Studio atualizado, ele importa as estrelas daquele endereço. No Mac, ele abre a [tier list](http://127.0.0.1:4317/painel) no navegador. Para ir direto à grade, salve o [atalho do plano semanal](http://127.0.0.1:4317/painel#semana). Para encerrar, use Ctrl+C no terminal que iniciou o servidor.

Cada pesquisa do HTIS entra no painel ao final da curadoria. A coleta só começa a pedido do criador. A aba do Studio consulta a data de corte quando volta ao primeiro plano e a cada 30 segundos de uso. Se houver uma pesquisa nova, o painel carrega a lista. Com filtros ativos ou outra ficha em leitura, use **Nova pesquisa disponível**. Se estiver ajustando a semana, conclua o ajuste e feche a janela.

O cabeçalho permite consultar edições anteriores pela data. Ao abrir a [edição de 16/12](http://127.0.0.1:4317/painel?edicao=2026-12-16), a aba permanece naquela rodada até você voltar à [mais recente](http://127.0.0.1:4317/painel). O kit Volt é aplicado quando disponível. Se a porta estiver ocupada por outro programa, use `make painel PORT=4318`. Os ajustes da grade ficam no navegador, separados por edição e endereço. Os arquivos HTML locais preservam uma edição e funcionam sem consultar o servidor.

A [pesquisa de 22/12/2026](pautas/2026-12-22.md) traz 31 curtos e seis longos. Cada ficha tem duas opções de gancho em inglês, primeiro plano, explicação, prazo, limites e fontes. Os seis longos têm título, chamada de capa e capítulos. **Curtos** e **Longos** usam o formato principal. **Ambos** reúne 15 propostas com segundo recorte. Marque as estrelas para copiar suas **Favoritas**. Consulte os [dados da rodada](pautas/2026-12-22.json), o [cálculo das notas](pautas/montar.mjs) e as edições de [20/12](pautas/2026-12-20.md), [17/12](pautas/2026-12-17.md) e [16/12](pautas/2026-12-16.md).

Use [20 novas](http://127.0.0.1:4317/painel?edicao=2026-12-22#novas) para ver as pautas acrescentadas à primeira lista do dia. Combine com os filtros de formato, assunto e nota. **Limpar filtros** recupera a lista completa. O campo opcional `leitura.acrescimos` reúne os identificadores da ampliação. As posições no ranking continuam relativas à edição inteira.

Nas fichas da [perna robótica](http://127.0.0.1:4317/painel?edicao=2026-12-22#pauta-perna-chips), da [bateria externa](http://127.0.0.1:4317/painel?edicao=2026-12-22#pauta-energia-usb) e da [oferta de ações](http://127.0.0.1:4317/painel?edicao=2026-12-22#pauta-lote-rayson), alterne as barras para conferir o que cada número mede. No [relógio](http://127.0.0.1:4317/painel?edicao=2026-12-22#pauta-escape), avance pelas seis batidas de um segundo. Na [rede britânica](http://127.0.0.1:4317/painel?edicao=2026-12-22#pauta-rede50), confira os extremos de cada hora do Natal de 2025. No [vídeo de 30 quadros](http://127.0.0.1:4317/painel?edicao=2026-12-22#pauta-kimi-video), mova o primeiro índice de 6 para 7 para encontrar o sinal vermelho. O ensaio local mede o efeito da amostragem. A resposta do Kimi continua pendente.

No [FlipTrack](http://127.0.0.1:4317/painel?edicao=2026-12-20#pauta-fliptrack), mova o carro para ver quais dos nove pinos viram as peças de cada coluna. No [teste do GIF](http://127.0.0.1:4317/painel?edicao=2026-12-20#pauta-gif-retangulo), compare o primeiro quadro com os seguintes e alterne o fundo. O contorno representa a área gravada no arquivo com recorte. Os tamanhos são do ensaio local com FFmpeg 9.1, descrito nos [capítulos do longo](pautas/2026-12-20.md#pauta-gif-retangulo).

Na [ficha do Pebble Time 2](http://127.0.0.1:4317/painel?edicao=2026-12-22#pauta-pebble-luz), acompanhe o 8 de 10:08 quando a sombra passa. O [Short do relógio no sol](http://127.0.0.1:4317/media/028-pebble/reel) repete o mesmo gesto com a iluminação traseira ligada. O [corte do 028](../../episodes/028-pebble/fontes.md#corte-final) tem 58 s com Liam e o final Lente. A [verificação](../../episodes/028-pebble/fontes.md#verificação) compara as duas passagens no MP4.

Na [pauta dos computadores quânticos](http://127.0.0.1:4317/painel?edicao=2026-12-20#pauta-agentes-quanticos), troque as etiquetas B e C e confira se os pontos acesos ainda são vizinhos. Os quatro bits permanecem iguais. É uma miniatura didática do [roteiro](../../episodes/027-quantum/roteiro.md). No [filme de 9min09s em 16:9](../../episodes/027-quantum/filme.md#capitulos), a mesma troca na bancada em 3D liga a pergunta inicial à resposta no telefone. Chris narra os nove capítulos. A [apuração por cena](../../episodes/027-quantum/fontes.md) separa o relato da Pasqal, a simulação da AWS e os exemplos de privacidade. A pauta fica fora da grade de Natal.

Na [ficha do giroscópio](http://127.0.0.1:4317/painel?edicao=2026-12-20#pauta-giro), use **Reproduzir** ou arraste o tempo. Compare os valores a 1 s e 4 s. O celular está a 45° nos dois instantes. No primeiro, ainda gira a 90°/s. No último, já parou. A curva amarela também passa abaixo de zero durante a volta.

Na edição de 17/12, abra a [antena do Taijing‑6](http://127.0.0.1:4317/painel?edicao=2026-12-17#pauta-antena) e ajuste a [reserva de vídeo](http://127.0.0.1:4317/painel?edicao=2026-12-17#pauta-buffer). A antena ilustra a sequência de abertura sem reproduzir a engenharia das juntas. No segundo esquema, o player consome 20 Mb/s e tem quatro segundos guardados. Recebendo 10 Mb/s, perde meio segundo de reserva por segundo e pausa após oito segundos. Se receber 20 Mb/s ou mais, a reserva se mantém ou cresce. Os atalhos `#pauta-<id>` abrem uma ficha da edição atual, das favoritas ou do histórico. Para consultar as demais, selecione a data no cabeçalho.

1. Abra **Plano semanal** para conferir os dias, os totais e as duas reservas. Clique numa pauta para abrir a ficha. Os três longos da proposta inicial têm título, chamada de capa e capítulos com tempos estimados.
2. Em **Ajustar**, escolha um tema no dia desejado. Se ele já estiver na semana, as duas posições são trocadas. Para mover um longo para um dia livre, selecione o título na nova data. Para substituir um longo por outro em dia diferente, libere primeiro o dia antigo. Uma vaga aberta reduz a contagem. O cálculo exclui reservas e pautas em espera.
3. **Salvar plano** guarda a escolha no navegador para essa edição. Para desfazer, selecione **Usar sugestão original** e salve. **Copiar plano** leva a seleção ao texto, inclusive quando a persistência local está bloqueada. Os arquivos de pesquisa permanecem intactos. O painel não publica nem agenda envios.

As duas primeiras fichas de 16/12 incluem demonstrações. A conta do aquecedor usa 50 galões americanos, cerca de 1 kg/L, calor específico de 4.184 J/(kg·°C), variação de 10 °C e duas placas a 450 W cada. Divida a energia pelo calor transferido por segundo. O controle muda a fração da potência que chega à água. A 100%, a estimativa fica em 147 minutos. A segunda ficha ilustra a troca do fundo usado no teste da TV. Nenhuma das demonstrações mede um aparelho real.

No [Short das GPUs](../../episodes/020-gpu/fontes.md), os 42 s da pauta viraram 70,9 s. Acompanhar uma gota até a volta ao chip permite ver o que atravessa o trocador. Depois, o cronômetro mostra o primeiro grau, o resultado após uma hora e a diferença entre dois níveis de aproveitamento.

Antes de pesquisar, consulte `node channels/hightechinseconds/pautas/montar.mjs --historico`. Compare a pergunta, o mecanismo e a resposta com os vídeos já feitos, mesmo se o título mudou. Use as favoritas como referência de interesse. Mantenha essas escolhas locais fora das consultas externas. O [gerador](pautas/montar.mjs) recusa novos itens com o mesmo identificador ou título normalizado de um produzido. Uma pergunta diferente sobre o mesmo assunto pode entrar na fila.

Para concluir uma nova pesquisa, siga a [edição de uma rodada](../../.agents/skills/pautas-tech/references/fontes.md#edicao). Prepare o JSON editorial em uma pasta temporária e rode `node channels/hightechinseconds/pautas/montar.mjs --atualizar "$edicao"`, com `edicao` apontando para o arquivo. O comando valida a pesquisa, gera o guia e a cópia HTML e, por último, disponibiliza o JSON datado para o Studio. Para complementar o mesmo dia UTC, parta da edição existente, preserve as pautas e seus formatos e registre o novo horário de corte.

Para abrir uma edição específica em arquivo, rode `node channels/hightechinseconds/pautas/montar.mjs 2026-12-20` e abra `local/channels/hightechinseconds/pautas/2026-12-20.html`. Ao editar o JSON, acrescente `--guia` ao comando para atualizar também o Markdown. Valide com `make check-pautas` e confira o painel em um navegador.

<a id="colecoes"></a>
### Favoritas e vídeos produzidos

- Clique na estrela da linha ou da ficha para guardar o tema em [Favoritas](http://127.0.0.1:4317/painel#favoritas). A lista reúne todas as pesquisas. Cada ficha preserva o gancho, a explicação, as fontes e a data original. Clique de novo na estrela para removê-la.
- Em [Produzidos](http://127.0.0.1:4317/painel#produzidos), confira os vídeos finalizados do HTIS. Quando a entrega está no disco, **Assistir ao vídeo** abre o MP4. O registro de produção independe de publicação.
- Use **Marcar como produzido** quando o vídeo tiver sido feito fora do fluxo do canal. **Desfazer** reverte a marca manual. Uma pauta pode continuar nas favoritas depois de pronta. A grade preserva as escolhas anteriores com um ✓ e retira as produzidas das opções para novas vagas.

O [Studio](../../studio/pautas.ts) salva uma cópia das fichas e as duas marcações no banco privado `local/estudio.sqlite`, compartilhado pelas instâncias deste projeto. Se a pesquisa de origem sair do catálogo, o Studio conserva a ficha salva e identifica os vídeos pelo registro do episódio. Ao abrir o painel atualizado no mesmo perfil do navegador, endereço e porta usados antes, as estrelas das edições conhecidas são importadas automaticamente. Remover uma estrela no Studio impede outra importação daquela marca. A cópia HTML aberta como arquivo guarda as próprias escolhas no navegador.

Ao criar um episódio a partir de uma pesquisa, registre `"pauta":{"id":"mar","data":"2026-12-16"}` com o ID e a data da ficha original, como no [lançamento no mar](../../episodes/021-mar/projeto.json). Fora da lista, informe um ID estável, nome, área e resumo, como no [cancelamento de ruído](../../episodes/017-anc/projeto.json). O [histórico](pautas/historico.mjs) lê a [rotação do canal](motion/rotacao.json) após a finalização. Testes de estilo e vinhetas avulsas ficam fora da contagem.

## Como começar

No Codex, peça “Use $hightechinseconds para planejar um Short sobre o atraso no streaming e mostre os ganchos em inglês” ou “Faça a versão de YouTube horizontal da pauta do disco para o HTIS”. A skill também deve ser escolhida quando o nome do canal vier do contexto. Dentro de `episodes/<id>/roteiro.json`, use `"channel": "hightechinseconds"`. Escolha `"format": "16:9"` para o vídeo convencional. O perfil padrão é vertical. O mesmo tema pode entrar em outra página com outra pesquisa, outra voz e outra edição.

| Decisão | YouTube Shorts e Instagram Reels | YouTube convencional |
|---|---|---|
| Tela inicial | 1080 × 1920, 30 fps | 1920 × 1080, 30 fps. Usar 4K quando o detalhe justificar |
| Duração | 45 s a 3 min, uma pergunta | 8–10 min para um experimento com capítulos. Encurte quando a história se resolver antes. |
| Voz escolhida | Liam | Chris |
| Abertura | Ação no primeiro quadro, conflito até cerca de 3 s | Capa e título prometem a mesma descoberta que o começo demonstra |
| Composição | Um elemento decisivo no centro ou à esquerda, fácil de ver em tela pequena | Espaço para causa e consequência simultâneas, diagramas e relações de escala |
| Revisão | Capa e legibilidade em cada aplicativo. Abaixo de 100 MiB para os curtos, por preferência do criador | Thumbnail própria. Dimensionar a compressão pela duração e pelas texturas |
| Aprendizado | Escolha de assistir e porcentagem média vista no Shorts. Tempo médio e compartilhamentos no Instagram | Cliques por impressão, permanência aos 30 s e quedas por capítulo |

**Bella** entra como segunda voz nos dois formatos. Use o mesmo papel e timbre ao retomar alguém. Os nomes, IDs do catálogo, parâmetros e estimativas ficam no [perfil](canal.json). As amostras oficiais para escolha de timbre ficam separadas das tomadas de produção. Para áudio novo, use o [adaptador de fala e som](../../docs/17-audio.md). A velocidade de partida é 1,0. Confira com a fala em contexto antes de fechar os cortes.

Desde 17/12/2026, os novos Shorts e Reels têm de **45 a 180 segundos** com o convite final. Escreva a pergunta, a demonstração e a resposta antes de estimar a duração. Deixe o público observar o detalhe decisivo e termine quando a ideia estiver clara. Evite repetir a pergunta ou alongar a locução para chegar a um minuto. Se o tema for curto demais, procure uma demonstração que mude a compreensão do assunto ou escolha outra pauta. Se for amplo demais, delimite a pergunta ou reserve a explicação completa para o horizontal. As estimativas da rodada de 16/12 são históricas. Reavalie cada uma ao entrar em produção.

Confira a [regra de classificação de Shorts](https://support.google.com/youtube/answer/15424877?hl=en) e reivindicações musicais se o corte passar de 1 min. Em 16/12/2026 o YouTube descrevia Shorts verticais ou quadrados de até 3 min para novos envios normais. As entregas HTIS verticais usam 9:16. Respeite pedidos de outra duração.

<a id="leitura"></a>
### O que uma pessoa entende na primeira vez

A [skill do HTIS](../../.agents/skills/hightechinseconds/SKILL.md#contexto) faz a revisão editorial e pede uma segunda leitura ao [Claude Opus 5.5](https://platform.claude.com/docs/en/models/opus-5-5/overview). A pergunta é se alguém que nunca viu a página consegue recontar o mecanismo e a utilidade do que acabou de ver. O parecer serve para localizar lacunas de compreensão. A apuração das fontes e o teste da prévia continuam a cargo da produção.

Em `episodes/<id>/leitura.json`, registre cada cena na ordem final. Use `format` igual a `9:16` ou `16:9`. Em `fala`, copie as palavras da locução e dos diálogos. Em `tela`, escreva o texto legível. Em `imagem`, descreva o que a câmera mostra, sem explicar a intenção do diretor. Se souber o tempo previsto, inclua `segundos`. Omita os campos que não se aplicam. Este trecho ilustra o formato de uma cena.

```json
{
  "format": "9:16",
  "cenas": [
    {
      "fala": "Watch the boxes. Each new second pushes the oldest one out.",
      "tela": "1 second | 1 second | 1 second",
      "imagem": "Three video thumbnails slide left. A new one enters as the oldest disappears.",
      "segundos": 4
    }
  ]
}
```

A revisão real usa o roteiro completo. Inclua a fala do patrocinador e a volta à história quando houver. O convite padrão reutilizado entra depois da resposta. Para um convite escrito para o episódio, inclua também o novo fechamento. Deixe fora o briefing, a conclusão desejada, os pareceres anteriores, os links de pesquisa, as credenciais e o histórico de pautas.

Com o [Claude Code](https://code.claude.com/docs/en/cli-reference) autenticado, a skill chama o [revisor](revisar.mjs) em uma sessão isolada, sem ferramentas de projeto. A primeira chamada de cada versão usa a cota do Claude. Substitua `<id>` pelo episódio.

```sh
E='episodes/<id>'
node channels/hightechinseconds/revisar.mjs "$E/leitura.json"
```

| Saída | Ação |
|---|---|
| `0` · APROVADO | Compare o reconto, a pergunta e a resposta com a mensagem pretendida. Estando de acordo, prossiga com a etapa pedida. |
| `2` · REVISAR | Localize a cena e a dúvida, corrija o que falta e envie a nova versão inteira. |
| `1` · Sem aprovação | Confira a entrada e o acesso ao modelo. Interrompa a produção se o parecer continuar indisponível, incompleto ou contraditório. |

O comando verifica o modelo informado pelo Claude Code. Cada parecer fica em `local/channels/hightechinseconds/revisoes/`, identificado pelo conteúdo da leitura, pelo modelo e pelos critérios. O mesmo texto reaproveita inclusive uma recusa. Registre em `revisao.md` a data, o modelo, a identificação da versão e as correções. Trate o parecer como material editorial e preserve a autoria do roteiro.

Antes de gravar, confira a versão e as falas com o comando abaixo. Ele funciona sem rede, compara os itens `speech` em ordem e ignora os efeitos. Separe as falas em cortes diferentes conforme necessário. Mesmo uma alteração em um número exige conferir a nova versão. Uma mudança só de timbre ou mixagem preserva a leitura. Para conferir a leitura antes de criar o manifesto de áudio, omita o último argumento.

```sh
node channels/hightechinseconds/revisar.mjs "$E/leitura.json" --conferir "$E/audio.json"
```

Use `make check-roteiro-htis` para testar a conferência local sem consultar o Claude ou o ElevenLabs.

<a id="volt"></a>
## Identidade Volt 1.0

O kit fornecido pelo titular fica em `local/channels/hightechinseconds/volt-1.0/`. O [manifesto de 50 arquivos](kit.json) conserva versão, origem e SHA-256. Logos, TTF, WOFF, artes editáveis, guia e licenças acompanham a cópia privada. O repositório conserva receitas e referências. Guarde um backup do kit. Em outro Mac, importe a pasta HTIS pelo caminho escolhido. Na raiz, use os comandos abaixo.

```sh
node channels/hightechinseconds/kit.mjs --importar "$HOME/Downloads/HTIS"
node channels/hightechinseconds/kit.mjs --conferir
node channels/hightechinseconds/kit.mjs --painel
```

O importador verifica a origem antes de copiar e reutiliza uma versão idêntica. Se chegar uma revisão de identidade, preserve a antiga e dê um novo identificador ao manifesto. O painel é uma revisão privada, gravada em `local/channels/hightechinseconds/index.html`, que abre diretamente no navegador. Os modelos de arte vêm do kit. O ensaio interativo usa o GLB do 014 quando disponível. Na ausência dele, as capas e as amostras continuam acessíveis. Sem áudio local em `amostras/`, os botões de voz acessam a prévia pública ao reproduzir. Preserve as amostras para avaliação interna.

No painel, alterne a capa com a cena de seis segundos. Ative o alto-falante e dê play para ouvir o giro e a busca reaproveitados do episódio 014. Os botões das vozes pausam a cena. Os ganchos são propostas de texto, separados das amostras públicas. O [ensaio](ensaio.mjs) representa uma volta em 4,8 s de tela. A cabeça se alinha em 0,60 s e volta a encontrar o setor em 5,25 s. Em um disco a 7.200 RPM, essa fração de volta equivale a cerca de 8,07 ms. A guia da trilha e o ponto Volt são ilustrações.

| Elemento | Aplicação do Guia HTIS |
|---|---|
| Marca | Preferir os vetores de `02-Logos/SVG`. Iniciais HTIS em avatar, canto de thumbnail e marca-d’água. Nome completo no banner e abertura quando houver. Respiro de ao menos metade da altura do H, sem distorção ou degradê. Fundo liso sobre textura. |
| Paleta | Volt `#D6FB04` + Black `#000000`. Na capa, preto sobre Volt. Na cena escura, destaque em Volt, texto Ice `#F5F6F2` sobre Graphite `#17191C` e medidas ou divisórias Steel `#B6BBC1`. Destacar o que precisa ser percebido primeiro. |
| Tipos | HTIS Sprint para títulos curtos em caixa alta. Resolver símbolos ausentes com Space Grotesk em vez de deformar a fonte. Space Grotesk 400 e 700 para explicações e legendas de até duas linhas. DM Mono para medições e índices. Para o logo, usar sempre a arte vetorial. |
| Modelos | Em uma cópia de `07-Modelos`, trocar assunto, número e grupo HDD. Usar `Shorts.svg` para a capa vertical e `Thumbnail.svg` para a horizontal. `Legenda.svg` é uma identificação de peça com transparência, distinta da transcrição. `Abertura.svg` é estática. Evitar atrasar o gancho com uma vinheta. |
| Perfil | Em `01-YouTube`, avatar quadrado de 4096 px com margem para o corte circular e banner JPG 4K ou 2560. Conferir recortes no Studio. Manter o grupo Hardware unido no banner editável e preservar os arquivos OFL das fontes de apoio. |

Em projetos web, carregue as fontes locais com `@font-face` ou `FontFace` antes de medir o texto. No Blender, carregue os TTF da versão usada no episódio. O nome do perfil é sempre `@HighTechInSeconds`. Use-o com discrição na tela ou na assinatura final. No primeiro quadro confira título, logo e foco visual em tamanho de celular. Antes de publicar, confirme as áreas cobertas pelos controles reais de cada aplicativo.

<a id="motion"></a>
## Motion 2D e animação 3D

No [Short dos lançamentos no mar](../../episodes/021-mar/fontes.md), a câmera 3D revela o navio, os dois [registros de arquivo](../../episodes/021-mar/fontes.md#imagens-de-arquivo) situam os foguetes reais e o mapa isola o efeito de deslocar o ponto de partida. Ao combinar as três técnicas, identifique cada registro com data, veículo e crédito. Diferencie o mapa de exemplo das regiões reais. Leve autoria, licença, fonte e alterações de enquadramento para a descrição de cada rede.

O [Short do Taijing-6](../../episodes/022-antena/fontes.md) parte do ensaio interativo da antena no painel. Uma ponta luminosa liga a vareta de guarda-chuva ao refletor articulado em 3D. O campo na curva do rio reaparece sob as nuvens e nas imagens simuladas de radar. A [revisão anterior à voz](../../episodes/022-antena/revisao.md) registra como o Opus encontrou uma lacuna entre a captação dos ecos e a formação da imagem.

No [Short da árvore molecular](../../episodes/023-arvore/fontes.md), a pergunta de abertura leva a um teste visual. Conte os lados dos dois anéis do tronco no cartão e na reconstrução do microscópio. A estrela desaparece quando trocamos a energia no [modelo do canal](../../episodes/023-arvore/molecula.py). A câmera fixa permite localizar o mesmo átomo. A [leitura independente](../../episodes/023-arvore/revisao.md) verificou se a narração separa a experiência dos pesquisadores, o espetáculo de luzes deles e o cálculo simplificado do vídeo.

No [Short da oferta da LIS](../../episodes/024-ipo/fontes.md), uma ação com faixa laranja liga a emissão à revenda. O maço representa cem mil ações, a quantidade de maços demonstra o bruto e a impressão do recibo explica o líquido estimado. A [leitura independente](../../episodes/024-ipo/revisao.md) conferiu se o público conseguiria apontar o vendedor em cada operação. A [auditoria](../../episodes/024-ipo/conferir.py) testa a contagem e o caminho da faixa e do dinheiro na imagem comprimida.

No [Short do FlipTrack](../../episodes/025-fliptrack/fontes.md), uma única peça muda o portão 16 para o 18. A [leitura independente](../../episodes/025-fliptrack/revisao.md) levou a atribuir as 50 colunas à maquete do canal diante da divergência de contagem nas fontes. A câmera acompanha a alavanca no entalhe e a [conferência de cor no MP4](../../episodes/025-fliptrack/conferir.py) distingue o disparo certo na coluna 35 do ponto solto na 36.

No [Short do giroscópio](../../episodes/026-giroscopio/fontes.md), a câmera que gira com uma mesa vê uma ficha seguir uma curva. A [revisão](../../episodes/026-giroscopio/revisao.md) ligou esse ponto de vista ao sensor preso ao celular. No modelo 3D, a moldura acompanha a vibração transversal e altera as folgas entre os dentes. A [verificação no MP4](../../episodes/026-giroscopio/conferir.py) compara a mesma fase da vibração em três giros.

Para a cadência diária de verticais, comece avaliando se a causa pode ser demonstrada em **motion 2D**. Para explicar sinais, dados e comparações, faça o próprio desenho se transformar em resposta. Use **3D** quando o interior, a distância, o encaixe ou o ponto de vista forem decisivos. O assunto e o pedido do criador determinam a linguagem em qualquer proporção.

**D · Pulso é a direção aprovada para o motion do HTIS.** Nos próximos vídeos, parta da [montagem dos fones](../../episodes/017-anc/fontes.md). Ela combina o desenho técnico detalhado de A com a tipografia cinética, a criatividade e a batida de B. Mantenha o grafite como base, o traço claro com detalhes de construção e o verde Volt em pequenos acentos. Evite painéis inteiros em Volt, inclusive nas transições. A direção C com nuvens de partículas foi descartada. A e B ficam como referências de comparação.

| Direção de motion | Como contar | Quando experimentar |
|---|---|---|
| [A · Esquema](../../episodes/017-anc/esquema.mjs) | Traço técnico claro sobre grafite pontilhado. O detalhe Volt conduz a câmera de uma peça para a seguinte. | Sinais, circuitos e funcionamento interno |
| [B · Impacto](../../episodes/017-anc/impacto.mjs) | Tipografia cinética com HTIS Sprint, ilustração de alto contraste e cortes na batida. As palavras fazem o papel das legendas. | Perguntas curtas, números, comparações e inversões |
| [D · Pulso](../../episodes/017-anc/pulso.mjs) | Una o detalhe de A ao ritmo de B. Faça a câmera seguir o sinal de uma peça para a outra e use o próprio movimento da palavra para explicar o que aconteceu. | Quando a transformação de um sinal ou de um objeto resolve a pergunta de abertura |

Abra `exports/017-anc/comparar.html` junto dos três MP4. A página abre em **Só D**. Use **A + D** ou **B + D** no computador. Na tela estreita, toque no nome para trocar de versão. As três usam a mesma gravação de Liam. B e D compartilham também a trilha e os efeitos, o que permite avaliar só a mudança visual. A [montagem](../../episodes/017-anc/edicao.json) mantém separados os tempos da locução, a experiência acústica, os letreiros e os planos. Os 18 segundos são específicos deste teste.

<a id="finais"></a>
### Encerramentos em ordem aleatória

O criador aprovou [Lente, Clique e Segundos](../../episodes/018-htis-finais/README.md). Reserve **2,2 s** logo após a resposta do vídeo. Cada trio de novos episódios usa os três finais em ordem aleatória, sem repetir o último na virada. O [perfil](canal.json) lista os IDs em `motion.endingSelection`. A [rotação](motion/rotacao.mjs) guarda o resultado por episódio no [histórico](motion/rotacao.json). Preserve a ordem das entradas. Revisões e postagens do mesmo vídeo em outras redes conservam o final. Reutilize as três gravações com Liam, sem nova síntese.

Para entregar um vertical em 1080 × 1920 a 30 fps, use [a edição do 017](../../episodes/017-anc/edicao.json) como exemplo. Em `finalizacao.corpo` indique o nome do MP4 de origem sem a extensão, na pasta de exportação do episódio. Em `finalizacao.quadros` informe quantos quadros manter desde o início. O limite opcional `limiteSegundos` já inclui o final. As legendas do corpo estão em segundos. O [comando de montagem](motion/finalizar.mjs) junta a imagem sem recompressão, acerta o som e desloca as legendas do convite. Ele confere cada quadro antes de substituir `exports/<id>/reel.mp4` e grava `reel.srt` ao lado.

```sh
node channels/hightechinseconds/motion/finalizar.mjs 017-anc
make check-finais
```

Para ouvir as variantes sem consumir um sorteio, abra `exports/018-htis-finais/comparar.html`. Se faltar uma delas, restaure o MP4 ou use o [procedimento local](../../episodes/018-htis-finais/README.md#reproduzir-localmente) com as tomadas existentes.

Para uma produção com uma única entrega, siga o [episódio da Starship](../../episodes/019-starship/fontes.md#reprodução-local). Com `finalizacao.temporario` igual a `true`, a montagem lê o corpo em `.cache/threedim/<id>/`. O [render do episódio](../../episodes/019-starship/render.mjs) usa `maxKbps` para limitar a taxa de vídeo e extrai a capa e a prévia do MP4 final. Depois de validar a emenda e o som, remova os intermediários dessa execução e preserve `final.json`.

Os [elementos de desenho](motion/pulso.mjs) e o [render local](motion/render.mjs) carregam o kit do canal. Os finais atuais usam 9:16. Para um vídeo horizontal, reposicione ilustração, texto e marca em 16:9. Preserve a assinatura sonora combinada com o criador.

<a id="producao"></a>
## Escolha da produção 3D

A origem do objeto e o motor da animação são decisões separadas.

| Quando usar | Caminho | Prova antes de produzir |
|---|---|---|
| Existe um objeto pronto e fiel | Consulte a ThreeDim Library e modelos externos com licença adequada. Verifique o arquivo e importe uma cópia no Blender se necessário | Escala, faces, UVs, texturas, eixos, rig, ações, autoria, link, condições comerciais e atribuição |
| A parte interna ou a articulação é a explicação | Faça ou adapte a peça no Blender. Preserve o `.blend` e a versão GLB para reutilização | Confrontar uma vista de corte com o manual e distinguir medidas reais de reconstruções |
| Várias revisões, fluxos de dados, movimentos com relógio preciso e interfaces | Animar e renderizar em Three.js. Referência de montagem e som no [016](../../episodes/016-aproximacao/fontes.md) | Início, meio e fim do movimento, rastros, colisões, reflexos e leitura dos dados |
| Atuação com rig, deformações, simulações ou materiais complexos | Animar e renderizar diretamente no Blender. EEVEE para iteração, Cycles quando reflexo, transparência ou macro compensarem o tempo | Provar o plano mais difícil em resolução de entrega, conferindo ruído e estabilidade temporal |
| Planos com necessidades diferentes | Combinar Blender e Three.js por plano. Se precisar transferir um clipe, grave as restrições em chaves e valide o GLB no destino | Compartilhar fps, quadro inicial, escala, transformação de cor, continuidade de luz e referências de câmera |

O [teste do episódio 005](../../docs/11-investigador.md) registrou 4,28 s no Three.js, 139,10 s em EEVEE e 402,12 s em Cycles em uma passagem de 360 quadros no M4. As configurações e a resolução eram específicas daquela comparação. Faça um teste curto no plano atual antes de estimar o custo do filme inteiro.

Guarde fontes privadas em `local/<id>/`, roteiro, direitos, direção e versões em `episodes/<id>/`. A marca, os dados editoriais e a publicidade ficam em camadas trocáveis. Para Blender, use uma sequência temporária de quadros com a profundidade e a transformação de cor apropriadas. Componha letreiros, sons e legendas à parte. Confira o primeiro, o quadro de contato e o último em cada movimento. Para 16:9 e 9:16, reposicione câmera, texto e ação antes de ajustar o corte.

<a id="entrega"></a>
## Entrega e publicação

- Consulte o [plano editorial](plano.md) e a [revisão dos ganchos](../../.agents/skills/hightechinseconds/references/ganchos.md). Registre fontes e datas por afirmação. Cada plano justifica o próximo. Compare o fechamento com os primeiros segundos, em exibição contínua.
- Verifique o inglês do áudio, do SRT, das imagens e dos metadados. Confirme se uma troca de formato preserva narração e direitos. Separe título, thumbnail e descrição do YouTube, com capítulos se pertinentes, da legenda do Instagram. Para campanha confirmada, siga as regras de identificação do projeto e confira as exigências da plataforma. Sem campanha mantenha o espaço de marca neutro.
- O [planejador](../../docs/03-producao.md) lê os dois formatos em roteiros compatíveis. Cada episódio ainda fornece seu adaptador de render. O [verificador de Reels](../../.agents/skills/threedim-reels/scripts/revisar.mjs) é vertical. No horizontal, confira resolução, fps, número de quadros, integridade e duração do áudio com [validateVideo](../../engine/renderer/vertical.ts) quando o formato for H.264 com AAC estéreo 48 kHz. Confira ainda os cortes, a transcrição, a miniatura e a reprodução real.
- Conserve um único MP4 aprovado em `exports/<id>/reel.mp4`. O nome técnico também serve para o horizontal. Quando solicitarem duas versões permanentes, use IDs de edição distintos e relacione a mesma pauta. Não substitua os episódios do canal anterior.
- Publicação em YouTube ou Instagram requer pedido específico de envio, conta e destino. Antes disso, revise direitos comerciais, atribuições, conteúdo sintético e os controles de publicidade de cada rede. Compare desempenho por canal e plataforma.
