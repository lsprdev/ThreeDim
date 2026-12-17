# Como descobrir e confirmar pautas

## Coleta pública

O [coletor](../scripts/coletar.py) usa Python 3 e curl, sem credenciais. A partir da raiz do ThreeDim, rode em uma pasta temporária nova. As turmas abaixo ilustram o corte de dezembro de 2026. Troque pelos nomes publicados pela YC na data da pesquisa. Para outra instalação, use o caminho físico da skill.

```sh
pasta=$(mktemp -d)
python3 .agents/skills/pautas-tech/scripts/coletar.py --dias 7 \
  --turma winter-2027 --turma fall-2026 --saida "$pasta/coleta.json"
```

A seção `leitura` resume o volume bruto, a triagem, as chaves distintas e os perfis. O arquivo lista o corte UTC, as origens, a posição na lista, a data publicada quando conhecida e os sinais disponíveis por item. `--fonte hn --fonte lob` reduz a busca. A saída deve ser nova. O código 2 com arquivo gerado indica coleta parcial. Examine `erro`, `indireto` e `falha_direta`. O histórico dos portais pode ser menor que a janela e o GitHub usa períodos próprios. Complete a rodada no navegador ou pela busca pública quando preciso.

- **Grok e X.** Peça explicitamente pesquisa pública com data, fuso, permalinks e atribuição. Use a integração disponível ou o CLI instalado e autenticado, em diretório vazio. Confira `grok --help`. Nesta instalação, `grok --no-memory --no-subagents --no-plan --permission-mode dontAsk --tools web_search,web_fetch -p "..."` permite a consulta textual sem acesso aos arquivos do projeto. Verifique na resposta se houve pesquisa no X. Não presuma isso pelo nome do serviço. Se preciso, separe o último dia dos anteriores. Abra links públicos, confronte com o site oficial ou uma apuração independente e indique o que foi relatado apenas pelo Grok. Se não houver acesso, documente a lacuna e prossiga com fontes verificáveis. Não envie mensagens ou publique no X.
- **Pergunta inicial para o Grok.** “Search public X posts from [start] through [cutoff UTC] for concrete developments in civilian spaceflight, avionics, hardware and software design, Chinese tech, AI models, consumer devices, robotics, startups, IPOs and open source. Include English and native-language queries. For each lead give a date, direct x.com/author/status/id URL, who is making the claim, what is disputed, and an independent reply if found. Separate vendor posts, reporting and rumors. State if live X is unavailable. Do not invent metrics or include exploit instructions.” Em seguida use termos da dúvida específica, por exemplo `芯片`, `开源模型` e `商业航天`.
- **Comunidades.** [Hacker News](https://news.ycombinator.com/), [Show HN](https://news.ycombinator.com/show) e [Lobsters](https://lobste.rs/) servem para descobrir demonstrações e dúvidas. Abra o link original e a discussão. As duas primeiras páginas de HN podem repetir entradas de Show HN. Não some placares de plataformas distintas. Pontos e comentários variam durante a coleta.
- **YC.** Cruze [Launches](https://www.ycombinator.com/launches) e [diretório](https://www.ycombinator.com/companies). O [índice comunitário YC-OSS](https://github.com/yc-oss/api) ajuda a localizar turmas, inclusive antes do início oficial. Confirme a ficha `ycombinator.com/companies/<slug>` e o produto da empresa. Uma turma anunciada, uma nova empresa, uma rodada de capital e o lançamento de uma funcionalidade são eventos diferentes. `launched_at` do índice não data uma captação.
- **GitHub.** Compare [dia](https://github.com/trending?since=daily), [semana](https://github.com/trending?since=weekly), [Rust](https://github.com/trending/rust?since=weekly) e [Go](https://github.com/trending/go?since=weekly). Guarde data, período e estrelas ganhas quando visíveis. Confira README, licença, atividade, limitações e compatibilidade de cada projeto. Diferencie demonstração do autor de teste próprio. Evite executar projetos desconhecidos na máquina do criador.
- **Imprensa.** A tabela `FONTES` no coletor contém os endereços XML de Ars Technica, The Wall Street Journal, WIRED, The Verge e Fortune e as seções adicionais. Verifique o elemento RSS `item` ou Atom `entry` e a data. A alternativa à Fortune é o XML do Google Notícias filtrado para a publicação, limitado à última semana. Marque-o como indireto e busque o título no site da publicação. Se a matéria for fechada, use apenas os metadados públicos e confirme por outra via.
- **Checagem.** Leia as especificações, o comunicado ou o trabalho original, depois procure contrapontos. Para uma oferta pública use [SEC EDGAR](https://www.sec.gov/edgar/search/), a bolsa e o emissor. Distinga registro, preço da oferta, início de negociação e fechamento. Não dê recomendação financeira. Em segurança, trate impacto confirmado, resposta, proteção e incerteza, sem instruções de ataque. Em aviação recorra à autoridade e separe projeto de lei, regra em vigor e produto anunciado. Para lançamentos espaciais revise a janela e o resultado com o operador. Evite alegar certificação sem fonte.

## Organização

Agrupe primeiro por URL ou título normalizado, depois pelo fato e pela pergunta. Dois posts que repetem o mesmo comunicado indicam circulação. A verificação técnica ainda precisa de evidência. Exclua eventos posteriores ao corte e datas ambíguas do placar de recência. Preserve a data da atualização, a URL pública direta e o número observado sem parâmetros privados ou conteúdo integral de terceiros.

<a id="prioridade"></a>
## Prioridade

Use a régua como julgamento editorial ajustável. Avalie cada dimensão de 0 a 5. As colunas permanecem na mesma ordem durante toda a comparação.

| Dimensão | Peso | 5 pontos | 3 pontos | 1 ponto |
|---|---:|---|---|---|
| Momento | 5 | Evento atual com discussão forte ou janela imediata | Sinal específico recente em uma fonte | Apenas catálogo ou notícia antiga |
| Demonstração | 5 | Uma ação revela a resposta sem áudio | Precisa de diagrama ou comparação narrada | Quase tudo depende de texto |
| Interesse | 4 | Consequência reconhecível por público amplo | Dúvida de um nicho bem definido | Contexto extenso antes da pergunta |
| Evidência | 4 | Base primária que sustenta o recorte e possibilidade de conferência | Alegação atribuída ou relato parcial | Rumor sem confirmação |
| Produção | 2 | Dá para mostrar com recursos já disponíveis | Exige tomada ou modelo específico | Depende de acesso, liberação ou dados ausentes |

Zero representa ausência do critério. Interpole 2 e 4. Some cada nota multiplicada pelo seu peso. S a partir de 90, A de 80, B de 70, C de 60 e D abaixo disso. Para o enquadramento proposto, evidência abaixo de 3 limita a nota a 59. Em empate, compare momento, demonstração, evidência, interesse e produção. Persistindo o empate, preserve a ordem de curadoria. A nota organiza a fila, sem prever visualizações. Registre a próxima verificação se a decisão depender de um fato que possa mudar.

<a id="edicao"></a>
## Edição de uma rodada

Para o HTIS, guarde cada rodada com o dia do corte UTC em `channels/hightechinseconds/pautas/AAAA-MM-DD.json`. Use a [primeira edição](../../../../channels/hightechinseconds/pautas/2026-12-16.json) como exemplo de estrutura. O JSON bruto da busca permanece temporário e não é a lista editorial.

1. Copie `inicio`, `corte` e os quatro totais de `leitura`. Acrescente o número de consultas e links distintos do Grok, os limites da apuração e o horário brasileiro. Separe os posts recebidos dos que entraram nas fichas. Use zero e explique se o Grok não respondeu.
2. Em `fontes`, use `id`, `nome`, `url` de origem, `lidos` e `usados` (quantidade de itens retidos). Preserve `alternativa`, `indireto` e `falha_direta` quando existirem. Registre lacunas nas notas, sem fingir cobertura.
3. Em `pautas`, atribua um `id` estável e registre `nome`, `nomeBreve` para a grade, `area`, `formato` (Short para curto ou YouTube para longo), `segundos` inteiros, `porQueFormato` com a justificativa do recorte, `prazo`, `notas` na ordem da tabela, `gancho`, `alternativa`, `sinal`, `abertura`, `explicacao`, `cuidado` e `fontes`. Inclua ao menos dois links distintos, uma base factual fora do X e marque os posts como `"origem": "Grok / X"`. O campo `motivo` explica escolhas editoriais. Omita `ensaio` para assuntos sem uma ilustração própria.
4. Quando o tema também render outro vídeo, adicione `outroFormato` com `segundos`, `gancho` em inglês e `recorte`. O formato é o oposto do principal. Em `planoLongo`, use `titulo` e `capa` em inglês e `capitulos` em ordem, cada qual com `segundos` e `acao`. O [gerador da semana](../../../../channels/hightechinseconds/pautas/semana.mjs) soma os tempos e calcula os intervalos.
5. Em rodadas completas, use `semana.inicio` em AAAA-MM-DD e `semana.dias` com sete entradas. Em cada uma, `curtos` contém dois ids e `longo` é um id opcional. Consulte `publishingGoals` no perfil. Deixe `null` em uma vaga curta aberta. Distribua os três longos, apresente o `criterio` da ordem e a `contingencia` em caso de mudança. Em `reservas`, indique ids para `curto` e `longo` se houver. Use pautas distintas e com evidência suficiente. Volte às fontes se faltar material. Preserve vagas em aberto se a busca continuar inconclusiva. Confira a [primeira grade](../../../../channels/hightechinseconds/pautas/2026-12-16.md#semana).
6. Em `agenda`, associe `pauta` ao id, indique `acao` e `texto`. Ela pode antecipar uma notícia com prazo. O cálculo das notas e a seleção das vozes ficam no [gerador](../../../../channels/hightechinseconds/pautas/montar.mjs). Gere o painel com a data da nova rodada e confira o resultado apresentado, inclusive fontes, prazos e filtros.

No HTIS, consulte o histórico local com `node channels/hightechinseconds/pautas/montar.mjs --historico`. Ele reúne os episódios montados, os vídeos marcados como produzidos e as favoritas. As duas marcações são independentes. Não copie as preferências pessoais para a edição pública. Verifique também os projetos anteriores ao canal. Se a pergunta já foi respondida, troque a pauta. Um novo recorte sobre o mesmo objeto deve resolver outra dúvida. Use o mesmo `id` entre edições para o mesmo recorte e reserve identificadores novos para perguntas realmente distintas.

Para cada pesquisa do HTIS, escreva o JSON editorial completo em uma pasta temporária. Em uma segunda busca no mesmo dia UTC, use como base a edição já existente. Acrescente as novas pautas, remova duplicatas por assunto, mantenha os identificadores e formatos das que já estavam lá e informe o novo corte. Preserve os espaços escolhidos na grade. Se a pesquisa for um complemento, registre o escopo de cada coleta nas notas para distinguir as métricas. Não use os resultados brutos do coletor como edição.

Assim que concluir a curadoria, incorpore a pesquisa ao painel por conta própria. A variável `edicao` representa o caminho do JSON editorial temporário.

```sh
node channels/hightechinseconds/pautas/montar.mjs --atualizar "$edicao"
make check-pautas
```

O comando valida os dados, gera o HTML em `local/channels/hightechinseconds/pautas/` e o guia Markdown e grava o JSON datado por último. Confira a [tier list](http://127.0.0.1:4317/painel) e o [plano semanal](http://127.0.0.1:4317/painel#semana) no Studio. Aproveite o servidor ativo ou use `make serve` quando necessário. Compare a data, o corte e os totais com a edição que acabou de montar. Entregue os atalhos ao criador. Ele também pode usar `make painel` para abrir a lista a qualquer momento.

A pesquisa continua sob demanda. A atualização do painel não publica conteúdo nas redes. As favoritas e os vídeos produzidos são compartilhados pelas edições no banco local do Studio. A grade personalizada fica no navegador por endereço e edição. Para consultar uma data anterior, selecione a edição no cabeçalho ou abra o HTML local daquela data. Em outro canal adapte o formato à audiência e guarde a lista na página correspondente.
