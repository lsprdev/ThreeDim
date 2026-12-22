# 028 · Por que esse relógio fica mais fácil de ler no sol?

A prova é conseguir prever o que acontece ao cobrir o 8 pela segunda vez. Sem a luz traseira, o fundo claro depende da luz que chega pela frente. Com a luz traseira ligada, a sombra da mão deixa de cortar o único caminho da luz.

## A escolha da primeira imagem

| Pergunta em inglês | Decisão de direção |
| --- | --- |
| “Why is this watch easier to read in the sun?” | Escolhida na [pauta de 22/12](../../channels/hightechinseconds/pautas/2026-12-22.json). A sombra sai do 8 e o indicador de luz apagada permanece à vista. |
| “I turned the backlight off. Why can I still see the time?” | Mostra um paradoxo útil. A primeira opção põe o sol na pergunta e dispensa uma ação anterior ao primeiro quadro. |
| “Can you make the eight disappear without changing the time?” | Bom desafio para o segundo plano. Sozinha, a pergunta também poderia sugerir um truque de edição. |

## Leitura contínua

Pebble fez o Time 2 para permitir que a pessoa consulte a hora ao ar livre sem acender a luz traseira. Quando a mão tira luz do 8, ele perde nitidez e o 10 permanece visível. A câmera encontra um pixel de fundo junto ao traço escuro. A luz entra pela frente. A região clara devolve mais luz para o olho que o traço escuro. No escuro, o relógio continua ligado. O mapa fora da caixa explica que o estado dos pixels permanece, enquanto a tela em si está preta.

A segunda origem de luz fica atrás desses pixels. Com ela ligada, a mão faz o mesmo percurso e ainda se lê a hora. O último diagrama dá o nome *transflective* aos dois caminhos. Quando o sol volta, a luz interna pode apagar e o 8 continua visível. Essa é a resposta à pergunta de abertura.

A demonstração identifica o modelo em 3D. O fundo azul do diagrama indica transmissão e a luz dourada indica reflexão. Não medimos brilho, contraste nem autonomia. O indicador de bateria separa manter o relógio ligado de acender a luz de fundo. A [apuração](fontes.md) delimita a explicação.

## Parecer independente

Em 22/12/2026 às 19h57 UTC, Claude Opus 5.5 (`claude-opus-5-5`) aprovou a primeira versão de [leitura.json](leitura.json). O parecer **APROVADO** veio sem ajustes. O reconto identificou o produto, a diferença entre o fundo e os números, a energia do relógio no escuro e o segundo trajeto da luz. A leitura aceita não contém o convite reutilizável do canal.

A assinatura da leitura é `9c4d76dd24215fbb0583dd5bb8e6d77516c751f1e539528d455aa362a6f2c60c`. O manifesto de [voz](audio.json) mantém a fala contínua de 168 palavras. Na legenda, “Time Two” aparece como “Time 2”. A conferência local antecede cada render. Acentos, música e efeitos seguem o corte.

```sh
node channels/hightechinseconds/revisar.mjs episodes/028-pebble/leitura.json --conferir episodes/028-pebble/audio.json
```
