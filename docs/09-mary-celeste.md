# 09 · Mary Celeste

[Índice](README.md) · [Fontes e escolhas de direção](../episodes/003-mary-celeste/fontes.md) · [Checklist](../CHECKLIST.md#fase-1)

## Assistir e inspecionar

Rode `make` para o app ou `make web` para o navegador. Em [Projetos](http://127.0.0.1:4317/projetos), clique em **Assistir** no Mary Celeste para assistir ao [MP4 local](http://127.0.0.1:4317/media/003-mary-celeste/reel). A capa abre o [veleiro interativo](http://127.0.0.1:4317/#ambientes/ocean). Experimente **9:16**, **Entardecer** e **Reproduzir**. O visor da biblioteca mostra uma amostra de oito segundos. O porão, a carta, o acabamento da lente e o som fazem parte da montagem do vídeo.

O [oceano](../library/environments/ocean.ts) tem casco, convés, timão, mastros, cabos, velas deformáveis e iluminação. As mesmas quatro ondas que deslocam a superfície do [mar](../library/environments/sea.ts) alimentam as amostras de altura, inclinação lateral e longitudinal do casco. A animação é determinística, com movimento aproximado. O [veleiro](../library/objects/brigantine.ts) é uma interpretação artística. A [direção dos 15 planos](../episodes/003-mary-celeste/edit.ts) distingue a reconstituição, as ilustrações e a hipótese sobre o abandono.

## Produzir novamente

Com as dependências do [Studio](08-biblioteca.md), Chromium, FFmpeg, FFprobe e a tomada local já gravada, execute na raiz

```sh
pnpm threedim render mary-celeste
```

O [adaptador](../episodes/003-mary-celeste/render.ts) confere o SHA-256 de `episodes/003-mary-celeste/tomada/voz.mp3`, os tempos de legenda e a assinatura das fontes. Se a entrega estiver íntegra e as entradas forem iguais, o comando termina sem renderizar. Sem o MP3, ele explica o que falta. A conta do ElevenLabs não é acessada. Uma instalação só com o Git permite inspecionar a cena e rodar os testes.

O [navegador de captura](../studio/capture.ts) envia os quadros diretamente ao FFmpeg. O áudio temporário fica na pasta privada da execução. O comando valida os fluxos e decodifica o resultado antes de substituir `exports/003-mary-celeste/reel.mp4`. A pasta de trabalho é removida. O relatório técnico fica em `.cache/threedim/003-mary-celeste/final.json`. Mudanças no roteiro, nas legendas ou na lente ainda recalculam a imagem inteira neste adaptador.

Para atualizar o [SRT](../episodes/003-mary-celeste/legendas.srt) depois de revisar os intervalos em `sections`, use o mesmo gerador que alimenta os textos na imagem.

```sh
node --input-type=module -e 'import {subtitles} from "./episodes/003-mary-celeste/edit.ts";process.stdout.write(subtitles())' > episodes/003-mary-celeste/legendas.srt
```

## Voz e edição

- Narração brasileira por Pedro Alves, modelo `eleven_v4`, via ElevenLabs Flows em 13/12/2026. A tentativa anterior na CLI com Multilingual v2 foi recusada, sem gravação e sem consumo. A estimativa de 711 créditos para a [tomada escolhida](../episodes/003-mary-celeste/narracao.txt) coincidiu com o consumo confirmado. Uma geração concluída, nenhuma regravação. O MP3 mono de 44,1 kHz tem 47,52 s.
- A tomada pertence ao plano Free e tem uso de teste não comercial com atribuição. A [documentação do ElevenLabs](https://elevenlabs.io/docs/overview/administration/billing) descreve as condições. A licença comercial precisa ser revista antes de distribuir. A voz fica fora do Git.
- Sete blocos de voz separados em pausas, sem alterar a velocidade. A [mixagem](../episodes/003-mary-celeste/mix.ts) sintetiza ondas, vento, chuva, sino e sons graves. A narração controla a redução do ambiente. Os 25 intervalos de legenda foram revisados por frase. Na [fase 2](03-producao.md), importamos as marcas manuais das 125 palavras para uma nova montagem de 30 blocos. O MP4 aprovado e o SRT de 25 blocos continuam como referência.
- A [composição](../episodes/003-mary-celeste/film.ts) aplica o texto depois da lente. Os nomes compostos ficam juntos. A entrada tem movimento curto e o destaque amarelo acompanha a linha de interesse. O SRT preserva cada frase sem os efeitos visuais.

## Revisão de câmera e imagem

A [câmera](../engine/cameras/cinematic.ts) recebe posição, alvo, campo de visão, órbita opcional, foco e tremor. O acompanhamento usa a transformação do objeto. No plano 13, a câmera avança enquanto a lente compensa a distância até o lampião. Nos planos 1, 12 e 15, os extremos do veleiro determinam o enquadramento vertical com a guia de Shorts. O código aceita as guias de Reels e TikTok e um deslocamento manual em frações do quadro. São margens de projeto. Ainda falta medir a interface de cada rede em aparelhos reais.

O [teste de câmera](../engine/animation/cinematic.test.ts) confere as três guias, a compensação do zoom, o foco e o intervalo de exposição dos 1.650 quadros. Os [testes de geometria](../library/environments/environments.test.ts) cobrem 27 combinações de horário, clima e paleta em cada ambiente, além dos contatos e da circulação. Na revisão do oceano, o piso e a amurada acompanharam o casco em 111 amostras.

A [lente](../engine/effects/lens.ts) usa profundidade e duas amostras deslocadas dentro da exposição. Os efeitos foram comparados em quadros de 540 × 960 no Chromium com Metal. Para reproduzir uma comparação no teste do [Studio](../studio/check.test.ts), use `frame(n, false)` e depois desative o controle em questão, por exemplo `frame(470, false, { focus: false })`.

| Quadros | Comparação e decisão |
|---|---|
| 739, 718 e 156 | A troca temporária dos materiais PBR por Lambert no porão achatou os reflexos no cobre. Mantidos os materiais originais, a sombra de contato sob as peças e a oclusão calculada por diferenças de profundidade perto do timão. |
| 470, 702 e 1286 | Comparados foco, brilho do lampião e movimento com e sem abertura do obturador. O fundo perde definição durante a troca de foco. O brilho foi contido para preservar o contorno da lanterna. |
| 654 e 1475 | Comparados gradação e espalhamento da luz na névoa. A lente integra 18 amostras até a superfície visível, com oclusão aproximada em espaço de tela. Elementos fora do quadro não projetam esses fachos. |
| 129 e corte 781–782 | A dupla amostragem temporal suaviza os cabos. Cada quadro é calculado isoladamente. O primeiro quadro da carta permaneceu idêntico antes e depois de renderizar o último do porão. Cabos finos ainda podem cintilar. |

## Medição local de 13/12/2026

Apple M4, macOS 27.2.1, SSD externo, Node 26.15.0, Three.js r187, Chromium 151.0.7922.34 com ANGLE Metal e FFmpeg 9.1. Sem cache de quadros. Testes do Studio em paralelo na segunda execução. Valores em segundos.

| Execução | Mixagem | Abertura | Captura e codificação | Validação | MP4 |
|---|---:|---:|---:|---:|---:|
| Primeira revisão, CRF 17 | 2,55 | 0,37 | 56,94 | 10,24 | 72,5 MB |
| Entrega após revisão de luz, CRF 19 | 2,67 | 0,34 | 62,46 | 10,52 | 53,6 MB |

Uma entrega vertical de 55 s, H.264 1080 × 1920, 30 fps, AAC estéreo 48 kHz. Medição após a codificação de −15,3 LUFS integrados e pico verdadeiro de −3,0 dBTP. Revistos 45 quadros do MP4, no início, meio e fim de cada plano. No Chromium, testados o botão do Reel, o áudio, a busca até o encerramento e a abertura do veleiro pela capa. A validação em celular físico continua em B07.
