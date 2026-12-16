# Qual QR Code o celular ainda lê?

[Plano dos 24 cortes](plano.md) · [Capa](poster.jpg) · [Narração](narracao.txt) · [Legendas](legendas.srt) · [Descrição](descricao.txt) · [Experimento](experimento.py) · [Leituras do MP4](leituras.json)

ThreeDim Reels para [@observeacena](../../channels/observeacena/README.md) · episódio 015 · 16/12/2026. Adaptação da [pauta 01](../../channels/observeacena/tecnologia/pautas.md#p01). Duração de 39,33 s em 9:16. A versão de 34 s ficou guardada como [tratamento inicial](../../channels/observeacena/tecnologia/roteiros.md#p01).

## Duas perguntas e um som

Nos primeiros 2,5 s, escolha entre o canto vazio de A e o centro vazio de B. Logo depois da fala, ouve-se um guizo. A câmera do caixa pega o sumiço de uma peça, com o resto da ação fora do enquadramento. Aos 12,93 s, a imagem troca para B junto com a legenda da resposta. Entre a aposta e o final, a cor destaca os três alvos, as regiões de correção e os bits da mensagem.

Ao ler o nome da página, o público ouve de novo o guizo. A câmera volta ao instante da primeira pista e abre o quadro. A piada faz referência à foto e ao miado do [episódio 014](../014-hd-ssd/fontes.md). Quem chega agora também vê a prova do furto, a última peça e a pilha com as outras 65. A última patada manda um quadradinho em direção à lente.

A loja, o horário da câmera e o gato são ficção. O som da leitura, o telefone e o relevo dos dados são recursos didáticos. A leitura ocorreu por software, fora da animação. O patrocínio está desativado. A superfície neutra `Patrocinio` no suporte do balcão é substituível e fica fora da margem dos códigos. Não houve publicação.

A hipótese de retenção é que a segunda pergunta ajude a segurar quem já acertou o código. Se houver publicação, comparar o percentual ainda presente na resposta de B, na saída do texto e no flagrante. Separar conclusões de vídeo, repetições e tempo médio. Não há dados de audiência deste episódio.

## O que foi medido

Fontes consultadas em 16/12/2026. [DENSO WAVE sobre os três padrões](https://www.qrcode.com/en/about/featurePage/featurePage5.html) explica como a orientação pode ser reconhecida. O desenho menor perto do canto inferior direito tem outra função. A [descrição da correção de erros](https://www.qrcode.com/en/about/error_correction.html) trata de palavras de código e da redundância Reed–Solomon. Não se pode prometer leitura a partir de um percentual fixo da área coberta.

- O [mosaico original](matriz.json) contém exatamente o texto `@observeacena`. São 13 bytes ASCII em modo byte, versão 5, nível H, máscara 2 e 37 × 37 módulos. Há margem clara de pelo menos quatro módulos. A origem das coordenadas é o canto superior esquerdo do símbolo, começando em zero. O texto não aciona pagamento ou redirecionamento.
- As duas remoções cobrem 7 × 7 posições. A remove os pretos das linhas e colunas 0 a 6. B remove os pretos de 15 a 21. Cada área tinha 33 pretos e 16 brancos. No A, desaparece um padrão inteiro de localização. Os leitores usados não devolveram texto. O ensaio mede a saída de cada leitor, sem inferir em qual etapa interna ele parou.
- Na [tabela da versão 5-H](https://www.thonky.com/qr-code-tutorial/error-correction-table), os quatro blocos têm 11, 11, 12 e 12 bytes de dados. Cada um acrescenta 22 bytes de correção. A ordem é a de [entrelaçamento dos blocos](https://www.thonky.com/qr-code-tutorial/structure-final-message). A grade foi gerada por `qrcode` e conferida módulo a módulo com uma [segunda implementação](https://www.nayuki.io/page/qr-code-generator-library).
- Para mapear a cor, o teste inverte um bit por vez depois da formação dos blocos e mantém a máscara fixa. As 33 mudanças em B afetaram os bytes 55, 56, 57, 64, 65, 73, 74, 82, 83 e 84 do fluxo, numerado a partir de zero. Todos pertencem à faixa de correção que começa no 46. A reconstrução independente com `reedsolo` corrigiu esses dez bytes e conferiu o texto. O dourado acompanha os 104 bits dos 13 caracteres. O verde acompanha a redundância. Outra mensagem, máscara, versão ou posição pode produzir outro resultado.
- O ensaio do [MP4](leituras.json) usa o quadro inteiro, sem recorte, com ZXing-C++ e OpenCV. Os intervalos têm fim exclusivo. Os 30 quadros de A, de 358 a 387, e os 57 de B, de 388 a 444, foram testados em 1080 × 1920, 720 × 1280 e 540 × 960. As versões menores são reduções da luminância já comprimida. É uma prova digital e não certifica a câmera de cada telefone nem a recompressão do Instagram.

## Modelos e som

O [registro de versões](modelos.json) liga cada arquivo ao SHA-256, origem e direitos. Originais e cenas estão em `local/015-qr-code/`. A câmera do vídeo, a sombra e a cor são dirigidas em [Three.js](film.mjs). A [fonte do Blender](../../library/objects/qr_code.py) cria `Bancada.blend`, os componentes móveis em `Bancada.glb` e o mostruário de comparação em `Mostruario.glb`. A [montagem](palco.mjs) instancia a peça chanfrada em cada posição preta, sem construir malhas novas no player. Os textos e contornos acompanham a projeção dos pontos da grade.

O mercado e o caixa são os [originais do 004](../004-codigo-de-barras/modelos.json), obtidos da ThreeDim Library. O telefone é `Fone.glb` do [013](../013-amigo-secreto/fontes.md), com nova textura no visor. O [gato de Vuena](https://vuena.itch.io/blocky-pets-free) veio do visualizador público da amostra gratuita anunciada como v4.0.1, com licença CC0. Conservar o GLB original. Só a malha detalhada fica visível. A [atuação](mascote.mjs) combina os clipes `idle`, `idle_alt` e `call` com pose da pata, cabeça, orelha, rabo, coleira e guizo. O [rascunho do Studio](estudio.mjs) mostra os modelos em escala de exposição durante 6 s, separado do Reel.

Uma [tomada com tempos](https://elevenlabs.io/docs/api-reference/text-to-speech/convert-with-timestamps) de Pedro Alves em português brasileiro, [Eleven v4](https://elevenlabs.io/docs/changelog/2026/9/28), velocidade 1,04, estabilidade 0,50 e similaridade 0,80. A [preparação de pronúncia](leitura.mjs) preserva A e B nas legendas. [Quatro efeitos](sons.json) de `eleven_text_to_sound_v2` usam a [API de efeitos](https://elevenlabs.io/docs/api-reference/text-to-sound-effects/convert). O miado e o mergulho vieram das tomadas do 014. A música de cordas dedilhadas e marimba, os bipes e o desenho estéreo estão em [mixar.py](mixar.py).

| Tomada | Créditos informados pelo serviço |
|---|---:|
| Voz, 525 caracteres | 231 |
| Peças | 40 |
| Fita | 18 |
| Ambiente do mercado | 66 |
| Guizo | 20 |
| Total confirmado pela variação do consumo | 375 |

Plano Creator ativo na geração. Não houve repetição paga. Renderização, testes e remontagem são locais. O registro sem credenciais está em `tomada/custos.json`. Antes de uso comercial, conferir os [termos aplicáveis às mídias e à voz](https://elevenlabs.io/docs/help-center/legal/can-i-publish-the-content-i-generate-on-the-platform).

<a id="reuso"></a>
## Reuso do cenário

Os arquivos do 004 foram lidos da coluna de GLB da biblioteca SQLite em modo somente leitura e conferidos pelos hashes do episódio de origem. O caixa tem 16 malhas e 61 instâncias, com 23.329 triângulos nas instâncias. O mercado tem 13 malhas e 143 instâncias, com 42.036 triângulos. Nenhuma das 29 malhas precisou ser redesenhada. O novo tapete, a posição das estantes, a luz e o enquadramento pertencem a este episódio.

Para medir apenas a preparação, fiz três execuções por caminho no Mac M4, sem renderização. Na cópia temporária de [checkout_blender.py](../../library/objects/checkout_blender.py), mantive apenas as chamadas de construção do caixa e do mercado, a deduplicação, a escala, os modificadores e a exportação. Cada execução abriu um processo do Blender 5.3.1 com seis threads. A contagem de malhas, instâncias e triângulos coincidiu com os originais. A exportação nova teve bytes diferentes. Para o caminho de reuso, cada execução abriu o SQLite no processo Python, leu os dois GLBs, conferiu o SHA-256 e escreveu ambos em disco. Os hashes coincidiram com os do 004.

| Preparo dos dois GLBs | 1ª (s) | 2ª (s) | 3ª (s) | Mediana (s) |
|---|---:|---:|---:|---:|
| Reconstrução pelo script | 2,80970 | 1,83137 | 1,71044 | 1,83137 |
| Cópia da biblioteca com verificação | 0,01140 | 0,00230 | 0,00229 | 0,00230 |

A diferença de 1,83 s entre medianas inclui iniciar o Blender. O cache de arquivos do sistema operacional ficou livre. O tempo de criação artística dos modelos originais não foi cronometrado.

## Como reproduzir

A partir da raiz, usar Node 26, Three.js r187, Chromium com Metal, FFmpeg e FFprobe. No Python 3.12, instalar as [versões do teste](leituras.json) em um ambiente isolado. Os comandos abaixo usam as tomadas e os originais locais já registrados.

```sh
python3 episodes/015-qr-code/experimento.py
node episodes/015-qr-code/montar.mjs
python3 episodes/015-qr-code/mixar.py
node episodes/015-qr-code/render.mjs
node episodes/015-qr-code/revisao.mjs
python3 episodes/015-qr-code/experimento.py --video exports/015-qr-code/reel.mp4
node .agents/skills/threedim-reels/scripts/revisar.mjs 015-qr-code --sem-patrocinio
```

O renderizador usa o Python do ambiente ativo ou o executável indicado em `QR_PYTHON`. Com uma pasta temporária e `amostras` após `render.mjs`, grava início, meio e fim de cada plano para inspeção. Na montagem completa, só troca a entrega depois de validar formato, decodificação e prova de leitura. A revisão em `local/015-qr-code/revisao.html` permite saltar entre os planos e alternar mixagem, voz, efeitos e trilha.

Para reconstruir as peças, passe `-b -t 6 --factory-startup --python-exit-code 1 -P library/objects/qr_code.py -- <pasta-temporária> episodes/015-qr-code/matriz.json` ao Blender 5.3.1 com Arial Black instalado. Compare a origem e as versões antes de usar [registrar.py](registrar.py) para aceitar uma troca. Se o conteúdo mudar, recrie a matriz com `--gerar`, refaça o mostruário estático e repita os testes. A simples alteração da legenda ou da capa não exige nova locução.

## Validação da entrega

- O [plano](plano.md) soma 1.180 quadros a 30 fps. Foram conferidas as 72 amostras de início, meio e fim dos 24 planos em 9:16. O MP4 usa H.264, 1080 × 1920, BT.709 e AAC estéreo a 48 kHz. As 20 legendas do SRT reproduzem o texto da narração. Na abertura, no desafio e na leitura do perfil, a própria arte em tela faz a função da legenda.
- Os dois leitores passaram por 522 verificações da imagem final, considerando 87 quadros, três resoluções e dois programas. A leitura positiva em B foi integral. Em uma prova adicional, o intervalo dos dois closes voltou a ser codificado em memória com libx264, preset fast, GOP de 30 quadros, 720 × 1280 a 2 Mbit/s e 540 × 960 a 1 Mbit/s. Nos dois casos, ambos os leitores repetiram o resultado. O teste local não cobre a publicação no Instagram ou a leitura em telefone físico.
- O áudio entregue mede −16,36 LUFS integrados e −3,83 dBTP. A correlação entre a soma PCM e o AAC decodificado em mono indicou defasagem de zero amostras em três janelas, do início até 11 s, de 11 até 26 s e de 26 s até o final. O miado responde na pausa entre a descoberta e o convite.
- No Mac com Apple M4, Three.js r187, Node 26.15.0, Chromium 151.0.7922.34 com Metal e FFmpeg 9.1, a última execução sem cache de imagem levou 0,51 s para abrir a cena, 80,13 s para capturar e codificar e 29,07 s para validar e trocar a entrega. A execução seguinte reutilizou o arquivo pela assinatura. A comparação com o FFprobe usa microssegundos e confere a quantidade inteira de quadros. A extração dos closes reinicia os tempos para evitar duplicação do primeiro quadro.
- A fonte abriu no Blender com 103 objetos. Uma reexportação de controle gerou o mesmo mostruário. Em `Bancada.glb`, os quatro componentes esféricos variaram nos índices de triangulação. Posições, atributos, contagens e materiais coincidiram. O registro e a entrega usam os originais preservados.
- No ThreeDim Studio, a proposta de 6 s foi revista nos quadros 0, 89 e 179 antes de salvar a revisão 1. A galeria identificou a entrega com áudio. O player de revisão foi testado no Chromium em larguras de 320, 390, 1024 e 1440 pixels, com seleção dos 24 planos e das quatro opções de escuta. Passaram o `make check` com 59 testes e a revisão sem patrocinador.
