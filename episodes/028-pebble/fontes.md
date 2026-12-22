# 028 · O relógio no sol

[High Tech In Seconds](../../channels/hightechinseconds/README.md) · [Pauta de 22/12](../../channels/hightechinseconds/pautas/2026-12-22.md#pauta-pebble-luz) · [Roteiro](leitura.json) · [Revisão](revisao.md) · [Capa](poster.jpg)

**Why Is This Watch Easier to Read in the Sun?** A pessoa acompanha o 8 de 10:08 sob duas condições de luz. Mostrar o mesmo horário deixa uma variável de cada vez em evidência. O momento de interesse da ficha vai até 27/12/2026. O princípio óptico continua útil depois dessa janela.

## Apuração por cena

Consulta em 22/12/2026. A [resenha da WIRED](https://www.wired.com/review/pebble-time-2/) motivou a pauta. A explicação segue as referências técnicas. O gesto de levantar o pulso e a duração da bateria ficaram fora do vídeo.

| Cena | Afirmação e evidência | Limite da imagem |
| --- | --- | --- |
| 1 e 2 · Sol e sombra | O [guia da Pebble de 02/06/2026](https://help.repebble.com/en/articles/15277496-backlight) distingue tela sempre ativa, iluminação traseira e sensor de luz. O relógio permite desativar a luz de fundo e ler a hora sob luz ambiente. | A sombra reduz a iluminação incidente no lado direito. O escurecimento desenhado é ilustrativo. Reflexos especulares, orientação e luz difusa mudam a leitura real. |
| 3 · Qual relógio | A [ficha do Time 2](https://repebble.com/watch) informa caixa de 43 × 36 × 10,9 mm e pulseira de 22 mm. O [relato da fabricação](https://repebble.com/blog/pebble-time-2-is-in-mass-production) descreve aço, vidro frontal plano, botões e pulseira de silicone. | A cor e o acabamento foram escolhidos para destacar o aro. A reconstrução segue proporções e fotos, com aproximações em curvas, encaixes e folgas. |
| 4 · Oito e pixels | A [placa Obelix](https://developer.repebble.com/pebbleos/docs/boards/obelix/) usa painel JDI de 200 × 228 pixels, 64 cores, com memória no pixel e acionador de LEDs separado. A ficha comercial usa o nome amplo *e-paper*. O manual identifica um LCD transflectivo com memória. | Não representamos cápsulas de tinta eletrônica. A câmera amplia a fronteira do traço do número e o fundo. O vão da grade é gráfico. |
| 5 · De onde volta a luz | A [Newhaven Display](https://support.newhavendisplay.com/hc/en-us/articles/4415451319063-LCD-Types-and-Modes) descreve os caminhos em LCDs refletivos, transmissivos e transflectivos. Na imagem positiva usada aqui, o fundo claro devolve mais luz ao observador que o dígito escuro. | As duas vistas do olho comparam pixels adjacentes. Espessuras, ângulos, atenuação e quantidade de raios são esquemáticos. O corte omite polarizadores e filtros. |
| 6 e 7 · Escuro | A [documentação do painel](https://developer.repebble.com/pebbleos/docs/boards/obelix/) e o [guia de luz](https://help.repebble.com/en/articles/15277496-backlight) separam a informação exibida e a iluminação. Tirar ambas as fontes de luz não desliga o relógio. | A bateria alimenta o aparelho. O mapa e a linha de contorno ficam fora do visor para mostrar o que persiste. Nenhuma autonomia foi medida. |
| 8 a 10 · Luz por trás e repetição | Um [LCD transflectivo](https://support.newhavendisplay.com/hc/en-us/articles/4415451319063-LCD-Types-and-Modes) também transmite luz de trás para a frente. A mão que faz sombra na face não barra essa fonte. No fim, o dia volta e a luz interna se apaga. | A luz azul distingue transmissão da reflexão dourada. A demonstração mantém a iluminação interna ligada durante a segunda passagem. O desenho não representa o temporizador automático nem promete contraste constante. |

## Construção e direitos

A busca na [ThreeDim Library](../../library/catalog.json) e no acervo local não encontrou um Time 2 compatível. [modelar.py](modelar.py) cria no Blender 5.3.1 a caixa, o aro, o vidro, quatro botões, os dois trechos da pulseira, a máscara da mão e uma superfície de 16 × 5 mm com UVs para eventual patrocínio. Mantivemos a superfície neutra. A fonte editável fica em `local/028-pebble/pebble.blend`. [pebble.glb](pebble.glb) contém 12 grupos e 38 malhas. [modelos.json](modelos.json) identifica a versão, o hash e as unidades. As fotos de produto serviram de referência. Nenhuma malha, fotografia, textura ou marca gráfica da Pebble foi incorporada.

A imagem **OUR 3D MODEL** apresenta a reconstrução. [mostrador.mjs](mostrador.mjs) desenha céu, aves, montanhas, água e números na grade nativa. A largura do visor é estimada a partir da diagonal nominal de 1,5 polegada e da proporção do painel. [relogio.mjs](relogio.mjs) usa Three.js r187 com duas entradas independentes de luz e projeta a máscara do Blender. A distância do plano próximo da câmera acompanha o detalhe para manter separados vidro e tela. [cena.mjs](cena.mjs) repete o movimento da sombra nos planos 2 e 9. [optica.mjs](optica.mjs) mostra cada caminho e a comparação final em motion 2D. [arte.mjs](arte.mjs) usa o kit Volt e o estilo Pulso do canal.

A trilha original alterna piano elétrico sintetizado, baixo, percussão e um motivo de três notas. [mixar.py](mixar.py) gera localmente música, mecanismo e sinais ópticos em faixas independentes. A energia no escuro é representada por um pulso sonoro. É uma indicação editorial. Nenhum som foi captado no produto. [YouTube](descricao.txt) e [Instagram](instagram.txt) têm textos próprios em inglês, ainda sem publicação.

## Corte final

[Assistir no Studio](http://127.0.0.1:4317/media/028-pebble/reel) · [Edição](edicao.json) · [Tempos e palavras](cronologia.mjs) · [Consumo](consumo.json)

O [roteiro aprovado](revisao.md) passou da prévia de 57,8 s sem voz para 55,767 s de história narrada. A gravação original de Liam dura 55,360 s e começa no instante 0,120 s. A montagem tem 1.739 quadros a 30 fps, incluindo os 66 quadros de **Lente**. A duração é 57,967 s. O [painel de Produzidos](http://127.0.0.1:4317/painel#produzidos) exibe 58 s e preserva a estrela da pauta.

| Quadros, contando de zero | Tempo em segundos | Imagem e som |
| --- | --- | --- |
| 0–129 | 0,000–4,333 | A sombra descobre o horário. A luz traseira já está apagada. Três notas marcam a chegada do sol. |
| 130–260 | 4,333–8,700 | A mão cobre o 8 e deixa o 10 ao sol. A passagem de ar acompanha a ida e a volta. |
| 261–434 | 8,700–14,500 | A caixa gira. Um toque metálico acompanha o nome do relógio. |
| 435–662 | 14,500–22,100 | A câmera se aproxima da tela. Os números viram uma grade e a percussão destaca a fronteira entre dois pixels. |
| 663–890 | 22,100–29,700 | O raio do fundo claro volta mais intenso. A nota mais aguda acompanha o retorno da luz ao olho. |
| 891–965 | 29,700–32,200 | No quadro 914, a luz ambiente some e a música para. |
| 966–1120 | 32,200–37,367 | Um pulso acompanha o mapa de pixels ao lado da tela escura. |
| 1121–1301 | 37,367–43,400 | A luz interna acende no quadro 1143. A música volta e o 8 reaparece. |
| 1302–1406 | 43,400–46,900 | A mesma sombra passa pelo relógio iluminado por trás. O 8 continua legível. |
| 1407–1672 | 46,900–55,767 | Os dois caminhos aparecem juntos. A luz externa volta e a interna apaga no quadro 1632. |
| 1673–1738 | 55,767–57,967 | O obturador do convite [Lente](../018-htis-finais/README.md) fecha a sequência. A fala é “Still curious? Follow along.” |

A [entrega](render.mjs) fica em `exports/028-pebble/`. A pasta contém um único `reel.mp4`, a legenda `reel.srt`, a capa `capa.jpg` e uma prancha com nove quadros em `previa.jpg`. Não houve campanha nem publicação externa.

## Voz e custo

Uma tomada autorizada de Liam com `eleven_v4` em 22/12/2026. O [manifesto](audio.json) estimava 938 créditos para 938 caracteres. O cabeçalho da geração não informou o débito. O [extrato agregado](https://elevenlabs.io/docs/api-reference/analytics/workspace/usage) entre 20h23min36s e 20h23min38s UTC registrou **um evento e 413 créditos**. O segundo extrato com `metric=credits` e a variação do histórico coincidiram. O [registro](consumo.json) preserva a origem do valor e o hash da tomada. Não houve reprocessamento pago.

Os efeitos e a trilha do corpo são originais. A [rotação](../../channels/hightechinseconds/motion/rotacao.json) reutilizou a voz, a música, os efeitos e a imagem do encerramento. Os textos de publicação identificam a locução por IA. Antes da distribuição comercial, verificar a licença da voz, do modelo e dos demais materiais conforme o [fluxo de áudio](../../docs/17-audio.md) e as [condições da ElevenLabs](https://elevenlabs.io/docs/help-center/legal/can-i-publish-the-content-i-generate-on-the-platform).

## Verificação

- O [controle do MP4](conferir.py) percorreu os 1.739 quadros e comparou os 37 blocos de legenda ao texto e aos tempos da edição. A entrega tem 1080 × 1920, H.264 BT.709 e 27,09 MiB. O AAC estéreo a 48 kHz tem 2.782.400 amostras úteis por canal, −15,84 LUFS integrados e pico de −2,67 dBTP. A razão sinal/erro foi 35,3 dB no corpo em relação ao WAV e 39,9 dB no convite em relação ao vídeo de origem.
- No MP4, comparamos o interior claro do 8 e seu traço central antes, durante e depois da sombra. Em níveis de cinza de 8 bits, a diferença com a luz traseira apagada foi **216 → 35 → 220**. Com a luz traseira acesa, **225 → 182 → 225**. A diferença no primeiro zero ficou acima de 180 nos seis quadros. São valores da animação. A tela física não foi medida.
- Uma segunda execução do Blender gerou um GLB idêntico byte a byte. No início, meio e fim das dez cenas, o SSIM entre os 30 originais e os quadros do MP4 teve média de 0,99814 e mínimo de 0,99635.
- O primeiro render com voz encontrou uma divergência de arredondamento entre 1.673 ÷ 30 e os seis decimais do FFprobe. O [render do canal](../../channels/hightechinseconds/motion/render.mjs) agora usa a precisão da [montagem](../../channels/hightechinseconds/motion/finalizar.mjs). As duas codificações do corpo ficaram idênticas byte a byte. Os [testes](../../channels/hightechinseconds/motion/finalizar.test.mjs) cobrem a fração de quadro e os três convites. Os 134 testes de `make check` passaram.
- O Studio reproduziu o vídeo sem som no Chromium 151, em uma janela de 390 × 844, do primeiro ao último quadro, sem perdas. Testamos o acesso parcial por HTTP, os saltos pelo botão **Assistir ao vídeo**, o convite e a volta à abertura. Conferimos o áudio em separado, incluindo *transflective* e a pausa entre “for you” e “Still curious?”. Não houve teste em telefone físico ou em fones.

### Prévia anterior

A prévia sem voz serviu para conferir a câmera, as legendas e a diferença entre as duas sombras. Tinha 1.734 quadros a 30 fps, 35 blocos de legenda e 57,8 s antes do convite. A entrega definitiva substituiu o vídeo de trabalho.

## Reprodução local

Requer kit Volt, revisão independente local, tomada original em `episodes/028-pebble/tomada/`, dependências do projeto, Chromium, FFmpeg e FFprobe. O áudio e a auditoria foram testados com Python 3.12, NumPy 2.5.5 e SciPy 1.18.1. O GLB já está pronto. Para reconstruí-lo a partir da fonte, use `blender --background --factory-startup --python episodes/028-pebble/modelar.py`.

```sh
node channels/hightechinseconds/kit.mjs --conferir
node channels/hightechinseconds/revisar.mjs episodes/028-pebble/leitura.json --conferir episodes/028-pebble/audio.json
python3 -B engine/production/elevenlabs.py episodes/028-pebble/audio.json
node episodes/028-pebble/cronologia.mjs
node episodes/028-pebble/render.mjs --validar
node episodes/028-pebble/render.mjs --planos 0 1080
node episodes/028-pebble/render.mjs --capa
python3 -B episodes/028-pebble/mixar.py
node episodes/028-pebble/render.mjs --corpo
node episodes/028-pebble/render.mjs --finalizar
python3 -B episodes/028-pebble/conferir.py --final
```

Esses comandos reutilizam a gravação. O verificador compara as provas e a mixagem se ainda estiverem no cache. Após a limpeza, continuam disponíveis as conferências do MP4, do SRT, do modelo, da voz, das passagens de sombra e do convite. A pasta de cache do episódio mantém apenas `final.json`.
