# 01 · ThreeDim Reels — experimento vertical

[Índice](README.md) · [Checklist](../CHECKLIST.md)

## Referência preservada

O filme local da Rockstar (`episodes/001-rockstar/rockstar.mp4`) tem 300 segundos, sete capítulos, 52 planos e 7.200 quadros em 1920 × 1080 a 24 fps. A [galeria](../episodes/001-rockstar/assets/index.html) reúne 12 modelos GLB. A [produção](../episodes/001-rockstar/producao/filme/fontes.md) inclui fontes, roteiro, áudio e os scripts da montagem horizontal.

O cenário mais importante para testar a adaptação é o corredor. Em um recorte central do filme horizontal, os acompanhantes podem sair do quadro. Na prévia vertical, ajuste a câmera para que o rosto, as mãos e os demais personagens caibam durante todo o movimento. Confira também a posição dos textos.

## Duas versões da mesma abertura

As referências locais ficam em `episodes/001-rockstar/reels/` nos arquivos `rockstar-vertical.mp4` (vermelha) e `rockstar-amarelo.mp4` (amarela). A comparação abaixo está disponível no GitHub.

![Comparação das cartelas e legendas verticais](../episodes/001-rockstar/reels/testes.jpg)

Os dois arquivos têm 10 segundos, 720 × 1280, 30 fps e 300 quadros. Usam a mesma gravação existente. O teste não consumiu créditos adicionais. A versão vermelha abre com uma pergunta. A amarela abre com uma afirmação e muda o desenho das legendas. Para comparar só a cor, mantenha o mesmo texto, os mesmos tempos e a mesma tipografia nas duas versões.

| Quadros, com fim exclusivo | Cena | O que revisar |
|---|---|---|
| 0–54 | Close da máscara | Leitura do título e olhos livres |
| 54–148 | Hotel à noite | Letreiro, chuva e contraste com a data |
| 148–210 | Plano lateral no quarto | Mãos e telefone no quadro |
| 210–255 | Corredor | Separação entre as três figuras |
| 255–300 | Retorno ao rosto | Destaque dos 17 anos e fim da fala |

## Tempos medidos no Mac

| Etapa | Tempo observado | Escopo |
|---|---:|---|
| Prévia de 15 enquadramentos | 2,9 s | Três amostras por plano a 324 × 576 |
| Renderizar os cinco planos | 58,3 s | 300 frames, 720 × 1280, renderização por software |
| Compor legendas e áudio | 2,0 s | Com o 3D e o compositor prontos |
| Trocar o estilo e recompor | 1,8 s | Mesmos cinco clipes, sem renderizar a geometria |

A medição de 1,8 s cobre a recomposição. Não inclui a criação de um novo estilo, a compilação ou o tempo de aprovação. A leitura prática é guardar os planos limpos até o fim das revisões. Um único teste curto não estabelece tempo garantido para outros episódios.

## Reprodução local

Os comandos partem da raiz do ThreeDim. O filme e os dois testes abrem diretamente na pasta de produção que contém os MP4. O clone público inclui os modelos e scripts. Os vídeos, as gravações e os dados das tomadas ficam fora do Git. Para reconstruir a prévia neste Mac, use Bash, Node, Swift, clang++, FFmpeg e as bibliotecas ANGLE do Chromium. O caminho da versão instalada está em [run.sh](../episodes/001-rockstar/reels/run.sh). Confira-o em outra máquina.

```bash
ffprobe -v error -show_entries stream=codec_name,width,height,avg_frame_rate,nb_frames,duration -of csv episodes/001-rockstar/rockstar.mp4
python3 -B episodes/001-rockstar/producao/studio/voz.py simular episodes/001-rockstar/producao/abertura/roteiro.json
```

Para renderizar em uma pasta descartável, copie apenas os scripts e os planos. O protótipo encontra o Three.js local e o filme por meio de `SRC`.

```bash
export SRC="$PWD/episodes/001-rockstar/producao"
lab="$(mktemp -d)"
cp "$SRC"/../reels/{film.cjs,planos.json,run.sh,compor.sh,card.swift} "$lab/"
cd "$lab" || exit 1
time bash run.sh 324 1
```

Esse comando cria `preview.jpg`. Para repetir o teste completo, continue na mesma sessão e na pasta temporária.

```bash
time bash run.sh 720 0
swiftc -O -module-cache-path "$lab/swift-cache" card.swift -o card
time bash compor.sh
time bash compor.sh amarelo
```

A segunda composição reutiliza `p0.mp4` até `p4.mp4`. Os testes originais permanecem na pasta do episódio. Os caminhos de câmera estão em [planos.json](../episodes/001-rockstar/reels/planos.json) e o estilo em [card.swift](../episodes/001-rockstar/reels/card.swift).

## Limites da referência

O filme usa scripts específicos para abertura, narração, intervalos e composição. A montagem completa pode sobrescrever as mídias entregues. Trabalhe em uma cópia quando precisar testar uma reconstrução integral. Na migração, as exportações opcionais de 720p e de trilha isolada estavam ausentes. A versão narrada e os dois experimentos verticais estavam disponíveis.
