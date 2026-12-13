# O garoto que hackeou a Rockstar usando uma TV de hotel

**Abertura de 35 segundos** · YouTube · 16:9 · 1920 × 1080 · 24 fps

A câmera acompanha a distância entre a rua e uma única tela. A cena apresenta a idade e o computador apreendido antes de identificar a empresa. O nome do jogo fica para a última fala, no silêncio que antecede o título.

| Tempo | Plano | Som e intenção |
|---|---|---|
| 00–04,8 s | Fachada em Bicester, asfalto e letreiro refletido | Chuva aberta em estéreo, trovão distante. |
| 04,8–10 s | Travelling pela janela, perfil do jovem de moletom | A chuva se abafa na entrada. |
| 10–14 s | Computador fechado sobre a mesa de evidências | Ataque grave curto. |
| 14–18 s | TV vista por cima do ombro | Estalo e interferência. |
| 18–19,95 s | Celular entre as mãos | Pequenos toques. |
| 19,95–22 s | Dispositivo de streaming na mesa | O som ganha peso antes da revelação. |
| 22–27 s | Arco da câmera pela máscara e pelo capuz | A luz da televisão recorta a figura. |
| 27–29,78 s | Grade de 90 miniaturas abstratas | Pulsos eletrônicos aparecem em sequência. |
| 29,78–33,25 s | Plano aberto do quarto, com o garoto e a TV | A trilha se cala para o nome do jogo. |
| 33,25–35 s | Cartela de título | Impacto grave e corte para preto. |

## Tratamento e fontes

As imagens são uma dramatização. A aparência do hotel, a chuva, os objetos de cena, a luz e a posição da figura são escolhas de direção. Todas as imagens da tela foram desenhadas por código. O manequim usa uma máscara inspirada no símbolo do Anonymous como recurso visual para preservar o anonimato. A cena não afirma que o adolescente usou a máscara ou participou do grupo. A TV era uma das peças do conjunto descrito na cobertura do caso.

A [Sky News](https://news.sky.com/story/a-13615501) relata a proteção no hotel, os equipamentos e os 90 vídeos. A [reportagem do Wall Street Journal republicada pelo Mint](https://www.livemint.com/news/world/this-teenage-hacker-became-a-legend-attacking-companies-then-his-rivals-attacked-him-11728017277384.html) contextualiza a idade e o período. O [Independent](https://www.the-independent.com/tech/gta-6-hack-tv-leaks-b2468325.html) menciona a apreensão do computador. A [cobertura do julgamento](https://maketecheasier.com/kurtaj-fire-stick-rockstar-hack-sentencing/) situa o hotel em Bicester.

## Produção

O [documentário completo](../index.html) inclui mais seis capítulos. O [caderno do filme](filme/fontes.md) reúne a cronologia, as fontes e as instruções de montagem.

A gravação local de 27,44 segundos (`abertura/tomada/voz.mp3`), os tempos da fala, a trilha e o [roteiro da abertura](abertura/roteiro.json) ficam em `abertura/`. Os scripts `render.sh` e `finalizar.sh` recriam os 35 segundos em arquivos temporários para montar o filme completo. A mixagem reutiliza as gravações locais.

Na [galeria de modelos](../assets/index.html), escolha **Ver máscara** para girar a câmera ao redor do capuz. A malha e os traços ficam em `mascara.cjs`. Os modelos GLB guardam poses fixas com materiais simplificados. Os shaders da galeria e do filme desenham as telas, as texturas e a iluminação. A [prancha](../assets/prancha.jpg) reúne os 12 modelos.

Para atualizar a galeria com a abertura sem legendas, execute `bash revisao.sh /private/tmp/rock-clean.mp4` nesta pasta depois de renderizar. Sem argumento, o script usa o filme completo. O Three.js e a licença ficam em `vendor/`. Os guias de animação e o utilitário de voz estão em [studio](studio/README.md).
