# Como esse cartão acende sem bateria?

[Plano por tempo](plano.md) · [Narração](narracao.txt) · [Legenda](legendas.srt) · [Descrição](descricao.txt) · [Capa](poster.jpg) · [Acervo e direitos](modelos.json)

ThreeDim Reels para @observeacena. Pesquisa e produção em 16/12/2026. A pauta [pagamento por aproximação](../../channels/observeacena/tecnologia/pautas.md#p02) ganhou uma história sobre transporte e uma demonstração visual da alimentação do cartão.

## O que aconteceu

Fontes consultadas em 16/12/2026. Cada intervalo aponta para o trecho correspondente do filme.

| Trecho | Apuração e escolha de cena |
|---|---|
| 0–3 s e 34–39,63 s | A [IDEMIA apresentou em 2024 um cartão com painel OLED](https://www.idemia.com/news/announcing-new-idemia-starlight-payment-card-2024-06-07) que acende um padrão usando energia do campo do leitor. O desenho do trem é criação do episódio. A luz é uma característica adicional desse tipo de cartão. |
| 3–11,7 s | A [história da Octopus](https://www.octopus.com.hk/en/corporate/about-octopus/profile/overview/index.html) registra a escolha da tecnologia sem contato em 1993, a formação de uma empresa por cinco operadores de transporte em 1994 e o lançamento em setembro de 1997. Com um único cartão em diferentes meios de transporte, o passageiro podia dispensar a busca pelo troco exato. As moedas representam esse incômodo entre vários motivos da implantação. |
| 11,7–14,37 s | A [Sony documenta a adoção do FeliCa em Hong Kong](https://www.sony.co.jp/en/Products/felica/casestudy/article/octopus.html) e a ampliação para compras de pequeno valor a partir de 2000. O café é um exemplo encenado. A operadora descreve a mudança regulatória de abril daquele ano. |
| 14,37–20 s | [Sony e Philips anunciaram a cooperação em 5 de setembro de 2002](https://www.sony.com/en/SonyInfo/News/Press/200209/02-0905E/). Projetaram uma interface de curto alcance entre aparelhos com compatibilidade com os sistemas de cartão FeliCa e MIFARE. O ano na tela do celular se refere ao anúncio. A tela é uma ilustração de hoje. |
| 20–30,53 s | A [figura 1 da nota AN12549 da NXP](https://www.nxp.com/docs/en/application-note/AN12549.pdf#page=3) representa as duas bobinas. O leitor alimenta a sua antena com corrente alternada. A variação do fluxo magnético através da antena do cartão induz uma tensão. O circuito retifica essa tensão para alimentar o chip. A fala usa “gera eletricidade” como forma curta. A [NFC Forum](https://nfc-forum.org/learn/NFC-technology/) informa a frequência de 13,56 MHz. |
| 30,53–34,07 s | O cartão passivo varia a carga conectada à sua antena. O acoplamento permite ao leitor perceber essas variações e recuperar os dados. A [NXP descreve a modulação de carga](https://www.nxp.com/docs/en/application-note/AN13219.pdf#page=51) e a medição da resposta. A luz azul muda de intensidade em duplas para deixar a resposta visível. |
| 37,3–39,63 s | Ao afastar o cartão, a energia disponível cai até o painel apagar. O [fluxo de pagamento EMV](https://www.emvco.com/emv-technologies/emv-contactless-chip/) envolve troca de dados e validação da transação. No filme, “Lendo cartão…” e “Aprovado” são eventos distintos. O desfecho e o intervalo entre eles são fictícios. |

### Como separar as invenções

A [Sony situa o início do desenvolvimento do FeliCa em 1988](https://www.sony.com/en/SonyInfo/News/Press/200310/03-1027E/). O Octopus de 1997 é um exemplo de adoção de cartões sem contato anterior ao acordo do NFC. A cronologia retrata uma linhagem entre várias. O [Instituto Europeu de Patentes](https://www.epo.org/en/news-events/european-inventor-award/meet-the-finalists/franz-amtmann-et-al-and-philippe-maugars-et) credita o NFC a equipes de engenheiros, entre eles Franz Amtmann e Philippe Maugars. O filme usa os nomes das empresas no anúncio da época. A descrição amplia a história e a ligação entre os dois sistemas de cartões.

### Reconstruções

- A cabine branca com faixa vermelha segue a [referência fotográfica da frota anterior à modernização](https://www.checkerboardhill.com/2023/04/modernising-mtr-m-train-fleet/). A composição, a plataforma, a moeda, o passe laranja, o café e os valores nas telas são reconstituições livres. Os faróis ligam duas épocas. O bilhete de transporte é diferente do cartão de pagamento azul. Nenhuma fotografia de arquivo entrou no vídeo.
- As linhas em azul representam o campo. Pulsos dourados percorrem os fios. As frequências, a distância entre camadas, o tamanho dos componentes e os tempos são didáticos. A estampa luminosa, as trilhas e a microestrutura do chip não reproduzem uma placa comercial específica. Um cartão passivo comum pode funcionar sem acender.
- A história segue uma única pergunta. O primeiro brilho é a pista, a catraca explica o gesto e o café leva ao leitor. No retorno, a luz apaga com o afastamento. O convite para seguir aparece por escrito e a última palavra da voz permanece “apagou”. A eficácia desse desenho depende dos dados do público.

## Recursos e direitos

O [gerador do Blender](../../library/objects/aproximacao.py) cria dez conjuntos em coleções editáveis de `local/016-aproximacao/Aproximacao.blend`. A geometria nova veio do Blender 5.3.1. O [manifesto](modelos.json) registra SHA-256, gerador e contagens dos doze GLBs, com 703.330 triângulos somados nos arquivos. O café usa a versão 2 da caneca de **Turno da noite** da ThreeDim Library. O aparelho é o `Fone.glb` do episódio 013. [Pinturas das superfícies](estampas.mjs), [luz](luz.mjs), [animação do metrô](estacao.mjs) e [movimento das camadas](inducao.mjs) usam as malhas exportadas e o Three.js r187. O cobre traz uma coordenada do Blender que mede o caminho de uma ponta à outra.

A placa `Patrocinio` no balcão é uma superfície independente com acabamento neutro. Sem campanha, inserção ou publicação. A menção às empresas integra a pesquisa histórica. A descrição preserva a distinção entre a estampa e a aprovação.

Uma [tomada cronometrada](https://elevenlabs.io/docs/api-reference/text-to-speech/convert-with-timestamps) de Pedro Alves em português, modelo `eleven_v4`, velocidade 1,04, estabilidade 0,50 e similaridade 0,80. A [preparação](leitura.mjs) troca apenas as grafias de leitura de Octopus e NFC. Os [cinco pedidos de som](sons.json) usaram o [gerador de efeitos do ElevenLabs](https://elevenlabs.io/docs/api-reference/text-to-sound-effects/convert), influência 0,36, sem repetição em ciclo. Originais MP3 a 44,1 kHz e 192 kb/s.

| Tomada | Créditos contabilizados |
|---|---:|
| Locução | 242 |
| Estação | 66 |
| Moeda | 30 |
| Catraca | 20 |
| Café | 23 |
| Indução | 38 |
| Total | 419 |

Os seis registros em `tomada/custos.json` conferem com a diferença de consumo observada. Nenhuma nova tentativa paga. O [desenho de som](mixar.py) reaproveita `micro` e `trava` do 014 e `loja` do 015, sem nova cobrança. A trilha, a ressonância do túnel, o atrito das rodas, os pulsos eletrônicos e o bip final têm síntese local. O ruído do trem volta com o desenho. O pulso para ao apagar a luz. O bip coincide com o visor de aprovação. Plano Creator ativo na geração. Conferir os [termos de uso da voz e dos efeitos](https://elevenlabs.io/docs/help-center/legal/can-i-publish-the-content-i-generate-on-the-platform) no escopo de publicação pretendido.

## Reproduzir a montagem

Na raiz, conservar os originais de `tomada/`, os sons reaproveitados e os arquivos locais do manifesto. O render testa os hashes antes de começar. Nenhum dos comandos faz chamada de voz ou de efeitos. O Blender é necessário para alterar ou reconstruir a geometria. Os comandos de renderização substituem a entrega somente depois de validar o novo MP4.

```sh
E=episodes/016-aproximacao
L=local/016-aproximacao
node "$E/montar.mjs"
uv run --offline --no-project --python 3.12 --with numpy==2.5.5 --with scipy==1.18.1 "$E/mixar.py"
python3 "$E/registrar.py"
VER_HDR=1 node "$E/render.mjs"
node "$E/revisao.mjs"
node .agents/skills/threedim-reels/scripts/revisar.mjs 016-aproximacao --sem-patrocinio
```

Para refazer os dez GLBs originais do episódio, executar `blender -b -t 6 --factory-startup --python-exit-code 1 -P library/objects/aproximacao.py -- "$L"` antes do registro de versões. Preservar a caneca e o telefone. Para amostras, passar uma pasta temporária existente e `amostras` a `render.mjs`. Também aceita `todos` ou uma lista de quadros e nomes de planos. A [página de revisão](revisao.mjs) usa o próprio MP4 e as três faixas locais em PCM de 24 bits a 48 kHz.

O [preparo para o Studio](estudio.mjs) incorpora as texturas no cartão e no leitor aberto. Aceita uma pasta temporária como primeiro argumento para testar a importação. O [rascunho](estudio.json) é um estudo de câmera de 6 s com os dois objetos. Os quadros 0, 89 e 179 passaram pela prévia do MCP antes de salvar a revisão 1.

## Verificação em 16/12/2026

- Apple M4, ANGLE Metal, Chromium 151, Node 26, FFmpeg 9.1. Sem cache na primeira renderização. Preparação em 0,82 s, desenho e codificação em 98,14 s, validação e entrega em 23,66 s. Depois, a assinatura igual reutilizou o arquivo e uma assinatura alterada invalidou o reuso.
- H.264, BT.709, 1080 × 1920, 30 fps. O [plano](plano.md) totaliza 1.189 quadros, 39,633333 s. Conferência numérica da luz dos 1.189 quadros e inspeção do começo, meio e fim dos 18 planos no MP4. As 20 legendas conferem com a narração e a régua de 30 fps. Sem inserção.
- AAC estéreo a 48 kHz. −16,0 LUFS integrados e −3,5 dBTP. A correlação do AAC decodificado com a soma PCM em mono indicou zero amostras de atraso nos 18 planos. A transcrição local com Whisper conferiu após normalizar pontuação e contrações. O áudio do MP4 foi ouvido por inteiro.
- Reprodução normal completa no Chromium com 1.189 quadros apresentados, nenhum descarte e passagem pelos 18 planos. Conferidos oito saltos no Studio, página de revisão a 1344 × 870 e 390 × 844, pausa, retomada e escolha de faixa. Doze trocas de faixa isolada, com diferença máxima observada de 36 ms após a partida nesse ensaio. A troca de faixa ocorre apenas na página de revisão.
- `make check` passou na tipagem, nos 38 testes do motor e nos 21 do Studio. Faltam a experiência em telefone físico e a medição de compreensão e retenção com público. Manter o MP4 e os arquivos de produção locais.
- Em uma segunda execução isolada, o SHA-256 coincidiu nas quatro faixas PCM e em cinco dos dez GLBs reconstruídos. Nos outros cinco, variou a ordem dos triângulos e, em três deles, houve diferenças inferiores a 0,00005 por componente nas normais. Posições, coordenadas UV, materiais e topologia com orientação preservada conferem. O [manifesto](modelos.json) identifica os originais exatos usados no MP4.

<a id="tamanho"></a>
### Entrega abaixo de 100 MiB

Em 16/12/2026, o [render do episódio](render.mjs) gerou o MP4 diretamente dos quadros 3D e da mixagem em PCM. O arquivo passou de 159.051.161 para 93.572.268 bytes (151,68 para 89,24 MiB), redução de 41,17%. A codificação H.264 High 4.0 usa libx264, CRF 15, preset `slow`, quatro referências, limite de taxa de 19,5 Mbit/s e buffer de 24 Mbit. A verificação de tamanho ocorre antes de trocar a prévia ou a entrega. No teste de limite, 104.857.599 bytes passaram e 104.857.600 foram rejeitados.

- Comparação dos 1.189 quadros com o MP4 anterior no FFmpeg 9.1, com o modelo `vmaf_v0.6.1` do libvmaf. VMAF médio de 99,64 com mínimo de 95,67 e SSIM médio de 0,99805. Contra os quadros de origem convertidos para YUV 4:2:0, o VMAF médio passou de 99,64 para 99,60. A compressão altera levemente a granulação dos fundos escuros. Conferidos oito recortes a 100% e início, meio e fim dos 18 planos.
- Mesmos instantes e durações de apresentação, 20 legendas, capa, descrição e 1.859 pacotes AAC idênticos. Reprodução completa na página de revisão no Chromium, janela de 390 × 844, sem descarte ou corrupção de quadros. Nenhum novo consumo no ElevenLabs.
- Apple M4 com ANGLE Metal e Chromium 151, 1080 × 1920 a 30 fps. Sem cache, com outras verificações simultâneas, a preparação durou 1,44 s, o desenho e a codificação 145,63 s e a validação e a entrega 31,72 s. A execução seguinte confirmou o reuso pelo hash.
