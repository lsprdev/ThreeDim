# 03 · Produção por roteiro

[Índice](README.md) · [Exemplo de episódio](exemplos/episodio.json) · [Perfil de canal](exemplos/canal.json)

Um pedido como “Crie um vídeo de 50 segundos sobre o desaparecimento de um avião, com estética investigativa, narração grave e final surpreendente” começa por uma pergunta verificável. A revelação final precisa decorrer das fontes. Se o caso permanece sem solução, a conclusão deve deixar essa incerteza clara.

## Como revisar agora

Em **Projetos**, use o menu **…** para abrir [Roteiro e legendas](http://127.0.0.1:4317/roteiro/003-mary-celeste) no cartão do Mary Celeste. Clique em uma fala na aba **Legendas**. Experimente **Ouro** e **Gelo** no mesmo quadro. O primeiro usa a cor do canal e o segundo coloca uma placa azul sob a palavra ativa. **SRT** baixa os 30 blocos da prévia. Com a reprodução pausada, **Capa** salva o quadro em JPEG de 540 × 960 sem a fala escrita. **Descrição** baixa o [texto editorial](../episodes/003-mary-celeste/descricao.txt) com atribuição. Esses arquivos só vão para a pasta de downloads quando solicitados. O Reel aprovado continua com suas [25 legendas](../episodes/003-mary-celeste/legendas.srt).

A [prévia](../studio/board.ts) monta o 3D localmente e usa o áudio do Reel como relógio. A primeira reprodução começa do zero. A barra permite buscar por quadro. Sem o MP4, a prévia funciona em silêncio. O [exemplo da Rockstar](http://127.0.0.1:4317/roteiro/exemplo) usa imagens de referência da biblioteca. O hotel representa também o corredor e o escritório representa a parede de monitores. Os links originais desse exemplo aguardam conferência.

Na raiz, rode um comando por vez.

```sh
pnpm threedim plan exemplo
pnpm threedim plan mary-celeste --json
pnpm threedim compare mary-celeste
```

O [planejador](../engine/production/plan.ts) e o [leitor](../engine/production/read.ts) funcionam só com o Git e as dependências instaladas. A [comparação](../engine/production/compose.ts) requer a tomada local, o [Chromium](08-biblioteca.md), FFmpeg e FFprobe. Calcula uma vez o áudio e os quadros limpos de 540 × 960, compõe cada versão, confere quadros, duração, formato, hashes de áudio e diferença entre os arquivos. Apaga as provas ao terminar. Os quadros ficam na memória do navegador durante o teste.

**Para substituir a entrega**, use `pnpm threedim render mary-celeste --style ouro` ou `pnpm threedim render mary-celeste --style gelo`. Cada comando produz um único Reel 1080 × 1920, valida e atualiza o registro local. Sem `--style`, o comando original recompõe a [referência por frase](09-mary-celeste.md). Após o descarte dos intermediários, mudar o estilo de uma entrega pronta exige gerar a imagem novamente. Nenhum desses comandos chama o ElevenLabs.

## Canal e voz

Em `episodes/<id>/roteiro.json`, `channel` escolhe o perfil em `channels/<canal>/canal.json`. O [HTIS](../channels/hightechinseconds/README.md) usa `hightechinseconds`. O campo `format` do roteiro prevalece sobre o formato do canal. Para a voz principal o planejador consulta, na ordem, `voice` do roteiro, `voiceByFormat` do perfil e `voice` do perfil. Quando houver catálogo `voices`, o nome deve existir nele. O identificador de voz, o formato de áudio e os parâmetros entram no cálculo de reuso. Perfis anteriores sem essas opções conservam as chaves existentes.

O [plano de som](17-audio.md) acrescenta papéis e efeitos por item, com consulta e geração separadas. A simulação de roteiro continua local. A síntese de uma fala não realiza a mixagem nem renderiza um episódio.

## Fluxo por episódio

| Ordem | Trabalho | Saída e verificação |
|---|---|---|
| 1 | Pesquisa e verificação | Lista de afirmações, evidências, datas e possíveis divergências. Conferir fontes primárias quando disponíveis. |
| 2 | Roteiro narrativo | Gancho, contexto, descoberta e fechamento. Ler em voz alta e ajustar a duração. |
| 3 | Planejamento visual | Plano a plano com personagem, ação, câmera, luz e som. Identificar reconstituições. |
| 4 | Seleção de modelos | Fixar versões dos recursos, licenças e lista do que falta criar. |
| 5 | Prévia | Gerar início, meio e fim dos planos. Conferir escala, cortes, silhueta e áreas reservadas. |
| 6 | Narração | Calcular custo, consultar tomadas salvas e gerar apenas falas necessárias. Preservar áudio bruto e dados de tempo. |
| 7 | Animação e sincronização | Recalcular o tempo dos planos com a voz real, manter pausas e ajustar ações aos eventos narrados. |
| 8 | Legendas e sonorização | Conferir pronúncia, texto, SRT, efeitos, volume e entendimento no alto-falante de celular. |
| 9 | Renderização | Guardar imagens sem texto por plano. Compor o corte, gerar a capa e validar o MP4. |
| 10 | Distribuição | Preparar arquivos e textos por plataforma. Após revisão e autorização, registrar o link e o histórico da publicação. |

## Contrato de planejamento

O [JSON de exemplo](exemplos/episodio.json) contém oito cenas de 45 segundos no total, ou 1.350 quadros a 30 fps. Agora pode ser lido pelo planejador e inspecionado no Studio. Os testes de 10 segundos usam [outro formato de planos](../episodes/001-rockstar/reels/planos.json). O montador da produção horizontal também tem um [roteiro próprio](../episodes/001-rockstar/producao/filme/roteiro.json).

- Resolva os padrões do sistema, depois o perfil do canal, o episódio e as escolhas de cada plano, nessa ordem. Registre os valores finais no histórico de produção.
- Use um identificador permanente por plano para que inserir uma cena antes dele não invalide todo o material. Valide durações positivas, soma, proporção, fps e referências aos recursos e fontes.
- `narration` contém a leitura. `caption` substitui a grafia para exibição quando necessário. Conserve a pronúncia de siglas e nomes no roteiro e mostre a grafia oficial na legenda.
- Calcule os cortes pelos tempos acumulados. Arredonde a posição acumulada em quadros e use intervalos com o fim exclusivo. O primeiro quadro do plano seguinte coincide com o limite final do anterior.
- Quando a fala não couber, revise o texto ou redistribua a duração. Recalcule cortes e legendas. Evite cortar uma palavra para satisfazer a previsão inicial.

### Criar um planejamento

1. Use `episodes/<id>/roteiro.json` e `channels/<canal>/canal.json`. Veja o [Mary Celeste](../episodes/003-mary-celeste/roteiro.json) e [Mistérios](../channels/misterios/canal.json). O nome da pasta deve coincidir com o identificador. Rode `pnpm threedim plan <id> --json` para obter os cortes e os recursos. A interface e a renderização ainda dependem de um adaptador de cena.
2. Em `resources`, fixe as versões dos modelos usados. Para os ambientes do veleiro, os interiores locais são `hold` e `chart`. A [direção de câmera](../episodes/003-mary-celeste/edit.ts) governa o piloto. O adaptador rejeita divergências nos cortes e na direção. O exemplo resolve as versões pelo [catálogo](../library/catalog.json).
3. Em `sources`, registre a URL pública e a data `consulted` no formato AAAA-MM-DD. Cada afirmação em `narration` aponta para uma ou mais fontes em `sourceIds`. O estado `review` distingue revisão pendente, conferência, hipótese e dramatização. `depiction` distingue ilustração e reconstrução. Atribua o estado manualmente após a apuração. A validação estrutural não comprova os fatos.
4. O perfil `speech` usa um valor de planejamento de um crédito por caractere e um limite simulado de 800 por episódio. Esses valores vêm do teste de 711 caracteres e podem ser ajustados. O limite não autoriza gastos. A conta e o saldo não são consultados. A reutilização exige coincidência de voz, idioma, modelo, leitura com pausas, licença e SHA-256 do MP3 local. As condições de uso da gravação continuam em [Voz e edição](09-mary-celeste.md). O custo passado fica em `previousCredits` e o previsto em `speech.needed`.
5. O [arquivo de tempos](../episodes/003-mary-celeste/palavras.json) contém cada palavra, início e fim em segundos na tomada bruta. As 125 marcas são aproximadas, revistas por escuta em trechos de meio segundo. A [montagem](../engine/subtitles/timing.ts) aplica os deslocamentos das sete seções, rejeita cortes dentro da palavra e agrupa a legenda por pontuação, tamanho e pausas. Uma substituição contínua de grafia por plano permite exibir “1872” e “25” sem alterar o texto falado. Revise manualmente pronúncia, siglas e substituições.
6. O modo padrão mantém os cortes fixos. Em roteiros novos, `"timing": "voice"` com marcas compatíveis ajusta os cortes às pausas, estende o fim se necessário e posiciona `actionFrame` na palavra indicada em `actionWord`, contando a partir de 1. O resultado é uma agenda em quadros para o adaptador de movimento. Sem marcas, valem as durações previstas. O Mary Celeste mantém o corte aprovado.
7. A [camada de texto](../engine/subtitles/paint.ts) lê `heading` para as cartelas e `avoid` para áreas de rosto ou objeto marcadas manualmente. Use retângulos normalizados na ordem esquerda, topo, direita e base. Se nenhuma faixa livre couber nas três guias de rede, a composição aponta o conflito. Falta medir as margens em celulares físicos.

## Cache e revisões

Durante a edição, compare as chaves dos planos antes de processar novamente. A chave inclui entradas, parâmetros, sementes e versão da ferramenta. A tabela pressupõe que os planos ainda estejam em cache. Após a entrega, o motor descarta as imagens intermediárias e mantém as fontes necessárias para gerá-las outra vez.

| Alteração | Recalcular | Reutilizar |
|---|---|---|
| Cor da legenda | Camada de texto e composição final | Imagens, fala e tempos |
| Grafia de um nome, com pronúncia igual | Legendas, SRT e composição | Voz e renderização |
| Luz ou posição de câmera | Imagem do plano e composição | Áudio e imagens dos demais planos |
| Frase narrada ou voz | Tomada afetada, alinhamento e tempos dependentes | Modelos e planos cujo conteúdo e duração continuem iguais |
| Música ou intensidade de um efeito | Mixagem e montagem do áudio | Imagem, narração e texto |
| Modelo compartilhado | Planos que utilizam a versão alterada | Episódios fixados em outra versão |

Combine texto falado, voz, idioma, modelo, pronúncia, contexto e parâmetros de síntese na chave da voz. Use tempos fornecidos com a gravação quando existirem. Para fala e transcrição sem marcas, avalie o [Forced Alignment do ElevenLabs](https://elevenlabs.io/docs/overview/capabilities/forced-alignment). Confira o custo antes de processar. Em caso de falha de rede, consulte a tarefa existente antes de iniciar outra.

## Entrega pretendida

`episodes/<id>/` guarda fontes, roteiro, plano de edição, versões dos modelos, tomadas e decisões. A [finalização](07-renderizacao.md) mantém uma única entrega em `exports/<id>/reel.mp4`. Gere arquivos adicionais como SRT, capa ou outro corte somente quando solicitados. Preserve o histórico como parâmetros reproduzíveis.

<a id="comparacao"></a>
## Comparação de 13/12/2026

Apple M4, macOS 27.2.1, SSD externo, Node 26.15.0, Three.js r187, Chromium 151.0.7922.34 com Metal e FFmpeg 9.1. Uma rodada local a 30 fps, 1.650 quadros e 55 segundos. Voz existente e zero créditos novos. Tempos em segundos.

| Prova | Mixagem | 3D | Texto e codificação | Verificação |
|---|---:|---:|---:|---:|
| Ouro 540 × 960 | 2,54 | 13,79 | 14,74 | 2,08 |
| Gelo 540 × 960 | Reutilizada | Reutilizado | 15,26 | 2,06 |

Na comparação, os dois arquivos diferiram e o áudio AAC extraído teve o mesmo SHA-256. O custo evitado foi de cerca de 16 s de cálculo de imagem e som nessa rodada. A comparação precedeu o retorno das duas cartelas. No navegador, a troca de estilo do quadro pausado conserva a imagem limpa. A [suíte do Studio](../studio/check.test.ts) confirma mudança e restauração dos pixels e verifica os três downloads.

Na revisão final em pasta isolada, a prova Ouro com cartelas levou 2,61 s na mixagem e 107,51 s na captura, composição e codificação conjunta em 1080 × 1920, sem cache de imagem, com testes em paralelo. Confirmados H.264, AAC estéreo a 48 kHz, −15,3 LUFS, pico de −3,0 dBTP e os quadros inicial, central e final de cada plano. Uma segunda chamada recuperou a entrega intacta pelo registro de versão. A prova foi descartada após a revisão. A validação no Chromium cobriu a busca até a cartela dos nove dias e o encerramento, além de larguras emuladas a partir de 320 px. A revisão no telefone físico continua pendente.
