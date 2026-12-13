# 07 · Prévia e entrega de um Reel

[Índice](README.md) · [Fase 1](../CHECKLIST.md#fase-1) · [Referência vertical](01-experimento.md)

Este guia detalha a Rockstar. O comando `pnpm threedim preview mouse` usa o [fluxo do piloto em Chromium](08-biblioteca.md) e compartilha a gestão dos arquivos temporários.

O ThreeDim Engine mantém um vídeo final por episódio. As escolhas da Rockstar ficam em [edicao.json](../episodes/001-rockstar/reels/edicao.json). A versão escolhida usa legendas amarelas, câmera de 62° no corredor e a faixa de áudio de `episodes/001-rockstar/reels/rockstar-vertical.mp4`. Essa referência de áudio fica na máquina de produção. Em um clone sem o MP4, use `pnpm threedim preview rockstar` para conferir os planos sem áudio.

## Preparação

Use o macOS com Node 24.12 ou mais recente, pnpm, clang++, FFmpeg com libx264, FFprobe e as bibliotecas ANGLE do Chromium. O Node executa os arquivos TypeScript diretamente. Na raiz, rode `pnpm install --frozen-lockfile` para instalar as dependências de desenvolvimento. A composição final usa Swift com CoreText.

O adaptador usa o Three.js r94 do episódio e o renderizador C++ da referência. Por padrão, busca o ANGLE do Chromium Headless Shell 1234 no cache local do Playwright. Se estiver em outra pasta, defina `THREEDIM_ANGLE_DIR` com o diretório que contém libEGL, libGLESv2, libvk_swiftshader e libvulkan. Para testar um binário compatível já compilado, use `THREEDIM_RENDERER` com o caminho do binário local de confiança.

## Gerar ou conferir a entrega

Na raiz, execute `pnpm threedim render rockstar` ou o atalho `pnpm run reel:rockstar`. Os dois comandos gravam `exports/001-rockstar/reel.mp4`. O Reel tem 10 segundos, 720 × 1280 e 30 fps.

O [compositor](../episodes/001-rockstar/reels/finalizar.sh) recebe os planos pelo fluxo H.264, aplica as [cartelas](../episodes/001-rockstar/reels/card.swift) e copia o áudio AAC. O motor confere os 300 quadros, a resolução, a taxa de quadros, o início e a duração das faixas e o SHA-256 do áudio. Só então substitui o vídeo anterior. Nenhum MP4 sem legendas é gravado nessa etapa.

Para alterar o padrão, edite `edicao.json`. Para usar uma opção só nesta execução, acrescente `--style vermelho` ou `--fov corredor=58`. O resultado substitui o mesmo MP4. O próximo comando sem opções volta às escolhas do arquivo.

## Prévia durante a edição

```bash
pnpm threedim preview rockstar
pnpm threedim preview rockstar --fov corredor=58
pnpm threedim preview rockstar --scene 04
pnpm threedim preview rockstar --format 16:9 --fps 24
pnpm threedim preview rockstar --width 720 --duration 10
```

Cada prévia substitui a anterior em `.cache/threedim/001-rockstar/preview.mp4`. É uma revisão de imagem sem trilha ou legendas. A pasta também contém `prancha.jpg` com início, meio e fim dos planos e `preview.json` com os tempos e parâmetros. A entrega anterior permanece intacta.

- `--scene` aceita mascara, fachada, quarto, corredor e retorno ou as posições 01 a 05. Sem essa opção, o motor monta todos os planos.
- `--fov` define o campo de visão vertical em graus. A sobreposição preserva as [câmeras de referência](../episodes/001-rockstar/reels/planos.json).
- `--duration` reescala a sequência antes da seleção de um plano. O corredor dura 1,5 s na montagem de 10 s.
- A prévia padrão mede 180 × 320. `--width` define a largura em pixels pares. Use a prévia para verificar outros formatos, taxas ou durações. As falas e cartelas do episódio exigem a sequência vertical completa na entrega.

## Ciclo dos arquivos

1. O motor cria `clips/` ao gravar o primeiro plano. Durante a revisão, mantém apenas os clipes compatíveis com a sequência atual e remove a pasta quando ela fica vazia. Uma troca de câmera exige recalcular um único plano se os demais estiverem disponíveis.
2. Quando a edição, o áudio, os planos, o compositor e o hash do MP4 coincidem com a última entrega validada, o comando reutiliza o arquivo existente.
3. Depois de concluir ou confirmar a entrega, o motor remove a prévia, a prancha, os clipes e os arquivos de trabalho. Ficam os binários compilados e um pequeno registro técnico em `final.json`, dentro do cache. Uma alteração futura pode exigir novo render 3D. A voz gravada continua disponível.
4. Se a composição ou a verificação falhar, o motor preserva a última entrega e os planos completos para retomada. Repita o comando. Cada episódio admite uma execução por vez. Os [testes de armazenamento](../engine/renderer/tests/storage.test.ts) separam os dados de teste dos dados reais.

## Verificação no SSD em 13/12/2026

```bash
pnpm typecheck
pnpm test
pnpm run test:render
```

As cinco pastas de testes e o cache ocupavam juntos 159,36 MB. Com a entrega única e os arquivos técnicos, passaram a ocupar 15,70 MB. A medição considera os bytes em `exports/` e `.cache/threedim/` e exclui os originais. O SHA-256 do vídeo final confirmou que ele é idêntico à versão amarela de 62° escolhida. Duas prévias consecutivas seguidas de nova finalização preservaram o mesmo MP4, inclusive a data de modificação.

## Medições anteriores à limpeza

Os cinco [testes de timeline](../engine/renderer/tests/timeline.test.ts) e os três [testes de integração](../engine/renderer/tests/render.integration.ts) passaram no Mac com Apple M4 e SSD externo. A execução usou Node 26.15.0, pnpm 12.26.0, TypeScript 5.9.3, Three.js r94, ANGLE com SwiftShader, FFmpeg 9.1 e Swift 6.4.2. O comando local compilou o renderizador C++ a partir do episódio.

| Sequência | Quadros 3D novos | Render e cache | Montagem | Prancha |
|---|---:|---:|---:|---:|
| 720 × 1280 a 30 fps, cache vazio | 300 | 56,829 s | 0,077 s | 0,647 s |
| Mesmo vídeo com câmera de 62° | 45 | 3,555 s | 0,076 s | 0,781 s |
| 180 × 320 a 30 fps, cache vazio | 300 | 8,076 s | 0,031 s | 0,221 s |
| Mesma prévia com câmera de 62° | 45 | 0,802 s | 0,031 s | 0,228 s |
| 320 × 180 a 24 fps, cache vazio | 240 | 6,709 s | 0,030 s | 0,234 s |

Os tempos do manifesto incluem a codificação e a validação de cada plano. As três colunas excluem a preparação do processo, a compilação, a gravação da entrega e a composição das legendas. Na amostra de 720 × 1280 o tempo de render e cache caiu 93,7%. Em outra medição, o comando completo para compor a versão amarela com o binário Swift pronto levou 1,87 s.

![Campo de visão do corredor em 58 e 62 graus](imagens/corredor-58-62.jpg)

A suíte comparou os pacotes de câmera, geometria e luz com o [script original](../episodes/001-rockstar/reels/film.cjs). Na comparação dos dois vídeos limpos em 720 × 1280, os únicos quadros diferentes foram os de 210 a 254, entre 7 e 8,5 segundos. As três figuras permanecem em quadro no início, no meio e no fim desse plano. A mudança deixa mais espaço entre os acompanhantes e as bordas. Os 255 quadros restantes foram idênticos.

O teste de retomada provocou uma falha no terceiro plano com cache no SSD. A nova execução reutilizou os dois primeiros. O teste seguinte alterou um byte de um clipe de teste e confirmou que o motor refez somente esse plano. As pastas de trabalho foram isoladas e a saída permaneceu disponível depois da limpeza.

O FFprobe confirmou 10 s nas três resoluções. As quatro versões de teste com cartelas tinham 300 quadros e a mesma faixa AAC da referência, conferida por SHA-256. A simulação do player passou com e sem os arquivos opcionais. Seguem pendentes a revisão nos aplicativos em celular e o suporte a roteiros genéricos.

<a id="metal"></a>
## Comparação no Apple M4 · 13/12/2026

Na Rockstar, use `pnpm threedim preview rockstar --metal --width 720` para revisar com a GPU. O comando atualiza a única prévia do episódio. Os dois renderizadores usam chaves de cache distintas. O padrão e a finalização continuam em SwiftShader. A opção exige uma compilação local e bibliotecas ANGLE com suporte a Metal. O piloto do mouse ainda usa Chromium e segue outro fluxo.

Para reproduzir a medição isolada, rode `pnpm benchmark`. O [teste](../engine/renderer/benchmark.ts) compila duas variantes do mesmo código em uma pasta temporária, verifica o nome do renderizador e conta os bytes recebidos. A escolha do dispositivo em [angle.h](../episodes/001-rockstar/producao/angle.h) segue as [constantes oficiais do ANGLE](https://github.com/google/angle/blob/main/include/EGL/eglext_angle.h). O teste usa os arquivos do episódio sem precisar da voz nem dos MP4 originais. Os binários temporários são apagados ao final.

### Renderização e leitura de pixels

Mac com Apple M4, macOS 27.2.1, arm64, Node 26.15.0, Three.js r94, Apple clang 21.0.0 com C++17 e `-O3`, ANGLE do Chromium Headless Shell 1234. Drivers confirmados em execução pelo nome de SwiftShader 5.0.0 via Vulkan e de ANGLE Metal Renderer no M4.

Os dois modos receberam os mesmos pacotes de malhas, câmeras, luzes e shaders. Foram cinco planos, corredor a 62°, 300 quadros de 720 × 1280 a 30 fps. A preparação dos pacotes levou 111 ms. A compilação levou 230 ms para SwiftShader e 222 ms para Metal. As duas etapas ficam fora da tabela.

| Modo | Rodada 1 | Rodada 2 | Rodada 3 | Mediana | Por quadro | Pico de RSS¹ |
|---|---:|---:|---:|---:|---:|---:|
| SwiftShader | 50,028 s | 53,536 s | 54,187 s | 53,536 s | 178,45 ms | 131,39 MiB |
| Metal | 2,213 s | 1,497 s | 1,499 s | 1,499 s | 5,00 ms | 46,56 MiB |

¹ Mediana dos picos de memória residente do processo nativo medidos por `/usr/bin/time -l`. A métrica exclui o processo Node e não representa o consumo total da GPU ou do sistema.

O teste alternou a ordem a cada rodada, sem reaproveitar clipes. O cache interno do driver permaneceu ativo. A medição inclui iniciar um processo por plano, desenhar, ler de volta os pixels RGBA e transferi-los ao Node. A soma dos tempos até receber o primeiro quadro de cada plano teve mediana de 3,386 s no SwiftShader e 0,331 s no Metal. A razão de 35,7× entre as medianas totais vale para essa etapa específica.

### Qualidade e prévia com codificação

No início, meio e fim dos cinco planos, a revisão visual em 9:16 preservou o enquadramento da máscara, do hotel, da cama e das três pessoas no corredor. O erro absoluto médio por canal RGB na escala de 0 a 255 ficou entre 0,13 e 0,31. O PSNR variou de 43,56 a 49,84 dB. A fachada com chuva apresentou a maior diferença. Há variação entre renderizadores, mesmo com os mesmos shaders.

Em outro teste, rodei a função principal da CLI em uma pasta isolada no SSD externo com a mesma sequência, FFmpeg 9.1 e libx264. A coluna total inclui a preparação e a gravação. O FFprobe conferiu 300 quadros, 10 segundos e 30 fps em cada MP4. O FFmpeg mediu SSIM de 0,974592 entre os dois vídeos codificados. Os arquivos de teste foram removidos.

| Prévia de imagem | Render, codificação e cache | Montagem | Prancha | Total |
|---|---:|---:|---:|---:|
| SwiftShader, sem clipes em cache | 55,498 s | 0,077 s | 0,638 s | 56,515 s |
| Metal, sem clipes em cache | 4,098 s | 0,081 s | 0,623 s | 5,176 s |
| Metal, cinco clipes reaproveitados | 0,009 s | 0,078 s | 0,624 s | 0,783 s |

A prévia completa foi 10,9 vezes mais rápida nessa execução sem clipes em cache. Com Metal, transferência para o codificador, compressão e verificação passam a ter peso importante. Não houve medição individual de cada uma dessas operações. Com todos os planos em cache, a maior parcela foi a montagem da prancha. O teste não inclui narração, legendas ou finalização e não prevê o ganho na captura do Chromium.
