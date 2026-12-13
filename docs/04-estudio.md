# 04 · ThreeDim Studio — painel, editor e galeria

[Índice](README.md) · [Arquitetura](02-arquitetura.md)

## Seleção de projetos disponível hoje

Na raiz, rode `make` ou `make studio`. No macOS, isso abre [Projetos](http://127.0.0.1:4317/projetos) no navegador. Se o servidor já estiver ativo na porta escolhida, o comando reutiliza a instância. Mantenha o terminal do servidor aberto. Use Ctrl+C ali para encerrá-lo.

| Comando | Uso |
|---|---|
| `make serve` | Inicia o servidor e imprime os endereços locais. |
| `make PORT=4318` | Escolhe outra porta. |
| `make setup` | Atualiza as dependências conforme o arquivo de versões do pnpm. |
| `make check` | Verifica os tipos e executa os testes do motor e da interface. O teste da interface requer [Chromium](08-biblioteca.md). |

Busque pelo título ou número do episódio. O navegador guarda a escolha entre grade e lista e a ordenação por nome ou vídeo mais recente.

| Para | No cartão do projeto |
|---|---|
| Examinar o modelo 3D | Clique na capa, no título ou em **Abrir em 3D**. A Rockstar abre o [Mascarado](http://127.0.0.1:4317/#modelo/person) e o mouse abre o [modelo de madeira](http://127.0.0.1:4317/#modelo/wood). Arraste para girar e use a roda para aproximar. |
| Explorar o Mary Celeste | A capa abre o [veleiro](http://127.0.0.1:4317/#ambientes/ocean). Aperte **Reproduzir** para ver as ondas e as velas. Escolha o timão ou o convés, mude o horário e o clima. Para assistir com narração e legendas, volte a **Projetos** e escolha **Reel 00:55**. |
| Revisar falas e fontes | No Mary Celeste, escolha [Roteiro e legendas](http://127.0.0.1:4317/roteiro/003-mary-celeste). Em **Planos**, clique em uma cena para abrir as fontes. Em **Legendas**, clique em uma fala, alterne entre **Ouro** e **Gelo** e baixe o SRT atualizado. A escolha é local à prévia. [Como reproduzir a comparação](03-producao.md). |
| Revisar a animação do mouse | Dentro do modelo, escolha **Explorar as 9 cenas**. Selecione um plano para pausar no início dele. Use **Voltar ao modelo** para retomar a inspeção. |
| Ver o vídeo | Use o botão com o nome e a duração abaixo da capa. O filme da Rockstar (05:00) vem antes do Reel (00:10), mesmo que haja uma prévia mais nova. A prévia do mouse (00:45) é silenciosa. |
| Trocar de vídeo | No player, selecione outra versão do mesmo projeto. Confira as dimensões e a duração acima do vídeo. Esc ou o botão de fechar devolvem o foco ao cartão. |

A lista consulta os arquivos a cada dez segundos enquanto estiver visível e ao recuperar o foco. Durante a reprodução, a consulta aguarda o fechamento do player. Uma renderização em andamento mantém o último vídeo disponível. A data corresponde à gravação do MP4 no disco. Alterações no código aparecem na cena interativa ao reabri-la. Para vê-las no MP4, é preciso gerar outra prévia.

Mesmo sem MP4, a capa abre o modelo ou a [biblioteca](08-biblioteca.md) quando o projeto não indica um modelo. Só aparecem botões para vídeos presentes no computador. Os vídeos permanecem nas pastas de produção. O [servidor](../studio/server.ts) envia os trechos solicitados pelo player em 127.0.0.1.

### Incluir outro projeto

1. Crie `episodes/004-nome/projeto.json` com um campo `title` e, opcionalmente, `model` com o identificador de um item do [catálogo](../library/catalog.json). Veja a [Rockstar](../episodes/001-rockstar/projeto.json) e o [mouse](../episodes/002-mouse/projeto.json).
2. Coloque uma capa horizontal em `poster.jpg` na mesma pasta. O projeto também aparece sem capa.
3. O [seletor](../studio/projects.ts) procura `.cache/threedim/004-nome/preview.mp4` e `exports/004-nome/reel.mp4`. O registro técnico do renderizador fornece duração e resolução quando disponível. Cadastrar um projeto ainda não cria um adaptador de renderização para ele.

As seções a seguir descrevem as entregas futuras da fase 3. O painel de produção e a edição visual continuam no [checklist](../CHECKLIST.md#fase-3).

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
