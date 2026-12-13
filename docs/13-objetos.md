# ThreeDim Library · Objetos avulsos

Abra **Biblioteca → Avulsos** no ThreeDim Studio. Com o servidor web ligado, use a [galeria das 16 peças](http://127.0.0.1:4317/#conjunto/avulsos). Se o aplicativo já estava aberto antes da instalação, salve a cena e reabra o app para carregar o catálogo atualizado.

![Dezesseis objetos originais em quatro fileiras, renderizados no Cycles](objetos.jpg)

Cada objeto da prancha foi enquadrado separadamente no Blender. Para comparar tamanhos em escala real, abra o [Canto de leitura](http://127.0.0.1:4317/cena/nova?conjunto=leitura) e pressione espaço. A câmera percorre nove peças em seis segundos. É uma cena nova com referências aos modelos do acervo. Só aparece em Projetos se você salvar.

## Escolher e editar

- **Criar cena com este modelo** abre a peça sozinha na escala original. Na cena, use **Adicionar modelo → Avulsos** para incluir outras peças. A posição e a rotação são independentes.
- **Dados do modelo → Baixar GLB** exporta só o item escolhido. O GLB leva as malhas, os materiais e as inscrições. As dimensões seguem a ordem largura, altura e profundidade.
- Para editar a geometria, abra `local/biblioteca/<chave>.blend` no Blender. Exporte a sua variação como GLB e importe no Studio com nome, origem e direitos. Uma alteração no Blender não atualiza o banco automaticamente.
- No editor, mantenha a escala em 1 e use o eixo Y para a altura. O pivô fica na base da caixa que contém o objeto, centralizado na horizontal. Para apoiar um item sobre a mesa lateral na posição original, ajuste Y para 0,54 m. Ao mover a mesa, mova os objetos sobre ela também.

| Modelagem | Chaves dos arquivos | Detalhes para closes |
|---|---|---|
| [Sala](../library/objects/sala.py) | `poltrona`, `mesa-lateral`, `luminaria-piso`, `planta` | Couro pespontado, marchetaria, corrente, cúpula plissada e nervuras nas folhas |
| [Cotidiano](../library/objects/cotidiano.py) | `despertador`, `mala`, `caderno`, `caneta` | Mostrador numerado, fivelas, etiqueta 0742, roteiro de viagem e pena dourada |
| [Tecnologia](../library/objects/tecnologia.py) | `celular`, `notebook`, `pendrive`, `disquete` | Teclas com inscrições, portas, editor de áudio e telas que mostram a mesma faixa fictícia |
| [Investigação](../library/objects/investigacao.py) | `lanterna`, `gravador`, `fita`, `camera` | Refletor, controles, carretéis e anéis da objetiva |

As peças são estáticas. Os ponteiros, as teclas e as telas ficam em poses fixas. A cúpula tem material emissivo. A luz do ambiente depende da iluminação da cena. Os detalhes gráficos foram modelados no Blender, inclusive as letras. Algumas marcas, como os furos da espiral, são representadas por relevo. Nomes e registros de viagem são elementos de ficção.

## Reutilizar com um agente

Use [o MCP do Studio](04-estudio.md#mcp) e filtre `listar_modelos` por `part.set` igual a `avulsos`. Localize a peça por `part.key`, consulte `size` em metros e copie o `id` para `objects[].asset`. Para conferir a [montagem de exemplo](../library/leitura.ts), envie `{"id":"nova","conjunto":"leitura"}` para `ler_cena`. Passe a cena retornada e o quadro 0, 90 ou 179 para `prever_cena`.

## Gerar e conferir

Com as [dependências locais](04-estudio.md), Chromium e Blender 5.3.1 disponíveis, rode na raiz. Defina a variável `BLENDER` com o caminho do executável se estiver fora do PATH.

```sh
make acervo
make check-acervo
```

O [registro](../library/registrar.ts) instala também as [peças do escritório](12-acervo.md). Para os avulsos, chama o [gerador do Blender](../library/objects/avulsos.py) apenas para modelos ou fontes ausentes. Compara o SHA-256 de cada GLB com o [manifesto](../library/avulsos.json) e preserva arquivos editáveis existentes. O banco `local/estudio.sqlite` guarda cada GLB e miniatura uma vez. O Git guarda os geradores e o manifesto. Faça backup de `local/` para preservar rascunhos, fontes alteradas e importações pessoais.

## Conferência de 13/12/2026

- Os 16 GLBs originais da versão 1 contêm 44 malhas do Blender. Duas gerações no Blender 5.3.1 produziram os mesmos hashes. Os GLBs somam 11.347.952 bytes, as miniaturas 167.812 bytes e as fontes locais comprimidas 6.010.317 bytes nesta instalação.
- O [teste de integração](../studio/parts.integration.ts) confere os modelos individualmente no Three.js, com tolerância de 0,001 mm para as dimensões e o pivô. Verifica os limites do quadro em 9:16, 16:9 e 4:3, o download da câmera, a busca, a escala e a abertura do exemplo.
- No Blender, a revisão dos 36 pares da montagem encontrou apenas os quatro contatos previstos com o tampo. As bases ficaram dentro do raio útil de 27 cm. O [teste da montagem](../studio/parts.test.ts) confere a escala e as alturas. O editor ainda permite sobrepor objetos ao reposicioná-los.
- Conferidas as 16 peças em 9:16 no Chromium e as três posições da câmera da montagem pelo editor e pelo MCP. Repetir a instalação sem Blender preservou os hashes do banco e das 16 fontes.

[Voltar ao guia](README.md)
