# Could One Second Save Starship’s Booster?

[Pauta original](../../channels/hightechinseconds/pautas/2026-12-16.md#pauta-starship) · [Narração e motor](audio.json) · [Montagem](edicao.json) · [YouTube](descricao.txt) · [Instagram](instagram.txt)

Short de 76,6 s em inglês americano para @HighTechInSeconds, concluído em 17/12/2026. O pedido de um pouco mais de um minuto ampliou os 36 s da pauta. O tempo extra mostra a diferença entre girar o propulsor e inverter a direção em que ele se move. A cena final ilustra a meta do voo 16. Antes de postar, reveja o [estado da missão](https://www.spacex.com/launches/starship-flight-16) para conferir se o futuro ainda faz sentido. O material ficou local, sem campanha.

## Entrega

- `exports/019-starship/reel.mp4` contém 2.232 quadros da história e os 66 do encerramento **Clique**, registrado na [rotação](../../channels/hightechinseconds/motion/rotacao.json). O pedido para seguir só entra depois da resposta. O arquivo `reel.srt` na mesma pasta acompanha a fala inteira, inclusive o convite.
- `capa.jpg` é o quadro 42, em 1,40 s. A pergunta e o cronômetro aparecem junto à nave. `previa.jpg` reúne 12 imagens da entrega. Título do YouTube em [projeto.json](projeto.json), seguido da descrição em [descricao.txt](descricao.txt). Use [instagram.txt](instagram.txt) como legenda do Reel.
- Texto alternativo em inglês — “An illustrated Starship climbs above Earth beside a one-second timer. Two sets of engines dim a second apart. An arrow shows Super Heavy reversing course before a possible tower catch.”

## O que o público descobre

A pergunta gravada foi “Could one second save a rocket?” A instrução “Watch the flames” convida a pessoa a notar o que muda antes da explicação. “Which booster shuts down first?” privilegiaria a comparação visual. “Why did the tower catch only half the rocket?” colocaria o mistério no voo anterior. A primeira opção liga o intervalo à volta do propulsor e dá sentido à segunda demonstração, em tempo real.

| Tempo | Imagem e som |
|---|---|
| 0–8,45 s | A câmera sai do foguete e compara as chamas dos dois planos de voo. O som do lado direito cai em 3,80 s. O do esquerdo, em 4,80 s. O cronômetro completa um segundo. |
| 8,45–16,32 s | A ponta da nave identifica a parte capturada no voo 15. A silhueta incompleta revela o propulsor ausente. A fita volta cerca de 22 horas e meia. |
| 16,32–23,44 s | Super Heavy sobe, leva a nave para longe da torre e se separa dela. |
| 23,44–34,48 s | Mesmo depois do giro, a seta de velocidade aponta para longe da base. Com a reignição, ela encolhe e se inverte. A fala dá nome à manobra depois de mostrá-la. |
| 34,48–42,59 s | O nível baixo explica o fim antecipado da queima de retorno. O mapa acompanha o desvio para o mar. |
| 42,59–52,10 s | A vista de baixo mostra a maior parte dos 33 motores apagando. Dois relógios de missão mostram a mudança planejada de 2min19s para 2min18s. |
| 52,10–64,76 s | Em 54,70–55,70 s, a música e a fala cedem espaço para um segundo de motor. Os 25 pesos dão escala à vazão a plena potência. O indicador mostra por que a potência naquele instante importa. |
| 64,76–74,40 s | A reserva alimenta a manobra de retorno e a frenagem. Os braços da torre reencontram a metade que faltava, com a indicação de que é o objetivo do próximo voo. |
| 74,40–76,60 s | “If that clicked, hit follow.” A trava da torre dá lugar à tecla do [final aprovado](../018-htis-finais/README.md). |

## Apuração e limites

Consultas à SpaceX e à Ars Technica em 16/12/2026, horário de São Paulo. Revisão da física em 17/12/2026.

- [Voo 15 da SpaceX](https://www.spacex.com/launches/starship-flight-15) — o cronograma previa o corte da maioria dos motores aos 139 s. No relato pós-voo, 33 propulsores Raptor atuaram na subida e 32 reacenderam na queima de retorno. Com pouco combustível, essa queima terminou cedo. O sistema abortou a captura e desviou para o mar. Houve uma queima de pouso sobre a água antes da terminação de voo. A cena termina no desvio. A torre recebeu o estágio superior cerca de 22,5 h depois da partida.
- [Voo 16 da SpaceX](https://www.spacex.com/launches/starship-flight-16) — a tabela previa o corte da maioria dos motores aos 138 s, separação aos 140 s, início da queima de retorno aos 145 s, queima de pouso aos 364 s e tentativa de captura aos 389 s. A empresa descreveu várias mudanças para aumentar a reserva. O segundo vem da diferença entre dois cronogramas. A empresa ainda investigava a causa original da baixa massa de combustível no voo 15. Nenhuma captura ou economia específica é garantida.
- [Sistema Starship](https://www.spacex.com/vehicles/starship) — o primeiro estágio usa metano e oxigênio líquidos. A vista inferior ilustra 20 motores no perímetro e 13 no centro. A representação dos que permanecem acesos é esquemática. As escalas de tempo, as trajetórias, o nível dos tanques, o empuxo e o mecanismo da torre são ilustrações didáticas. Os únicos intervalos exibidos na duração real são as demonstrações de um segundo.
- [Eric Berger, Ars Technica, 14/12/2026](https://arstechnica.com/space/2026/12/spacex-sets-next-starship-flight-for-sunday-with-tweaks-to-catch-booster/) — a estimativa de cerca de 25 toneladas métricas de propelente por segundo vale para o conjunto dos 33 motores a plena potência. O valor inclui combustível e oxidante. Para estimar a economia real seria necessário conhecer a vazão de cada motor ao longo das duas sequências.
- O Glenn Research Center da NASA explica a [inércia](https://www1.grc.nasa.gov/beginners-guide-to-aeronautics/newtons-laws-of-motion/) e a [relação entre vazão e empuxo](https://www1.grc.nasa.gov/beginners-guide-to-aeronautics/rocket-thrust-equation/). A seta isola a componente horizontal da velocidade em relação à base.

## Produção e uso de mídia

A [direção D · Pulso](../../channels/hightechinseconds/README.md#motion) usa Canvas 2D e o kit Volt 1.0 verificado localmente. [Veículos](veiculo.mjs), [torre, Terra e tipografia](arte.mjs) e [movimentos](cena.mjs) foram desenhados para este episódio. A ThreeDim Library não tinha um veículo correspondente. A montagem usa apenas ilustração vetorial original, sem malhas novas, filmagens ou áudio de transmissões. O espaço para campanha ficou vazio.

A [mixagem](mixar.py) mantém voz, motor, efeitos e trilha em pistas independentes. Liam narra em inglês americano. O motor é um efeito sintético de seis segundos. A trilha original de 120 bpm, travas, impactos, rebobinado e pulsos são gerados localmente. A variação de volume preserva o sentido mesmo com um único alto-falante.

O [registro de consumo](consumo.json) conserva modelos, resumos SHA-256 e tempos UTC. O planejamento previu 1.118 créditos para a voz e 240 para o efeito. A [consulta de uso](https://elevenlabs.io/docs/api-reference/analytics/workspace/usage) do plano Creator mostrou 492 e 66 créditos nas respectivas janelas de dois segundos, 558 no total. São valores agregados por janela, sem recibo individual na resposta. Foram duas gerações, sem reprocessamento pago. A simulação seguinte encontrou ambas as tomadas e estimou zero crédito adicional. O convite reutiliza a gravação do 018. Consulte os [termos de publicação do ElevenLabs](https://elevenlabs.io/docs/help-center/legal/can-i-publish-the-content-i-generate-on-the-platform) e o [procedimento do projeto](../../docs/17-audio.md) ao distribuir.

## Reprodução local

Na raiz do ThreeDim, com o kit local, as tomadas privadas conferidas em `episodes/019-starship/tomada/`, os [encerramentos prontos](../018-htis-finais/README.md#reproduzir-localmente) e as dependências já disponíveis, execute os comandos abaixo. A consulta de voz apenas simula o reuso. Nenhum comando faz geração paga.

```sh
E=episodes/019-starship
node channels/hightechinseconds/kit.mjs --conferir
python3 -B engine/production/elevenlabs.py "$E/audio.json"
uv run --offline --no-project --python 3.12 --with numpy==2.5.5 --with scipy==1.18.1 "$E/mixar.py"
node "$E/render.mjs" --corpo
node "$E/render.mjs" --finalizar
uv run --offline --no-project --python 3.12 --with numpy==2.5.5 --with scipy==1.18.1 "$E/conferir.py"
```

Para revisar apenas a imagem, use `node "$E/render.mjs" --planos` ou `node "$E/render.mjs" --prova 1.4,4.3,55.2,73.9 540`. A opção `--previa` requer a mixagem e produz o corpo em 360 × 640. O [render](render.mjs) valida as palavras e os cortes. A origem `super-heavy.mp4` fica em `.cache/threedim/019-starship/` até a aprovação técnica. Na montagem, os pacotes H.264 mantêm a ordem e o conteúdo. O áudio recebe o ajuste de saída e a junção com o convite. Depois da conferência, os intermediários podem ser removidos, mantendo `final.json` e as tomadas.

## Verificação

Apple M4, Node 26.15.0, Chromium 151.0.7922.34, FFmpeg 9.1. A última mixagem levou 6,66 s com as tomadas locais. A prévia levou 22,22 s e o corpo em 1080 × 1920 levou 126,61 s com validação, sem cache de imagem. A primeira montagem levou 8,83 s com os dois vídeos locais prontos. A repetição reutilizou a entrega e conservou o sorteio.

- MP4 com 44.462.714 bytes (42,40 MiB), H.264, BT.709, 30 fps, 2.298 quadros e AAC estéreo de 48 kHz. SHA-256 `a4899e884dda3edf85cee4ab54440d646214c840ba53973889d202b3bea677e3`.
- A [auditoria](conferir.py) confirmou os 47 blocos do SRT até 76.600 ms, a decodificação completa e os 30 quadros de luz no bocal. Na amostragem em 90 × 160, o verde vivo ocupou em média 0,40% e no máximo 3,61% da imagem.
- Áudio final em −16,0 LUFS integrados e pico de −2,62 dBTP. Em mono, a intensidade dos motores passou de −19,7 a −25,2 e depois a −44,4 dBFS nas três janelas da demonstração inicial. A correlação cruzada com a mixagem indicou deslocamento de zero amostras nos dois cortes, no pulso e na resposta. A mesma conferência com o final Clique deu zero.
- Revisão de início, meio e fim dos 30 planos do corpo, da emenda e do som isolado. Em tela emulada de 360 × 640 no Chromium, o vídeo voltou ao quadro zero sem perda de quadros. A revisão em aparelho físico, com os controles das redes, e a resposta do público seguem abertas.
