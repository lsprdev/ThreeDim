# Revisão do FlipTrack

A [ficha de 20 de dezembro](../../channels/hightechinseconds/pautas/2026-12-20.md#pauta-fliptrack) propôs acompanhar uma peça. O espectador deve conseguir prever onde vai aparecer o ponto se o disparo atrasar uma coluna. Um pino escolhe a linha. O movimento do carro faz o instante do disparo corresponder a uma coluna. Uma mola libera a peça seguinte.

## Três caminhos de abertura

| Fala em inglês | O que a imagem consegue provar |
| --- | --- |
| “Nine pins. Four hundred and fifty pixels. How do you flip just this one?” | Escolhida. A peça vira antes de vermos o tamanho do painel. A câmera volta a ela quando a alavanca alcança o entalhe. |
| “Your gate just changed. Can you spot the one tile that moved?” | O exemplo do aeroporto cabe em uma olhada, mas esconde a economia de componentes. Virou a segunda cena. |
| “What happens if this pin fires one column late?” | O erro rende uma previsão. Guardamos o teste para depois de estabelecer como as linhas são selecionadas. |

## Leitura em sequência

O seis e o oito diferem por apenas um quadrado **nesta fonte de 3 × 5**. Uma ilustração de avião e a palavra “Imagine” situam o exemplo. A mudança de portão é fictícia. O molde tem 50 colunas, apesar da [divergência nos números de origem](fontes.md). As bobinas espalhadas são uma hipótese. Na reconstrução do mecanismo, o motor carrega nove solenoides. O quarto acompanha a quarta linha. O teste tardio deixa um ponto solto na coluna 36. Repetimos a passagem, agora na 35, e a câmera mostra o contato com a alavanca, o giro e a soltura. Voltamos ao mesmo número no portão 18.

O painel real também tem uma viagem de limpeza. O retorno ao portão 16 é uma repetição da demonstração. O ensaio isola o disparo durante uma varredura de escrita. A cena não representa uma instalação em aeroporto ou um comando de atualização do painel comercial.

## Pareceres de 20/12/2026

O revisor recebeu apenas o formato vertical e o que o espectador vê e ouve, na ordem. As duas consultas usaram Claude Opus 5.5 (`claude-opus-5-5`).

- **V1 · REVISAR** às 17h25min04s UTC. Identificador `d0fbc99fc3afceeabbead57b4b20fe24a92949349cab3e86c7795731fae1698b`. A mecânica e o erro ficaram claros. O termo “3D MODEL” ainda deixava em aberto de quem eram as dimensões. Atribuí os dois eixos à nossa reconstrução na cena 3 e passei a usar “OUR 3D MODEL” desde a abertura. Encurtei a frase da hipótese seguinte.
- **V2 · APROVADO** às 17h25min40s UTC. Identificador `ad2a0bef925f9557c715bd60351919cc471e745a453a16854075b7a55c37e15a`. O reconto distinguiu a reconstrução do projeto de Griffotron, acertou a função do motor, a economia de bobinas, a linha 4 e o contraste entre as colunas 35 e 36, incluindo a volta da mola. Nenhum ajuste pedido.

Conferi a [leitura aprovada](leitura.json) contra o [plano de áudio](audio.json) com `node channels/hightechinseconds/revisar.mjs episodes/025-fliptrack/leitura.json --conferir episodes/025-fliptrack/audio.json` antes de produzir a tomada.

## Conferência da montagem

A animação distribui as doze cenas em 28 planos. Depois da revisão sem som, antecipei o símbolo de retrocesso para a entrada do avião. O seis fica visível enquanto o destino 18 é anunciado. A abertura já mostra a peça inclinada e os nove pinos. A apresentação dos dados, as falas e a ordem permanecem as da segunda leitura.

Ouvi o vídeo isolado em mono, reduzi os ruídos de transição em favor do contato e conferi a mixagem no arquivo final. A tecla de [Clique](../018-htis-finais/README.md) entra depois de “gate eighteen”. No retorno ao começo, o estalo do painel introduz “Nine pins”. A [verificação do filme](fontes.md#verificação) registra as medidas e os limites do teste.
