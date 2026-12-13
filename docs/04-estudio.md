# 04 · ThreeDim Studio — painel, editor e galeria

[Índice](README.md) · [Arquitetura](02-arquitetura.md)

A [galeria local](08-biblioteca.md) já permite inspecionar modelos, variar figurino e luz e percorrer o piloto quadro a quadro. As seções a seguir descrevem o plano do ThreeDim Studio. O painel e o editor de produção ainda precisam ser implementados.

## Painel de produção

- Filtrar por página, prioridade, data e estado. Acompanhar ideias, roteiros pendentes, prévias, produção, revisão, conclusão, agendamento e histórico de publicação.
- Mostrar a miniatura, a duração prevista e real, a revisão, a próxima ação e o motivo de bloqueio de cada episódio.
- Separar créditos estimados, reservados e consumidos. Registrar a tomada usada, tentativas de geração, tempo de render e reaproveitamento.
- Separar o estado da produção do estado de cada rede. Um mesmo vídeo pode estar publicado no YouTube e pendente no Instagram.
- Permitir retomar uma etapa que falhou sem repetir pedidos já concluídos. Guardar parâmetros e decisões por versão e manter uma única entrega por episódio.

## Editor visual

| Área | Operação |
|---|---|
| Prévia vertical | Escolher rede, mostrar áreas reservadas, conferir o quadro atual e alternar entre versões. |
| Timeline | Ver trilhas de voz, som, música, ações, câmera e legendas, com forma de onda, marcadores e saltos por quadro. |
| Inspetor de cena | Trocar personagem, roupa, ambiente, movimento, lente, alvo, profundidade de campo e iluminação. |
| Editor de legenda | Corrigir palavras e tempos, ajustar posição, estilo, animação e realce, exportar SRT. |
| Fila de render | Exibir planos afetados, custos e progresso. Renderizar uma cena ou a sequência e combinar o resultado. |

**Exemplo de revisão.** Se o celular cobre a legenda, selecione o plano na timeline, mova o texto e compare a prévia em cada rede. A fila deve mostrar só composição e exportação. Restaurar uma versão anterior precisa devolver também os tempos e os estilos daquela edição.

## Galeria permanente

A [galeria existente](../episodes/001-rockstar/assets/index.html) permite avaliar modelos em 3D, comparar imagens e registrar observações. Amplie-a com busca, categorias, favoritos, variações de roupa e luz, versão, escala, licença, autoria e lista de episódios que usam o recurso. Ofereça inserção de uma referência versionada na cena.

A cada episódio, anote o que precisou ser criado e o que foi reutilizado. Promova um objeto do episódio para a biblioteca quando houver utilidade em outras produções. Confira se uma atualização deixa episódios já publicados reproduzíveis.
