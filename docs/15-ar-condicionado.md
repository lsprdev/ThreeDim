# 15 · Ar-condicionado e patrocínio em cena

[Assistir ao Reel](http://127.0.0.1:4317/media/006-ar-condicionado/reel) · [Abrir o quarto](http://127.0.0.1:4317/cena/006-ar-condicionado) · [Fontes e direitos](../episodes/006-ar-condicionado/fontes.md) · [Texto do post](../episodes/006-ar-condicionado/descricao.txt) · [Índice](README.md)

## O que mostrar na apresentação

Davi quer que o quarto chegue a 24 °C. Ele baixa o controle até 17 °C e revela um lote de fones para revenda. Entre 16,4 e 22,7 segundos a câmera acompanha a etiqueta da ATC na caixa. A fala identifica o patrocinador, explica o serviço e remete à descrição. Em seguida o vídeo volta ao mesmo quarto e compara os dois ajustes. O corte da condensadora mostra por que a duração do funcionamento muda. A comparação vale para a simulação de velocidade fixa.

Em **Projetos**, use **Reel** para ver a montagem completa. A capa abre o rascunho 3D de oito segundos com seis elementos editáveis. A caixa aparece sem marca nesse estudo. A [montagem](../episodes/006-ar-condicionado/film.ts) controla a etiqueta, as ações, as câmeras, os efeitos e os visores do vídeo final. Salvar o rascunho mantém a entrega intacta.

## Como trocar a inserção

O [modelo da caixa](../library/objects/ar_condicionado.py) inclui uma superfície com UV chamada `Etiqueta` no conjunto `Lote`. O [Three.js aplica a textura](../episodes/006-ar-condicionado/graphics.ts) ao material dessa superfície. A perspectiva e a luz acompanham a câmera. A marca fica fora do GLB.

- **Repetir a demonstração** — `pnpm threedim render ar-condicionado`. Usa a [campanha de teste](../episodes/006-ar-condicionado/campanha.json) e a tomada local. Se a entrega e as entradas estiverem intactas, reaproveita o MP4.
- **Retirar a inserção** — `pnpm threedim render ar-condicionado --sem-patrocinio`. Remove os dois planos da etiqueta, a identificação, o trecho de áudio, a música correspondente e as cinco legendas da campanha. As caixas e os fones continuam na história. O vídeo passa a 44,7 segundos.
- **Trocar a campanha** — copie a nova arte e uma leitura isolada para `local/006-ar-condicionado/`. No arquivo de campanha, ajuste `name` (texto sob o símbolo), `site` (domínio), `color` (fundo em hexadecimal) e `logo` (nome de arquivo SVG, PNG ou JPG). Adicione `voice` (nome do MP3 ou WAV de 5 a 6,3 s) e `cues` (lista de objetos com `start`, `end` em segundos relativos ao início da inserção e `text`). Use intervalos ordenados dentro de 0 a 6,3 s. Confira a palavra “patrocinador” tanto na fala quanto nas legendas. O [validador](../episodes/006-ar-condicionado/render.ts) verifica os tempos e o texto. A revisão da fala é humana. Execute o comando de demonstração.

Toda mudança de campanha exige nova renderização. As animações e a voz da história são reaproveitadas. A [mixagem](../episodes/006-ar-condicionado/mix.ts) troca apenas a janela comercial da leitura original. Os comandos não fazem chamadas ao ElevenLabs. Cada comando substitui a entrega única em `exports/006-ar-condicionado/reel.mp4` após validar o arquivo e atualiza o [SRT](../episodes/006-ar-condicionado/legendas.srt). Revise separadamente a descrição, o destino do link e o aviso de demonstração.

## Regra editorial para novos episódios

Escolha a superfície durante o roteiro e mantenha-a neutra até a confirmação da campanha. Um marcador discreto pode ser usado na prévia. Uma única marca comercial por vídeo e no máximo dois vídeos patrocinados por dia, verificados no planejamento editorial. Em 5 a 8 segundos, diga “patrocinador”, identifique a empresa, sua atividade e onde encontrá-la. Retome a história. Comece a descrição patrocinada com `#publi`. Em testes como este, identifique a simulação. Verifique as autorizações antes de qualquer divulgação.

## Como reproduzir a cena

A produção usa os [nove GLBs identificados por SHA-256](../episodes/006-ar-condicionado/modelos.json) na biblioteca local do Studio. O [elenco](14-elenco.md) fornece Davi. As fontes editáveis são `local/biblioteca/davi.blend` e `local/006-ar-condicionado/quarto.blend`. O filme também requer `episodes/006-ar-condicionado/tomada/voz.mp3` e, na demonstração, a arte local da ATC. Essas mídias ficam fora do Git.

Para reconstruir os oito conjuntos a partir do código em uma biblioteca nova, instale o elenco com `make acervo` e use o Blender 5.3.1 com Arial Bold do macOS. A reconstrução parte do código e ignora edições manuais feitas no arquivo do Blender.

```sh
mkdir -p .cache
pasta=$(mktemp -d .cache/quarto-XXXXXX)
blender -b --factory-startup --offline-mode --disable-autoexec --python-exit-code 1 \
  --python library/objects/ar_condicionado.py -- "$pasta"
node episodes/006-ar-condicionado/import.ts "$pasta"
```

A [importação](../episodes/006-ar-condicionado/import.ts) gera miniaturas, atualiza o manifesto e cria o rascunho apenas se ainda não existir. Para renderizar na máquina de produção, use os GLBs já instalados. Os oito conjuntos reconstruídos preservaram os triângulos, a orientação, as posições e os atributos de vértice. Ao mudar a ordem dos triângulos de Quarto, Indicador e Condensadora, o exportador pode produzir novos hashes para a mesma geometria.

## Validação de 13/12/2026

Apple M4, macOS 27.2.1, SSD externo, Node 26.15.0, FFmpeg 9.1, Three.js r187 e Chromium 151.0.7922.34 com ANGLE Metal. Sem cache, a entrega com ATC levou 1,67 s de mixagem, 0,45 s de inicialização, 48,78 s de renderização e codificação e 6,11 s de verificação.

- MP4 vertical H.264 em 1080 × 1920, 30 fps, 1.530 quadros, 51 s. AAC estéreo a 48 kHz, volume integrado de −15,6 LUFS e pico verdadeiro de −2,5 dBTP.
- Conferidos 75 quadros do MP4, no início, meio e fim dos 25 planos. Reprodução e busca no player do Studio pelo Chromium, incluindo a etiqueta, a tela dividida e o fechamento. O teste não cobre os aplicativos das redes sociais.
- [Teste de edição](../engine/renderer/tests/ar.test.ts) para os cortes, tempos e legendas. Renderizações temporárias completas de 1.341 quadros sem marca e 1.530 com a mesma campanha aplicada por arquivos separados de logo, áudio e legendas. O segundo teste preservou integralmente o SRT. O adaptador rejeitou a troca de logo sem nova fala.
- SHA-256 do vídeo apresentado com a ATC em 13/12/2026 — `f534bc749f8d61f2436147f74f46303c59e9c52730b5e4a617e903f0b614b639`.
