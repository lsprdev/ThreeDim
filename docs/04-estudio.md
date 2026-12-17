# 04 · ThreeDim Studio no Mac

[Índice](README.md) · [Arquitetura](02-arquitetura.md) · [Biblioteca](08-biblioteca.md)

## Abrir

Dê dois cliques em **ThreeDim Studio.app** na raiz ou execute `make`. Mantenha o aplicativo nessa pasta com o volume montado. A [janela do macOS](../desktop/main.swift) usa AppKit e WebKit. Ela inicia um processo Node em uma porta local livre e o encerra ao sair. A interface usa o mesmo Three.js da biblioteca e do editor. As mudanças salvas continuam disponíveis ao reabrir.

Para montar o aplicativo pela primeira vez, use Node 24.12 ou superior, pnpm, as ferramentas de linha de comando do Xcode e o [Chromium do Playwright](08-biblioteca.md) para gerar o ícone. O pacote usa o executável Node detectado durante a compilação. Se ele mudar, rode `make -B desktop` e confira o caminho do MCP.

| Comando na raiz | Resultado |
|---|---|
| `make setup` | Instala as dependências com o arquivo de versões do pnpm. |
| `make desktop` | Compila o aplicativo e gera o ícone a partir da [marca](../studio/mark.svg). |
| `make`, `make app` ou `make studio` | Abre o app local no Mac. |
| `make web` | Abre [Projetos](http://127.0.0.1:4317/projetos) no navegador do Mac. Os links locais dos guias usam essa porta. |
| `make painel` | Abre a [tier list do HTIS](http://127.0.0.1:4317/painel) no navegador do Mac. Reutiliza o Studio que oferece o histórico na mesma porta. Se o Studio em execução tiver apenas as estrelas antigas, tenta a porta seguinte sem interrompê-lo. |
| `make serve` ou `make serve PORT=4318` | Inicia apenas o servidor. Mantenha o terminal aberto e use Ctrl+C para fechar. |
| `make check` | Verifica áudio, pautas, tipos, motor, catálogo, editor e MCP. Requer Chromium e as ferramentas do teste de áudio. |
| `make check-audio` | Testa o [adaptador do ElevenLabs](17-audio.md) sem rede com Python 3, FFmpeg e FFprobe. |
| `make check-pautas` | Confere a coleta, a classificação, os formatos e a grade semanal com dados locais. |
| `make check-app` | Confere a seleção de projetos e a cena 3D do Mary Celeste no WebKit do Mac. |
| `make acervo` | Registra as [14 peças do escritório](12-acervo.md) a partir do Blender. |
| `make check-acervo` | Testa a reconstrução no Blender e a edição no Chromium em uma base temporária. |

Acesse o [plano semanal](http://127.0.0.1:4317/painel#semana) diretamente com o servidor ativo. O Studio acompanha o corte da pesquisa mais recente enquanto a aba está visível e aguarda o fim de ajustes na grade. Selecione uma data no cabeçalho para consultar uma edição anterior. O [guia do painel](../channels/hightechinseconds/README.md#pautas) explica como guardar escolhas e abrir edições anteriores.

O painel reúne [Favoritas e Produzidos](../channels/hightechinseconds/README.md#colecoes) de todas as pesquisas do canal. O Studio importa as estrelas do navegador quando você volta ao endereço original. O banco `local/estudio.sqlite` guarda as fichas e as marcações mesmo ao trocar de pesquisa. Para alterar uma marca, o painel envia ao Studio apenas a referência da ficha e a escolha. O servidor consulta os dados do próprio projeto. Os planos semanais permanecem no navegador.

## Da ideia à revisão

1. Em **Projetos**, escolha **Nova cena** ou **Editar cena**. Cada episódio oferece uma cena de oito segundos como ponto de partida. Na Rockstar, a câmera se aproxima do personagem. No mouse, ela contorna o objeto. No Mary Celeste, o veleiro e o mar se movem.
2. Escolha o ambiente à esquerda. Ele define a câmera inicial. Mudar o ambiente redefine os dois enquadramentos e conserva os objetos. Selecione luz, horário e clima conforme o cenário.
3. Em **Adicionar modelo**, escolha um item. Clique nele na imagem ou na lista para mover e girar com as alças. O painel direito aceita posição em metros, rotação em graus e escala uniforme. **Enquadrar** leva a câmera até a seleção.
4. Defina o formato 9:16 ou 16:9 e a duração de 1 a 60 segundos. Selecione **Início** e arraste o fundo para orbitar. Use a roda para aproximar. Em **Fim**, ajuste outro ângulo ou lente. Reproduza ou arraste o cursor para conferir o movimento a 30 quadros por segundo. **Baixar quadro** salva um JPEG da prévia sem as alças.
5. Escreva uma **Nota para o agente** e escolha **Salvar cena** ou ⌘S. Para criar uma variação independente use **Salvar cópia**. Em seguida, pause no quadro desejado e use **Copiar pedido com ID**. Cole o pedido na conversa com o agente. A nota sozinha não dispara tarefas.
6. O editor confere a revisão salva a cada 2,3 segundos enquanto está visível. Se a cena estiver intacta, a nova revisão aparece automaticamente. Se você estiver editando, pode conservar o trabalho em uma cópia ou abrir a revisão salva.

Um pedido de revisão pode ser “Na cena da Rockstar, aproxime um pouco mais a câmera no fim. Preserve a posição das mãos, a luz e a duração. Confira três quadros antes de salvar.”

O [editor](../studio/editor.ts) altera um rascunho de plano por projeto. É possível criar outras cenas independentes. A montagem completa, a narração, os cortes e as legendas do vídeo aprovado continuam nos arquivos do episódio. Levar um plano editado para o MP4 ainda depende de integração com o montador.

## Assistir e consultar referências

| Ação no cartão | O que abre |
|---|---|
| Capa ou título | Modelo 3D do episódio ou editor de uma cena livre. |
| **Assistir** | Filme de 05:00 da Rockstar, prévia silenciosa de 00:45 do mouse ou Reel de 00:55 do Mary Celeste. O botão aparece quando existe mídia local. |
| **…** | Versões secundárias, acesso ao modelo e duplicação da cena. No mouse, também há acesso aos nove planos. No Mary Celeste, escolha [Roteiro e legendas](http://127.0.0.1:4317/roteiro/003-mary-celeste) para revisar fontes e baixar SRT, capa e descrição. |

A busca aceita título e número. A lista atualiza ao recuperar o foco e a cada dez segundos enquanto visível, fora do player e do menu. A data mais recente considera o vídeo e o rascunho. A ordem dos vídeos prioriza o filme, seguido do Reel e da prévia. O [servidor](../studio/server.ts) lê os trechos pedidos pelo player em 127.0.0.1.

## Modelos próprios e comprados

Em **Biblioteca → Importar GLB**, selecione o arquivo, dê um nome e preencha a origem e os direitos de uso. Também é possível importar dentro de **Adicionar modelo**. Guarde o comprovante de licença separadamente. A indicação “A conferir” registra uma pendência. O Studio não verifica contratos.

- Use GLB 2.0 de até 96 MB com malhas e texturas incorporadas. Para arquivos Blender, FBX e OBJ, exporte primeiro para GLB sem Draco, Meshopt ou KTX2. A [validação](../studio/glb.ts) rejeita referências externas. A primeira animação incorporada toca automaticamente na cena.
- Cada cena aceita até 32 objetos. O ambiente é um conjunto separado. A biblioteca mantém uma cópia por conteúdo, identificada por SHA-256. Importar novamente o mesmo arquivo mantém os metadados originais. Os itens existentes continuam apontando para o [catálogo](../library/catalog.json).
- Os GLBs importados, miniaturas, notas e rascunhos ficam em `local/estudio.sqlite`, fora do Git. Faça backup da pasta `local/` com o Studio e os clientes MCP encerrados. O banco mantém a versão atual. Use **Salvar cópia** quando quiser conservar uma alternativa.

<a id="mcp"></a>
## Conectar um agente

O [servidor MCP](../studio/mcp.ts) roda por entrada e saída padrão (stdio). O agente acessa os mesmos dados mesmo com o aplicativo fechado. Para cadastrar no Codex em outro Mac, execute na raiz após instalar as dependências.

```sh
codex mcp add threedim -- "$(node -p process.execPath)" "$PWD/studio/mcp.ts"
codex mcp get threedim
```

Se a sessão ainda não listar as ferramentas, abra uma nova sessão. Para desfazer o cadastro, use `codex mcp remove threedim`. Em outros clientes com suporte a stdio, use como comando a saída de `node -p process.execPath` e como único argumento o caminho absoluto de `studio/mcp.ts`. O comando `make mcp` também funciona na raiz.

| Ferramenta | Uso |
|---|---|
| `listar_projetos` | Localizar o ID e a revisão dos episódios ou cenas livres. |
| `listar_modelos` | Ver modelos, ambientes, procedência, licença e, em `part`, ações e encaixes das peças. |
| `ler_cena` | Abrir o estado atual por `id`. Use `nova` para obter o modelo inicial e inclua `conjunto` igual a `turno` para [montar o escritório](12-acervo.md). |
| `prever_cena` | Renderizar um JPEG a partir de `id` ou de uma proposta `scene` antes de salvar. O índice `frame` começa em zero. |
| `salvar_cena` | Enviar `id`, `revision` lida e `scene` completa. Para criar outra cena, omitir `id` e usar revisão zero. Em conflito, reler e preservar as alterações concorrentes. |

O [contrato](../studio/local.ts) é o mesmo na janela e no MCP. A prévia usa Chromium, a [mesma cena](../studio/scene.ts) e a régua de tempo do editor. O cliente conectado pode receber metadados, notas e quadros. Considere a licença de cada item antes de pedir uma prévia a um agente remoto. As ferramentas não importam arquivos por caminho, não executam comandos arbitrários, não publicam e não geram voz paga.

Os [testes de integração](../studio/editor.test.ts) usam um banco temporário para validar a importação, o reaproveitamento de um GLB, a prévia, a gravação pelo agente e a preservação de edições simultâneas. O [teste do seletor](../studio/check.test.ts) cobre a navegação, a prioridade do filme e a revisão de legendas.

## Cadastrar outro episódio com vídeos

1. Crie `episodes/004-nome/projeto.json` com um campo `title` e, opcionalmente, `model` com o identificador de um item do [catálogo](../library/catalog.json). Veja a [Rockstar](../episodes/001-rockstar/projeto.json) e o [mouse](../episodes/002-mouse/projeto.json).
2. Coloque uma capa horizontal em `poster.jpg` na mesma pasta. O projeto também aparece sem capa.
3. O [seletor](../studio/projects.ts) procura `.cache/threedim/004-nome/preview.mp4` e `exports/004-nome/reel.mp4`. O registro técnico do renderizador fornece duração e resolução quando disponível. Cadastrar um projeto ainda não cria um adaptador de renderização para ele.

As seções a seguir detalham o que ainda falta para concluir a [fase 3](../CHECKLIST.md#fase-3).

## Painel de produção

- Filtrar por página, prioridade, data e estado. Acompanhar ideias, roteiros pendentes, prévias, produção, revisão, conclusão, agendamento e histórico de publicação.
- Mostrar a miniatura, a duração prevista e real, a revisão, a próxima ação e o motivo de bloqueio de cada episódio.
- Separar créditos estimados, reservados e consumidos. Registrar a tomada usada, tentativas de geração, tempo de render e reaproveitamento.
- Separar o estado da produção do estado de cada rede. Um mesmo vídeo pode estar publicado no YouTube e pendente no Instagram.
- Permitir retomar uma etapa que falhou sem repetir pedidos já concluídos. Guardar parâmetros e decisões por versão e manter uma única entrega por episódio.

## Próximas ferramentas de edição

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
