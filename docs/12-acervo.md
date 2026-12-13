# 12 · Peças de Turno da noite

[Abrir a montagem 3D](http://127.0.0.1:4317/cena/nova?conjunto=turno) · [Explorar as 14 peças](http://127.0.0.1:4317/#conjunto/turno) · [Episódio original](11-investigador.md) · [Índice](README.md)

<a id="miguel"></a>
## Miguel, o investigador

![Miguel em quatro momentos da cena, da dúvida ao sorriso](miguel.jpg)

Da esquerda para a direita, dúvida, concentração, surpresa e sorriso. Os quadros 38, 118, 217 e 343 foram renderizados no Blender com Cycles. A luz e o enquadramento da prévia do ThreeDim Studio são independentes.

Abra **Biblioteca → Turno da noite** para ver o rosto em movimento. Em **Expressão**, escolha uma das quatro reações ou o rosto neutro. Em **Automática**, Miguel alterna as reações em oito segundos quando está de pé e reage à tela na sequência completa. As piscadas continuam com a expressão manual. **Ver corpo inteiro** e **Aproximar rosto** alternam os enquadramentos.

Na cena, selecione **Miguel · Investigador** e use **Enquadrar rosto** para posicionar a câmera no início ou no fim do plano. O enquadramento do editor fica no ponto escolhido. Confira o outro extremo se o personagem se deslocar. Ao retirar o lenço aparecem a camisa e a gravata.

Ao inserir o personagem avulso em um estúdio vazio, **Apoios da ação** inclui a cadeira ao sentar e a estação de trabalho ao ligar o computador ou digitar. Esses apoios acompanham a transformação do personagem. Desative a opção se já tiver móveis. Para editar cada peça separadamente, use a montagem completa.

A fonte local é `local/005-investigador/miguel.blend`. O [script de modelagem](../library/characters/investigador.py) cria no Blender o rosto e os alvos de deformação das pálpebras, sobrancelhas e boca, refaz o corte do paletó e corrige os apoios. O GLB inclui as deformações e a atuação corporal. O Studio calcula os pesos faciais por instante e por personagem. A câmera de retrato e as curvas faciais do arquivo editável ficam no Blender.

O conjunto atual usa o personagem na versão 2 e as outras 13 peças originais. Quem já tinha a versão 1 pode encontrá-la em **Anteriores**. Os rascunhos guardam o identificador da versão escolhida e a capa do episódio 005 continua abrindo o estudo original.

## Criar uma cena

No ThreeDim Studio, entre em **Biblioteca → Turno da noite**. O filtro reúne as peças do episódio. Os links deste guia usam a versão local aberta por `make serve`.

1. Selecione o investigador e experimente uma **Ação**. **Criar cena com este modelo** leva a escolha para o editor. Para reutilizar toda a atuação, escolha **Montar escritório completo**.
2. Na montagem de 15 segundos, selecione **Miguel · Investigador** na lista de objetos. No painel direito, mude **Movimento** ou ative o chapéu e o lenço. Arraste a régua para conferir como o figurino acompanha a cabeça e o tronco.
3. Mova, gire ou remova as peças individualmente. **Enquadrar** reposiciona a câmera. Use **Adicionar modelo** e procure por categoria ou escreva parte do nome, com ou sem acentos.
4. **Salvar cena** grava um novo rascunho com referências às peças. A montagem abre em memória. O rascunho original do episódio 005, o arquivo do Blender e o vídeo comparativo permanecem independentes.

| Grupo | Peças disponíveis |
|---|---|
| Personagens | Investigador com paletó e calça |
| Figurino | Chapéu de feltro e lenço terracota |
| Cenários | Escritório com janela, chuva, porta e cidade ao fundo |
| Móveis | Mesa de madeira, cadeira giratória, arquivo de aço e estante de pastas |
| Eletrônicos | Computador CRT e teclado mecânico |
| Objetos | Caneca de café, luminária vermelha, pastas e lápis, murais de investigação |

O editor lista 12 objetos na montagem. Os dois acessórios ficam nos controles do personagem e também podem ser usados como objetos soltos. Para editar uma peça no Blender, abra **Dados do modelo → Baixar GLB** na Biblioteca. O GLB do investigador contém o corpo vestido e a animação. Baixe os dois acessórios separadamente se precisar deles.

## Ações e sincronização

A [engine](../engine/animation/parts.ts) lê intervalos da animação do Blender a 24 fps. Cada instância tem relógio de animação e figurino próprios. O Studio mostra a cena a 30 fps e converte o tempo para a animação de origem.

| Para obter | Investigador | Computador CRT | Teclado |
|---|---|---|---|
| Entrada, caminhada, cadeira e trabalho | Sequência completa | Sequência completa | Sequência completa |
| Toque no interruptor | Ligar computador | Ligar computador | Sequência completa, antes de começar a digitação |
| Digitação contínua | Digitar | Ligado | Digitar |

O investigador também pode ficar em pé, caminhar no lugar e sentar. A prévia da Biblioteca acompanha o personagem. Na cena, a sequência completa preserva o deslocamento. Os contatos dependem das posições da montagem. Se deslocar a cadeira ou o teclado, confira o encaixe com o corpo. O editor ainda não recalcula os contatos nem transfere automaticamente os movimentos para outros esqueletos. O paletó e a calça fazem parte do corpo articulado.

## Usar com um agente

No [MCP do Studio](04-estudio.md#mcp), consulte `listar_modelos` e filtre por `part.set` igual a `turno`. Em `ler_cena`, envie `{"id":"nova","conjunto":"turno"}`. Para criar uma variação, altere os objetos retornados e use `prever_cena` antes de salvar. Um exemplo de pedido é “Mantenha o investigador digitando sem chapéu, deixe o computador ligado, sincronize o teclado e me mostre o quadro 400”.

- Use os identificadores de `part.actions` em `action`. A primeira ação é o padrão de uma peça avulsa.
- Consulte `part.expressions` para preencher `expression` com `auto`, `neutro`, `duvida`, `foco`, `surpresa` ou `sorriso`. Para incluir apoios no personagem avulso, use `supports` igual a `true`. Na montagem completa, os móveis já são objetos da cena.
- Em `wear`, a omissão veste todos os acessórios. Use `["lenco"]` para o lenço sozinho ou `[]` para retirar ambos. O Studio valida encaixes e movimentos ao salvar ou preparar a prévia pelo MCP.
- Para criar outro rascunho, use `salvar_cena` com a cena completa, revisão zero e sem `id`.

## Reconstruir e conferir

Com as [dependências do Studio](04-estudio.md), Chromium e Blender 5.3.1, rode na raiz. Defina `BLENDER` com o executável caso ele esteja fora do PATH.

```sh
make acervo
make check-acervo
```

O [registro](../library/registrar.ts) usa `local/005-investigador/turno.blend`. Se o arquivo estiver ausente, reconstrói a cena com o [gerador original](../episodes/005-investigador/cena.py) em uma pasta temporária. O [exportador do Blender](../library/objects/turno.py) separa a geometria, aplica os pivôs e verifica se cada malha pertence a uma única peça. O registro confere os SHA-256 do [manifesto](../library/turno.json) antes de importar. As miniaturas e os GLBs ficam no banco local. A pasta temporária é descartada. Com o conjunto completo, o comando pula a exportação.

Para preparar outra versão, rode o exportador com uma pasta de saída nova após `--`. Confira o arquivo `partes.json`, os pivôs e os intervalos no [perfil de animação](../library/turno.ts). Um arquivo alterado pode ser importado como GLB comum. Os encaixes automáticos dependem da versão reconhecida. Preserve os perfis das versões usadas por rascunhos anteriores.

Ao instalar Miguel, o registro guarda uma cópia editável ao lado da fonte original e preserva um `miguel.blend` preexistente. A exportação parte do `turno.blend` e do script. Edições manuais de Miguel precisam de uma nova exportação para entrar no Studio.

## Conferência de 13/12/2026

- Na primeira versão, as matrizes globais das 607 malhas coincidiram com a referência nos 360 quadros. A tolerância foi de 0,00001 por elemento. Os dez planos e a mixagem pertencem ao [vídeo de comparação](11-investigador.md).
- Com Miguel, a montagem reúne 790 malhas. No quadro 105 da versão anterior, a sola mais próxima estava 37 mm acima do piso. Na nova virada, um pé sustenta o corpo enquanto o outro se desloca. O teste do GLB mede os vértices das solas em 360 amostras a 24 fps e 450 a 30 fps. A distância da sola de apoio ao piso ficou abaixo de 0,2 mm em todas elas.
- No Blender, conferidos o contato do indicador com o botão, 48 amostras de toque no teclado e o apoio no assento. A diferença vertical máxima entre dedo e tecla nesses toques foi inferior a 0,05 mm. O assento admite até 2 mm de compressão. As medidas valem para os móveis nas posições originais. Não há solução geral de colisões para móveis ou corpos arbitrários.
- Revisados no Chromium o início, o meio e o fim das seis ações e da montagem em 9:16. A prévia do MCP também foi conferida sem os acessórios.

Os [testes de contrato](../studio/parts.test.ts) fazem parte de `make check`. O [teste de integração](../studio/parts.integration.ts) de `make check-acervo` reconstrói as peças em um banco isolado, repete o registro, abre a montagem no Chromium e testa busca, desfazer, gravação e reabertura com dois investigadores.
