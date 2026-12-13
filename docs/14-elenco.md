# 14 · Elenco e atuação

[Abrir os seis personagens](http://127.0.0.1:4317/#conjunto/elenco) · [Escritório](12-acervo.md) · [Índice](README.md)

![Retratos no Cycles. Na primeira fila, Miguel, Lara e Ayumi. Na segunda, Davi, Inês e Raul.](elenco.jpg)

## Experimentar um personagem

1. No ThreeDim Studio, entre em **Biblioteca → Elenco**. Clique em um rosto e arraste para conferir o perfil. O modo **Em pé → Automática** mostra dez reações em vinte segundos. Use **Expressão** para fixar uma delas ou deixar o rosto neutro.
2. Em **Ação**, escolha **Escrever** para ver a ponta da caneta, **Pular** para conferir o corpo inteiro ou **Chorar** para testar o gesto de enxugar as lágrimas. **Aproximar rosto** acompanha a cabeça na Biblioteca.
3. Em **Figurino**, ligue ou desligue os acessórios. Clique em **Criar cena com este modelo**. As escolhas passam ao editor, onde **Movimento** controla a ação. **Salvar cena** guarda as escolhas de cada instância.
4. Deixe **Apoios da ação** ligado para ver os móveis na posição ensaiada. Se a cena já tem os móveis, confira o encaixe e desative os duplicados. **Enquadrar rosto** no editor fixa uma posição da câmera. Revise o fim do plano caso a pessoa se desloque.

| Personagem | Características | Acessórios removíveis |
|---|---|---|
| [Miguel](http://127.0.0.1:4317/#conjunto/elenco/investigador) | Bigode, cabelo penteado para trás, paletó azul e sapatos escuros | Chapéu de feltro, lenço terracota, distintivo de lapela |
| [Lara](http://127.0.0.1:4317/#conjunto/elenco/lara) | Cachos volumosos, casaco mostarda, botas | Argolas e broche solar |
| [Ayumi](http://127.0.0.1:4317/#conjunto/elenco/ayumi) | Coque, blusa transpassada, faixa e sapatos azuis | Óculos redondos, brincos e broche de origami |
| [Davi](http://127.0.0.1:4317/#conjunto/elenco/davi) | Cachos curtos, jaqueta esportiva e tênis claros | Insígnia alada |
| [Inês](http://127.0.0.1:4317/#conjunto/elenco/ines) | Cabelo ruivo, sardas, casaco verde e calça caramelo | Brincos e ramo esmaltado |
| [Raul](http://127.0.0.1:4317/#conjunto/elenco/raul) | Cabelo grisalho, marcas de expressão, colete e gravata | Óculos retangulares e relógio de bolso |

Os seis adultos compartilham os comprimentos dos membros para alcançar os mesmos objetos. O rosto, o cabelo, a roupa e o calçado pertencem a cada modelo. Os controles de figurino alternam os acessórios da tabela. Trocas livres de corpo ou de roupa exigem edição no Blender.

## Movimentos e expressões

![Da esquerda para a direita, caminhada, corrida e salto. A seguir, sentar, digitar e escrever. Na última fila, susto, comemoração e choro.](atuacoes.jpg)

A [lista de ações](../library/characters/acoes.json) recorta uma única animação por personagem. Na Biblioteca, o controle de repetição pode reiniciar a prévia. No editor, cada trecho marcado como ciclo se repete e os demais mantêm a pose final.

| Ação no Studio | Quadros de origem a 24 fps | O que observar |
|---|---|---|
| Sequência do escritório | 1–360 | Entrada com deslocamento, virada, cadeira, botão e teclado em 15 s. A engine usa tempo zero no início. |
| Sentar | 119–154 | Quadril recua antes de descer e o tronco amortece o contato. |
| Ligar computador | 154–239 | O indicador aciona o botão do terminal. |
| Digitar | 240–360 | Ciclo de cinco segundos com seis teclas móveis. |
| Caminhar no lugar | 361–385 | Ciclo com transferência de peso e balanço dos braços. |
| Correr no lugar | 386–402 | Ciclo com dois intervalos sem apoio. |
| Pular | 403–451 | Preparação, impulso, arco de meio segundo e aterrissagem. |
| Levar um susto | 452–524 | Passo para trás, mãos abertas e medo. |
| Comemorar | 525–597 | Elevação dos braços, corpo na ponta dos pés e alegria. |
| Chorar | 598–694 | Ciclo com soluços, lágrimas e mão perto do rosto. |
| Escrever | 695–791 | Ciclo de quatro segundos. Uma mão apoia a folha enquanto a outra escreve “Rumo Norte”. |
| Em pé | 792–888 | Ciclo de respiração com pequenas mudanças do olhar. |
| Acenar | 889–961 | Gesto de cumprimento com sorriso. |

No Studio, **Expressão** oferece neutro, concentração, dúvida, surpresa, sorriso, alegria, tristeza, choro, raiva, medo e cansaço. A opção **Automática** coordena as reações com os gestos. As piscadas são independentes. Para combinar um gesto com outro sentimento, escolha a expressão manualmente.

## Arquivos e integração

Use `make acervo` para instalar as fontes e cadastrar os GLBs. Os [requisitos do escritório](12-acervo.md) também se aplicam ao elenco. Miguel está em `local/005-investigador/escritorio-v4.blend`. Os outros arquivos são `lara.blend`, `ayumi.blend`, `davi.blend`, `ines.blend` e `raul.blend` em `local/biblioteca/`. Abra um deles no Blender e vá ao quadro 792 para ver a pose em pé. No escritório, saia da visão da câmera para explorar os gestos depois do quadro 360. O cenário de Miguel foi montado para os primeiros 360 quadros. Para escrever nesse arquivo, oculte o teclado. Os cinco atores avulsos vêm sem os móveis compartilhados.

O [gerador](../library/characters/elenco.py) combina [rosto e mãos](../library/characters/investigador.py), [penteados](../library/characters/penteados.py), [figurinos](../library/characters/figurinos.py) e [atuação](../library/characters/atuacao.py). Tudo foi modelado no Blender. Cada GLB contém a animação corporal e os alvos faciais. A [engine](../engine/animation/parts.ts) escolhe o trecho, os pesos do rosto e os apoios. O chapéu e o lenço são GLBs separados. Alterações manuais no Blender precisam de nova exportação. O reconhecimento dos controles depende das versões dos manifestos de [elenco](../library/elenco.json) e [escritório](../library/turno.json).

No [MCP](04-estudio.md#mcp), consulte `listar_modelos`. Use os cinco itens de `part.set === 'elenco'` e o item `part.key === 'investigador'` do escritório. Consulte `part.actions`, `part.expressions` e `part.mounts` antes de montar o objeto. Por exemplo, para Ayumi escrevendo cansada, mantenha a transformação e o identificador do modelo e defina `action` como `escrever`, `expression` como `cansaco`, `supports` como `true` e `wear` como `["brincos", "adereco"]`. Omitir `wear` exibe todos os acessórios disponíveis. A lista vazia remove todos.

<a id="testes"></a>
## Conferência de 13/12/2026

- O Blender 5.3.1 verificou as duas orelhas de cada personagem. Cada pavilhão tem 6.642 vértices, bordas fechadas, orientação consistente e volume positivo. Os retratos acima usam Cycles. A iluminação do Studio é independente.
- No Chromium, foram revistos 66 retratos e 234 quadros em 9:16, com início, meio e fim das 13 ações nos seis modelos. A prévia local `exports/elenco/atuacoes.mp4` reúne três vistas simultâneas em 16 segundos, sem áudio. A escrita de Lara também foi conferida via MCP nos quadros 0, 60 e 119.
- O [teste de integração](../studio/parts.integration.ts) de `make check-acervo` reconstrói os modelos num banco isolado. Mede a sola mais baixa em 16.242 amostras a 24 e 30 fps. Fora das fases aéreas, o maior desvio observado foi de 0,13 mm, com tolerância de 0,2 mm. Verifica também a fase aérea da corrida e do salto, a visibilidade do material de escrita e a reabertura de uma cena de Ayumi sem óculos.
- Na bancada original, a revisão da escrita no Blender encontrou desvios inferiores a 0,09 mm na ponta da caneta durante o traço e a 0,01 mm nos dedos de apoio. Os contatos dependem das posições ensaiadas. O editor ainda não adapta os membros a móveis arbitrários nem transfere a atuação para um esqueleto importado.
- `make check` cobre os [contratos de versões, ações e expressões](../studio/parts.test.ts). Os episódios anteriores e os identificadores locais das outras versões foram preservados.
