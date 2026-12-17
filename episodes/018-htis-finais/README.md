# Encerramentos do High Tech In Seconds

[Direção aprovada](../../channels/hightechinseconds/README.md#motion) · [Falas em inglês](audio.json) · [Edição](edicao.json) · [Arte](cena.mjs) · [Mixagem](mixar.py) · [Auditoria](conferir.py)

Em 16/12/2026, o criador aprovou **D · Pulso** como estilo de motion e pediu três chamadas reutilizáveis para seguir o canal. Depois de assistir, aprovou **os três finais em ordem aleatória**. O primeiro sorteio foi **Lente**, já incluído na edição local de [cancelamento de ruído](../017-anc/fontes.md). Nenhum vídeo foi publicado. Os arquivos são peças independentes de 2,2 s com uma única ação para o espectador.

## Comparar

Abra `exports/018-htis-finais/comparar.html` com os MP4 na mesma pasta. Clique na opção ou pressione 1, 2 ou 3. Espaço pausa ou retoma. **Ver os três** permite ouvir a sequência inteira. O seletor **Com a última fala da D** toca primeiro “Both sounds are still playing.” e depois cada opção, com os arquivos separados. Requer `exports/017-anc/04-pulso.mp4` só para esse modo. O [painel](comparar.html) é gerado [localmente](comparar.mjs) e não envia dados.

| ID e MP4 | Fala de Liam | Decisão de direção |
|---|---|---|
| `curious` · `01-lente.mp4` | Still curious? Follow along. | A lente foca a interrogação. O obturador se fecha na pausa e revela o logo. A frase convida a acompanhar a série. |
| `click` · `02-clique.mp4` | If that clicked, hit follow. | “Clicked” também significa que a explicação fez sentido. A mola comprime e o contato fecha com um clique no intervalo da fala. Uma segunda pressão ilumina a trilha. |
| `seconds` · `03-segundos.mp4` | Follow for more tech in seconds. | As engrenagens movem o cronômetro, o chip aparece em “tech” e o ponteiro acelera. A frase resume a proposta do canal. |

As três opções têm o mesmo peso. A marca e o @ aparecem sem interromper a voz. O público ouve só o convite para seguir. A frase independe do tema do vídeo, da data e de uma continuação específica. Não há patrocinador.

## Referências de linguagem

Consulta em 16/12/2026, horário de São Paulo. A apresentação da série de [Cleo Abram](https://www.youtube.com/channel/UC415bOPUcGSamy543abLmRA) usa um convite para acompanhar os episódios. A [descrição de The Sun Is Weirder Than You Think](https://www.youtube.com/watch?v=eNkxTjirY-Q) exemplifica a mesma linguagem. O [guia do YouTube sobre a passagem de Shorts para vídeos relacionados](https://blog.youtube/creator-and-artist-stories/youtube-related-videos-traffic-guide/) recomenda combinar instrução falada e sinal visual no final. Adaptamos isso a um pedido para seguir. A [orientação do YouTube sobre comunidade](https://blog.youtube/creator-and-artist-stories/grow-youtube-channel-interactive-shorts/) inspirou a pergunta direta. São referências de tom e de montagem. Os textos, ilustrações e arranjos desta peça são próprios.

## Reaproveitar

O [perfil do canal](../../channels/hightechinseconds/canal.json) conserva os três IDs aprovados. A [rotação por episódio](../../channels/hightechinseconds/README.md#finais) embaralha os três a cada rodada e evita repetir o último na virada. O [histórico](../../channels/hightechinseconds/motion/rotacao.json) permite reeditar o vídeo sem trocar sua chamada. Reserve 66 quadros a 30 fps após a resposta e use apenas um convite no roteiro.

O comparador toca os quadros 465 a 531 da D. A [montagem do 017](../017-anc/edicao.json) passa para Lente no quadro 532, a 17,733 s. A edição completa tem 598 quadros e termina em 19,933 s. O [finalizador](../../channels/hightechinseconds/motion/finalizar.mjs) usa os tempos em quadros de [Lente](curious.srt), [Clique](click.srt) ou [Segundos](seconds.srt) para sincronizar o SRT com o episódio. Para outros formatos, conserve o áudio e adapte a imagem.

## Voz e custo

Três falas únicas, gravadas em inglês americano pelo ElevenLabs com Liam e `eleven_v4` no plano Creator. Foram conferidas as [condições de uso comercial](https://elevenlabs.io/docs/help-center/legal/can-i-publish-the-content-i-generate-on-the-platform), o [modelo](https://elevenlabs.io/docs/overview/intro) e o plano ativo. O kit Volt 1.0 pertence ao canal. Os [recursos de desenho](../../channels/hightechinseconds/motion/pulso.mjs) carregam a marca oficial. Batida, efeitos mecânicos e assinatura de três notas usam síntese local.

O teto de planejamento era de 88 créditos. O cabeçalho da síntese veio sem recibo individual. O [relatório de uso por intervalo](https://elevenlabs.io/docs/api-reference/analytics/workspace/usage) registrou um evento por janela de dois segundos, com 12, 12 e 14 créditos, respectivamente. Total observado de **38 créditos**. A [memória de cálculo](vozes.json) usa horários UTC. Nenhuma regravação paga. Uma simulação posterior encontrou todas as gravações e estimou zero para reutilização. Os originais, tempos por caractere e registros de integridade ficam em `tomada/`, fora do Git. Inclua essa pasta no backup privado.

## Reproduzir localmente

Na raiz, com o kit do canal, as tomadas privadas, Chromium, FFmpeg, FFprobe e as bibliotecas do projeto disponíveis. O primeiro comando só simula. Nenhum dos comandos faz uma geração de voz.

```sh
F=episodes/018-htis-finais
python3 -B engine/production/elevenlabs.py "$F/audio.json"
node channels/hightechinseconds/kit.mjs --conferir
uv run --offline --no-project --python 3.12 --with numpy==2.5.5 --with scipy==1.18.1 "$F/mixar.py"
node "$F/render.mjs" todos
node "$F/comparar.mjs"
uv run --offline --no-project --python 3.12 --with numpy==2.5.5 --with scipy==1.18.1 "$F/conferir.py"
```

Para revisar uma animação, use `node episodes/018-htis-finais/render.mjs click --prova 0,14,29,34,44,65 540`. A [renderização](render.mjs) usa o [motor de motion do canal](../../channels/hightechinseconds/motion/render.mjs). As camadas WAV, as provas PNG e as legendas de trabalho ficam em `.cache/threedim/018-htis-finais/` e podem ser removidas após a conferência.

## Verificação

Mac Apple M4, Node 26.15.0, Chromium 151.0.7922.34 e FFmpeg 9.1. Canvas 2D, H.264 BT.709, 1080 × 1920 a 30 fps e AAC estéreo a 48 kHz. A mixagem das três versões levou 2,11 s com bibliotecas locais em cache. A exportação e validação levaram 11,44 s na mesma execução com navegador comum e mixagens prontas, sem cache de imagens.

| Opção | Exportação | Tamanho | Volume | Pico real | SHA-256 inicial |
|---|---:|---:|---:|---:|---|
| Lente | 3,94 s | 1,92 MiB | −16,85 LUFS | −4,75 dBTP | `126821e6fa61` |
| Clique | 3,47 s | 1,38 MiB | −16,86 LUFS | −4,36 dBTP | `6d4d4db30c0c` |
| Segundos | 3,67 s | 1,59 MiB | −16,87 LUFS | −4,55 dBTP | `aa92be78bab4` |

Os 198 quadros passaram na auditoria. As três pistas AAC decodificadas tiveram deslocamento de zero amostras em relação às mixagens. Foram conferidos o início, a transição e o fim de cada ação, a leitura sem áudio, a escuta isolada, os efeitos, as legendas e a preservação do MP4 da D. O teste no Chromium incluiu reprodução em sequência com e sem a D, pausa, troca rápida, setas de acesso aos MP4 e dez larguras entre 320 e 1.400 px. Essas dimensões foram emuladas. Não houve teste em telefone físico.

Os [testes de rotação](../../channels/hightechinseconds/motion/finalizar.test.mjs) cobrem as 24 sequências possíveis nos seis primeiros episódios, o reuso, o isolamento entre canais, a falha de montagem e as três legendas. Em pasta temporária, as três junções com a D passaram na validação. Um corte de teste que deixou um quadro sem sua referência foi rejeitado, preservando a entrega e o histórico anteriores. Veja a [conferência do vídeo com Lente](../017-anc/fontes.md#verificação-do-corte-com-lente).
