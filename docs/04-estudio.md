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

Escolha grade ou lista e ordene por data do vídeo ou título. A capa abre a prévia ou o Reel final, conforme o arquivo mais recente. Se os dois existirem, o outro fica disponível abaixo da capa. A Rockstar também oferece o filme completo de cinco minutos quando o original existe no computador. Feche o player com Esc ou pelo botão de fechar.

A lista consulta os arquivos a cada dez segundos enquanto estiver visível e ao recuperar o foco. Durante a reprodução, a consulta aguarda o fechamento do player. Uma renderização em andamento mantém o último vídeo disponível. A data corresponde à gravação do MP4 no disco. Alterações no código aparecem na cena interativa ao reabri-la. Para vê-las no MP4, é preciso gerar outra prévia.

Mesmo em um clone sem vídeos, os controles de revisão abrem a [galeria local](08-biblioteca.md) ou o [piloto interativo](http://127.0.0.1:4317/#piloto). Os vídeos permanecem nas pastas de produção. O [servidor](../studio/server.ts) envia os trechos solicitados pelo player em 127.0.0.1.

### Incluir outro projeto

1. Crie `episodes/003-nome/projeto.json` com um campo `title` e, opcionalmente, `model` com o identificador de um item do [catálogo](../library/catalog.json). Veja a [Rockstar](../episodes/001-rockstar/projeto.json) e o [mouse](../episodes/002-mouse/projeto.json).
2. Coloque uma capa horizontal em `poster.jpg` na mesma pasta. O projeto também aparece sem capa.
3. O [seletor](../studio/projects.ts) procura `.cache/threedim/003-nome/preview.mp4` e `exports/003-nome/reel.mp4`. O registro técnico do renderizador fornece duração e resolução quando disponível. Cadastrar um projeto ainda não cria um adaptador de renderização para ele.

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
