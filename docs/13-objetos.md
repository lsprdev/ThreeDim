# ThreeDim Library · Objetos avulsos

Abra **Biblioteca → Avulsos** no ThreeDim Studio. Com o servidor web ligado, use a [galeria das 16 peças](http://127.0.0.1:4317/#conjunto/avulsos). Se o aplicativo já estava aberto antes da instalação, salve a cena e reabra o app para carregar o catálogo atualizado.

A [prancha da primeira edição](objetos.jpg) mostra a coleção completa. Veja os [cinco objetos atualizados lado a lado](#acabamentos) para escolher a versão.

Cada objeto da prancha foi enquadrado separadamente no Blender. Para comparar tamanhos em escala real, abra o [Canto de leitura](http://127.0.0.1:4317/cena/nova?conjunto=leitura) e pressione espaço. A câmera percorre nove peças em seis segundos. É uma cena nova com referências aos modelos do acervo. Só aparece em Projetos se você salvar.

## Escolher e editar

- **Criar cena com este modelo** abre a peça sozinha na escala original. Na cena, use **Adicionar modelo → Avulsos** para incluir outras peças. A posição e a rotação são independentes.
- **Dados do modelo → Baixar GLB** exporta só o item escolhido. O GLB leva as malhas, os materiais e as inscrições. As dimensões seguem a ordem largura, altura e profundidade.
- Para editar a geometria, abra `local/biblioteca/<chave>.blend` no Blender. As cinco peças da segunda edição usam o sufixo `-v2.blend`, como em `local/biblioteca/poltrona-v2.blend`. Exporte a sua variação como GLB e importe no Studio com nome, origem e direitos. Uma alteração no Blender não atualiza o banco automaticamente.
- No editor, mantenha a escala em 1 e use o eixo Y para a altura. O pivô fica na base da caixa que contém o objeto, centralizado na horizontal. Para apoiar um item sobre a mesa lateral na posição original, ajuste Y para 0,54 m. Ao mover a mesa, mova os objetos sobre ela também.

| Modelagem | Chaves dos arquivos | Detalhes para closes |
|---|---|---|
| [Sala](../library/objects/sala.py) | `poltrona`, `mesa-lateral`, `luminaria-piso`, `planta` | Couro pespontado, marchetaria, corrente, cúpula plissada e nervuras nas folhas |
| [Cotidiano](../library/objects/cotidiano.py) | `despertador`, `mala`, `caderno`, `caneta` | Mostrador numerado, fivelas, etiqueta 0742, roteiro de viagem e pena dourada |
| [Tecnologia](../library/objects/tecnologia.py) | `celular`, `notebook`, `pendrive`, `disquete` | Teclas com inscrições, portas, editor de áudio e telas que mostram a mesma faixa fictícia |
| [Investigação](../library/objects/investigacao.py) | `lanterna`, `gravador`, `fita`, `camera` | Refletor, controles, carretéis e anéis da objetiva |

As peças são estáticas. Os ponteiros, as teclas e as telas ficam em poses fixas. A cúpula tem material emissivo. A luz do ambiente depende da iluminação da cena. Os detalhes gráficos foram modelados no Blender, inclusive as letras. Algumas marcas, como os furos da espiral, são representadas por relevo. Nomes e registros de viagem são elementos de ficção.

<a id="acabamentos"></a>
## Couro, madeira e lente

A coluna da esquerda mostra a primeira edição. À direita está a segunda, com o mesmo enquadramento e iluminação de estúdio em cada par. O Cycles foi usado para a comparação. Os reflexos no Studio variam com a luz da cena.

![Comparação no Cycles da poltrona, câmera, mala, mesa e base da luminária](acabamentos.jpg)

| Abrir no Studio | O que observar de perto |
|---|---|
| [Poltrona](http://127.0.0.1:4317/#conjunto/avulsos/poltrona) | A espuma cede sob os seis botões. O assento afunda no centro e mantém o volume perto do debrum. |
| [Câmera](http://127.0.0.1:4317/#conjunto/avulsos/camera) | O diafragma tem oito lâminas fixas. A superfície curva da objetiva recebe reflexos. O seletor mostra a escala de sensibilidade de 25 a 800. |
| [Mala](http://127.0.0.1:4317/#conjunto/avulsos/mala) | Cantoneiras curvas, filetes de bronze, aros nos furos das cintas e dois relevos de couro. |
| [Mesa](http://127.0.0.1:4317/#conjunto/avulsos/mesa-lateral) | A orientação dos veios muda nas 24 lâminas do tampo. Quatro tonalidades usam o mesmo mapa de nogueira. |
| [Luminária](http://127.0.0.1:4317/#conjunto/avulsos/luminaria-piso) | A haste de nogueira tem 16 caneluras e duas golas. Os aros contornam as pregas da cúpula. |

As malhas são originais do ThreeDim. A pesquisa de 13/12/2026 incluiu a estrutura de madeira da [Bavel](https://www.article.com/product/19397/bavel-28-5-leather-lounge-chair-walnut-and-charme-tan), as ferragens da [Centenary](https://www.globe-trotter.com/products/centenary-125-carry-on-suitcase-heritage-brown-chocolate) e os comandos da [AE-1](https://global.canon/en/c-museum/product/film93.html). Os guias [blender-modeling](https://github.com/RobLe3/cc-blender-skill/blob/a2634b588e80265e796aa53f8ab178d75105c2af/plugin/skills/blender-modeling/SKILL.md) e [blender-materials](https://github.com/RobLe3/cc-blender-skill/blob/a2634b588e80265e796aa53f8ab178d75105c2af/plugin/skills/blender-materials/SKILL.md) serviram de consulta. A geração local dispensa esses pacotes.

O [módulo de superfícies](../library/objects/superficies.py) calcula as coordenadas UV no Blender e empacota os mapas da Poly Haven, distribuídos sob [CC0](https://polyhaven.com/license). Os dois JPEGs estão no repositório e somam 354.371 bytes.

- [Brown Leather](https://polyhaven.com/a/brown_leather) fornece a [normal OpenGL](../library/materials/couro-normal.jpg), reduzida de 1.024 para 768 pixels por lado e lida como dados lineares. A cor do couro continua ajustável no material.
- [Walnut Veneer](https://polyhaven.com/a/walnut_veneer) fornece a [cor da madeira](../library/materials/nogueira.jpg), em sRGB com 1.024 pixels por lado. O nó Mix em RGBA multiplica a cor do mapa pela tinta de cada peça. O [exportador glTF](https://docs.blender.org/manual/en/5.0/addons/import_export/scene_gltf2.html) gravou os quatro tons do tampo em `baseColorFactor` no Blender 5.3.1.

## Reutilizar com um agente

Use [o MCP do Studio](04-estudio.md#mcp) e filtre `listar_modelos` por `part.set` igual a `avulsos`, excluindo a categoria `Anteriores` ao montar cenas novas. Localize a peça por `part.key`, consulte `size` em metros e copie o `id` para `objects[].asset`. Para conferir a [montagem de exemplo](../library/leitura.ts), envie `{"id":"nova","conjunto":"leitura"}` para `ler_cena`. Passe a cena retornada e o quadro 0, 90 ou 179 para `prever_cena`.

## Gerar e conferir

Com as [dependências locais](04-estudio.md), Chromium e Blender 5.3.1 disponíveis, rode na raiz. Defina a variável `BLENDER` com o caminho do executável se estiver fora do PATH.

```sh
make acervo
make check-acervo
```

O [registro](../library/registrar.ts) instala também as [peças do escritório](12-acervo.md). Para os avulsos, chama o [gerador do Blender](../library/objects/avulsos.py) apenas para modelos ou fontes ausentes. Compara o SHA-256 de cada GLB com o [manifesto](../library/avulsos.json) e preserva arquivos editáveis existentes. O banco `local/estudio.sqlite` guarda cada GLB e miniatura uma vez. O Git guarda os geradores, os mapas de textura e os manifestos. A aba Avulsos mostra as edições atuais. Uma cena que usa um [modelo anterior](../library/avulsos-anteriores.json) conserva seu ID e depende da cópia local desse GLB. A instalação limpa gera só as edições atuais. Faça backup de `local/` para preservar rascunhos, fontes alteradas e importações pessoais.

## Conferência de 13/12/2026

- Os 16 GLBs originais da versão 1 contêm 44 malhas do Blender. Duas gerações no Blender 5.3.1 produziram os mesmos hashes. Os GLBs somam 11.347.952 bytes, as miniaturas 167.812 bytes e as fontes locais comprimidas 6.010.317 bytes nesta instalação.
- O [teste de integração](../studio/parts.integration.ts) confere os modelos individualmente no Three.js, com tolerância de 0,001 mm para as dimensões e o pivô. Verifica os limites do quadro em 9:16, 16:9 e 4:3, o download da câmera, a busca, a escala e a abertura do exemplo.
- No Blender, a revisão dos 36 pares da montagem encontrou apenas os quatro contatos previstos com o tampo. As bases ficaram dentro do raio útil de 27 cm. O [teste da montagem](../studio/parts.test.ts) confere a escala e as alturas. O editor ainda permite sobrepor objetos ao reposicioná-los.
- Conferidas as 16 peças em 9:16 no Chromium e as três posições da câmera da montagem pelo editor e pelo MCP. Repetir a instalação sem Blender preservou os hashes do banco e das 16 fontes.

### Segunda edição

- Os 16 GLBs ativos somam 14.375.944 bytes, com 44 malhas. Cinco objetos mudaram. Reabrimos os cinco `.blend` com mapas incorporados e conferimos no Three.js as coordenadas UV, o relevo do couro, as quatro tintas do tampo e a quantidade de mapas. A lente mudou de reflexo ao deslocar a luz no Cycles.
- No Blender, assento e encosto passaram pela inspeção de bordas abertas e orientação das faces. Ao repetir o teste dos 36 pares, só a câmera, o despertador, o caderno e a caneta tocaram a mesa. Os pontos de apoio mais distantes ficaram a 22,8 cm do centro.
- O Studio e o MCP abriram a montagem nos quadros 0, 90 e 179. Um rascunho em banco temporário preservou os cinco IDs antigos. O editor mostrou os 16 itens atuais no filtro Avulsos e os cinco anteriores em separado. As somas SHA-256 dos cinco vídeos e dos 21 arquivos Blender preexistentes permaneceram iguais. A segunda execução de `make acervo` preservou o banco e as 21 fontes em `local/biblioteca/`.

[Voltar ao guia](README.md)
