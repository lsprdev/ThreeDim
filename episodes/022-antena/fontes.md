# How Did an Antenna This Big Fit Inside That Rocket?

[Pauta do painel](../../channels/hightechinseconds/pautas/2026-12-17.md#pauta-antena) · [Revisão anterior à voz](revisao.md) · [Roteiro](leitura.json) · [Narração](audio.json) · [Edição](edicao.json) · [YouTube](descricao.txt) · [Instagram](instagram.txt)

Short do @HighTechInSeconds em inglês americano, concluído em 17/12/2026. As hastes do refletor do Taijing-6 se dobram em trechos. Isso reduz o espaço que ele ocupa na carenagem. Depois de aberto, o refletor grande ajuda a captar os ecos que o radar usa para formar imagens. Um campo na curva de um rio dá ao espectador uma tarefa que só termina com a imagem simulada da enchente.

## Entrega

O [vídeo no Studio](http://127.0.0.1:4317/media/022-antena/reel) tem 88,6 s, incluindo 2,2 s do encerramento **Segundos**. A estimativa de 72 s do painel cresceu para acomodar o exemplo do guarda-chuva, a abertura em órbita e a comparação do campo antes e depois da cheia. A conversa entre narração e imagem determinou as pausas.

- Em `exports/022-antena/`, `reel.mp4` contém o vídeo com texto na imagem. `reel.srt` guarda as legendas em inglês, `capa.jpg` contém a capa vertical e `previa.jpg` mostra doze momentos do vídeo.
- Texto alternativo da capa em inglês — A folded satellite antenna sits inside the nose of a rocket on the left. An arrow points to the same antenna unfolded above Earth, with a wide, lime-green mesh reflector and two solar wings. The headline reads “How did that fit?”
- A [ficha](projeto.json) relaciona esta entrega à pergunta da edição de 17 de dezembro. A [rotação](../../channels/hightechinseconds/motion/rotacao.json) fornece o histórico de produzidos. A publicação fica a cargo do canal.

## Montagem

| Intervalo | Direção |
|---|---|
| 0–3,76 s | Recuar da antena aberta para a silhueta estreita da carenagem. Os lados que ultrapassam o contorno ficam marcados. |
| 3,76–9,15 s | Preencher o piso da sala de 20 por 16 pés e comparar as duas áreas. |
| 9,15–20,04 s | Mostrar o Taijing-6, apresentar a MinoSpace e escolher um campo na curva de um rio. As nuvens cobrem a plantação. |
| 20,04–33,72 s | Fechar o guarda-chuva, isolar uma vareta e fazer a ponta marcada girar em torno de um pino. |
| 33,72–43,84 s | Passar da vareta para as hastes do refletor e comparar a altura de dois conjuntos fechados. |
| 43,84–53,77 s | Fechar a carenagem, lançar a Kinetica-1 no mar, mostrar a separação e abrir os painéis e a malha em órbita. |
| 53,77–64,8 s | Voltar ao campo encoberto. Mostrar os pulsos, os ecos na terra irregular e a diferença entre duas antenas que recebem a mesma onda. |
| 64,8–73,72 s | Formar a imagem do vale. Na superfície lisa da água, desviar o sinal e escurecer a amostra do rio. |
| 73,72–82,72 s | Deslizar a divisão entre os dois mapas simulados. A mancha escura se transforma na água que avança sobre o campo. |
| 82,72–86,4 s | Mostrar as nuvens que ainda escondem o chão. Recuar até reencontrar a antena do início. |
| 86,4–88,6 s | Reutilizar a [assinatura com o relógio](../018-htis-finais/README.md) e a voz original de Liam. |

## Fatos e limites da ilustração

Consultas de 17/12/2026.

- **Missão.** A [MinoSpace](https://www.minospace.cn/news_detail.html?id=265) informa que projetou o satélite de radar Taijing-6 e confirmou a abertura dos painéis solares e da antena em órbita. A [CAS Space](https://www.cas-space.com/article/641.html) documenta o voo Y16 da Lijian-1, também chamada Kinetica-1, em 16/12/2026, a partir do mar próximo a Rizhao, na China. Foi a mesma missão do fim do [episódio 021](../021-mar/fontes.md). Aqui vemos apenas a carga que interessa à pergunta. Havia dois satélites a bordo.
- **Área e altura.** A [fabricante](https://www.minospace.cn/news_detail.html?id=265) informa área aberta superior a 30 m². Uma sala de 20 × 16 pés tem 320 pés quadrados, equivalentes a 29,7289728 m². O limite de 30 m² corresponde a aproximadamente 322,92 pés quadrados. A tela usa a comparação conservadora “> 320 ft²”. A altura recolhida é cerca de 45% menor que a de um modelo convencional de hastes radiais, segundo a mesma fonte. A régua normaliza as duas alturas em 100 e cerca de 55. A medida exclui o corpo do satélite. A reportagem da [WAM](https://www.wam.ae/en/article/17kvds3-china-launches-satellite-with-worlds-largest-space) serve como repercussão. Deixamos de fora a alegação de recorde.
- **Movimento.** As fotografias de referência no comunicado da MinoSpace mostram o feixe e o refletor aberto. A animação utiliza o princípio das hastes dobráveis. O número de varetas, as proporções, o ângulo dos pinos, a sequência e a velocidade são escolhas de ilustração. Simulamos o conjunto em dois trechos por haste para tornar visível o efeito de uma dobra adicional. O vídeo não contém fotos da fabricante nem filmagem real do voo.
- **Sinal.** O [guia de radar da NASA](https://science.nasa.gov/mission/nisar/get-to-know-sar/) explica como os pulsos atravessam as nuvens, interagem com a superfície e retornam ao sensor. Mantidos o comprimento de onda, a eficiência, a orientação e a intensidade da onda incidente, uma [antena receptora de maior abertura](https://www.nasa.gov/directorates/stmd/nasa-tech-breathes-life-into-potentially-game-changing-antenna-design/) pode captar mais potência. Os traços luminosos mostram o princípio qualitativo. A animação simplifica o processamento dos ecos e omite o movimento necessário à síntese de abertura.
- **Cheia simulada.** Na [explicação da NASA](https://science.nasa.gov/mission/nisar/get-to-know-sar/), água lisa observada de lado tende a direcionar a reflexão para longe do radar. Ondas, vegetação e construções podem gerar retornos mais fortes. Uma mancha escura sozinha não prova inundação. O exemplo usa um campo colhido, o desenho anterior à cheia e a continuidade com o rio. A [paisagem](vale.mjs), a textura granular e o mapa de inundação são sintéticos. A descrição, a narração e o letreiro indicam essa simulação.

## Recursos e áudio

- A referência visual foi o ensaio da antena no [painel do HTIS](../../channels/hightechinseconds/pautas/lista.mjs). O [modelo original](antena.glb) foi criado com [esta fonte em Blender](modelar.py). O editável `local/022-antena/antena.blend` guarda os protótipos. O [manifesto](modelos.json) fixa parâmetros, grupos e SHA-256. Os objetos Kinetica, Navio, Estrutura, Berco e Oceano do [episódio anterior](../021-mar/modelos.json) fornecem o lançador e a plataforma, com o [mar animado](../021-mar/oceano.mjs). As duas metades novas da carenagem substituem a ogiva anterior.
- Na [animação em Three.js](modelo.mjs), a posição da malha e o movimento das peças usam os mesmos [ângulos de abertura](antena.mjs). A haste externa gira ao redor da ponta da interna. A [demonstração da vareta](dobra.mjs) e o [diagrama dos ecos](radar.mjs) usam o desenho técnico em motion. A superfície lateral do módulo e a faixa de campanha permanecem neutras. Os vetores e as fontes vêm do kit privado do canal.
- O [registro de consumo](consumo.json) distingue estimativas de débitos. O extrato do ElevenLabs em 17/12 atribuiu **554 créditos** à tomada de Liam e **48** à abertura da malha, total de **602**. Houve duas gerações, sem reprocessamento pago. A voz e o efeito de 4,4 s ficam em `episodes/022-antena/tomada/`. O som de motor veio da [tomada do 019](../019-starship/consumo.json) e o encerramento da rotação aprovada.
- A [mixagem](mixar.py) usa 45 compassos a 125 BPM, cinco faixas de trabalho, atenuação sob a fala e uma pausa na batida durante a abertura. Os sons de rádio, das travas e da cena orbital são recursos narrativos. A trilha é original do episódio. Nenhum arquivo de voz, chave ou dado de sessão acompanha o código.

## Reprodução local

O kit do canal, as tomadas e os encerramentos são privados e ficam fora do Git. O modelo GLB já acompanha o código. Para reconstruir o editável e reexportar o GLB, defina `BLENDER` com o caminho do executável e use `"$BLENDER" --background --factory-startup --python-exit-code 1 --python episodes/022-antena/modelar.py`. O comando substitui o modelo e o registro do 022.

Na raiz do projeto, com as dependências instaladas e o parecer aprovado disponível no ambiente local, a montagem reutiliza as tomadas existentes.

```sh
E=episodes/022-antena
node channels/hightechinseconds/kit.mjs --conferir
node channels/hightechinseconds/revisar.mjs "$E/leitura.json" --conferir "$E/audio.json"
node "$E/render.mjs" --validar
uv run --offline --no-project --python 3.12 --with numpy==2.5.5 --with scipy==1.18.1 "$E/mixar.py"
node "$E/render.mjs" --planos
node "$E/render.mjs" --capa
node "$E/render.mjs" --corpo
node "$E/render.mjs" --finalizar
uv run --offline --no-project --python 3.12 --with numpy==2.5.5 --with scipy==1.18.1 "$E/conferir.py"
```

Para conferir instantes separados, use `node "$E/render.mjs" --prova 1.5,3,7.8,32.3,52.1,78.4 540`. A opção `--planos todos 1080` grava o início, o meio e o fim de cada plano em Full HD. A [finalização](../../channels/hightechinseconds/motion/finalizar.mjs) usa o corpo do cache, conserva a ordem dos pacotes de vídeo e reaproveita a mesma chamada nas remontagens. A [auditoria](conferir.py) mede o alinhamento do corpo se a mixagem ainda estiver disponível. Depois de verificar a entrega, basta manter `final.json` no cache do episódio.

## Verificação

Apple M4, macOS 27.2.1, Blender 5.3.1, Three.js r187, Node 26.15.0, Chromium 151.0.7922.34 com Metal e FFmpeg 9.1. As provas dos 42 planos levaram 1,72 s em 360 × 640 e 5,60 s em 1080 × 1920. O corpo completo em Full HD a 30 fps levou 111,73 s sem cache de imagem. A incorporação do encerramento e a geração da prévia levaram 13,03 s.

- **Entrega.** H.264, BT.709, áudio AAC estéreo a 48 kHz, 2.658 quadros, 69.500.019 bytes (66,28 MiB). SHA-256 `6c03ba37f2f10860bb0e15eb3515792bb5160bbf885338c06eeb20bab5e1140f`.
- **Imagem.** Conferidos 126 instantes do corpo e a entrada, meio e saída da assinatura. A comparação por SSIM de cada prova em resolução nativa com seu quadro no vídeo deu média de 0,9966 e mínimo de 0,9829. O teste acompanhou o ponto em 61 quadros da rotação do guarda-chuva e mediu a malha passando de 156 a 792 px de largura projetada em cinco amostras da animação. O mesmo campo passou de claro para escuro entre os mapas e para azul no exemplo em cores. O verde vivo ocupou 0,65% da imagem reduzida em média, com pico de 3,79%.
- **Som e texto.** Escuta completa, 56 blocos contíguos de legendas, −15,99 LUFS e pico de −2,13 dBTP. Diferença de zero amostras nas 11 janelas da mixagem e no convite.
- **Studio.** Reproduzido pelo botão da seção [Produzidos](http://127.0.0.1:4317/painel#produzidos) no Chromium em janela de 360 × 640 até 88,6 s e reiniciado sem interrupções ou perdas registradas. O [teste da antena](../../channels/hightechinseconds/motion/finalizar.test.mjs) abrange 101 posições das hastes, as duas medidas, o roteiro e os três convites. O [teste do histórico](../../channels/hightechinseconds/pautas/montar.test.mjs) confirma o vínculo com a pauta e a detecção de outra pergunta igual.
- **Em aberto.** A leitura por espectadores novos, a reprodução em telefone físico e a sobreposição dos botões de cada rede precisam de observação posterior. O vídeo foi preparado para publicação. Não houve envio às redes.
