# 06 · Canais e estratégia editorial

[Índice](README.md) · [Modelo de canal](exemplos/canal.json) · [Checklist](../CHECKLIST.md)

Cada página tem uma promessa editorial. Compartilhe o acervo técnico e diferencie a pesquisa, o ritmo, a narração e a linguagem visual. O destino do pedido ou o campo `channel` do roteiro define qual identidade usar. Uma pauta sobre tecnologia pode receber tratamentos diferentes em duas páginas.

| Canal | Pauta | Tratamento visual | Som e texto |
|---|---|---|---|
| Mistérios | Desaparecimentos e acontecimentos sem explicação conclusiva | Azul escuro, neblina e movimentos lentos | Voz contida, silêncio antes de descobertas, tipografia espaçada |
| [@HighTechInSeconds](../channels/hightechinseconds/README.md) | Como a tecnologia do dia a dia funciona por dentro | Volt e preto, mecanismo em ação e leitura de dados | Inglês americano, narrador por formato e som por ação |
| [@observeacena](../channels/observeacena/README.md) | Curiosidades e histórias do cotidiano brasileiro | Objetos reconhecíveis, demonstrações e reações | Português brasileiro e vozes distintas nos diálogos |
| História | Acontecimentos reais, cultura e curiosidades históricas | Dourado, tons envelhecidos e luz lateral | Narração contextual, ambiência discreta e cartelas de data |

O perfil de [Mistérios](../channels/misterios/canal.json) já existe. História permanece uma proposta. Para uma nova página, comece pela direção editorial e só crie a pasta quando houver arquivos concretos. Coloque lá as escolhas específicas do canal e deixe em `engine/` o que serve a várias produções.

## @HighTechInSeconds

A [meta do canal](../channels/hightechinseconds/README.md#semana) é de dois curtos por dia e três vídeos longos por semana no YouTube. Aponte o formato ideal e a duração de cada pauta. Os longos podem chegar a 8–10 min quando os capítulos justificarem. A [grade de 17 a 23/12](../channels/hightechinseconds/pautas/2026-12-16.md#semana) é uma proposta de distribuição, sujeita à viabilidade de gravação e revisão.

Use a [skill do canal](../.agents/skills/hightechinseconds/SKILL.md) para o conteúdo em inglês. O [perfil](../channels/hightechinseconds/canal.json) escolhe Liam para 9:16 e Chris para 16:9. Bella assume a segunda voz. O [piloto do HD](../channels/hightechinseconds/plano.md) reaproveita um modelo do acervo e testa uma pergunta própria. A origem das pautas anteriores e suas entregas permanecem nas páginas em que nasceram.

Para uma nova rodada, use [`$pautas-tech`](../.agents/skills/pautas-tech/SKILL.md) e registre o corte, os sinais observados e o que falta verificar. Na [tier list de 16/12](../channels/hightechinseconds/pautas/2026-12-16.md), o aquecedor com duas GPUs lidera pela demonstração visual. A proximidade de um lançamento pode antecipar a Starship na fila. Confira a data da missão antes de escolher.

## @observeacena

O [guia da página](../channels/observeacena/README.md) reúne as métricas informadas pelo autor, a fila de temas e o acervo reutilizável. Para essa página, a pergunta entra nos primeiros 3 segundos e o Reel dura em torno de 30 a 40 segundos, incluindo eventual inserção.

## Duração e distribuição

Para os demais canais, comece com 35 a 60 segundos em 9:16. Use 30 fps como parâmetro inicial e compare 720 × 1280 para revisão com 1080 × 1920 para entrega. Experimente cortes de 65 a 90 segundos quando houver conteúdo que justifique o desenvolvimento. A [orientação do TikTok sobre o Programa de Recompensas](https://support.tiktok.com/pt_BR/business-and-creator/creator-rewards-program/how-is-the-creator-rewards-program-different-from-the-tiktok-creator-fund) inclui originalidade, qualidade e duração superior a um minuto. Confirme a elegibilidade da conta, região e vídeo na data de publicação.

- **Instagram Reels** — conferir capa, primeiro quadro, posição das legendas e elementos na grade do perfil e na tela de reprodução.
- **TikTok** — testar ritmo da primeira frase, visibilidade das ações e se o corte longo acrescenta evidência ou contexto.
- **YouTube Shorts** — alinhar título, abertura e conclusão. A [política de monetização do YouTube](https://support.google.com/youtubecreatorstudio/answer/1311392?hl=pt-br) restringe material genérico, repetitivo ou produzido em massa. Variar apenas a cor de histórias idênticas não demonstra autoria editorial.

O calendário deve distinguir arquivo aprovado, rede de destino, conta, horário local, autorização, publicação efetiva e endereço público. Confira direitos de áudio e imagem e as exigências de identificação de mídia sintética. Uma aprovação para produzir não autoriza postar automaticamente.

## Cinco pilotos propostos

O P1 já tem [fontes e escolhas visuais](../episodes/002-mouse/fontes.md) e uma [prévia de direção](08-biblioteca.md). O P2 tem [apuração](../episodes/003-mary-celeste/fontes.md) e [Reel narrado](09-mary-celeste.md). O P4 tem [fontes](../episodes/004-codigo-de-barras/fontes.md) e [41 segundos de animação com modelos do Blender](10-codigo-de-barras.md). P3 e P5 aguardam apuração. A Rockstar funciona como referência anterior aos cinco pilotos.

| Piloto | Canal e duração-alvo | Pergunta inicial | Recurso que será avaliado |
|---|---|---|---|
| P1 | Tecnologia · 45 s | Como funcionava o mouse de madeira? | Objeto em close, mão, bancada e marcação de datas |
| P2 | Mistérios · 55 s | O que os registros de bordo do Mary Celeste permitem concluir? | Névoa, navio, mapa e distinção entre fato e hipótese |
| P3 | História · 60 s | Como funcionava o correio pneumático de uma cidade? | Ambiente de época, percurso e corte interno ilustrativo |
| P4 | Tecnologia · 40 s | Como um leitor reconhece um código de barras? | Reutilização do cenário, câmera macro e sobreposição explicativa |
| P5 | História · 75 s | Como os fusos horários passaram a organizar viagens de trem? | Linha do tempo, relógios sincronizados, mapa e versão longa |

Após os pilotos, escolha a prioridade da fase 3 pelo maior custo de revisão observado. Compare a retenção inicial, tempo médio assistido em relação à duração, conclusões, compartilhamentos e salvamentos onde cada plataforma fornecer a métrica. Registre rede e janela de observação. Para avaliar um gancho, mantenha o restante do corte constante. Evite tirar conclusões de audiência dos testes de renderização.
