# 12 · Peças de Turno da noite

[Abrir a montagem 3D](http://127.0.0.1:4317/cena/nova?conjunto=turno) · [Explorar as 14 peças](http://127.0.0.1:4317/#conjunto/turno) · [Episódio original](11-investigador.md) · [Índice](README.md)

## Criar uma cena

No ThreeDim Studio, entre em **Biblioteca → Turno da noite**. O filtro reúne as peças do episódio. Os links deste guia usam a versão local aberta por `make serve`.

1. Selecione o investigador e experimente uma **Ação**. **Criar cena com este modelo** leva a escolha para o editor. Para reutilizar toda a atuação, escolha **Montar escritório completo**.
2. Na montagem de 15 segundos, selecione **Investigador** na lista de objetos. No painel direito, mude **Movimento** ou ative o chapéu e o lenço. Arraste a régua para conferir como o figurino acompanha a cabeça e o tronco.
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

Na revisão de 13/12/2026, os 14 GLBs somaram 4.361.388 bytes. Duas exportações produziram arquivos idênticos. As matrizes globais das 607 malhas coincidiram com as do GLB de referência nos 360 quadros, com tolerância de 0,00001 por elemento. A conferência verifica a geometria animada. A montagem usa luz e câmera do editor. Os dez planos e a mixagem pertencem ao [vídeo de comparação](11-investigador.md).

Os [testes de contrato](../studio/parts.test.ts) fazem parte de `make check`. O [teste de integração](../studio/parts.integration.ts) de `make check-acervo` reconstrói as peças em um banco isolado, repete o registro, abre a montagem no Chromium e testa busca, desfazer, gravação e reabertura com dois investigadores.
