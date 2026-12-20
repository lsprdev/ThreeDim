# 026 · Leitura do giroscópio

No fim, quem assiste deve conseguir prever o que o giroscópio marca se parar a mão em outra posição e explicar a causa no interior do sensor. A foto da ponte separa quanto o celular girou de quão depressa ele está girando.

## Três maneiras de entrar

| Abertura | Decisão |
| --- | --- |
| “This phone is still tilted. Why did the gyro reading drop back to zero?” | Escolhida. A contradição fica à vista no gráfico e permite testar a resposta com um segundo ângulo. |
| “What spins inside your phone when you turn it sideways?” | O movimento relativo da massa é interessante, mas a pergunta pode induzir a procurar uma rodinha no chip. |
| “Which way does the puck go if you ride along?” | Uma previsão com duas câmeras funciona bem no meio. No início demoraria a situar o celular. |

## Reconto sem consultar as fontes

Um quarto de volta faz as duas torres caberem no visor. A inclinação continua, mas o pico de velocidade passou. A câmera presa a um disco vê uma curva onde uma câmera externa via uma reta. O sensor também gira junto com a base e sente um movimento relativo. A oscilação de um bloco de silício adquire uma pequena componente transversal. Duas folgas variam em sentidos opostos. Os pares de dentes passam a armazenar quantidades diferentes de carga à mesma tensão. A eletrônica compara essas variações com o movimento do bloco.

Com o bloco no mesmo ponto de uma passagem para a direita, girar mais depressa aumenta o desvio. Inverter o giro inverte o sinal. Ao parar na metade da volta, o bloco continua vibrando e o desvio transversal desaparece. A conclusão é 45° de posição e 0°/s de velocidade na simulação. O letreiro final admite variações perto de zero em aparelhos reais. É uma explicação de princípio, sem identificar fabricante ou modelo do telefone.

## Pareceres de 20/12/2026

A leitura independente usou Claude Opus 5.5 (`claude-opus-5-5`). Cada vez o revisor recebeu o formato e apenas as falas, os textos na tela e as ações visíveis, na ordem da exibição.

- **V1 · REVISAR** às 18h54min04s UTC. Identificador `358d3a9d994d033cc9cf31939edc6da4e1139505058c2e44c0299d3f57433c34`. O reconto acertou a medida e o resultado. Faltava ligar o ponto de vista da câmera giratória à peça que se move fisicamente em relação ao chip.
- **V2 · APROVADO** às 18h54min43s UTC. Identificador `1da72a30a7aa57c66c86cbec5a1449fd79782eec1685d5e5fbc682f311b1a581`. As cenas 6 e 7 agora associam a ficha à massa de silício e a câmera ao sensor. O reconto explicou o movimento relativo, o comparador e os dois repousos. Nenhum ajuste pendente.

A [leitura aprovada](leitura.json) e o [manifesto da voz](audio.json) passaram pela comparação local de `revisar.mjs --conferir` antes da gravação.

## Conferência da montagem

A prévia sem som revelou dois pontos de atenção. O rastro precisava parar junto com a ficha no fim da repetição e a troca de direção precisava coincidir com a passagem do bloco. A animação passou a congelar as duas câmeras no mesmo instante da trajetória. Sincronizamos as indicações de direita e esquerda às meias oscilações e dilatamos a primeira aproximação dos dentes para acompanhar a explicação. A sequência visível e as falas continuam as da V2.

Ouvi a tomada e a mixagem em mono. A pergunta abre a primeira imagem. As notas dos dois lançamentos têm ataques iguais, com resolução diferente. O gesto de parada volta no último giro. Depois de “Zero degrees per second” entra o convite de [Lente](../018-htis-finais/README.md). O retorno da lente ao visor preserva o tema da foto. A [auditoria](fontes.md#verificação) conferiu a emenda e os tempos no MP4 entregue.
