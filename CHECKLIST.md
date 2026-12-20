# ThreeDim · checklist de implementação

[Guia do projeto](README.md) · [Documentação](docs/README.md) · [Instruções para agentes](AGENTS.md)

Use um único checklist para todas as fases. Ao iniciar uma tarefa, identifique o item e a saída esperada. Ao concluir, marque `[x]` e registre data, evidência e teste na seção de histórico. Uma tarefa parcialmente testada continua em aberto com a pendência anotada. Se houver regressão, reabra o item e preserve a decisão anterior.

**Em cada nova produção**, confira a [origem das malhas](docs/02-arquitetura.md#modelagem). Registre a licença dos modelos reutilizados, as adaptações e as fontes do Blender para a geometria nova.

## Base existente · referência

- [x] B01 · Preservar filme local de cinco minutos (`episodes/001-rockstar/rockstar.mp4`), sete capítulos, [legendas](episodes/001-rockstar/filme.srt), fontes e arquivos de produção.
- [x] B02 · Preservar [galeria de 12 modelos](episodes/001-rockstar/assets/index.html), Three.js local, licenças e guias de animação.
- [x] B03 · Guardar os cinco planos 9:16, os scripts e as versões locais [vermelha e amarela](episodes/001-rockstar/reels/testes.jpg).
- [x] B04 · Documentar [tempos do teste](docs/01-experimento.md), resolução e condições da medição.
- [x] B05 · Separar pastas de código, biblioteca, páginas, episódios, painel e entregas. Documentar os contratos propostos.
- [x] B06 · Corrigir os caminhos locais e verificar o player com e sem derivados opcionais em simulação.
- [ ] B07 · Testar controles, troca de faixa e reprodução vertical em navegador e celular reais.
- [x] B08 · Adotar o nome ThreeDim na pasta, nos guias e na [identificação dos quatro componentes](README.md).
- [x] B09 · Versionar código, acervo e guias no Git e testar uma cópia limpa sem credenciais, gravações ou vídeos locais.
- [x] B10 · Iniciar a interface com [Make](Makefile) e selecionar projetos, prévias e entregas no [ThreeDim Studio](docs/04-estudio.md).
- [x] B11 · Retirar pastas de reserva e criar o cache de planos somente quando houver clipes a guardar.

<a id="fase-1"></a>
## Fase 1 · Engine básica

[Arquitetura e testes visuais](docs/02-arquitetura.md) · [Experimento de referência](docs/01-experimento.md)

**Primeira entrega.** [Renderização por plano](docs/07-renderizacao.md) com os cinco planos parametrizados. A revisão do corredor reaproveitou os outros quatro.

### Execução e renderização

- [x] 1.01 · Extrair a interface de renderização do episódio e registrar versões, dependências e sementes.
- [x] 1.02 · Configurar proporção, resolução, fps e duração. Testar 9:16 a 30 fps sem quebrar a referência 16:9.
- [x] 1.03 · Gerar prévias de início, meio e fim, uma prancha e uma sequência de baixa resolução.
- [x] 1.04 · Renderizar por plano, armazenar o resultado limpo durante a edição e retomar uma execução interrompida.
- [x] 1.05 · Isolar execuções, manter uma prévia temporária e limpar os intermediários após validar a entrega única por episódio.
- [x] 1.06 · Medir tempo e memória do SwiftShader e comparar com um [protótipo de Metal](docs/07-renderizacao.md#metal) em condições equivalentes.

### Personagens e acervo

- [x] 1.07 · Catalogar modelos com identificador, miniatura, versão, escala, origem e licença.
- [x] 1.08 · Criar manequins com variações corporais, roupas, acessórios e máscaras intercambiáveis.
- [x] 1.09 · Implementar esqueleto, poses e transições entre repouso, respiração, caminhada, corrida e digitação.
- [x] 1.10 · Testar cinemática inversa nos pés, maçaneta, assento, teclado e telefone.
- [x] 1.11 · Testar caminhada, olhar, abertura de porta, sentar e pegar objeto na mesma sequência.
- [x] 1.12 · Extrair [ambientes residencial, corporativo, urbano e investigativo](docs/08-biblioteca.md#ambientes). Planejar natureza e história conforme os pilotos.
- [x] 1.13 · Variar luz, clima, hora e decoração preservando geometria e pontos de contato.

### Câmera e qualidade visual

- [x] 1.14 · Implementar travelling, aproximação, órbita, close, dolly zoom, acompanhamento, foco e tremor ajustável.
- [x] 1.15 · Reenquadrar sujeitos e objetos em 9:16 com áreas reservadas por rede e correção manual.
- [x] 1.16 · Comparar materiais PBR, oclusão de ambiente e sombras de contato.
- [x] 1.17 · Avaliar desfoque de movimento, profundidade de campo e bloom em planos móveis.
- [x] 1.18 · Avaliar luz volumétrica, gradação de cor e anti-aliasing temporal. Conferir rastros após cortes.
- [x] 1.19 · Validar os cinco planos e registrar tempo de uma revisão isolada de câmera.

<a id="fase-2"></a>
## Fase 2 · Automação

[Produção por roteiro](docs/03-producao.md) · [Custos](docs/05-custos.md)

### Roteiros, narração e sincronização

- [x] 2.01 · Implementar leitura do [episódio de exemplo](docs/exemplos/episodio.json) e do [canal](docs/exemplos/canal.json). Validar identificadores, referências, duração e fps.
- [x] 2.02 · Associar fontes, data e estado de verificação às afirmações. Sinalizar reconstruções e hipóteses.
- [x] 2.03 · Converter a sequência de cenas em planos com tempos acumulados, recursos versionados e prévia visual.
- [x] 2.04 · Configurar vozes por página, orçamento, licença e simulação de custo antes da síntese.
- [ ] 2.05 · Integrar a geração pelo ElevenLabs e a reutilização de tomadas com registro de créditos e prevenção de duplicatas.
- [x] 2.05a · [Planejar voz e efeitos por item](docs/17-audio.md), validar as vozes em consulta e [simular geração, reuso e falha de rede](engine/production/test_elevenlabs.py).
- [x] 2.05b · Conferir a [primeira geração autorizada](episodes/017-anc/fontes.md) pelo novo adaptador, validar a interpretação e a mixagem e reconciliar o custo com o extrato.
- [x] 2.06 · Importar marcas temporais por palavra ou alinhar áudio e transcrição. Revisar pronúncia e pausas.
- [x] 2.07 · Sincronizar ações e cortes com a fala. Testar mudança da duração de uma frase.

### Texto, som e entrega

- [x] 2.08 · Gerar legendas em blocos, realce de palavras, nomes, datas e números e animações de entrada e saída.
- [x] 2.09 · Aplicar estilos por canal e detectar sobreposição com rostos, objetos e interfaces.
- [x] 2.10 · Exportar SRT e vídeo com texto incorporado a partir dos mesmos tempos.
- [ ] 2.11 · Sincronizar música, ambiente, passos, chuva, portas e impactos. Implementar redução da música sob a fala e normalização.
- [x] 2.12 · Separar composição, renderização e áudio. Trocar uma legenda sem recalcular o 3D ou consumir créditos.
- [x] 2.13 · Exportar MP4, SRT, capa, descrição e registro da versão. Verificar cortes, tela vertical, som, duração e quadros.
- [x] 2.14 · Produzir duas variações editáveis da mesma história e comparar os custos por etapa.

### Rodada de validação antes do painel

[Escopo dos pilotos](docs/06-canais.md) · [O que medir](docs/05-custos.md)

- [x] P1 · Mouse de madeira. Validar contato da mão e câmera de detalhe.
- [x] P1a · Modelar o [mouse de madeira no Blender](docs/08-biblioteca.md#mouse-blender), conferir as peças e revisar o GLB no Studio.
- [ ] P1b · Após aprovação visual, animar a separação, remontagem e clique em um estudo de dez segundos.
- [x] P2 · Mary Celeste. Validar névoa, navegação e rigor da reconstrução.
- [ ] P3 · Correio pneumático. Validar cenários de época e visualização interna.
- [x] P4a · Criar todos os modelos do [código de barras](docs/10-codigo-de-barras.md) no Blender, montar o Reel e validar a leitura do símbolo.
- [x] P4b · Reutilizar o mercado em outra história e [medir o preparo dos dois GLBs no QR Code](episodes/015-qr-code/fontes.md#reuso).
- [x] P4c · Comparar a mesma atuação de 15 s em [Three.js, EEVEE e Cycles](docs/11-investigador.md), com geometria e câmeras do Blender.
- [x] P4d · Produzir o [Reel do ar-condicionado](docs/15-ar-condicionado.md) e testar a troca e a retirada da inserção com voz e legendas.
- [x] P4e · Criar a [skill ThreeDim Reels](.agents/skills/threedim-reels/SKILL.md) e verificar as entregas com e sem [patrocinador infiltrado](.agents/skills/threedim-reels/references/patrocinio.md).
- [x] P4f · Produzir uma abertura e três capítulos de ficção com elenco recorrente e [reproduzir os vídeos na aba Roteiro](docs/16-paginas.md).
- [x] P4g · Montar [Cê me tirou?](episodes/013-amigo-secreto/fontes.md) com personagens externos, atuação 3D e inserção no tablet.
- [x] P4h · Montar [HD ou SSD?](episodes/014-hd-ssd/fontes.md) com [58 planos](episodes/014-hd-ssd/plano.md), história, malhas articuladas, efeitos e revisão por faixa. Pendente avaliação pelo público.
- [x] P4i · Guardar a [fila de tecnologia de @observeacena](channels/observeacena/tecnologia/README.md), os três especiais, as referências e o [método de pesquisa](channels/observeacena/tecnologia/pesquisa.md).
- [x] P4j · Produzir [Qual QR Code o celular ainda lê?](episodes/015-qr-code/fontes.md) e validar [cada quadro dos dois testes de leitura](episodes/015-qr-code/leituras.json). Pendente medir retenção com o público.
- [x] P4k · Produzir [Como esse cartão acende sem bateria?](episodes/016-aproximacao/fontes.md), ligar a história do transporte à energia no chip e conferir a [montagem de 18 planos](episodes/016-aproximacao/plano.md) e a [entrega abaixo de 100 MiB](episodes/016-aproximacao/fontes.md#tamanho). Pendente testar no telefone e medir compreensão e retenção.
- [ ] P5 · Fusos horários. Testar versão de 75 segundos e sincronização de relógios.
- [ ] P6 · Comparar tempo ativo, renderização, custos, falhas e qualidade nos cinco testes. Registrar quais hipóteses se confirmaram e revisar prioridades.

<a id="fase-3"></a>
## Fase 3 · Estúdio visual

[Painel, editor e galeria](docs/04-estudio.md)

### Primeira versão para Mac

- [x] 3.A · Abrir o [aplicativo do Mac](desktop/main.swift) com identidade própria e padronizar as ações de projetos em grade e lista.
- [x] 3.B · Montar e salvar um [rascunho 3D](studio/editor.ts), ajustar modelos, luz e câmera entre dois enquadramentos e baixar um quadro.
- [x] 3.C · [Importar GLB](studio/import.ts) com origem, licença e miniatura, reutilizando arquivos idênticos no acervo pessoal.
- [x] 3.D · [Conectar o agente](docs/04-estudio.md#mcp) ao mesmo acervo, pré-visualizar, salvar por revisão e proteger edições locais concorrentes.
- [x] 3.E · [Reutilizar as peças do escritório](docs/12-acervo.md) no editor e no MCP. Separar os GLBs no Blender, montar a cena e escolher ações e acessórios por investigador.
- [x] 3.F · [Dar rosto e expressões a Miguel](docs/12-acervo.md#miguel), revisar a virada para a cadeira, o toque no botão e a digitação. Mostrar os apoios do personagem avulso.
- [x] 3.G · [Detalhar o escritório no Blender](docs/12-acervo.md#detalhes), conferir as mãos e as 71 inscrições do teclado, abrir os closes na Biblioteca e reutilizar a digitação no editor e no MCP.
- [x] 3.H · [Modelar 16 objetos avulsos no Blender](docs/13-objetos.md), instalar as fontes e GLBs independentes, conferir escala e enquadramento e combinar nove peças no Studio e no MCP.
- [x] 3.I · [Refinar cinco avulsos para closes](docs/13-objetos.md#acabamentos), incorporar as texturas aos arquivos, testar os materiais no Three.js e preservar os modelos usados nos rascunhos.
- [x] 3.J · [Ampliar o elenco](docs/14-elenco.md), remodelar as orelhas, testar seis personagens com 13 ações e 11 expressões manuais e levar o figurino da Biblioteca para o editor.

- [x] 3.K · Organizar [Páginas, enredos e capítulos](docs/16-paginas.md) e navegar entre roteiro, elenco e fichas de continuidade locais.
- [x] 3.L · Consultar o [universo de uma página](docs/16-paginas.md), ligar moradores e lugares a vários enredos e abrir os capítulos em que aparecem.

### Integração com a produção dos episódios

- [ ] 3.01 · Painel local com pautas, roteiros pendentes, produção, revisões, entregas e histórico por plataforma.
- [ ] 3.02 · Exibir duração, custo estimado e real, créditos, progresso, falhas e retomada.
- [ ] 3.03 · Timeline com áudio, marcadores, legendas, ações, câmeras e navegação quadro a quadro.
- [ ] 3.04 · Prévia vertical com áreas reservadas, comparação de versões e restauração.
- [ ] 3.05 · Inspetor de personagens, roupas, objetos, movimentos, luz, lente e foco.
- [ ] 3.06 · Editor de legendas com texto, estilo, posição, tempos e exportação.
- [ ] 3.07 · Galeria 3D com filtros, favoritos, licenças, histórico de uso e inserção no plano.
- [ ] 3.08 · Renderizar uma cena isolada, revisar e recompor o episódio sem editar código.

<a id="fase-4"></a>
## Fase 4 · Escala

[Plano editorial](docs/06-canais.md) · [Medição](docs/05-custos.md)

- [ ] 4.01 · Ativar os perfis de Mistérios, Tecnologia e História com identidades independentes.
- [x] 4.01a · Registrar a [skill do HTIS](.agents/skills/hightechinseconds/SKILL.md), conferir o [kit Volt](channels/hightechinseconds/kit.json), o [planejamento por formato](engine/production/plan.test.ts) e o [ensaio local em duas proporções](channels/hightechinseconds/README.md#volt).
- [ ] 4.01b · Produzir o primeiro [piloto do HTIS](channels/hightechinseconds/plano.md), revisar em telefone e conferir desempenho por plataforma após uma publicação autorizada.
- [x] 4.01c · Separar a [pesquisa de pautas](.agents/skills/pautas-tech/SKILL.md) da identidade do canal. Conferir fontes, classificação e [painel local](channels/hightechinseconds/README.md#pautas) da [primeira rodada](channels/hightechinseconds/pautas/2026-12-16.md).
- [x] 4.01d · Indicar formato, duração e recorte de cada pauta e validar a [grade editável do HTIS](channels/hightechinseconds/README.md#semana) com 14 curtos e 3 longos. A publicação e suas métricas continuam em 4.05 e 4.06.
- [x] 4.01e · Abrir a [tier list mais recente](channels/hightechinseconds/README.md#pautas) com `make painel` no [servidor do Studio](studio/server.ts).
- [x] 4.01f · Produzir e conferir as [três versões iniciais em motion do HTIS](episodes/017-anc/fontes.md), cada uma com voz, efeitos, trilha e teste de cancelamento de ruído.
- [x] 4.01g · Produzir e conferir [D · Pulso](episodes/017-anc/pulso.mjs) com o traço da A, o ritmo da B e Volt só nos detalhes. Remover a C do comparador e registrar a [preferência do canal](channels/hightechinseconds/README.md#motion). O criador aprovou a D como referência para motion.
- [x] 4.01h · Produzir e validar [três encerramentos reutilizáveis](episodes/018-htis-finais/README.md) com Liam e um comparador opcional com a última fala da D.
- [x] 4.01i · Aplicar a [rotação dos três finais aprovados](channels/hightechinseconds/README.md#finais) e montar a [D com Lente](episodes/017-anc/fontes.md#verificação-do-corte-com-lente). Conferir imagem, áudio, legendas, repetição e reuso por episódio.
- [x] 4.01j · Produzir o [Short da Starship](episodes/019-starship/fontes.md) com mais de um minuto em Pulso. Conferir a comparação de um segundo, a voz, o motor, as legendas e o encerramento [Clique](episodes/018-htis-finais/README.md).
- [x] 4.01k · Produzir o [Short das GPUs e do chuveiro](episodes/020-gpu/fontes.md) no ritmo da demonstração, com a nova faixa de 45 s a 3 min dos verticais do [HTIS](channels/hightechinseconds/README.md). Conferir a separação dos líquidos, os [dois tempos de aquecimento](episodes/020-gpu/calor.mjs), a voz, os efeitos e o final Segundos.
- [x] 4.01l · Incluir a [revisão de contexto](.agents/skills/hightechinseconds/SKILL.md#contexto) em cada roteiro do HTIS antes de animar ou gastar créditos. Conferir se quem chega sem conhecer o assunto entende a proposta e a conclusão usando apenas o vídeo.
- [x] 4.01m · Produzir o [Short do lançamento no mar](episodes/021-mar/fontes.md) com duas imagens de arquivo, o [modelo do Blender](episodes/021-mar/modelos.json) e a [comparação de rotas](episodes/021-mar/mapa.mjs). Conferir a separação do estágio, os créditos, os pontos de partida e a montagem com Lente.
- [x] 4.01n · Montar a [pesquisa do HTIS de 17/12](channels/hightechinseconds/pautas/2026-12-17.md) e a [grade de 18 a 24/12](channels/hightechinseconds/pautas/2026-12-17.md#semana). Conferir capítulos, reservas, filtros e as [prévias interativas da antena e da reserva de vídeo](channels/hightechinseconds/README.md#pautas).
- [x] 4.01o · Incluir cada nova [pesquisa do HTIS](.agents/skills/pautas-tech/references/fontes.md#edicao) no [painel](channels/hightechinseconds/README.md#pautas) ao terminar a curadoria. Conferir atualizações na aba, complementos do dia e consulta ao histórico.
- [x] 4.01p · Manter [favoritas e vídeos produzidos](channels/hightechinseconds/README.md#colecoes) entre pesquisas do HTIS, importar as estrelas anteriores e conferir o histórico antes de acrescentar pautas.
- [x] 4.01q · Exigir a [leitura do Claude Opus 5.5](channels/hightechinseconds/README.md#leitura) nos novos roteiros do HTIS antes da produção. Conferir o reconto de quem desconhece a pauta, a resposta ao gancho e a correspondência da locução com o texto aprovado.
- [x] 4.01r · Produzir o [Short do Taijing-6](episodes/022-antena/fontes.md) com o refletor dobrável em 3D, o exemplo do guarda-chuva e a cheia simulada. Conferir a [leitura aprovada](episodes/022-antena/revisao.md), o vídeo pelo Studio e o vínculo com a pauta.
- [x] 4.01s · Produzir o [Short da árvore molecular](episodes/023-arvore/fontes.md). Verificar a [compreensão do roteiro](episodes/023-arvore/revisao.md), as duas técnicas de microscopia, as luzes do [modelo de 39 carbonos](episodes/023-arvore/molecula.py), a sincronização de Liam e o encerramento no Studio.
- [x] 4.01t · Produzir o [Short do IPO da LIS](episodes/024-ipo/fontes.md). Conferir o [roteiro](episodes/024-ipo/revisao.md), o bruto e o líquido estimado, os 31 maços, o destino do dinheiro nas duas vendas e a abertura do vídeo em Produzidos.
- [x] 4.01u · Montar a [pesquisa do HTIS de 20/12](channels/hightechinseconds/pautas/2026-12-20.md) e a [grade de 21 a 27/12](channels/hightechinseconds/pautas/2026-12-20.md#semana). Conferir o histórico, os capítulos, as reservas e as [prévias do FlipTrack e do GIF](channels/hightechinseconds/README.md#pautas).
- [x] 4.01v · Produzir o [FlipTrack do HTIS](episodes/025-fliptrack/fontes.md). Conferir a [revisão](episodes/025-fliptrack/revisao.md), o giro de uma única peça, o pulso tardio, as 450 posições da maquete e o acesso ao Short em Produzidos.
- [ ] 4.02 · Fila em lote com limite de recursos, orçamento, cancelamento, retomada e isolamento de episódios.
- [ ] 4.03 · Preparar versões para Instagram Reels, TikTok e YouTube Shorts. Comparar cortes de 35–60 s e 65–90 s.
- [ ] 4.04 · Revisar originalidade, licença comercial da voz e dos demais recursos e regras das redes antes de distribuir.
- [ ] 4.05 · Calendário por conta com estado, autorização de publicação, versão, horário e link final.
- [ ] 4.06 · Medir retenção, conclusão, compartilhamentos e salvamentos por plataforma e janela de observação.
- [ ] 4.07 · Comparar variações com uma mudança por vez e registrar a decisão editorial.
- [ ] 4.08 · Revisar acervo, custos, tempo e reutilização no 10º e no 100º episódio.

## Histórico

| Data | Itens | Evidência e decisão |
|---|---|---|
| 13/12/2026 | B01–B04 | [Referência vertical](docs/01-experimento.md) e [planos do filme](episodes/001-rockstar/planos-filme.jpg). Conferidos 7.200 quadros do documentário e 300 em cada teste. |
| 13/12/2026 | B05–B06 | [Estrutura](docs/02-arquitetura.md), [roteiro de exemplo](docs/exemplos/episodio.json) e [teste local do player](episodes/001-rockstar/producao/filme/validar.cjs). A validação do navegador real segue em B07. |
| 13/12/2026 | B08 | Identidade [ThreeDim](README.md) adotada. Links locais, arquivos JSON, duração do roteiro de exemplo e simulação do player conferidos após a renomeação. |
| 13/12/2026 | 1.01–1.05 e 1.19 | [Medições no SSD e comparação das câmeras](docs/07-renderizacao.md). Tipos e oito testes passaram. Só 45 de 300 quadros mudaram. Retomada e reparo de cache verificados. |
| 13/12/2026 | 2.12 em andamento | [Composição específica da Rockstar](episodes/001-rockstar/reels/finalizar.sh) com voz reaproveitada e dois estilos validados. Falta generalizar as legendas para outros episódios. |
| 13/12/2026 | 1.04–1.05 e 1.19 | [Entrega única e limpeza automática](docs/07-renderizacao.md). [Testes de armazenamento](engine/renderer/tests/storage.test.ts) verificaram falha, substituição, reuso e preservação de arquivos alheios. Reel amarelo a 62° idêntico ao escolhido. |
| 13/12/2026 | 1.07–1.08 | [Catálogo](library/catalog.json) com 12 GLBs referenciados e dois modelos procedurais. [Teste no Chromium](studio/check.test.ts) de busca, órbita, figurino, acessórios e luz. A liberação comercial dos GLBs segue pendente. |
| 13/12/2026 | 1.09–1.11 | [Testes de movimento e contatos](engine/animation/motion.test.ts) a 30 fps com três corpos e dois assentos. [Sequência de 14 s](docs/08-biblioteca.md) da porta ao telefone. Transições programadas e alvos específicos da bancada. |
| 13/12/2026 | P1 visual | [Fontes](episodes/002-mouse/fontes.md) e [nove planos](episodes/002-mouse/shots.ts). Revisados 27 enquadramentos e o contato do indicador no clique. Prévia vertical de 45 s com cartelas, sem áudio. Narração, edição de legendas e teste em aparelho real permanecem abertos. |
| 13/12/2026 | B09 | [ThreeDim no GitHub](https://github.com/lsprdev/ThreeDim). Conferidas as [exclusões do Git](.gitignore) e as [instruções de instalação](README.md). Em uma cópia só com arquivos versionados, passaram a verificação de tipos e 19 testes, incluindo navegador e renderização. |
| 13/12/2026 | B10 | [Seleção de projetos](studio/projects.html) com grade, lista e reprodução local. [Testes](studio/check.test.ts) cobrem ausência de MP4, atualização da lista, leitura parcial e atalhos 3D. Testados no Chromium os vídeos de 10, 45 e 300 segundos. O painel de produção completo continua no item 3.01. |
| 13/12/2026 | B10 · revisão | [Cartões e player](docs/04-estudio.md) com atalhos para os dois modelos e troca de vídeo. Os [testes](studio/check.test.ts) cobrem ordem, busca, retorno ao modelo, teclado e ausência de mídia. No Chromium, confirmadas reprodução e busca até os segundos 298, 8 e 43 dos MP4 reais. Larguras de 320 a 1.336 px verificadas por emulação. B07 permanece aberto. |
| 13/12/2026 | B07 em andamento | No WebKit 27.2, testadas grade e lista de 320 a 1.280 px e reprodução dos três vídeos. O teste em celular físico e a troca de faixa no player original continuam pendentes. |
| 13/12/2026 | 1.06 | [Comparação](docs/07-renderizacao.md#metal) em três rodadas de 300 quadros por renderizador. Revistos 15 pares de imagens e comparadas as duas prévias H.264. A prévia completa no M4 caiu de 56,52 s para 5,18 s sem cache. Metal opcional na prévia da Rockstar. Passaram os 26 testes de motor, Studio e [integração](engine/renderer/tests/render.integration.ts), inclusive isolamento do cache. Confirmados os hashes do Reel e da prévia do mouse. |
| 13/12/2026 | 1.12 | [Quatro ambientes](library/environments/index.ts) adaptados para Three.js r187. [Testes de geometria](library/environments/environments.test.ts) verificaram 15 contatos e 17 amostras de piso por trajeto. Os 12 enquadramentos foram revisados em janela e em 9:16 no Chromium. [Teste do Studio](studio/check.test.ts) cobre filtros, câmeras, iluminação, marcadores e retorno aos modelos. [Plano de natureza e história](docs/08-biblioteca.md#ambientes) registrado. A variação de clima, horário e decoração continua em 1.13. |
| 13/12/2026 | 1.13 | [Atmosfera](engine/lighting/atmosphere.ts) nos cinco ambientes, com horário, chuva, névoa, iluminação e paletas de decoração. [Testes](library/environments/environments.test.ts) verificaram 135 combinações, integridade das malhas e contatos. O Studio alterna e restaura as variações. |
| 13/12/2026 | 1.14–1.15 | [Câmera](engine/cameras/cinematic.ts) aplicada a 15 planos. [Testes](engine/animation/cinematic.test.ts) cobrem acompanhamento, órbita, dolly zoom, foco, três guias verticais e correção manual por código. Guias editoriais ainda dependem da validação física de B07. |
| 13/12/2026 | 1.16–1.18 | [Revisão de nove comparações](docs/09-mary-celeste.md) e [lente](engine/effects/lens.ts). Conferidos PBR, oclusão, contato, movimento, foco, bloom, dispersão na névoa, cor e amostragem temporal. [Teste do corte](studio/check.test.ts) confirma independência do quadro anterior. |
| 13/12/2026 | P2 e 2.10 | [Mary Celeste](episodes/003-mary-celeste/fontes.md), 55 s narrados, com [25 legendas](episodes/003-mary-celeste/legendas.srt) geradas pelos mesmos tempos do MP4. Conferidos 45 enquadramentos, 1.650 quadros, som e busca no player. Passaram 28 testes do motor, 10 do Studio e 4 de integração. Uma entrega local sem intermediários de vídeo. |
| 13/12/2026 | 2.04–2.07, 2.11–2.13 em andamento | [Tomada e edição](docs/09-mary-celeste.md) específicas do piloto. Um áudio Free do ElevenLabs, 711 créditos, reutilizado na revisão. Mixagem local com redução automática da trilha. Faltam a integração genérica, o alinhamento por palavra e a recomposição só do texto. |
| 13/12/2026 | 2.01–2.04 | [Planejador](engine/production/plan.ts) e [testes](engine/production/plan.test.ts) de entradas, orçamento, licença e referências. A prévia de exemplo usa maquetes e indica fontes pendentes. O [roteiro do Mary Celeste](episodes/003-mary-celeste/roteiro.json) reproduz os 15 cortes e distingue hipótese, dramaturgia e reconstrução. |
| 13/12/2026 | 2.06–2.09 | [125 marcas por escuta](episodes/003-mary-celeste/palavras.json) importadas em sete seções e 30 blocos. O teste do planejador deslocou corte e ação em 18 quadros ao alongar uma fala em 0,6 s. O piloto preserva os cortes fixos. [Composição](engine/subtitles/paint.ts) com margens e retângulos manuais de proteção, sem reconhecimento automático de rostos. |
| 13/12/2026 | 2.12–2.14 | [Comparação e medidas](docs/03-producao.md#comparacao) com imagem reutilizada, AAC idêntico e zero novos créditos. Prova Ouro em 1080 × 1920 fora da pasta da entrega. Conferidos 45 enquadramentos, som, registro, reuso e [downloads no Studio](studio/check.test.ts) de SRT, capa e descrição. A prévia é editável por JSON. A troca de estilo no Studio é temporária. |
| 13/12/2026 | 2.05 e 2.11 em andamento | A ferramenta reconhece a voz existente e simula o custo. Faltam solicitar novas tomadas com registro de tentativas e proteção contra duplicação, além de generalizar a mixagem e os efeitos sincronizados para outros episódios. |
| 13/12/2026 | 3.A–3.D | [Janela](desktop/main.swift) aberta no Mac e conferida com `make check-app`. [Navegação](studio/check.test.ts) e [edição integrada](studio/editor.test.ts) no Chromium com GLB de teste, JPEG e conflito entre app e agente em base temporária. Verificados início, meio e fim dos três rascunhos em 9:16. O [MCP](studio/mcp.ts) cadastrado retornou o quadro 239 da Rockstar via cliente stdio. A montagem e a exportação do episódio a partir desses rascunhos continuam em 3.08. |
| 13/12/2026 | P1a | [Modelo](library/objects/mouse_blender.py) montado via MCP em cena separada no Blender 5.3.1. [Revisão](docs/08-biblioteca.md#mouse-blender) do arquivo reaberto, contatos com o piso, eixos perpendiculares, duas imagens e GLB de 3,1 MiB no Studio. O piloto de 45 s permanece intacto. |
| 13/12/2026 | P4a | [Quatro modelos](library/objects/checkout_blender.py) reproduzidos byte a byte e [Reel de 41 s](docs/10-codigo-de-barras.md) com 18 planos e 30 legendas. ZXing reconheceu o GTIN nos quadros 250 e 848. Rascunho no Studio verificado pelo MCP. Passaram tipos, 36 testes do motor e 13 do Studio. |
| 13/12/2026 | B11 | [Mapa atualizado](docs/02-arquitetura.md#pastas). Retirados 18 marcadores, sete diretórios de reserva e quatro diretórios vazios de clipes. [Teste de armazenamento](engine/renderer/tests/storage.test.ts) cobre criação sob demanda, descarte e reuso. Passaram tipos, 37 testes do motor, 13 do Studio e quatro de integração. Conferidos os hashes de 36 arquivos de produção antes e depois da limpeza. |
| 13/12/2026 | P4c | [Turno da noite](docs/11-investigador.md). Revisados dez planos, 360 poses de câmera e 1.080 imagens no MP4. GLB reconstruído byte a byte e contatos corrigidos em 60 quadros. [Teste do editor](studio/editor.test.ts) cobre o retorno à pose final. Passaram tipos, 37 testes do motor, 14 do Studio e quatro de integração. Falta medir a qualidade em 1080 × 1920. |
| 13/12/2026 | 3.E | [14 peças](library/turno.json), 12 objetos e dois acessórios. As 607 malhas coincidiram com a referência nos 360 quadros. [Teste do Blender ao Studio](studio/parts.integration.ts) com reconstrução, reuso, busca, desfazer e dois investigadores salvos e reabertos. Prévia da montagem 9:16 por MCP. O paletó e a calça continuam integrados ao corpo. |
| 13/12/2026 | 3.F | [Rosto e contatos no Blender](library/characters/investigador.py), [quatro reações](docs/miguel.jpg), neutro e piscadas. [Teste de integração](studio/parts.integration.ts) com 810 amostras de apoio no piso, seleção e persistência de expressões por personagem. Conferidos 21 enquadramentos verticais no Chromium. A atuação segue específica para este corpo e para as medidas do escritório. |
| 13/12/2026 | 3.G | [Detalhes em cinco quadros](docs/escritorio.jpg) dos dez planos verticais do Blender. [Exportação](library/objects/turno.py) com verificação de colisões da mão e [teste dos GLBs](studio/parts.integration.ts) com 84 amostras de contato a 24 e 30 fps. Conferidos o plano de cinco segundos pelo MCP e as 14 peças atuais no Studio. A montagem do Studio tem câmeras próprias. |
| 13/12/2026 | 3.H | [Prancha dos 16 modelos](docs/objetos.jpg), [manifesto](library/avulsos.json) e [montagem de leitura](library/leitura.ts). [Teste de integração](studio/parts.integration.ts) com GLBs isolados em três proporções, escala, busca e download. Conferidos 36 pares no Blender e os quadros 0, 90 e 179 no editor e via MCP. O segundo registro preservou banco e fontes. As peças são estáticas e o posicionamento livre ainda exige conferir os contatos. |
| 13/12/2026 | 3.I | [Antes e depois](docs/acabamentos.jpg) e [materiais no Blender](library/objects/superficies.py). [Integração](studio/parts.integration.ts) com UV, mapas e tintas do tampo. Conferidos os 36 pares de objetos e a montagem no editor e no MCP. Os cinco [IDs antigos](library/avulsos-anteriores.json) continuam disponíveis em instalações que conservam o banco local. |
| 13/12/2026 | 3.J | [Retratos](docs/elenco.jpg) e [ações](docs/atuacoes.jpg) de Miguel, Lara, Ayumi, Davi, Inês e Raul. [Verificações](docs/14-elenco.md#testes) de orelhas, apoios e passagem entre Biblioteca, editor e MCP. Ficam pendentes o ajuste a móveis arbitrários e a combinação de peças entre corpos. |
| 13/12/2026 | P4d | [Ar no 17 °C](docs/15-ar-condicionado.md) com 25 planos, 47 legendas e 6,3 s de demonstração da ATC. Validados o player do Studio, os nove modelos do Blender e o [corte sem campanha](engine/renderer/tests/ar.test.ts). Passaram tipos, 38 testes do motor e 20 do Studio. [Fontes e uso da voz](episodes/006-ar-condicionado/fontes.md). |
| 13/12/2026 | P4e | Codex reconheceu `$threedim-reels` no projeto e no perfil local. Validado o formato da skill e testado um roteiro fictício de 35 s com Lara, com e sem anúncio. O [verificador](.agents/skills/threedim-reels/scripts/revisar.mjs) leu os MP4 dos episódios 004 e 006, gerou pranchas dos 43 planos e rejeitou nove entradas inválidas. A conferência da fala e da marca na imagem continua manual. Sem nova geração de voz. |
| 13/12/2026 | 3.K | [Importação local](studio/novela.py) de uma novela com 60 capítulos e 4.995 s previstos. Comparados 594 blocos de fala e 247 rubricas com o PDF. Leitura dos 60 capítulos no Chromium e navegação na WKWebView. [Teste com duas páginas e dois enredos por página](studio/series.test.ts). Passaram tipos, 38 testes do motor e 21 do Studio. As fichas de produção aguardam modelagem e gravação. |
| 13/12/2026 | 3.L | [Teste do universo](studio/series.test.ts) com figurante e protagonista em dois enredos de exemplo, ligação com o modelo, isolamento entre páginas e referências inválidas. Conferidas 15 fichas privadas e a leitura dos 60 capítulos no Chromium. Passaram tipos, 38 testes do motor e 21 do Studio. Cadastro e edição das fichas seguem nos arquivos locais. |
| 13/12/2026 | P4f | Piloto privado com abertura de 10 s e capítulos de 46, 59 e 56 s. Cinco vozes, nove modelos na biblioteca e quatro rascunhos conferidos via MCP. [Revisão dos MP4](.agents/skills/threedim-reels/scripts/revisar.mjs) em 1080 × 1920 a 30 fps, 56 planos e 5.130 quadros. Reprodução e busca no Chromium, [teste do leitor](studio/series.test.ts), tipos, 38 testes do motor e 21 do Studio. Restam revisão auditiva e refinamentos de dedos e lábios. |
| 13/12/2026 | Ensaio privado de importação · 1.09 | Projeto local 011, Dueto neon. Dois esqueletos externos fornecidos pelo usuário e palco modelado no Blender. Origem e versões em `episodes/011-privado-dueto/modelos.json`. Conferidos 12 s, 360 quadros em 1080 × 1920 a 30 fps, AAC estéreo, início, meio e fim dos quatro planos e busca no player do Studio. Passaram tipos, 38 testes do motor e 21 do Studio. Sem validação de direitos de publicação ou de origem integral no Blender para os personagens. |
| 14/12/2026 | P4g · pauta privada | Em `local/pautas/amigo-secreto/`, a galeria conserva as opções 01, 02, 04, 05 e 06. Conferidos os 15 planos de `pauta.md` e a leitura manual e cronometrada de `leitura.html` no Chromium a 360, 390 e 1100 px. Duração proposta de 35,8 s ou 27,8 s sem demonstração. @observeacena e @lsprgabriel aparecem separadamente. Sem teste dos GLBs, áudio, renderização 3D ou avaliação de retenção. |
| 14/12/2026 | P4g · áudio privado | Em `local/pautas/amigo-secreto/`, `vozes.json` registra 13 tomadas de Roberta e Matheus, 612 créditos e nenhuma repetição paga. `mixar.py` recompõe `dialogo.mp3`. Conferidos os 15 tempos, 48 kHz estéreo, −16,1 LUFS, −2,4 dBTP e transcrição local. Testados pausa, busca, fim, repetição e salto da inserção em `leitura.html` no Chromium, com 35,8 e 27,8 s. Pendente escuta humana da pergunta da loja e da sigla, teste dos modelos, montagem 3D e retenção. Plano Free para teste interno. |
| 14/12/2026 | P4g · animação 013 | [Cê me tirou?](episodes/013-amigo-secreto/fontes.md) com [elenco externo autorizado](episodes/013-amigo-secreto/modelos.json), adaptações no Blender, animação em Three.js e locução do Pedro recuperada. Conferidos 1.074 quadros em 1080 × 1920, 66 amostras de 22 planos, 26 legendas, inserção de 8 s, transcrição do anúncio, player e busca no Chromium. Rascunho de abertura salvo via MCP após conferir os quadros 0, 60 e 119. Passaram tipos, 39 testes do motor e 21 do Studio. Faltam escuta humana, aparelho físico e medição de retenção. Voz Free para teste privado. |
| 14/12/2026 | P4g · acervo | [Guia de @observeacena](channels/observeacena/README.md) e [acervo do escritório](library/objects/firma.py). Episódio 012 removido do Studio, dos arquivos de produção, do cache e das entregas. Foto e locução preservadas no acervo local da LSPR. Conferidos SHA-256 da nova mixagem, oito quadros do 013, duração, inserção, links e JSON. Passaram tipos, 38 testes do motor e 21 do Studio. Falta apurar a pauta do Pix. |
| 15/12/2026 | P4h · tecnologia | [A viagem de um byte](episodes/014-hd-ssd/fontes.md) · 148,9 s. Validados 4.467 quadros, 66 legendas, 174 amostras, áudio, reuso e [revisão interativa](episodes/014-hd-ssd/revisao.mjs). A seleção de quadros do [verificador](.agents/skills/threedim-reels/scripts/revisar.mjs) passou com 58 planos sem inserção e 22 com inserção. Tipos, 38 testes do motor e 21 do Studio passaram. Sem medição física para certificar réplicas exatas. Faltam escuta humana, aparelho real e retenção. |
| 15/12/2026 | Pesquisa privada · tecnologia | Em `local/pautas/tecnologia/`, 20 pautas, 56 referências e três roteiros de 34 s. Conferidos `index.html` no Chromium em sete larguras, filtros, seleção, 24 planos e 11 páginas de `pautas.pdf`. Em `verificar.py --compressao`, ZXing-C++ e OpenCV confirmaram a leitura do QR original e de B, com falha em A, em seis tamanhos digitais e três tamanhos após compressão local H.264. Avaliar cada código separadamente. Faltam câmera de celular, plataforma e retenção. Sem voz gerada ou publicação. |
| 15/12/2026 | P4i · pesquisa editorial | Comparados os [20 temas e 56 referências](channels/observeacena/tecnologia/pautas.md) com o catálogo original e os [24 planos](channels/observeacena/tecnologia/roteiros.md) com os três roteiros de 34 s. Conferidos links internos, 52 buscas por tema, 13 contagens históricas do YouTube, registros JSON do QR e 13 arquivos na cópia portátil em `local/pautas/`. O desafio do QR abre a fila. Produção e retenção dos novos vídeos continuam pendentes. |
| 16/12/2026 | P4b · acervo | Reutilizados mercado e caixa do 004, com 29 malhas e 204 instâncias. [Ensaio de preparação](episodes/015-qr-code/fontes.md#reuso) com três execuções por caminho. Medianas de 1,831 s na reconstrução e 0,0023 s na cópia verificada. |
| 16/12/2026 | P4j · tecnologia | [QR Code](episodes/015-qr-code/plano.md) · 39,33 s, 1.180 quadros, 24 planos e 20 legendas. [Dois leitores em três larguras](episodes/015-qr-code/leituras.json) com 57 de 57 leituras de B e nenhuma de A em 30 quadros. Rascunho no Studio e revisão local por faixa. Sem publicação. |
| 16/12/2026 | P4j · retorno do autor | No QR Code, a sequência de informações ficou difícil de acompanhar e a menção falada a @observeacena soou abrupta. [Revisão de clareza](channels/observeacena/README.md#clareza) para os próximos vídeos. Episódio preservado. |
| 16/12/2026 | P4k · tecnologia | [Aproximação](episodes/016-aproximacao/fontes.md) com uma pergunta, história do Octopus e do NFC, [12 GLBs](episodes/016-aproximacao/modelos.json), locução de Pedro e cinco efeitos novos. 419 créditos. Validados 1.189 quadros, 54 amostras do MP4, 20 legendas, sincronismo e [revisão por faixa](episodes/016-aproximacao/revisao.mjs). Reprodução integral no Chromium sem descartar quadros. [Rascunho no Studio](episodes/016-aproximacao/estudio.json) conferido em 0, 89 e 179. Tipagem, 38 testes do motor e 21 do Studio passaram. Sem publicação. |
| 16/12/2026 | P4k · exportação | [Pagamento por aproximação](episodes/016-aproximacao/fontes.md#tamanho) de 151,68 para 89,24 MiB. 1.189 quadros a 1080 × 1920 e 30 fps, 1.859 pacotes AAC idênticos, VMAF médio de 99,64 contra o anterior. Conferidos limite estrito de 100 MiB, 54 amostras, reprodução integral no Chromium e reuso. |
| 16/12/2026 | 4.01a · HTIS | [Identidade própria em inglês](channels/hightechinseconds/README.md) e [ganchos por formato](.agents/skills/hightechinseconds/references/ganchos.md). Skill validada e vinculada ao perfil local. Conferidos 50 originais por SHA-256. [Ensaio de 6 s](channels/hightechinseconds/ensaio.mjs) com o HD do 014. Reprodução, capas, áudio e controles no Chromium. Conferidos 9:16 e 16:9 em nove larguras emuladas e encontro do setor com o leitor em 5,25 s. |
| 16/12/2026 | 2.05a · ElevenLabs | [Perfil](channels/hightechinseconds/canal.json) com Liam, Chris e Bella conferidos por consulta. [Dez testes locais](engine/production/test_elevenlabs.py) com respostas simuladas e MP3 sintético. Validados os tempos por caractere dos episódios 014, 015 e 016 contra o texto de locução. Nenhuma síntese paga ou publicação. |
| 16/12/2026 | 4.01c · pesquisa | [Coleta](.agents/skills/pautas-tech/scripts/coletar.py) com 21 origens, 525 links ou títulos distintos, 269 perfis em duas turmas e duas buscas do Grok. [32 pautas](channels/hightechinseconds/pautas/2026-12-16.json) com 64 ganchos e 103 links distintos. O RSS da Fortune foi indireto após HTTP 403. Os posts no X foram pistas do Grok sem acesso direto. Evidências locais em `local/channels/hightechinseconds/pautas/evidencias-2026-12-16.json`. [Testes do coletor](.agents/skills/pautas-tech/scripts/test_coletar.py) e [da classificação](channels/hightechinseconds/pautas/montar.test.mjs) em `make check-pautas`. No Chromium, verificados filtros, fichas, favoritas, cópia, fontes, simulações e 15 larguras emuladas. Faltam testes em aparelho físico, conferência de notícias com prazo ao produzir e dados de audiência. |
| 16/12/2026 | 4.01d · formatos | [Grade de 17 a 23/12](channels/hightechinseconds/pautas/2026-12-16.md#semana) com 17 temas distintos e duas reservas. 32 justificativas, nove recortes adicionais e 21 capítulos. [Testes](channels/hightechinseconds/pautas/montar.test.mjs) da classificação, da [contagem](channels/hightechinseconds/pautas/grade.mjs) e da [soma de tempos](channels/hightechinseconds/pautas/semana.mjs). Painel verificado no Chromium em 21 larguras de 320 a 1.620 px, incluindo edição, persistência, restauração e cópia. Duração estimada de 35 min 4 s. Faltam medir o esforço real da semana e o desempenho de cada formato. Nenhuma publicação agendada. |
| 16/12/2026 | 4.01e · painel | `make painel` abriu `/painel` no Mac e reutilizou a porta 4317 na segunda execução. [Seleção por data](channels/hightechinseconds/pautas/montar.test.mjs) e [acesso HTTP](studio/check.test.ts) cobertos em `make check`. No Chromium, conferidos kit Volt, filtros, persistência de favoritas e da grade após recarga, restauração e atalho `#semana`. Escolhas feitas no arquivo HTML permanecem separadas das feitas no servidor. |
| 16/12/2026 | 4.01f · motion | [Três direções para o vídeo 017](channels/hightechinseconds/README.md#motion), com uma tomada de Liam e [montagem](episodes/017-anc/edicao.json) de 18 s. [Comparador local](episodes/017-anc/comparar.mjs) com troca de escuta. [Auditoria](episodes/017-anc/conferir.py) dos 1.620 quadros e das três mixagens. [Medições e pendências](episodes/017-anc/fontes.md). O saldo variou em 101 créditos sem recibo individual. A conciliação de 2.05b, o teste em aparelho físico e a escolha de uma versão continuam abertos. |
| 16/12/2026 | 4.01g · Pulso | [Quarta direção do 017](episodes/017-anc/fontes.md) com o mesmo AAC de B, sem nova geração. A [auditoria](episodes/017-anc/conferir.py) mediu verde vivo em 0,57% da área média em D. O [comparador](episodes/017-anc/comparar.html) abre na D e permite comparar com A e B. Reprodução integral no Chromium e testes em telas emuladas. A decisão criativa e a verificação em telefone real continuam abertas. |
| 16/12/2026 | 2.05b · custo | A primeira gravação de Liam do [017](episodes/017-anc/fontes.md) teve variação de 101 créditos. O relatório de uso registrou 101 créditos no intervalo com um único evento. A medição agregada confere com a diferença de saldo. |
| 16/12/2026 | 4.01h · finais | O criador aprovou [D · Pulso](channels/hightechinseconds/README.md#motion). O [comparador do 018](episodes/018-htis-finais/comparar.html) toca os três arquivos separados com ou sem a fala final da D. [Conferência](episodes/018-htis-finais/conferir.py) dos 198 quadros, áudio, legendas e integridade da D. [Consumo](episodes/018-htis-finais/vozes.json) de 38 créditos nas três janelas e simulação de reuso sem nova síntese. A edição final depende de escolha e pedido do criador. |
| 16/12/2026 | 4.01i · rotação | [Três finais aprovados](episodes/018-htis-finais/README.md) em ordem aleatória. [Testes](channels/hightechinseconds/motion/finalizar.test.mjs) das 24 ordens possíveis em dois trios e do reuso por episódio. [D com Lente](episodes/017-anc/fontes.md#verificação-do-corte-com-lente) em 598 quadros, 19,933 s e 14,78 MiB. Conferidas a emenda, a repetição no Chromium e as legendas. Sem consumo adicional de voz. A revisão em telefone físico continua aberta. |
| 17/12/2026 | 4.01j · Starship | [Corte de 76,6 s com Clique](episodes/019-starship/fontes.md#verificação). A [auditoria](episodes/019-starship/conferir.py) conferiu 2.298 quadros, 47 blocos de legenda, 42,40 MiB, −16,0 LUFS e o pulso de 30 quadros. Reprodução integral em 360 × 640 no Chromium sem perder quadros. [Uso de voz e efeito](episodes/019-starship/consumo.json) de 558 créditos nas janelas de geração. Reuso confirmado. Conferir o plano do voo 16 e a leitura em telefone antes de postar. |
| 17/12/2026 | 4.01k · GPUs | [Corte de 70,9 s com Segundos](episodes/020-gpu/fontes.md#verificação). A [auditoria](episodes/020-gpu/conferir.py) conferiu 2.127 quadros, 45 blocos de legenda, 38,36 MiB, −16,0 LUFS e 114 quadros da gota no circuito de arrefecimento. Reprodução em 360 × 640 no Chromium sem perda de quadros. [Consumo observado](episodes/020-gpu/consumo.json) de 577 créditos, sem nova geração na revisão. Os [testes](channels/hightechinseconds/motion/finalizar.test.mjs) conferem a conta, a faixa e a montagem. A revisão em telefone segue aberta. |
| 17/12/2026 | 4.01l · Contexto | Skill validada no projeto e vinculada ao perfil global. A [leitura dos roteiros do I2C e dos fones](.agents/skills/hightechinseconds/references/ganchos.md#contexto) identificou a falta de contexto sobre a Superheat e o risco de confundir o tempo para aquecer o tanque com a espera por um banho. Nos fones, o ruído e a função do microfone situam o problema. O [guia de áudio](docs/17-audio.md#preparar-o-episódio) remete à revisão antes da síntese. Sem nova geração, MP4 do 020 com o mesmo SHA-256. A compreensão pelo público segue por avaliar. |
| 17/12/2026 | 4.01m · Mar | [Revisão prévia](episodes/021-mar/revisao.md) e [entrega de 74,7 s](episodes/021-mar/fontes.md#verificação). A [auditoria](episodes/021-mar/conferir.py) conferiu 2.241 quadros, 46 legendas, 50,53 MiB, −16,05 LUFS, as duas imagens de arquivo e o estágio em 68 quadros. [Consumo observado](episodes/021-mar/consumo.json) de 537 créditos. Reprodução completa em 360 × 640 no Chromium sem perda de quadros. A leitura em aparelho físico e a compreensão pelo público seguem em aberto. |
| 17/12/2026 | 4.01n · Pautas HTIS | [28 fichas](channels/hightechinseconds/pautas/2026-12-17.json), 97 links distintos, 12 recortes alternativos e 17 temas na grade. [Testes de pautas](channels/hightechinseconds/pautas/montar.test.mjs) e Chromium em larguras de 320, 390, 768, 960 e 1.440 px, incluindo HTML local, 31 taxas de entrada, troca de dias, salvamento da grade e restauração. O X foi consultado via índice do Grok e a Fortune via XML indireto. Faltam medições dos experimentos propostos, liberação das mídias externas e validação em telefone físico. |
| 17/12/2026 | 4.01o · Painel | O [gerador](channels/hightechinseconds/pautas/montar.mjs) integrou a rodada de 17/12 sem mudar os dados. [Testes isolados](channels/hightechinseconds/pautas/montar.test.mjs) cobriram inclusão, complemento do dia, corte antigo e pesquisa inválida. No [Studio](studio/check.test.ts), o Chromium passou de 16/12 para 17/12 após salvar o ajuste e recuperou a favorita e a grade do dia anterior. Conferidos também filtro ativo, troca em 30 s com relógio simulado e HTML local sem requisição de rede. |
| 17/12/2026 | 4.01p · Coleções do HTIS | [Testes do Studio](studio/check.test.ts) com banco temporário, duas sessões do Chromium, reabertura do banco, importação, cliques rápidos, remoção e exclusão das opções da grade. [Testes da pesquisa](channels/hightechinseconds/pautas/montar.test.mjs) conferiram quatro vídeos da rotação e a recusa de pautas repetidas por ID ou título. A remoção simulada da pesquisa original preservou a ficha salva, as fontes e os vídeos finalizados. Conferidas a navegação entre edições, a abertura dos quatro MP4 e a interface de 320 a 1.440 px. A comparação de explicações com redação diferente faz parte da [revisão editorial](.agents/skills/pautas-tech/SKILL.md). |
| 17/12/2026 | 4.01q · Revisão do HTIS | A [skill](.agents/skills/hightechinseconds/SKILL.md#contexto) e o [revisor](channels/hightechinseconds/revisar.mjs) foram validados com Claude Code 2.1.352 e `claude-opus-5-5`. Em três leituras independentes de uma demonstração fictícia de pré-gravação, o modelo pediu correções na sigla, no desfecho e na indicação de um relógio ausente. A terceira versão foi aprovada. A simulação de áudio rodou sem geração. [Testes locais](channels/hightechinseconds/revisar.test.mjs) cobriram troca de modelo, respostas contraditórias, cortes alterados, reaproveitamento e divergência da locução. A compreensão do público real ainda depende da prévia e dos dados de audiência. |
| 17/12/2026 | 4.01r · Antena | [Episódio 022](episodes/022-antena/fontes.md#verificação) com 88,6 s, 66,28 MiB, 56 legendas e [602 créditos](episodes/022-antena/consumo.json). A [auditoria](episodes/022-antena/conferir.py) leu 2.658 quadros, acompanhou a vareta em 61, mediu a abertura do refletor, confirmou a transformação do campo e a sincronia das 12 janelas de som. O Chromium reproduziu o Short pelo painel e voltou ao início. Os [testes do histórico](channels/hightechinseconds/pautas/montar.test.mjs) confirmaram a detecção de duplicatas. Restam validação em aparelho físico e dados reais de retenção. |
| 18/12/2026 | 4.01s · Christmascene | [Episódio 023](episodes/023-arvore/fontes.md#verificação) com 90,2 s, 54,85 MiB, 63 legendas e [639 créditos](episodes/023-arvore/consumo.json). A [auditoria](episodes/023-arvore/conferir.py) recalculou quatro estados, verificou os anéis do tronco e acompanhou a troca de brilho em 107 quadros. O player local completou os 2.706 quadros sem perdas. `make check` passou. Telefone físico e retenção da audiência ficam em aberto. |
| 18/12/2026 | 4.01t · IPO da LIS | [Episódio 024](episodes/024-ipo/fontes.md#verificação) com 77,2 s, 42,18 MiB, 53 legendas e [531 créditos](episodes/024-ipo/consumo.json). A [auditoria](episodes/024-ipo/conferir.py) contou os 31 maços, mediu a fração da comissão e confirmou os trajetos opostos da ação e do dinheiro. O Studio reproduziu os 2.316 quadros sem perdas. `make check` passou. Telefone físico e retenção ficam em aberto. |
| 20/12/2026 | 4.01u · Pautas HTIS | [25 fichas](channels/hightechinseconds/pautas/2026-12-20.json) com 96 links e nove recortes alternativos. A [grade](channels/hightechinseconds/pautas/2026-12-20.md#semana) soma 40 min 49 s em 17 vídeos. Os [testes da rodada](channels/hightechinseconds/pautas/montar.test.mjs) conferiram o guia e o histórico. No Chromium, conferimos filtros, notas, links das fichas, HTML local e as duas prévias de 320 a 1.440 px. No [ensaio do GIF](channels/hightechinseconds/pautas/2026-12-20.md#pauta-gif-retangulo), os quadros decodificados e seus tempos coincidiram nas três opções de cada fundo. Os 120 testes de `make check` passaram. X via índice, Fortune via RSS indireto. Sem agendamento ou publicação. |
| 20/12/2026 | 4.01v · FlipTrack | [Episódio 025](episodes/025-fliptrack/fontes.md#verificação) com 66 s, 48,47 MiB e 51 legendas. O [extrato](episodes/025-fliptrack/consumo.json) indicou 431 créditos. A [auditoria do vídeo](episodes/025-fliptrack/conferir.py) identificou as nove bobinas e o disparo nas colunas 36 e 35. O Studio reproduziu o vídeo inteiro sem perdas reportadas. Os 122 testes de `make check` passaram. Teste em aparelho físico e retenção ficam em aberto. |
