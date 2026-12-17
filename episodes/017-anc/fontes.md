# How Can More Sound Make It Quieter?

[Direção do HTIS](../../channels/hightechinseconds/README.md#motion) · [Narração](audio.json) · [Tempos de edição](edicao.json) · [Legendas](legendas.srt) · [Descrição para YouTube](descricao.txt)

Em 16/12/2026 o criador pediu três versões completas em motion de até 20 segundos para escolher uma linguagem de produção recorrente. Depois de assistir, pediu uma quarta versão com o desenho detalhado e as cores de A e a criatividade, o movimento e a batida de B. O verde intenso de B incomodou. C foi descartada e saiu do comparador e das entregas. Restaram três edições locais de 18 s, A, B e D. **D · Pulso foi aprovada como referência dos próximos vídeos.** O criador aprovou os [três finais](../018-htis-finais/README.md) para uso em ordem aleatória. O [primeiro sorteio](../../channels/hightechinseconds/motion/rotacao.json) trouxe **Lente**. Nenhuma conta recebeu os vídeos.

## Assistir à montagem final

Abra `exports/017-anc/reel.mp4`. Liam termina a demonstração e pergunta “Still curious? Follow along.” A [montagem](../../channels/hightechinseconds/motion/finalizar.mjs) conserva os primeiros 532 quadros da D e acrescenta 66 de Lente. O convite entra antes da transição antiga de volta à abertura. O arquivo `reel.srt` ao lado acompanha os 12 blocos até 19,933 s. O [SRT de 18 s](legendas.srt) continua servindo às versões de comparação.

## Comparar as direções

A D original continua em `exports/017-anc/04-pulso.mp4`. Para comparar, abra `exports/017-anc/comparar.html` mantendo os três MP4 nessa pasta. A página começa em **Só D**. No computador, use **A + D** ou **B + D** e clique no nome para trocar a escuta. Espaço alterna reprodução e pausa. As teclas A e B mostram a referência ao lado de D e selecionam o respectivo áudio. D volta à exibição individual. Em tela estreita, toque no nome. A [página](comparar.html) e o [empacotador](comparar.mjs) usam dois áudios AAC, os pôsteres e a identidade locais. A prancha `previa.jpg` reúne quatro quadros da D.

- **D · Pulso** — [Quarta montagem](pulso.mjs). A câmera entra na onda entre as conchas. “DISAPPEAR” se desfaz em fatias e a soma vira uma linha na primeira pausa. A entrada do microfone externo se abre para mostrar a cápsula em detalhe e um pulso segue até o chip. O movimento do diafragma revela “COPY.”, que vira junto com a onda. O pico e o vale se alinham no ouvido. As duas ondas continuam ativas acima da soma plana. A última passagem volta à pergunta inicial.
- **A · Esquema** — [Direção](esquema.mjs) baseada no diagrama de troca de calor da [primeira pesquisa](../../channels/hightechinseconds/pautas/lista.html). A câmera entra no fone e passa pelo microfone, circuito e alto-falante. Cliques, varreduras e pequenas notas acompanham a leitura de cada peça.
- **B · Impacto** — [Tipografia cinética](impacto.mjs) em Volt e preto. O texto da fala ocupa o papel da legenda. As letras de “COPY.” ganham uma segunda versão de cabeça para baixo. Cortes secos, graves curtos e percussão marcam as inversões.

Compare primeiro a clareza sem o som. Depois, com áudio, confira se a pessoa percebe as duas quedas do tom e consegue explicar por que há menos ruído com duas fontes ativas. A locução, as pausas e o experimento permanecem fixos. A e D têm arranjos diferentes. B e D têm áudio idêntico, o que facilita avaliar o efeito da direção visual. O teste não mede retenção de público.

## Roteiro e apuração

Abertura escolhida em inglês — “Hear that hum? Let's make it disappear... by adding more sound.” O tom começa 0,4 s antes de Liam. Alternativas consideradas foram “Which of these two sounds makes the room quieter?” e “Why do headphones play noise to block noise?” A escolhida permite conferir a promessa com o próprio áudio antes de apresentar a explicação. O final “Both sounds are still playing.” mostra as duas fontes e a soma plana. O identificador do canal fica na arte, sem interrupção na fala.

| Intervalo | Causa e resultado |
|---|---|
| 0–4,49 s | Ouça o tom de 240 Hz. A segunda pista entra com polaridade oposta até a soma chegar a zero. |
| 4,49–5,38 s | Pausa na locução e no arranjo. A linha representa o resultado para esse tom. |
| 5,38–9,40 s | No exemplo de cancelamento ativo, um microfone capta o ruído. O tom original volta a ficar audível. |
| 9,40–12,12 s | O alto-falante produz o sinal oposto. A montagem permite escutar a inversão isoladamente. |
| 12,12–14,56 s | Alinhe o pico de uma onda ao vale da outra no ponto de escuta. As duas amplitudes ficam iguais. |
| 14,56–18 s | A segunda pausa expõe o resultado. As duas fontes seguem ativas quando a fala volta. A imagem prepara a repetição. |

Fontes consultadas em 16/12/2026.

- A [explicação da Bose](https://www.bose.com/stories/how-do-noise-cancelling-headphones-work) sustenta o uso de microfones, processamento e produção de sinal oposto. Ruídos estáveis favorecem o efeito. O tamanho e a posição das peças são ilustrações de função.
- A [OpenStax, College Physics, seção 17.5](https://openstax.org/books/college-physics/pages/17-5-sound-interference-and-resonance-standing-waves-in-air-columns) descreve a soma de variações de pressão, a interferência destrutiva e o limite do cancelamento total. Na demonstração, um só tom recebe uma cópia com mesmo nível e sinal invertido. No fone real, latência, ajuste, geometria e sons imprevisíveis limitam a atenuação no ouvido.
- O [experimento de áudio](mixar.py) usa a mesma amostra de seno a 240 Hz e sua negativa em **cada** canal. A soma é feita antes da codificação. A inversão não é um efeito entre ouvido direito e esquerdo. Em 4,50–7,25 s e 14,57–17,97 s, cada componente mantém RMS superior a 0,06 e o pico absoluto da soma fica abaixo de 10⁻¹². A locução e as outras pistas são independentes. As curvas na tela são uma representação em câmera lenta. A oscilação física não é desenhada a 240 ciclos por segundo num vídeo de 30 fps.
- [Regras de uso do ElevenLabs](https://elevenlabs.io/docs/overview/administration/billing) e [perfil de voz](../../channels/hightechinseconds/canal.json) conferidos para o ensaio. Uma única leitura de Liam, modelo `eleven_v4`, plano Creator, 230 caracteres, 15,28 s. Original privado guardado com alinhamento. A simulação estimou 230 créditos. Houve variação de 101 créditos no saldo entre as consultas. O cabeçalho não informou o custo e o histórico consultado não forneceu recibo individual correspondente. Em consulta posterior ao [relatório de uso](https://elevenlabs.io/docs/api-reference/analytics/workspace/usage), a janela de dois segundos iniciada em 16/12/2026 às 22h13min18s UTC registrou um evento e 101 créditos. O total confere com a variação de saldo. Nenhuma nova geração ou efeito pago. A simulação posterior encontrou a tomada compatível.

## Produção e direitos

Gráficos originais em Canvas 2D. A consulta ao catálogo não indicou fones adequados. O [desenho vetorial](fone.mjs), os [grafismos compartilhados](grafismos.mjs) e as [camadas de composição](desenho.mjs) são editáveis. Este episódio dispensa malhas 3D. Identidade Volt 1.0 do titular, conferida pelo [manifesto](../../channels/hightechinseconds/kit.json). Efeitos e trilhas compostos localmente por síntese determinística. A área de inserção está neutra, sem anúncio. Na D, a gravação de Liam, os efeitos, o experimento e a música vieram do AAC da B, sem recodificação, chamadas pagas ou créditos adicionais.

A legenda do Instagram pode ser “Two sounds are playing. Why can't you hear the hum? Try it with the sound on. This is a single-tone demo. Real headphones work best on steady noise. @HighTechInSeconds”. Para a capa vertical, confira a imagem de cada abertura a 0,85 s. A [descrição para YouTube](descricao.txt) registra os limites do teste. Antes de postar, conferir o corte no telefone e os direitos aplicáveis na data de publicação.

## Reproduzir sem gerar voz

Na raiz do ThreeDim, com o kit, o Chromium do projeto, FFmpeg, FFprobe e a tomada local. Os arquivos `tomada/voz.mp3` e `tomada/tempos.json` ficam fora do Git. Os comandos abaixo não contatam o ElevenLabs. O render só substitui o MP4 correspondente após decodificar e validar a nova edição. Para renderizar um corte por vez, use `a`, `b` ou `d` em lugar de `todos`. D copia o áudio da B existente. Se B ainda não estiver em `exports/017-anc/`, D usa a mixagem WAV de B. Ao alterar essa mixagem, renderize B antes de D.

```sh
E=episodes/017-anc
node channels/hightechinseconds/kit.mjs --conferir
node "$E/render.mjs" --srt
uv run --offline --no-project --python 3.12 --with numpy==2.5.5 --with scipy==1.18.1 "$E/mixar.py"
node "$E/render.mjs" todos
node "$E/comparar.mjs"
uv run --offline --no-project --python 3.12 --with numpy==2.5.5 --with scipy==1.18.1 "$E/conferir.py"
```

Para revisar quadros sem substituir o MP4, use por exemplo `node "$E/render.mjs" d --prova 0.85,3.7,11.38,14.1,16.95 360`. O render consulta o tempo absoluto do quadro. As pistas WAV e provas PNG são reconstruíveis em `.cache/threedim/017-anc/`. Remova apenas os intermediários desta execução após a validação. Com os MP4 da D e dos [finais](../018-htis-finais/README.md#reproduzir-localmente) disponíveis, execute `node channels/hightechinseconds/motion/finalizar.mjs 017-anc`. A [rotação](../../channels/hightechinseconds/README.md#finais) preserva a escolha desta edição.

## Medições

Mac com Apple M4, Node 26.15.0, Chromium 151.0.7922.34, FFmpeg 9.1, Canvas 2D. H.264, BT.709, 1080 × 1920, 30 fps, 540 quadros em cada corte. AAC estéreo a 48 kHz. Tempos da última passagem local por versão, incluindo exportação e validação, sem cache de imagens, com áudio já mixado e navegador comum aberto. Não incluem desenvolvimento, voz, composição sonora nem revisão humana.

| MP4 em `exports/017-anc/` | Tempo | Tamanho | LUFS integrados | Pico real | SHA-256 inicial |
|---|---:|---:|---:|---:|---|
| `01-esquema.mp4` | 19,31 s | 10,70 MiB | −15,81 | −2,66 dBTP | `4fa4689c414f` |
| `02-impacto.mp4` | 8,69 s | 11,25 MiB | −15,81 | −2,64 dBTP | `7fd17df2bed0` |
| `04-pulso.mp4` | 25,36 s | 13,00 MiB | −15,81 | −2,64 dBTP | `8525d2a12434` |

A [auditoria local](conferir.py) decodificou os 1.620 quadros das três versões ativas. Para estimar a fração verde viva, reduziu cada quadro para 180 × 320 por média de área e contou os pixels com R ≥ 130, G ≥ 165, G > R e B < 95 em RGB de oito bits. Em A, média de 0,74% e máximo de 2,36%. Em B, média de 34,97% e máximo de 81,83%. Em D, média de 0,57% e máximo de 1,58%. A medida descreve a área de cor. O conforto visual depende de quem assiste e da tela.

Foram conferidos cor, legendas, duração, tom, volume integrado, pico e sinal mono. A e B conservaram os arquivos originais. A soma SHA-256 dos pacotes de áudio é idêntica em B e D, com início `6d0e6c79cbee`. Nenhum deslocamento de amostras na correlação da decodificação com as mixagens. Entre 4,63 e 5,20 s e entre 14,78 e 15,37 s, o RMS após AAC ficou abaixo de −95 dBFS nas três versões. Revisados começo, meio e fim das ações e o som separado. No Chromium, o teste do comparador incluiu reprodução integral, comparação, troca de áudio, busca, retorno ao início e telas emuladas de 320 a 1.400 px. A direção D foi aprovada. A verificação em telefone físico segue aberta.

### Verificação do corte com Lente

A primeira junção local levou 3,04 s no mesmo Mac, com os dois MP4 prontos e sem montagem anterior em cache. São 598 quadros em 19,933 s, 14,78 MiB e SHA-256 iniciado por `c813ce89cd03`. Os 598 pacotes de vídeo H.264, em ordem de exibição, conferem com os originais. O áudio foi recomposto em AAC estéreo a 48 kHz, com uma saída de 15 ms no efeito da D. Medidas de −15,99 LUFS e −2,64 dBTP. A correlação das duas partes com as gravações correspondentes indicou deslocamento de zero amostras. O tom de 240 Hz e as duas pausas foram preservados. A passagem para o convite e a volta ao início foram revistas com e sem som. No Chromium em 360 × 640, a reprodução chegou ao último quadro e voltou ao primeiro sem perda de quadros. O segundo processamento reutilizou a entrega. Não houve nova geração de voz nem de efeitos.
