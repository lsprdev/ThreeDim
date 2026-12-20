# 026 · Como o giroscópio do celular percebe um giro?

[High Tech In Seconds](../../channels/hightechinseconds/README.md) · [Ficha de 20/12](../../channels/hightechinseconds/pautas/2026-12-20.md#pauta-giro) · [Leitura](leitura.json) · [Revisão](revisao.md)

## O que o experimento mostra

O celular gira em torno de um eixo que sai da tela. Medimos a rotação a partir da posição inicial em retrato. A curva branca acompanha o ângulo da ilustração. A curva Volt mostra a velocidade angular com sinal. Durante a ida, o ângulo aumenta até 90°. Na volta, diminui até 45°. Nos dois repousos, a velocidade do modelo ideal vale zero. É uma pauta perene, sem data de lançamento ou prazo de cobertura.

### Evidências consultadas em 20/12/2026

| Afirmação | Fonte e limite |
| --- | --- |
| Há giroscópios miniaturizados em celulares. | A [Bosch Sensortec](https://www.bosch-sensortec.com/en/products/motion-sensors/imus/bmi260) documenta um conjunto de giroscópio e acelerômetro voltado a smartphones. Usamos um telefone fictício. Nenhum componente comercial é identificado no aparelho. |
| O giroscópio reporta velocidade angular por eixo. | [Sensores de movimento do Android](https://developer.android.com/develop/sensors-and-location/sensors/sensors_motion) e [SensorEvent](https://developer.android.com/reference/android/hardware/SensorEvent#values). Para quem olha de frente para a tela, a rotação anti-horária é positiva em torno de +Z. Na tela do vídeo, multiplicamos rad/s por 180/π para usar °/s. A leitura parada pode oscilar ou apresentar um deslocamento de zero. O sistema pode combinar sensores para estimar orientação. |
| Duas câmeras podem mostrar trajetórias diferentes para o mesmo lançamento. | [Penn State](https://phys23p.sl.psu.edu/phys_anim/mech/CoriolisAlternativeMedia.html) e [Universidade da Colúmbia Britânica](https://phys420.phas.ubc.ca/p420_12/tony/Coriolis_Force/Rotating_Table.html). O disco plano gira a velocidade constante. A ficha desliza do centro sem atrito. No laboratório o caminho é reto. No referencial da plataforma, a trajetória se curva. É uma analogia para a componente transversal da aceleração relativa. |
| Uma massa vibrante e uma moldura suspensa permitem sentir a rotação. | As figuras 3 a 6 do [artigo da Analog Devices](https://www.analog.com/en/resources/analog-dialogue/articles/imems-angular-rate-sensing-gyroscope.html) apresentam uma arquitetura possível. A peça de polissilício oscila em um eixo da moldura. Molas permitem que a moldura se desloque transversalmente em relação à base. O modelo didático isola uma das estruturas e omite a segunda massa e a eletrônica de controle. |
| A variação de distância muda o sinal elétrico. | Para as faces paralelas de mesma área, a capacitância ideal é inversamente proporcional à distância. Com a mesma tensão, a carga vale Q = CV. Ver [OpenStax, University Physics 2, §8.1](https://openstax.org/books/university-physics-volume-2/pages/8-1-capacitors-and-capacitance) e a detecção capacitiva diferencial da [Analog Devices](https://www.analog.com/en/resources/analog-dialogue/articles/imems-angular-rate-sensing-gyroscope.html). As barras comparam magnitudes de carga sob essa condição. |
| O efeito muda de sentido a cada meia oscilação. | O [ADXRS300](https://www.analog.com/en/products/adxrs300.html) exemplifica a demodulação do sinal capacitivo. Comparamos passagens pelo centro na mesma fase, sempre para a direita, para tornar visível a inversão ao girar o telefone ao contrário. Uma leitura isolada de distância sem a fase da vibração seria ambígua. |

### Convenções do modelo

Com X para a direita, Y para cima e velocidade angular Ω positiva, a parcela de Coriolis no sistema do chip é −2Ω × v. Quando o bloco se desloca para a direita, essa parcela aponta para baixo. Ao mudar o sentido do movimento do bloco ou o do giro do telefone, ela se inverte. O desenho usa resposta elástica ideal, despreza transientes, acoplamentos, ruído e defasagem da suspensão. A vibração é lenta e o deslocamento transversal ampliado para que ambos sejam legíveis.

O disco é uma experiência mental. Ao contrário da ficha livre, o bloco está preso à moldura. Os eletrodos fixos giram junto com o celular e detectam o movimento relativo da moldura. As molas a trazem de volta à posição central quando o giro termina. O movimento de excitação continua. A foto da ponte explica o gesto de virar o aparelho. A cena não atribui ao giroscópio o recorte do visor ou a rotação da interface.

## Direção e reprodução

O [roteiro](audio.json) tem 176 palavras em inglês americano. O [mapa da edição](edicao.json) distribui doze cenas por 30 planos, mais um de encerramento. A identidade Volt e os letreiros em [Pulso](arte.mjs) acompanham as tomadas em Three.js.

| Tempo em segundos | Ação |
| --- | --- |
| 0 a 4,53 | O primeiro quadro já está em movimento. A curva branca sobe até 90° e a verde desenha um pulso. A câmera se aproxima do zero. |
| 4,53 a 11,83 | Na [repetição](telefone.mjs), o visor passa a incluir as duas torres. O gráfico do giroscópio reaparece em destaque. A paisagem é uma [ilustração original](ponte.mjs) sobre a malha do visor. |
| 11,83 a 13,67 | O vidro se afasta para mostrar o chip na placa. A marca circular faz a ligação com a tampa ampliada. |
| 13,67 a 24,67 | A [mesa](disco.mjs) gira. Na câmera fixa, a ficha percorre uma reta e a marca na mesa se desloca. Na câmera móvel, a marca fica fixa. O mesmo lançamento deixa um rastro curvo. As duas imagens congelam ao fim dos mesmos 1,8 s. |
| 24,67 a 30,27 | A tampa sai. A cor e a silhueta da ficha voltam sobre o bloco perfurado. O corte do [giroscópio](micro.mjs) mostra o bloco em movimento enquanto a miniatura do celular permanece parada. |
| 30,27 a 38,87 | A câmera acompanha o chip. A miniatura mostra o giro visto de fora. A seta horizontal indica o sentido do movimento de excitação. A vertical indica o desvio em relação à posição central. |
| 38,87 a 45,90 | A câmera chega ao dente móvel entre os eletrodos fixos A e B. As cotas mostram o tamanho dos espaços. As barras de carga variam à mesma tensão. |
| 45,90 a 51,83 | A comparação congela um mesmo instante da vibração. O dente desloca-se mais quando o giro é mais rápido. Na volta o desvio aparece do outro lado e a velocidade é negativa. |
| 51,83 a 61 | O celular para a 45°. A janela ampliada ainda mostra o bloco vibrando. A curva verde volta à linha de repouso. O aviso final distingue a leitura ideal da real. |
| 61 a 63,20 | A [rotação](../../channels/hightechinseconds/motion/rotacao.json) reservou [Lente](../018-htis-finais/README.md), com áudio e arte do projeto 018. |

### Geometria e gráficos

Conferimos o telefone v1 do [catálogo](../../library/catalog.json) e o arquivo do episódio 001. A referência de 80 × 160 × 22,4 mm pertence a outra produção e tem direitos comerciais a revisar. O corte pede vidro separado, visor texturizado, placa e uma suspensão com dois eixos móveis. O [modelo do episódio](giroscopio.glb) foi criado no Blender a partir do [gerador editável](modelar.py). O original fica em `local/026-giroscopio/giroscopio.blend`. Nenhum desenho dos fabricantes foi incorporado. As escalas do aparelho, da mesa e do chip são independentes.

O [manifesto](modelos.json) guarda a versão, o hash e os 12 grupos. O [player](modelo.mjs) posiciona instâncias dessas malhas. A superfície `Patrocinio_Neutro`, com UV próprio sobre a bateria, aparece ao abrir o telefone. Está sem anunciante. A pele do visor amostra a paisagem com a rotação inversa da janela. As duas vistas da experiência usam a mesma ficha e a mesma velocidade inicial.

O [modelo de movimento](giro.mjs) usa uma interpolação cúbica entre os ângulos e calcula sua derivada analítica. A simulação escolhe os tempos para facilitar a leitura. A orientação vem do movimento programado. Na vista do disco, a posição em cada instante é a posição retilínea transformada pela rotação inversa da câmera naquele mesmo instante. A ampliação das folgas usa 6 unidades no centro e um deslocamento máximo de 3,6. A distância mínima continua positiva. Os [testes](giro.test.mjs) verificam a integral das curvas, os referenciais, os dois sentidos da oscilação e as cargas.

A [prévia na ficha do Studio](http://127.0.0.1:4317/painel?edicao=2026-12-20#pauta-giro) comprime o exemplo em quatro segundos. Mova o controle ou use **Reproduzir**. O controle escolhe o instante da demonstração. A taxa indicada independe da rapidez do arraste. Nos dois giros de 1,5 s, os picos da prévia são +90°/s e −45°/s. No vídeo, a duração de cada giro segue a narração.

### Voz, som e publicação

Uma tomada autorizada de Liam, em inglês americano, com `eleven_v4`. O original dura 60,56 s em MP3 a 44,1 kHz e 192 kb/s. A [mixagem](mixar.py) posiciona a fala a 120 ms, sem cortes ou alteração de velocidade. A trilha de 120 BPM, o ambiente, os efeitos e o som do mecanismo são originais. Os sons que sinalizam o deslocamento da ficha e a vibração do chip são ilustrações sonoras.

A simulação estimou 974 créditos e a consulta confirmou o plano Creator. O cabeçalho da tomada não informou o débito. A [consulta de uso](https://elevenlabs.io/docs/api-reference/usage/get) com `metric=credits` indicou 429 créditos das 18h55min26s às 18h55min28s UTC. A janela de vinte segundos que inclui toda a consulta e a tomada indicou o mesmo total. O [registro](consumo.json) é agregado e pode abranger atividade simultânea. A montagem reutilizou a chamada anterior, sem outra geração paga.

[Texto para o YouTube](descricao.txt) e [legenda para o Instagram](instagram.txt) distinguem a animação de uma leitura real e identificam a voz sintética. Texto alternativo da capa em inglês — “How a gyro works. A tilted phone frames a suspension bridge at sunset. An arrow points to a magnified gyroscope with a copper-colored block on tiny springs.”

Não houve publicação, agendamento ou envio a redes sociais. Antes de publicar, reconferir os [termos do ElevenLabs](https://elevenlabs.io/docs/help-center/legal/can-i-publish-the-content-i-generate-on-the-platform), a situação do modelo, a licença dos elementos da identidade visual e a sinalização de mídia sintética exigida pela plataforma.

### Como repetir localmente

Use o kit Volt, a tomada privada e o parecer já salvos no projeto. São necessários Node.js, Chromium, FFmpeg, FFprobe e o encerramento de Lente. O comando sem `--gerar` apenas simula ou reconhece a tomada. Para uma nova modelagem, abra uma cópia de trabalho e rode `blender --background --factory-startup --offline-mode --disable-autoexec --python-exit-code 1 --python episodes/026-giroscopio/modelar.py` antes da validação. Isso recria o editável, o GLB e o manifesto. Para conferir o material entregue, use o GLB existente.

```sh
node channels/hightechinseconds/kit.mjs --conferir
node channels/hightechinseconds/revisar.mjs episodes/026-giroscopio/leitura.json --conferir episodes/026-giroscopio/audio.json
python3 -B engine/production/elevenlabs.py episodes/026-giroscopio/audio.json
node --test episodes/026-giroscopio/giro.test.mjs
node episodes/026-giroscopio/render.mjs --validar
uv run --no-project --python 3.12 --with numpy==2.5.5 --with scipy==1.18.1 python -B episodes/026-giroscopio/mixar.py
node episodes/026-giroscopio/render.mjs --planos x 1080
node episodes/026-giroscopio/render.mjs --previa
```

Revise a prévia e os quadros em `.cache/threedim/026-giroscopio/`. Depois da aprovação, os comandos seguintes geram a capa, finalizam a única entrega e comparam o arquivo comprimido com a mixagem e as amostras de imagem.

```sh
node episodes/026-giroscopio/render.mjs --capa
node episodes/026-giroscopio/render.mjs --corpo
node episodes/026-giroscopio/render.mjs --finalizar
uv run --no-project --python 3.12 --with numpy==2.5.5 --with scipy==1.18.1 python -B episodes/026-giroscopio/conferir.py
node channels/hightechinseconds/pautas/montar.mjs 2026-12-20
node channels/hightechinseconds/pautas/montar.mjs --historico
make check
```

## Verificação

A entrega fica em `exports/026-giroscopio/` como `reel.mp4`, `reel.srt`, `capa.jpg` e `previa.jpg`. O [verificador](conferir.py) usa a ficha local da montagem. Depois da limpeza, só as comparações com a mixagem e as provas em PNG dependem da regeneração dos intermediários.

- Apple M4, macOS 27.2.1, Node 26.15.0, Blender 5.3.1, Three.js r187, Chromium 151.0.7922.34 e FFmpeg 9.1. Desenho e codificação do corpo sem reaproveitamento de quadros. A prévia de 360 × 640 levou 14,46 s, as 90 amostras em 1080 × 1920 levaram 2,55 s e o corpo de 1.830 quadros levou 61,71 s. Os 66 quadros da chamada foram reaproveitados.
- MP4 de 38,42 MiB com 1.896 quadros, 1080 × 1920 a 30 fps, H.264, 4:2:0 e BT.709. Duração de 63,2 s. Sem quadros vazios. A conferência de início, meio e fim dos 30 planos apresentou SSIM médio de 0,997553 e mínimo de 0,993977. A área Volt ocupou no máximo 3,96% da amostra reduzida.
- No MP4, a ficha chegou a (798, 718) na vista fixa e (594, 998) na móvel. Na comparação final ela continuou em (594, 998). O centro do dente móvel passou por Y de 659, 711 e 555 pixels nos giros lento, rápido e inverso. A área acesa da barra B aumentou de 121 para 242 pixels de largura. Os dois pulsos de velocidade aparecem em lados opostos da linha de repouso e voltam a ela.
- AAC estéreo a 48 kHz, −16,02 LUFS e pico verdadeiro de −2,53 dBTP. Nenhum deslocamento de amostras nas doze janelas de fala ou no convite. As 46 legendas chegam a 63,2 s sem intervalos ou sobreposições.
- O vídeo abriu por **Produzidos** e foi reproduzido até o fim em uma janela de 360 × 640 do Chromium. Sem erros, travamentos ou perda de quadros reportada. O histórico passou de oito para nove vídeos e as 19 favoritas permaneceram iguais. Teste da ficha com controle, teclado, reprodução e parada em 360 e 1.366 pixels. Avaliação em aparelho físico e retenção seguem em aberto.
- SHA-256 do MP4 · `3b9f4059d5f4bc8076be0472fd52ae69d9c64365e6cdb2634454cc5d44751c4c`.
