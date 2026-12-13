# O garoto que hackeou a Rockstar usando uma TV de hotel

[Assistir ao filme](../../index.html) · [Ver os 52 planos](../../planos-filme.jpg) · [Ler a narração completa com tempos](../../filme.srt)

A reconstituição usa cenários originais e manequins genéricos. Os interiores, o trajeto pelo corredor, a máscara, a chuva, os gestos e a iluminação são escolhas de direção. A máscara não indica participação no Anonymous. A sequência dos dispositivos ilustra o relato do caso. As interfaces, a cidade e as imagens de teste foram criadas para o filme.

## Capítulos e referências

**00:00 · A abertura**  
Na Inglaterra, um adolescente de 17 anos estava em um hotel sob proteção policial. A [promotoria britânica](https://www.cps.gov.uk/london-south/news/lapsus-hacker-who-leaked-gta-vi-gameplay-videos-convicted) descreve o contexto. A [Sky News](https://news.sky.com/story/a-13615501) e o [Independent](https://www.the-independent.com/tech/gta-6-hack-tv-leaks-b2468325.html) descrevem os aparelhos e a apreensão do computador. A televisão dá título à história porque servia de tela.

**00:35 · Nove anos de espera**  
O [relatório da Take-Two](https://ir.take2games.com/static-files/99aa6172-76d8-4057-a14d-d17287e060f8#page=10) registra mais de 165 milhões de unidades de GTA V distribuídas até 2022. A [Rockstar](https://www.rockstargames.com/newswire/article/ak73k92o47ko75/grand-theft-auto-community-update/) confirmou o desenvolvimento do próximo jogo em fevereiro daquele ano. Os planos do estúdio ilustram o trabalho de animação.

**01:20 · A postagem**  
O [Guardian](https://www.theguardian.com/games/2022/sep/19/grand-theft-auto-6-leak-who-hacked-rockstar-and-what-was-stolen) reconstituiu a publicação no GTAForums em 18 de setembro de 2022 e descreveu o conjunto de vídeos. A [RTÉ](https://www.rte.ie/news/world/2022/0919/1324287-grand-theft-auto/) registrou a confirmação da empresa no dia seguinte.

**02:05 · Por trás do apelido**  
A [promotoria](https://www.cps.gov.uk/london-south/news/lapsus-hacker-who-leaked-gta-vi-gameplay-videos-convicted) descreve o grupo Lapsus$, os alvos e o prejuízo da Uber. O [Wall Street Journal, republicado pelo Mint](https://www.livemint.com/news/world/this-teenage-hacker-became-a-legend-attacking-companies-then-his-rivals-attacked-him-11728017277384.html), detalha as ameaças. O mapa é esquemático e marca a região de Bicester.

**02:50 · O quarto de hotel**  
A [cobertura do processo](https://maketecheasier.com/kurtaj-fire-stick-rockstar-hack-sentencing/) situa o hotel em Bicester. O [Guardian](https://www.theguardian.com/uk-news/2023/dec/21/british-teenager-behind-gta-6-hack-receives-indefinite-hospital-order) relata a exigência de contato em 24 horas e a ameaça de publicar o código-fonte.

**03:40 · O julgamento**  
A mesma [reportagem sobre a decisão de 2023](https://www.theguardian.com/uk-news/2023/dec/21/british-teenager-behind-gta-6-hack-receives-indefinite-hospital-order) registra a estimativa de recuperação apresentada pela Rockstar, o papel do júri e a ordem judicial de internação. Em 2023, o júri decidiu se os atos tinham ocorrido. A confissão veio em 2026.

**04:20 · Quatro anos depois**  
A [City of London Police](https://www.cityoflondon.police.uk/news/city-of-london/news/2026/november/man-who-committed-cyber-attacks-on-gaming-companies-and-telecoms-industry-sentenced?pubDate=20261125) registra a decisão de janeiro, a confissão em 16 de novembro e a pena inicial de sete anos, em 23 de novembro. A [Take-Two](https://ir.take2games.com/node/32701) registra o lançamento de GTA VI em 19 de novembro. Há relatos divergentes sobre a data de saída. Para o desfecho, adotamos a atualização da [equipe de defesa, Red Lion Chambers](https://redlionchambers.co.uk/trevor-archer-and-andrew-herd-secure-immediate-release-of-gta-6-hacker-arion-kurtaj/), publicada em 10 de dezembro. Segundo os advogados, em 4 de dezembro de 2026 o juiz reduziu a pena a seis anos, levando em conta o período de internação, e houve liberação imediata sob condições.

## Produção

Os [arquivos de produção da abertura](../notas.md) permitem reconstruir os primeiros 35 segundos. Os demais capítulos usam 42 planos animados em Three.js. As novas imagens 3D foram renderizadas a 24 quadros por segundo em 1152 × 648 ou 1280 × 720. A composição, a tipografia e as legendas estão em 1920 × 1080. A opção de voz do navegador depende das vozes instaladas no aparelho.

O [roteiro dos capítulos 2 a 7](roteiro.json) preserva as grafias de pronúncia. A tomada local do Pedro Alves (`pedro.mp3`) tem 228 segundos e foi gerada em português brasileiro pelo ElevenLabs. A montagem usa pausas entre frases e um pequeno ajuste de velocidade no capítulo do julgamento. Os tempos de legenda foram ajustados por frase. A trilha e os efeitos são sintetizados localmente.

Para refazer a edição neste Mac, execute `bash fazer.sh` nesta pasta. A operação substitui as três exportações completas e reutiliza os áudios gravados, sem chamadas ao ElevenLabs. Usa Node, Python 3, FFmpeg, clang, Swift e as bibliotecas ANGLE do Chromium do Playwright indicadas em `render.sh`. O script recria a abertura e os demais capítulos em arquivos temporários de `/private/tmp`. A montagem usa a biblioteca Three.js e a licença em `../vendor/`. Para alterar apenas as cartelas com os intermediários presentes, edite `arte.swift`, execute `bash pos.sh`, depois `python3 exportar.py`, `python3 conferir.py` e `bash compacto.sh`. Execute `node validar.cjs` para testar os tempos, os links e os controles com elementos simulados.
