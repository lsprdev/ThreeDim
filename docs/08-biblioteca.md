# 08 · ThreeDim Library

[Índice](README.md) · [Checklist](../CHECKLIST.md#fase-1) · [Fontes do piloto](../episodes/002-mouse/fontes.md)

## Abrir e revisar

O comando `make` abre o [seletor de projetos](04-estudio.md) no macOS. Clique em **Biblioteca** para acessar os modelos. A aba **Projetos** leva de volta à seleção.

Na raiz, use Node 24.12 ou mais recente e pnpm. Execute `pnpm install --frozen-lockfile` na primeira vez. Depois, rode `pnpm studio` e mantenha o processo ativo enquanto usa a [galeria local](http://127.0.0.1:4317/). É preciso um navegador com WebGL 2. O [servidor](../studio/server.ts) aceita apenas leitura dos recursos da interface em 127.0.0.1. Para mudar a porta, use `pnpm studio 4318` e o endereço impresso no terminal.

| Para avaliar | Onde olhar |
|---|---|
| Movimento completo | Abra a [sequência de 14 s](http://127.0.0.1:4317/#sequencia). O manequim se aproxima da porta, olha para ela e alcança a maçaneta aos 2 s. Ele se senta aos 7 s, digita e pega o celular entre 11 e 13 s. |
| Contato | Escolha **Usar o mouse** e o botão **Detalhe da mão**. Pause em 02s 08f. Avance e recue um quadro por vez. Em **Digitar**, confira as teclas. Em **Pegar celular**, alterne entre o banco de 42 cm e o de 46 cm. |
| Modelo e luz | Arraste para girar, use a roda do mouse para aproximar, escolha 9:16 e restaure a câmera. Alterne entre Noir, Fria e Natural. A busca aceita termos sem acento. |
| Cenas do mouse | Selecione **Mouse de madeira** e depois [Explorar as 9 cenas](http://127.0.0.1:4317/#cenas/mouse). Cada item da lista pausa no primeiro quadro do plano. Use os controles para continuar, repetir ou alterar a velocidade. A mesa aparece aos 4 s, as rodas aos 14 s e o clique entre 35 e 40 s. |

O [catálogo](../library/catalog.json) referencia os 12 GLBs e as respectivas miniaturas da Rockstar nos caminhos originais. São modelos estáticos. A ficha registra versão, origem, uso previsto, escala em metros, dimensões e hash de integridade. O ajuste do tamanho no visor preserva o arquivo. A licença comercial ainda precisa de revisão. O [mouse de madeira](../library/objects/mouse.ts) e o [manequim](../engine/characters/actor.ts) são modelos criados por código com duas miniaturas próprias.

No manequim, combine três proporções de corpo com camisa, moletom ou suéter. Há opções de máscara de tecido, visor, óculos e relógio. O visor desabilita os óculos. As escolhas da galeria duram até recarregar a página. O piloto usa seu próprio figurino e iluminação. Ao voltar à biblioteca, os ajustes anteriores são restaurados.

## Como a animação funciona

Um esqueleto com 49 ossos posiciona peças rígidas. A [amostragem de poses](../engine/animation/motion.ts) recebe ação, instante e altura do assento. Ela controla oito opções de reprodução, incluindo uma sequência composta. As transições são programadas. O controle dos braços e das pernas resolve a posição de cotovelos e joelhos a partir do alcance de dois segmentos. A [bancada](../library/environments/lab.ts) e o ator usam os mesmos alvos para o botão, as teclas, o telefone e a maçaneta. A câmera acompanha o personagem durante a sequência.

Os contatos valem para esta geometria. Um móvel diferente exige ajustar seus pontos de apoio. O teste de interseção verifica articulações específicas no tampo, sem simular colisões de todas as malhas. As ações ainda precisam de adaptação para destinos arbitrários e para outros esqueletos. O celular é um exercício separado de animação.

## Prévia do episódio 002

O [roteiro de câmera](../episodes/002-mouse/shots.ts) contém nove planos. O navegador reproduz a cena em tempo real e pode pular quadros em máquinas mais lentas. Para conferir todos os quadros em velocidade constante, rode `pnpm threedim preview mouse`. Não é necessário iniciar a galeria antes. O comando requer FFmpeg com libx264, FFprobe e Chromium compatível com Playwright. Se preciso, indique o executável em `THREEDIM_CHROMIUM` ou instale o navegador com `pnpm exec playwright-core install chromium`.

A [captura](../studio/preview.ts) envia os quadros diretamente ao FFmpeg. O vídeo é H.264, 540 × 960, 30 fps e 45 s. As cartelas provisórias entram na imagem. Ainda não há faixa de áudio, síntese de voz, alinhamento ou edição independente de legendas neste piloto.

A [área de trabalho](../engine/renderer/storage.ts) substitui a prévia anterior após a verificação. Em `.cache/threedim/002-mouse/`, ficam apenas `preview.mp4`, `prancha.jpg` e `preview.json` como arquivos de revisão. A prancha mostra o início, o meio e o fim de cada plano em uma linha. A prévia do mouse recalcula todos os planos. O reaproveitamento por plano da [Rockstar](07-renderizacao.md) ainda depende do adaptador daquele episódio. A pasta de entregas fica intacta.

## Testes de 13/12/2026

- `pnpm typecheck` verifica os tipos. `pnpm test` inclui o [teste de movimento](../engine/animation/motion.test.ts) com oito ações, três proporções e duas alturas, além da integridade do catálogo e da cobertura de 1.350 quadros.
- `pnpm test:studio` roda o [teste da galeria](../studio/check.test.ts) no Chromium. Confere se os modelos abrem, se a imagem muda, os controles, a navegação e a área dos textos nos 27 quadros de revisão. Janelas de 1400 × 880 e 390 × 844 simulam os dois tamanhos. A validação em celular físico continua pendente.
- `pnpm test:render` verifica os planos, o cache e a recuperação do renderizador anterior. O SHA-256 do Reel original continuou igual após o teste. O player horizontal foi conferido em simulação com `node episodes/001-rockstar/producao/filme/validar.cjs`.

Medição local em Apple M4 com macOS 27.2.1, SSD externo, Node 26.15.0, Three.js r187, Chromium 151.0.7922.34, SwiftShader e FFmpeg 9.1. Sem cache de planos. A primeira prévia de 540 × 960 a 30 fps levou 3,0 s para iniciar, 117,9 s para capturar e codificar e 1,3 s para verificar e montar a prancha. O tempo varia com a carga da máquina. Não houve consumo de créditos do ElevenLabs.

Após corrigir a aproximação da mão e o enquadramento, a execução que gerou a prévia atual levou 3,4 s para iniciar, 131,4 s para capturar e codificar e 1,4 s para verificar. Total de 2 min 16 s, com testes no navegador em paralelo. O arquivo tem 8,3 MiB. Os 27 quadros da prancha foram revisados em 9:16.
