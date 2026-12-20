# FlipTrack · Como nove pinos alcançam 450 pixels?

[Ver o Short no ThreeDim Studio](http://127.0.0.1:4317/media/025-fliptrack/reel) · [Ficha de 20/12](../../channels/hightechinseconds/pautas/2026-12-20.md#pauta-fliptrack) · [Revisão editorial](revisao.md) · [Leitura em inglês](leitura.json) · [Capa reduzida](poster.jpg)

O painel do aeroporto é uma situação inventada. Um aviso de troca de portão faz o espectador procurar a única diferença entre o seis e o oito. O ponto errado ao lado do seis mostra por que importa o instante do disparo. O corte por cima do mecanismo mostra como o movimento do carro termina o trabalho.

## O que foi apurado

Fontes consultadas em **20/12/2026**. A direção do movimento e a atuação por linha foram conferidas no [projeto de Griffotron de 18/12](https://github.com/griffotron/FlipTrack/tree/eb88aec153be404bcad81d2a0473a204225bd37f), nos arquivos de fabricação e nas legendas em inglês do vídeo do autor.

| Afirmação ou limite | Evidência |
| --- | --- |
| Há nove solenoides e um motor de passo. O carro se move por uma correia e leva um atuador por linha. | [Materiais, motor e correia](https://github.com/griffotron/FlipTrack/blob/eb88aec153be404bcad81d2a0473a204225bd37f/README.md), [arquitetura aos 2 min 30 s](https://www.youtube.com/watch?v=t78lDbjub_c&t=150s) e [definição das nove linhas](https://github.com/griffotron/FlipTrack/blob/eb88aec153be404bcad81d2a0473a204225bd37f/Firmware/FlipTrack/include/Machine.h#L34-L35). |
| A peça impressa gira em torno de um arame. O entalhe recebe o contato por trás. A saliência inferior serve à limpeza quando o carro volta. | [Desenho da peça e retorno aos 2 min 39 s](https://www.youtube.com/watch?v=t78lDbjub_c&t=159s), [guia de impressão](https://github.com/griffotron/FlipTrack/tree/eb88aec153be404bcad81d2a0473a204225bd37f/CAD) e [instruções do curso e da limpeza](https://github.com/griffotron/FlipTrack/blob/eb88aec153be404bcad81d2a0473a204225bd37f/Firmware/FlipTrack/src/main.cpp#L229-L236). |
| O campo magnético desloca a haste, que move um braço pivotado. O braço amplia o curso. Uma mola ajuda a recolher a ponta. | [Alavanca e mola de retorno aos 5 min 03 s](https://www.youtube.com/watch?v=t78lDbjub_c&t=303s), [bobina e êmbolo aos 10 min 07 s](https://www.youtube.com/watch?v=t78lDbjub_c&t=607s) e [malhas de fabricação](https://github.com/griffotron/FlipTrack/tree/eb88aec153be404bcad81d2a0473a204225bd37f/CAD/STL). A vista aberta simplifica o retorno das molas em uma ação visível sobre a haste. |
| A posição do carro determina a hora de acionar cada coluna. A instrução da coluna indica quais linhas recebem pulso. | [Programação por coluna](https://github.com/griffotron/FlipTrack/blob/eb88aec153be404bcad81d2a0473a204225bd37f/Firmware/FlipTrack/src/main.cpp#L281-L295) e [comparação da posição e acionamento de cada linha](https://github.com/griffotron/FlipTrack/blob/eb88aec153be404bcad81d2a0473a204225bd37f/Firmware/FlipTrack/src/Solenoids.cpp#L160-L181). Um pulso pode atender uma linha ou várias podem ser acionadas na mesma passagem. |
| Os 450 pixels são uma escolha da reconstrução. | O título da [montagem original](https://www.youtube.com/watch?v=t78lDbjub_c&t=9s) diz 450. A voz aos 9 s e a descrição dizem 441. O [Hackaday de 18/12](https://hackaday.com/2026/12/18/flippin-awesome-50x9-display-only-needs-9-solenoids-and-a-motor/) usa 50 × 9. O [PinoutFeed de 19/12](https://pinoutfeed.com/article/fliptrack-scanning-mechanical-display-nine-solenoids-esp32-s3-december-2026) também registra a diferença. A [largura configurável e o passo de 17 mm](https://github.com/griffotron/FlipTrack/blob/eb88aec153be404bcad81d2a0473a204225bd37f/Firmware/FlipTrack/src/main.cpp#L52-L60) permitem mudar a largura do ensaio. O valor inicial de 40 colunas no código não determina quantas peças o autor imprimiu. |

O letreiro “OUR 3D MODEL” e a fala da cena 3 atribuem 50 × 9 à ilustração. A alternativa de 450 eletroímãs é uma hipótese de um por peça. O número de fios, o ritmo do disparo, os sons e as durações da câmera lenta não são medições. O avião e a repetição da troca de portão servem para acompanhar uma única posição durante a escrita. A limpeza real pode afetar várias peças na viagem de volta.

## Direção e reprodução

O [roteiro de som](audio.json), os [28 planos](edicao.json) e o [código da cena](cena.mjs) usam a identidade Volt, o estilo Pulso e inglês americano. O corpo tem 1.914 quadros e a chamada do canal tem 66. O arquivo completo tem 1.980 quadros a 30 fps.

| Segundos | Ação e evidência visual |
| --- | --- |
| 0 a 5,433 | O close começa no meio do giro. Os nove pinos aparecem embaixo. A câmera recua até caberem as 50 colunas e volta ao mesmo quadrado. |
| 5,433 a 12,433 | A seta de retrocesso leva o oito de volta ao seis. O avião salta do portão 16 ao 18. Os algarismos lado a lado deixam a diferença à vista. |
| 12,433 a 20,8 | O nome do autor acompanha o letreiro. Isolamos uma peça, o arame e as duas faces. As cotas de largura e altura fixam a escala da maquete. |
| 20,8 a 30,033 | A [hipótese ilustrada em 2D](painel.mjs) multiplica uma bobina por posição. A câmera passa para o outro lado e mostra o motor e o carro. |
| 30,033 a 41,3 | Nove bobinas em vista aberta. A quarta ganha cor e um indicador percorre a linha correspondente. |
| 41,3 a 47,4 | O sinal atrasado atinge a coluna 36. Na repetição, a cruz de referência se encontra na linha 4 e coluna 35. Contagem a partir de 1 no topo esquerdo. |
| 47,4 a 58,3 | No [corte em câmera lenta](corte.mjs), a haste avança no braço curto. O braço comprido posiciona a ponta. O carro desloca o entalhe até a peça virar. A mola libera o caminho e a próxima peça permanece escura. |
| 58,3 a 63,8 | Primeiro a linha, depois a coluna. A câmera abre o quadro de novo. O mesmo sinal do começo agora diz GATE 18. |
| 63,8 a 66 | [Clique](../018-htis-finais/README.md), preservado na [rotação](../../channels/hightechinseconds/motion/rotacao.json), fecha com a tecla e o convite de Liam. |

### Peças, origem e direitos

A [ThreeDim Library](../../library/catalog.json) contém uma placa, mas o seu desenho não inclui os pixels, a cunha e o carro do FlipTrack. Usamos três originais do CAD de GRIFFOTRON sob [licença MIT](LICENCA-FlipTrack.txt). A cópia de trabalho dos STL fica em `local/025-fliptrack/originais/`. Cada hash, a revisão usada e o GLB estão no [manifesto](modelos.json). Os arquivos do projeto foram confrontados com os identificadores dos objetos do GitHub. O [gerador do Blender](modelar.py) ainda confere o SHA-256 individual antes da leitura.

- `Pixel-NonSwappable` e `FlipperHead` fornecem o contorno, o eixo e a articulação da vista próxima. A peça foi orientada com o ressalto para baixo. `Solenoid` fornece faces de referência do invólucro. A vista sem tampa revela uma bobina de cobre e a haste. O passo vertical de 16,7 mm e o chassi são dimensões de ilustração.
- No Blender, fizemos as capas para o contraste Volt, a versão simplificada para posições distantes, o arame, os parafusos, as espiras, a guia, o motor e os suportes. O [GLB](fliptrack.glb) tem 14 grupos, com instâncias no [player Three.js](modelo.mjs). A superfície `Patrocinio_Neutro` mantém UV próprio na guia inferior, sem anunciante ou inserção.
- A [curva de contato](mecanica.mjs) usa a seção do STL a 6 mm, com amostras de cinco em cinco graus. Traçamos a aresta da cunha na altura de alcance da ponta e interpolamos o curso. Os graus finais após a soltura são animados. A escolha de cor, o arame aparente, o isolamento da mola e a supressão de carenagens favorecem a leitura. A reconstrução não é uma simulação de esforços.
- Mantivemos o editável em `local/025-fliptrack/fliptrack.blend`. A reconstrução usa as próprias imagens do ThreeDim. Nenhum quadro, música ou som do vídeo de referência foi inserido. A placa eletrônica do projeto original tem licença separada e não foi reproduzida.

### Voz e publicação

Liam em `eleven_v4`, uma tomada de 62,88 s em MP3 44,1 kHz, 192 kb/s. A [mixagem](mixar.py) só abre pausas em trechos de baixa energia e preserva a velocidade. Os 176 termos falados foram comparados com os tempos da gravação. Trilha de 120 BPM, estalos, pulso do motor, mola e sinais de embarque foram compostos localmente e mixados em camadas separadas. A chamada reutiliza voz, música e efeitos do episódio 018.

A consulta confirmou o plano Creator, a voz e saldo suficiente. A estimativa era de 979 créditos. O cabeçalho da resposta veio sem valor. O [relatório de uso](https://elevenlabs.io/docs/api-reference/usage/get) com `metric=credits` indicou **431 créditos** entre 17h26min15s e 17h26min17s UTC. A janela de 25 s que abrange a geração teve o mesmo total. Trata-se de um agregado de uso, sujeito a atividade simultânea. O [registro](consumo.json) conserva a unidade e o hash, sem dados de acesso. Nenhuma repetição paga.

O [texto de YouTube](descricao.txt) e a [legenda de Instagram](instagram.txt) creditam o projeto e distinguem a maquete da montagem original. Texto alternativo em inglês para a capa — “Nine pins, 450 pixels? A black arrow points to a notched tile as a lever connected to a copper coil turns its yellow face forward.” Antes de publicar, reconferir as [condições do ElevenLabs](https://elevenlabs.io/docs/help-center/legal/can-i-publish-the-content-i-generate-on-the-platform), o escopo do modelo e os avisos de conteúdo sintético da plataforma de destino. Sem publicação, envio ou agendamento.

### Repetir localmente

Partindo da raiz, com o kit Volt, o parecer e as tomadas privadas locais, Chromium, FFmpeg e os encerramentos aprovados. Os comandos abaixo reutilizam o áudio existente. A primeira chamada a `elevenlabs.py` é uma simulação.

```sh
E=episodes/025-fliptrack
node channels/hightechinseconds/kit.mjs --conferir
node channels/hightechinseconds/revisar.mjs "$E/leitura.json" --conferir "$E/audio.json"
python3 -B engine/production/elevenlabs.py "$E/audio.json"
node "$E/render.mjs" --validar
uv run --offline --no-project --python 3.12 --with numpy==2.5.5 --with scipy==1.18.1 python -B "$E/mixar.py"
node "$E/render.mjs" --previa
node "$E/render.mjs" --planos todos 1080
node "$E/render.mjs" --capa
node "$E/render.mjs" --corpo
node "$E/render.mjs" --finalizar
uv run --offline --no-project --python 3.12 --with numpy==2.5.5 --with scipy==1.18.1 python -B "$E/conferir.py"
```

Para um único contato, use `node episodes/025-fliptrack/render.mjs --prova 49.33,50.17,52.77,55.33,57.73 540`. Para refazer o editável, restaure os três STL originais da revisão registrada e defina `BLENDER` com o executável local. `"$BLENDER" --background --factory-startup --offline-mode --disable-autoexec --python-exit-code 1 --python episodes/025-fliptrack/modelar.py` substitui o editável, o GLB e o manifesto deste episódio. A reprodução normal usa o GLB já exportado.

## Verificação

Em 20/12/2026, Apple M4 com macOS 27.2.1, Blender 5.3.1, Three.js r187, Chromium 151.0.7922.34 com Metal, Node 26.15.0 e FFmpeg 9.1. Renderização sem cache de imagem e com voz gravada. A última prévia de 360 × 640 levou 18,77 s. Duas execuções das 84 amostras a 1080 × 1920 levaram 2,89 s e 2,79 s. O corpo levou 72,97 s e a montagem com o encerramento e a folha de contato levou 9,67 s.

- A [auditoria](conferir.py) confirmou AVC/H.264 BT.709, 1080 × 1920, AAC estéreo a 48 kHz, 30 fps, 66 s e 48,47 MiB. Há 49 blocos SRT no corpo e dois no convite. A mesma auditoria adapta em diretório temporário os caminhos e as unidades da edição para o [verificador vertical](../../.agents/skills/threedim-reels/scripts/revisar.mjs), sem alterar o recibo de produção.
- A leitura de cor no MP4 conferiu as 450 posições, incluindo 86 faces amarelas no quadro 623, e identificou nove bobinas no quadro 1005. Na linha 4, as colunas 33 a 36 produziram `1000`, `1001` e `1010` nos quadros 1239, 1279 e 1798. A peça extra saiu da coluna errada e completou o oito na repetição.
- As 84 amostras de início, meio e fim dos planos saíram idênticas nas duas execuções. A comparação com a entrega em YUV 4:2:0 indicou SSIM médio de 0,996718, mínimo de 0,982654. A cor de destaque ocupou em média 3,05% na amostra de 90 × 160, com máximo de 10,42%.
- A escuta isolada em mono preservou a fala, o contato da alavanca e o convite. Medimos −16,02 LUFS e −2,64 dBTP. A diferença entre a mixagem local e o áudio entregue foi de zero amostras nos 12 intervalos. A correlação mínima foi 0,99991. A chamada também ficou alinhada. Para repetir o ensaio de correlação do corpo e a comparação das imagens após a limpeza, gere de novo o mix e os 84 quadros de prova.
- O [painel de Produzidos](http://127.0.0.1:4317/painel?edicao=2026-12-20#produzidos) abriu o vídeo pela ficha. Em 360 × 640, o Chromium chegou aos 66 s sem travamentos ou perdas reportadas. Revimos os instantes críticos e o corte para Clique com uma simulação da área dos controles. Nenhuma das favoritas anteriores foi retirada. O FlipTrack aparece como favorito e oitavo vídeo produzido. Telefone físico e retenção de audiência ainda não testados.
- SHA-256 da entrega em `exports/025-fliptrack/reel.mp4` — `55fd93ab9633f7d0646fc04ae14510130f89e12dc08bea4c7fc80f81db0adf9e`.
- Os 122 testes de `make check` passaram, incluindo o [teste do movimento, das três terminações e da duração](../../channels/hightechinseconds/motion/finalizar.test.mjs) e o [histórico do canal](../../channels/hightechinseconds/pautas/montar.test.mjs).
