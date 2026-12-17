# Can Two Gaming GPUs Heat Your Shower in an Hour?

[Pauta original](../../channels/hightechinseconds/pautas/2026-12-16.md#pauta-banho) · [Fala e sons](audio.json) · [Edição](edicao.json) · [Cálculo](calor.mjs) · [YouTube](descricao.txt) · [Instagram](instagram.txt)

Short em inglês americano para @HighTechInSeconds, concluído em 17/12/2026. A abertura pergunta se duas placas conseguem aquecer a água do banho em uma hora. O resultado depende de quanto calor chega à água. Para mostrar por que, acompanhamos uma gota de fluido até o trocador e depois de volta ao chip. O cronômetro só entra na conta quando os dois circuitos estão claros.

A [pauta de 16/12](../../channels/hightechinseconds/pautas/2026-12-16.md#pauta-banho) sugeria 42 s. A edição chegou a 70,9 s com as pausas de observação e o convite. A nova orientação para os verticais do [canal](../../channels/hightechinseconds/README.md) é dar a cada história o tempo que ela pede, entre 45 s e 3 min já com o encerramento.

## Entrega

- `exports/020-gpu/reel.mp4` reúne os 2.061 quadros da história e os 66 do encerramento **Segundos** da [rotação](../../channels/hightechinseconds/motion/rotacao.json). O `reel.srt` na mesma pasta cobre os dois trechos. O vídeo tem texto animado incorporado.
- `capa.jpg` reúne a pergunta e a aposta de uma hora em uma composição própria. `previa.jpg` reúne 12 quadros extraídos da entrega. O título do [projeto](projeto.json) está na primeira linha da [descrição do YouTube](descricao.txt). A [legenda do Instagram](instagram.txt) convida a acompanhar a gota.
- Texto alternativo da capa em inglês — “Two silver gaming graphics cards sit above a showerhead. A stopwatch reads ‘1 HR?’ next to the spray. The title asks, ‘Can two GPUs heat a shower?’”
- Material local, sem patrocínio ou publicação. A empresa aparece como objeto da explicação.

## Ritmo

“Could two gaming GPUs heat your shower in an hour?” convida a dar um palpite antes de conhecer o aparelho. “How long would two gaming GPUs take to heat this much water?” dependia de o espectador já ter visto o tanque. “Why are there two gaming GPUs in a water heater?” entregaria a função do aparelho logo na abertura. O desafio de uma hora volta na cena dos 89,4 °F.

| Tempo | Ação |
|---|---|
| 0–4,05 s | Duas placas, água caindo e um relógio com a aposta de uma hora. |
| 4,05–11,03 s | O corte do tanque mostra 50 galões americanos e a meta de passar de 82 °F para 100 °F. Só as GPUs entram na conta. |
| 11,03–21,95 s | A câmera encontra as duas placas no protótipo e se aproxima do chip. Num PC comum, as ventoinhas levam o calor para o quarto. |
| 21,95–29,85 s | A ventoinha dá lugar a uma gota azul. Duas notas a identificam. A bomba a envia ao bloco metálico, onde ela esquenta. |
| 29,85–39,90 s | A gota chega ao trocador. O calor atravessa a parede. A gota esfria, volta ao chip e as duas notas reaparecem. |
| 39,90–48,13 s | O relógio zera. As placas somam 900 W. O controle mostra a hipótese de aproveitamento total. |
| 48,13–55,92 s | Primeiro grau em 8 min 09 s. O mostrador da abertura volta. Em uma hora, a água chega a 89,4 °F. |
| 55,92–60,85 s | O termômetro atinge 100 °F e o relógio revela 2 h 27 min. |
| 60,85–66,51 s | O controle desce para 80%. Com 720 W úteis, o segundo relógio marca 3 h 03 min. |
| 66,51–68,70 s | O clique do auxiliar e o jato do chuveiro encerram a história. O calor extra ficou fora das duas contas. |
| 68,70–70,90 s | “Follow for more tech in seconds.” O relógio do [convite aprovado](../018-htis-finais/README.md) retoma o objeto da abertura. |

## Apuração e limites

Fontes consultadas em 17/12/2026.

- A [Superheat](https://www.superheat.xyz/i2c) descreve o protótipo I2C com duas RTX 4090 executando tarefas de IA, bombas, trocador, tanque de 50 galões e aquecimento auxiliar quando faltam tarefas. A ficha do conjunto informa 4.200 W. Os 900 W do vídeo representam somente a hipótese de carga das duas placas. A [reportagem do Tom’s Hardware](https://www.tomshardware.com/tech-industry/artificial-intelligence/superheat-touts-prototype-ai-server-that-creates-home-hot-water-by-generating-inference-tokens-with-two-rtx-4090s-subscribers-pay-usd799-monthly-fee-offset-by-selling-tokens-through-companys-software-platform) situa o anúncio. Essas fontes não oferecem uma medição independente do tempo ilustrado.
- A [NVIDIA](https://www.nvidia.com/en-us/geforce/graphics-cards/40-series/rtx-4090.html) lista 450 W como potência gráfica total de referência e 315 W como média em jogos. Adotamos 450 W constantes por placa para calcular um cenário simples. A demanda real varia com a tarefa.
- O [manual da Alfa Laval, p. 15](https://www.alfalaval.com/globalassets/documents/products/heat-transfer/plate-heat-exchangers/gasketed-plate-and-frame-heat-exchangers/instruction-manuals/instruction-manual-alfa-laval-baseline-and-m-line-english.pdf#page=15) explica como placas metálicas separam os líquidos e transmitem calor. O desenho aplica esse princípio. Posição dos canais, bomba, bloco sobre o chip, temperaturas, velocidade e cor da gota são escolhas de ilustração. A geometria interna exata do protótipo não foi verificada.
- A conversão do galão líquido americano segue a [tabela do NIST](https://www.nist.gov/pml/special-publication-811/nist-guide-si-appendix-b-conversion-factors/nist-guide-si-appendix-b9). A [USGS](https://www.usgs.gov/water-science-school/science/water-density) explica a aproximação de 1 kg por litro e como a densidade varia. A [Cal State East Bay](https://chemistry.csueastbay.edu/~pfleming/chem/351/chap01/spheat.htm) apresenta a relação entre calor, massa e variação de temperatura. O [calor específico da água](https://www.usgs.gov/water-science-school/science/specific-heat-capacity-and-water) explica por que a temperatura sobe tão devagar.

## Conta dos relógios

Escolhemos 82 °F e 100 °F para tornar visível o aumento de 18 °F da pauta. A diferença equivale a 10 °C. A [função usada na animação](calor.mjs) recebe os [parâmetros da simulação](edicao.json) e arredonda só os resultados exibidos.

| Grandeza | Cálculo | Resultado |
|---|---|---|
| Massa aproximada | 50 × 3,785411784 L × 1 kg/L | 189,27 kg |
| Energia da água | 189,2705892 kg × 4.184 J/(kg·°C) × 10 °C | 7.919.081 J ≈ 2,20 kWh |
| Tempo por grau Fahrenheit | Energia ÷ 18 ÷ 900 W | 488,83 s ≈ 8 min 09 s |
| Temperatura após uma hora | 82 °F + (3.600 ÷ 488,83) °F | 89,36 °F, arredondados para 89 na fala e 89,4 na tela |
| Todo o calor chega à água | Energia ÷ 900 W | 8.798,98 s ≈ 2 h 27 min |
| Hipótese de 80% | Energia ÷ 720 W | 10.998,72 s ≈ 3 h 03 min |

O relógio mede o aquecimento do tanque inteiro, com a água bem misturada e sem retirada ou reposição. O modelo ignora o calor absorvido pelo próprio tanque e a contribuição de outros componentes. O segundo cenário fixa em 80% a parcela que chega à água. A eficiência do aparelho, o tempo até o primeiro banho e uma eventual economia dependem de dados adicionais.

## O que motiva o I2C

O aparelho armazena água quente. Se a água do tanque já está quente quando alguém abre o chuveiro, o banho começa com o calor acumulado. As placas podem continuar aquecendo a água entre os usos. As 2 h 27 min representam a energia para elevar a temperatura de 189 litros em 10 °C com os 900 W adotados. Esse intervalo não se repete automaticamente a cada banho. A reposição depende do volume retirado, da temperatura da água que entrou e da carga das placas.

A empresa propõe aproveitar o calor que o processamento de IA lançaria no ambiente. A [Superheat](https://www.superheat.xyz/i2c) oferece processamento privado e a possibilidade de alugar capacidade pela Superheat Cloud. Segundo a própria ficha, o aquecedor auxiliar pode manter a água quente quando falta trabalho de IA ou internet. A empresa informa que os créditos variam. Demanda, custo da eletricidade e preço do equipamento afetam a viabilidade. A [análise do Tom’s Hardware](https://www.tomshardware.com/tech-industry/artificial-intelligence/superheat-touts-prototype-ai-server-that-creates-home-hot-water-by-generating-inference-tokens-with-two-rtx-4090s-subscribers-pay-usd799-monthly-fee-offset-by-selling-tokens-through-companys-software-platform) destaca a incerteza sobre a demanda.

## Produção e uso de mídia

A direção [D · Pulso](../../channels/hightechinseconds/README.md#motion) usa o kit Volt 1.0 e ilustrações em Canvas 2D. Os desenhos de [placas e chuveiro](hardware.mjs), os [cortes de câmera](cena.mjs), a [tipografia](arte.mjs), o [percurso da gota](fluido.mjs) e os [instrumentos](painel.mjs) são originais. O protótipo foi uma referência técnica. Não há filmagem de terceiros ou modelos 3D neste episódio. O campo de campanha permanece vazio.

A [mixagem](mixar.py) separa voz, água, mecanismo, efeitos e trilha. Liam narra em inglês americano. Foram inseridas pausas entre as frases, preservando a velocidade original. O chuveiro e a bomba são efeitos gerados, sem gravação do aparelho. A trilha original a 116 bpm, o som da gota, as ventoinhas, os cliques e as viradas do relógio foram sintetizados localmente.

O [registro de consumo](consumo.json) guarda a data, o modelo e o SHA-256 de cada tomada. O planejamento estimou 1.065 créditos para a voz, 192 para o chuveiro e 200 para a bomba. A [consulta de uso do ElevenLabs](https://elevenlabs.io/docs/api-reference/analytics/workspace/usage) registrou 469, 53 e 55 créditos nas três janelas de dois segundos, cada uma com um único evento. Os 577 créditos são a soma observada nessas janelas do plano Creator. As respostas não trouxeram um recibo individual. Nenhuma geração foi repetida. O convite veio do episódio 018 e a simulação local posterior previu zero crédito adicional. Para distribuição, consulte os [termos de publicação](https://elevenlabs.io/docs/help-center/legal/can-i-publish-the-content-i-generate-on-the-platform) e o [fluxo de áudio](../../docs/17-audio.md).

## Reprodução local

Na raiz do ThreeDim, com o kit do canal, as tomadas privadas em `episodes/020-gpu/tomada/`, os [encerramentos prontos](../018-htis-finais/README.md#reproduzir-localmente) e as dependências instaladas, execute os comandos abaixo. A consulta ao adaptador de voz simula o reuso sem gerar áudio pago.

```sh
E=episodes/020-gpu
node channels/hightechinseconds/kit.mjs --conferir
python3 -B engine/production/elevenlabs.py "$E/audio.json"
node "$E/render.mjs" --validar
uv run --offline --no-project --python 3.12 --with numpy==2.5.5 --with scipy==1.18.1 "$E/mixar.py"
node "$E/render.mjs" --capa
node "$E/render.mjs" --corpo
node "$E/render.mjs" --finalizar
uv run --offline --no-project --python 3.12 --with numpy==2.5.5 --with scipy==1.18.1 "$E/conferir.py"
```

O [render](render.mjs) verifica o texto das 194 palavras com as marcações originais da voz. Para inspecionar a imagem, execute `node "$E/render.mjs" --planos` ou `node "$E/render.mjs" --prova 9.1,22.9,35.5,54.6,65.8 540`. Com a mixagem pronta, `--previa` gera o corpo em 360 × 640. A [montagem](../../channels/hightechinseconds/motion/finalizar.mjs) lê `calor.mp4` em `.cache/threedim/020-gpu/` e preserva os pacotes H.264 do corpo e do convite. Confira a sincronia com as pistas ainda disponíveis. Mantenha o recibo `final.json` e as tomadas ao retirar os intermediários.

## Verificação

Apple M4, Node 26.15.0, Chromium 151.0.7922.34 e FFmpeg 9.1. A última mixagem com tomadas locais levou 7,62 s. A prévia em 360 × 640 da primeira edição levou 18,62 s. O desenho e a validação do corpo revisado em 1080 × 1920 a 30 fps levaram 117,54 s sem cache de imagem, com `make check` em paralelo. A montagem com os dois vídeos locais e a prévia em JPEG levou 11,16 s. A repetição reutilizou a entrega e o mesmo convite.

- MP4 de 40.227.458 bytes (38,36 MiB), H.264, BT.709, 2.127 quadros, AAC estéreo a 48 kHz. SHA-256 `a59996cbe64acf915d64fc98b06be14d6f237f2c2a6b0064fae3fdaae97bc139`.
- A [auditoria](conferir.py) decodificou o vídeo, verificou as duas imagens e os 45 blocos de legenda até 70.900 ms. O marcador da gota permaneceu à esquerda nos 114 quadros analisados do trocador. As amostras de cor da gota seguiram a sequência azul, laranja e azul. Em 90 × 160, o verde vivo ocupou em média 0,49% e no máximo 3,02% da imagem.
- Áudio final de −16,0 LUFS integrados e pico de −2,64 dBTP. A correlação cruzada mediu zero amostras de deslocamento no chuveiro, na gota, no trocador, no relógio, na resposta, no auxiliar e no convite.
- Revisados início, meio e fim dos 35 planos do corpo e do convite, além da escuta integral da entrega. A reprodução em tela emulada de 360 × 640 no Chromium voltou ao quadro zero sem perda de quadros. Faltam a leitura em aparelho físico com os controles das redes e a avaliação com público.
