# 10 · Código de barras

[Assistir ao Reel local](http://127.0.0.1:4317/media/004-codigo-de-barras/reel) · [Abrir a cena](http://127.0.0.1:4317/cena/004-codigo-de-barras) · [Fontes e limites](../episodes/004-codigo-de-barras/fontes.md) · [Índice](README.md)

## O que editar

- **Studio**. Em Projetos, abra a capa do episódio 004. O rascunho local de 8 s tem dois enquadramentos e quatro objetos independentes. Gire a caixa de suco em Y para ver a etiqueta. Os ajustes do rascunho ficam separados do Reel de 41 s.
- **Blender**. O arquivo local `local/004-codigo-de-barras/caixa.blend` contém a cena estática, as malhas, os materiais, a iluminação de revisão e a câmera. Oculte `Carcaca` para ver o conjunto óptico. O script compartilha malhas entre peças idênticas. Para alterar uma só instância, torne a malha dela independente antes de editar os vértices.
- **ThreeDim**. A [montagem](../episodes/004-codigo-de-barras/film.ts) anima os grupos do GLB e as câmeras. O laser, o gráfico, o visor e as legendas são compostos durante o render. A [edição](../episodes/004-codigo-de-barras/edit.ts) define cortes e tempos. O [som](../episodes/004-codigo-de-barras/mix.ts) inclui trilha sintetizada, pulsos e efeitos de caixa, com redução da trilha sob a voz.

## Como reproduzir

Os [modelos](../episodes/004-codigo-de-barras/modelos.json) estão identificados pelo SHA-256 no banco local do Studio. A [captura vertical](../engine/renderer/vertical.ts) atende também o Mary Celeste. Para renderizar com a biblioteca e a tomada existentes, use na raiz

```sh
pnpm threedim render codigo-de-barras
```

O [adaptador](../episodes/004-codigo-de-barras/render.ts) confere os quatro GLBs, a gravação em `episodes/004-codigo-de-barras/tomada/voz.mp3` e o SRT. Ele reaproveita uma entrega íntegra quando as entradas coincidem. Uma mudança na edição deste piloto ainda exige recalcular o vídeo. O comando não acessa o ElevenLabs. A voz, os modelos locais e a entrega ficam fora do Git.

Para reconstruir o cenário original, use Blender 5.3.1 em segundo plano com as fontes Arial Black e Arial Bold do macOS. O [gerador](../library/objects/checkout_blender.py) cria um arquivo editável e quatro GLBs em uma pasta nova. Os objetos usam medidas locais em decímetros e escala final em metros. A [importação](../episodes/004-codigo-de-barras/import.ts) cria miniaturas, reutiliza GLBs idênticos e atualiza o manifesto. Use a pasta da exportação desejada. O gerador parte do código e não lê mudanças feitas à mão no arquivo do Blender.

```sh
mkdir -p .cache
pasta=$(mktemp -d .cache/caixa-XXXXXX)
blender -b --factory-startup --offline-mode --disable-autoexec --python-exit-code 1 \
  --python library/objects/checkout_blender.py -- "$pasta"
node episodes/004-codigo-de-barras/import.ts "$pasta"
```

Se o executável não estiver no PATH, use o binário em `Blender.app/Contents/MacOS/Blender`. Ao exportar alterações manuais, leve cada grupo à origem, mantenha as peças nomeadas, a escala e os extras do nó `EAN13`. Use GLB sem compressão, um por grupo, com os nomes `Suco`, `Leitor`, `Caixa` e `Mercado`. O manifesto do filme e as referências do rascunho são independentes.

## Medições de 13/12/2026

Conferimos os hashes dos quatro GLBs do manifesto local, o gerador indicado em cada arquivo e a origem das malhas no script do Blender. A montagem carrega 492 instâncias de malha, sendo 161 da embalagem, 127 do leitor, 61 do caixa e 143 do mercado. Toda a geometria do Reel vem desses quatro conjuntos.

Mac com Apple M4, macOS 27.2.1, SSD externo, Node 26.15.0, Blender 5.3.1, Three.js r187, Chromium 151.0.7922.34 via ANGLE Metal, FFmpeg 9.1. Sem cache de quadros. Segundos de máquina depois de escrever o roteiro, os modelos e a edição.

| Operação | Tempo |
|---|---:|
| Blender em segundo plano, criação e exportação dos quatro modelos | 1,10 s |
| Reconstrução em pasta limpa, GLBs idênticos byte a byte | 1,96 s |
| Mixagem | 1,36 s |
| Abertura da captura | 0,42 s |
| Captura e codificação | 35,85 s |
| Verificação do MP4 | 4,87 s |

- Quatro GLBs com 2,7 MiB no total, ante 7,4 MiB antes do compartilhamento de malhas. O arquivo editável ocupa 438 KiB. A economia entre episódios ainda precisa ser medida em uma segunda história que use o mercado.
- Uma [narração](../episodes/004-codigo-de-barras/narracao.txt) de 40,08 s em português brasileiro, Pedro Alves, ElevenLabs v4. Previsão e consumo de 635 créditos no Free, sem repetição. Uso não comercial. Para eventual publicação não comercial, a [regra de atribuição do ElevenLabs](https://elevenlabs.io/docs/help-center/legal/can-i-publish-the-content-i-generate-on-the-platform) exige elevenlabs.io ou 11.ai no título. O [texto de teste](../episodes/004-codigo-de-barras/descricao.txt) inclui o crédito.
- Whisper local apoiou a marcação das frases. O áudio entra aos 240 ms. Conferidos [30 blocos de legenda](../episodes/004-codigo-de-barras/legendas.srt) e 54 enquadramentos no MP4, cobrindo início, meio e fim dos 18 planos. ZXing leu o EAN-13 em dois quadros após a compressão.
- Uma entrega de 29,7 MB em H.264, 1080 × 1920, 30 fps, 1.230 quadros. AAC estéreo, 48 kHz, −15,2 LUFS integrados, pico verdadeiro de −2,3 dBTP. O relatório local fica em `.cache/threedim/004-codigo-de-barras/final.json`.
- No Chromium, o botão Assistir reproduziu áudio e vídeo e a busca chegou a 39,92 s. A capa abriu os quatro objetos no editor. A revisão em celular físico segue pendente.
