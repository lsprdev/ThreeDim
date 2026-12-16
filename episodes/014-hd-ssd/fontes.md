# HD ou SSD? A viagem de um byte

[@observeacena](../../channels/observeacena/README.md) · [Plano dos 58 cortes](plano.md) · [Locução](narracao.txt) · [Legendas](legendas.srt) · [Capa](poster.jpg) · [Descrição](descricao.txt)

Piloto de tecnologia de 15/12/2026, horário de São Paulo. Esta experiência usa o limite de três minutos solicitado pelo autor. O alvo de 30 a 40 segundos dos outros Reels continua válido para a página. Duração de 2min28,9s com a chamada final. Sem campanha. A peça neutra `Superficie` da placa histórica permanece separada para uma eventual inserção.

## O que o vídeo demonstra

A cena acompanha um dos bytes de uma foto PGM. O arquivo em `local/014-hd-ssd/misterio.pgm` tem 1.200 × 800 amostras de um byte cada e 16 bytes de cabeçalho. No sistema de coordenadas que começa no canto superior esquerdo em zero, o pixel (252, 207) ocupa a posição 16 + 207 × 1.200 + 252 = 248.668. O byte contém 11010110 em binário. A soma 128 + 64 + 16 + 4 + 2 dá 214. O [registro de versões](modelos.json) e o [player do episódio](film.mjs) verificam o conteúdo. A regra de um byte por pixel vale para este [PGM binário com máximo 255](https://netpbm.sourceforge.net/doc/pgm.html). A conversão de JPEG para PGM permite ler o tom de cinza diretamente no arquivo.

As duas leituras são simulações do mesmo pedido com dados fora do cache. Uma unidade real recebe pedidos de blocos. O sistema de arquivos, os controladores, os códigos de correção, a organização física e as leituras de páginas ficam resumidos. As cores localizam o byte no fluxo lógico. Os oito bits podem ter uma representação física diferente. O som da sequência associa 1 a 659,255 Hz e 0 a 440 Hz. A foto não emite som. Os pulsos eletrônicos e o traçado magnético servem de legenda visual e sonora do processo.

O ganho mostrado é em acessos espalhados. Tempo para abrir um programa também depende de cache, processador e demais tarefas. Nenhum aparelho físico foi cronometrado. Os instantes do vídeo não medem o desempenho relativo dos produtos.

## Apuração

Consulta em 15/12/2026. As fotos de produtos serviram para orientar a modelagem. Todas as malhas foram desenhadas para o ThreeDim no Blender.

| Trecho | Fonte e decisão editorial |
|---|---|
| 00:00–00:19 | A [IBM](https://www.ibm.com/docs/en/aix/7.1.0?topic=performance-hardware-hierarchy) explica as esperas de busca e rotação. O ruído de acesso é uma recriação de um disco em atividade. O SSD não possui motor ou cabeça móvel. Um computador com SSD ainda pode emitir ruídos de outras peças. |
| 00:19–00:36 | A [história da IBM](https://www.ibm.com/history/ramac) descreve o trabalho da equipe de Reynold Johnson em San José, os discos revestidos e o braço sem contato. O [Computer History Museum](https://www.computerhistory.org/storageengine/first-commercial-hard-disk-drive-shipped/) documenta em 1956 a unidade IBM 350 do sistema 305 RAMAC. A máquina de produção tinha 50 discos de 24 polegadas, cerca de 61 cm de diâmetro. A IBM descreve também uma fase com 16 pratos. As fontes diferem na conversão de caracteres para bytes. O filme usa a contagem de pratos do produto comercial e omite equivalências de capacidade. |
| 00:36–01:10 | A [tabela do manual Seagate, revisão AA](https://www.seagate.com/www-content/product-content/barracuda-fam/desktop-hdd/barracuda-7200-14/en-us/docs/100686584aa.pdf#page=9) identifica o ST1000DM003 de um prato, duas cabeças, 7.200 rpm. A frequência de rotação é 7.200 ÷ 60 = 120 Hz. Uma volta demora 1.000 ÷ 120 ≈ 8,33 ms. Uma chegada ao acaso pode esperar de quase zero a quase uma volta, com média de 4,17 ms. O caso em que o setor acabou de passar é intencional. A [desmontagem](https://www.youtube.com/watch?v=gaikUzMRtcc) e o [registro da carcaça e do verso](https://www.hddheadtools.com/st1000dm003-head-swap-video-guide/) orientaram a distribuição visual. |
| 01:10–01:32 | O [Computer History Museum](https://www.computerhistory.org/storageengine/solid-state-drive-module-demonstrated/) distingue os SSDs com RAM, como o StorageTek 4305 de 1978 com suporte de bateria e disco, do protótipo de memória flash da SunDisk para a IBM em 1991. O filme mantém a grafia histórica. A [cronologia da Kioxia](https://www.kioxia.com/en-jp/rd/technology/history.html) e o [depoimento de Fujio Masuoka](https://archive.computerhistory.org/resources/access/text/2013/01/102746492-05-01-acc.pdf#page=14) situam a NAND da Toshiba em 1987. Atribuir todo o SSD a um único inventor ou chamar o protótipo de 1991 de primeiro SSD apagaria as etapas anteriores. |
| 01:32–01:42 | A [ficha Samsung](https://image.semiconductor.samsung.com/resources/data-sheet/Samsung-NVMe-SSD-980-PRO-Data-Sheet_Rev.2.1.pdf#page=3) identifica o 980 PRO M.2 2280, NVMe sobre PCIe e flash de três bits. A [desmontagem da TechInsights](https://www.techinsights.com/ja/node/33446) identifica o MZ-V8P1T0 com controlador Elpis S4LV003, 1 GB de DRAM e dois encapsulamentos de 512 GB. A [foto da placa sem etiqueta](https://www.techpowerup.com/ssd-specs/samsung-980-pro-1-tb.d47) e a [análise do Tom’s Hardware](https://www.tomshardware.com/reviews/samsung-980-pro-m-2-nvme-ssd-review) orientaram posição, tamanho do controlador e distribuição dos chips. |
| 01:42–02:09 | A [Samsung](https://semiconductor.samsung.com/news-events/tech-blog/a-brief-history-of-data-placement-technologies/) descreve endereços lógicos e páginas. O [estudo da ETH Zürich e colaboradores](https://people.inf.ethz.ch/omutlu/pub/Reducing-SSD-Read-Latency-by-Optimizing-Read-Retry_asplos21.pdf#page=3) explica canal, carga retida, limiar e corrente. [A Samsung descreve os oito estados por célula](https://image-us.samsung.com/SamsungUS/b2b/resource/2015/11/25/WHP-SSD-MLCvsTLC-OCT15J_1.pdf#page=3) em TLC. A tabela de combinações mostra a contagem 2³, sem afirmar a ordem usada pelo fabricante para codificar os estados. [FAST 2024](https://www.usenix.org/system/files/fast24_slides-jun.pdf#page=19) descreve o paralelismo entre matrizes. |
| 02:09–02:29 | A [foto de Tunahan Kuzgun](https://unsplash.com/photos/close-up-of-a-tabby-cat-with-its-tongue-out-NbrmKH6kYC4) foi obtida sob a [licença Unsplash](https://unsplash.com/license). A revelação usa a versão monocromática criada com FFmpeg. A piada dos 70 anos conta de 1956 até 2026. |

## Fidelidade física

O catálogo local e os resultados disponíveis de modelos prontos não ofereceram os dois aparelhos abertos com essas revisões identificadas e articulações verificadas. O [gerador do acervo](../../library/objects/armazenamento.py) guarda a construção em milímetros e exporta metros. A fonte editável em `local/014-hd-ssd/Armazenamento.blend` contém coleções para HD, SSD, história e detalhes. Ative uma coleção de cada vez. A cópia do Studio mostra o HD aberto e preserva a tampa no GLB de produção.

| Modelo | Medidas e partes verificadas | Aproximações |
|---|---|---|
| Seagate | Largura de 101,6 mm, comprimento de até 146,99 mm e altura máxima de 19,98 mm da variante de um prato. Dois leitores em faces opostas, acionamento por bobina, ímã, rampa, cabo flexível e conectores SATA. | Raio do prato, relevo, folgas, circuito inferior, etiqueta, posição dos parafusos e pontos de fixação reconstruídos por proporção. A abertura é virtual. A folga entre a cabeça e o disco está exagerada e a rotação foi desacelerada para leitura em 30 fps. |
| Samsung | Placa nominal 22 × 80 mm sem dissipador, chave M, contatos, controlador de 16,5 × 16,5 mm, DRAM, dois encapsulamentos NAND e componentes de alimentação. | O desenho dos passivos e do cobre é uma aproximação. Nem as trilhas internas nem a matriz microscópica foram obtidas do projeto de fabricação. As cenas ampliadas ilustram o princípio de leitura e não contam as camadas reais. |
| História e sinais | IBM 350, fita, protótipo de RAM com bateria, NAND plana, controlador e memória flash, cortes de célula, feixes e peças do byte. | Maquetes e diagramas de funcionamento. As escalas relativas variam para mostrar as partes pequenas. A configuração de 1991 representa a combinação funcional de componentes. |

Não houve acesso ao CAD de fabricação, a tomografia ou a medições internas das duas unidades. A reconstrução não tem precisão de réplica industrial. As formas históricas, a curva de sinal e o caminho visual dos pulsos são explicativos.

## Locução, efeitos e créditos

Uma tomada em português brasileiro, Pedro Alves, modelo `eleven_v4` com idioma pt, velocidade 1,04, estabilidade 0,5 e similaridade 0,8. A [preparação fonética](leitura.mjs) separa voz e grafia. Foram usados a [síntese com tempos](https://elevenlabs.io/docs/api-reference/text-to-speech/convert-with-timestamps) e os [efeitos com duração e repetição controladas](https://elevenlabs.io/docs/api-reference/text-to-sound-effects/convert). O resultado bruto está em `tomada/` no Mac. A conta Creator estava ativa. A [orientação de licença do ElevenLabs](https://elevenlabs.io/docs/help-center/legal/can-i-publish-the-content-i-generate-on-the-platform) exclui recursos beta do uso comercial automático. Antes de publicar comercialmente, rever o estado dos modelos e a licença vigente para a campanha.

| Tomada | Duração bruta | Créditos registrados |
|---|---:|---:|
| Pedro Alves | 144,4 s | 972 |
| Giro contínuo | 6 s | 66 |
| Busca mecânica | 4 s | 44 |
| Partida | 3,5 s | 38 |
| Arquivo histórico | 5 s | 55 |
| Trava | 1,3 s | 14 |
| Mergulho | 2,5 s | 28 |
| Gato | 1,6 s | 18 |
| **Total** | | **1.235** |

A previsão conservadora foi de 3.166 créditos. As respostas registraram 972 pela voz e 263 pelos efeitos. O contador da conta atualizou com atraso e confirmou o total. Nenhuma repetição paga. Ajuste local do miado e retirada do clique sobre o início da frase final, com custo de zero créditos. As notas do byte, os sinais, as transições e a base harmônica são síntese local. Os [pedidos de som](sons.json) e a [mixagem](mixar.py) registram as escolhas de edição. Os arquivos `locucao.wav`, `efeitos.wav` e `soma.wav` em `local/014-hd-ssd/` mantêm as camadas para revisão.

## Reproduzir e conferir

Na máquina de produção, abra `local/014-hd-ssd/revisao.html` no navegador. Use os capítulos, a lista de planos ou os botões de avanço. Selecione Mixagem, Só voz ou Só efeitos. O [gerador da revisão](revisao.mjs) lê a [montagem](edicao.json) e usa o mesmo MP4 da pasta de entregas. As duas faixas isoladas são WAVs de trabalho. O arquivo de entrega é `exports/014-hd-ssd/reel.mp4`.

A reprodução requer os arquivos privados já presentes no Mac. Na raiz, para reconstruir depois de uma alteração, use os comandos abaixo conforme a camada afetada. Os scripts não disparam síntese paga. Se o objetivo for rever o episódio original, basta abrir o vídeo.

```sh
node episodes/014-hd-ssd/montar.mjs
uv run --offline --no-project --python 3.13 --with numpy python episodes/014-hd-ssd/mixar.py
python3 episodes/014-hd-ssd/registrar.py
node episodes/014-hd-ssd/render.mjs
node episodes/014-hd-ssd/revisao.mjs
node .agents/skills/threedim-reels/scripts/revisar.mjs 014-hd-ssd --sem-patrocinio
```

Para rever as malhas, abra a fonte do Blender. Para regenerar do zero, execute o Blender em segundo plano com `--factory-startup --python-exit-code 1 -P library/objects/armazenamento.py -- <pasta-temporaria>`. Compare antes de substituir uma versão. O comando de registro atualiza os hashes dos originais conferidos. O [adaptador de cena](estudio.mjs) cadastra os dois itens para revisão, reaproveitando os idênticos. O rascunho do Studio tem uma câmera de seis segundos. A entrega usa [animação em Three.js](film.mjs), [luzes](luz.mjs), [arte](arte.mjs) e [direção de cada plano](direcao.mjs).

No Mac M4, Blender 5.3.1, Node 26.15.0, Three.js r187, Chromium 151.0.7922.34 com Metal e FFmpeg 9.1. Sem cache de imagem, a preparação levou 0,62 s, a captura com codificação levou 119,93 s e a validação e a troca inicial levaram 25,02 s. A remontagem de áudio com verificação levou 26,99 s e preservou o SHA-256 do fluxo H.264. O teste de reuso aceitou a entrega atual. Vídeo vertical em 1080 × 1920, 4.467 quadros a 30 fps e 148,9 s. AAC estéreo a 48 kHz. Medição em −16,5 LUFS, faixa de 3,0 LU e pico verdadeiro de −2,3 dBTP.

Revisados início, meio e fim dos 58 planos, 66 legendas, contraste da trilha, contador, reflexo do olho e pausa do SSD. A nova mixagem foi transcrita com Whisper local. O fluxo AAC entregue tem o mesmo SHA-256 do ensaio corrigido. Player testado no Chromium com reprodução, pausa, cinco buscas, fim e reinício. Rascunho salvo pela revisão 0 depois de conferir os quadros 0, 90 e 179. Painel de revisão testado em 1280 × 810 e 390 × 844 com troca de faixas. Os 58 atalhos abriram os tempos previstos no MP4, com a indicação de câmera correspondente. Faltam escuta humana, tela física e desempenho no público. Nada publicado.

## Como avaliar o teste de nicho

Registrar a porcentagem que passa de 3 s, a que chega ao setor perdido por volta de 50 s, a que entra na NAND perto de 102 s e a que vê a foto em 140 s. Conferir se as quedas coincidem com a primeira pausa, a digressão histórica ou os termos técnicos. Comparar com o código de barras na mesma janela de distribuição, observando tempo médio e fração assistida em conjunto. Um único Reel de duração maior não isola o efeito do tema.
