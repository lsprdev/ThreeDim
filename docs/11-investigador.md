# 11 · Turno da noite

[Assistir à comparação](http://127.0.0.1:4317/media/005-investigador/reel) · [Abrir o rascunho 3D](http://127.0.0.1:4317/cena/005-investigador) · [Índice](README.md)

Um investigador entra no escritório, caminha até a mesa, senta, liga o terminal e digita. A cena é ficcional. Este teste verifica o que muda quando o renderizador muda e a atuação continua a mesma.

## Onde revisar

Para mover os móveis e editar o investigador separadamente, abra a [montagem por peças](http://127.0.0.1:4317/cena/nova?conjunto=turno). A [Biblioteca](12-acervo.md) também oferece os objetos avulsos para outros episódios.

No **Studio**, abra Projetos e procure por “Turno da noite”. Use **Assistir** para comparar os três vídeos sincronizados. Cada painel tem 450 × 800 pixels. O arquivo horizontal de 1600 × 900 inclui as três vistas verticais sem recorte e uma faixa com os tempos de renderização. A [sonoplastia](../episodes/005-investigador/sonoplastia.ts) é compartilhada, com chuva, passos, cadeira, interruptor, teclado e música sintetizados localmente. Sem narração ou serviços pagos.

Clique na **capa** para acompanhar a animação com a câmera livre do Studio. O rascunho local usa uma vista contínua, a luz do editor e um único GLB animado. É possível movimentar o conjunto e trocar o enquadramento. As peças individuais, os dez planos e a luz original estão no **Blender**, em `local/005-investigador/turno.blend`. A cópia do editor e o arquivo editável são independentes.

| Quadros no Blender | O que conferir |
|---|---|
| 1–33 e 34–58 | Entrada em contraluz e contato do sapato com o piso |
| 59–105 e 106–153 | Deslocamento até a mesa e peso sobre a cadeira |
| 154–189 e 190–214 | Extensão do braço e curso do botão no quadro 201 |
| 215–241 e 242–286 | Acendimento do terminal e alternância dos dedos |
| 287–322 e 323–360 | Reflexo no rosto, recorte do chapéu, chuva e cidade pela janela |

## Como reproduzir

Na raiz, com as dependências do projeto, Chromium, FFmpeg, FFprobe e Blender 5.3.1 com Metal, execute

```sh
node episodes/005-investigador/comparar.ts
```

Se necessário, defina `BLENDER` com o caminho do executável do Blender. Para refazer a medição mesmo com o MP4 íntegro, acrescente `--medir`. A [montagem](../episodes/005-investigador/comparar.ts) usa uma cópia temporária do arquivo editável. Se o arquivo ainda não existir, o [gerador](../episodes/005-investigador/cena.py) cria a cena em segundo plano. Para testar mudanças no gerador sem afetar edições manuais, rode-o com uma pasta nova como argumento após `--`.

A [exportação](../episodes/005-investigador/render.py) amostra a câmera e os movimentos dos objetos no Blender. Toda a geometria, inclusive os prédios, a chuva, a tela e as letras do terminal, foi modelada no Blender. O GLB revisado tem 607 malhas, 40 materiais e um clipe com 65 canais de animação. SHA-256 `fe0d38eada1b1185edd3121fe8fa1df1279b0fc2991e19769395cac388e63c25`. A cópia de revisão fica no acervo privado do Studio. O comando de renderização não altera o rascunho nem importa outro modelo no banco.

O [Three.js](../episodes/005-investigador/three.ts) usa a câmera do GLB e o instante exato de cada chave. As luzes de área são aproximadas com luzes direcionadas e pontuais. O Blender usa AgX com o contraste médio alto e o Three.js usa AgX com exposição própria. As diferenças nos painéis incluem o tratamento de luz e cor. Os tempos desta cena não medem equivalência de qualidade entre motores.

Após a [validação](../engine/renderer/vertical.ts), só o MP4 final fica em `exports/005-investigador/`. O registro técnico está em `.cache/threedim/005-investigador/final.json`. Um erro preserva a entrega anterior. Os quadros temporários são descartados ao encerrar o processo normalmente.

## Medições de 13/12/2026

Apple M4, macOS 27.2.1, SSD externo, Node 26.15.0, Blender 5.3.1, Three.js r187 com Chromium 151.0.7922.34 via ANGLE Metal e FFmpeg 9.1. Uma passagem completa por motor, com 360 quadros a 24 fps, JPEG temporário em qualidade 95 e sem reutilizar imagens. Os tempos incluem a abertura de cada processo de renderização e a gravação dos quadros. Durante a medição também houve prévias e verificações no Mac. Os valores servem para orientar este projeto nessa máquina.

| Motor | Configuração | Passagem completa | Revisão de 60 quadros |
|---|---|---:|---:|
| Three.js | WebGL, antialiasing e sombras PCF | 4,28 s | 1,17 s |
| Blender EEVEE | 16 amostras | 139,10 s | 22,58 s |
| Blender Cycles | Metal, 5 amostras, 3 rebatimentos e redução de ruído | 402,12 s | 61,59 s |

- Os tempos do cabeçalho correspondem à passagem completa inicial. A preparação do GLB levou mais 7,75 s na primeira exportação e 5,06 s na revisão. A composição final com som levou 4,94 s. A medição começa com a animação pronta.
- O primeiro quadro de um teste de preparação no Cycles levou 137,48 s, incluindo a inicialização do Metal. Os tempos da tabela foram medidos depois dessa preparação. Não extrapole diretamente para 1080 × 1920.
- O Three.js permitiu iterar rapidamente e mostrou menos luz rebatida no móvel. O EEVEE preservou a direção de luz do Blender com alguma granulação nas sombras. O Cycles produziu gradações mais suaves no tampo e na persiana. Para testar um episódio, use Three.js na prévia e avalie um trecho do EEVEE na resolução final. Reserve o Cycles para planos que se beneficiem visivelmente da luz indireta.

## Controles da entrega

- Revisados início, meio e fim dos dez planos nos três motores. As 360 posições de câmera do GLB coincidiram com as do Blender. O erro máximo entre os quatérnios de rotação foi inferior a 0,000001.
- Após corrigir a passagem junto à mesa, conferidos vértices dos membros contra volumes aproximados da caneca, mesa, gavetas, assento, monitor e teclado nos quadros 56 a 145. Os 65 canais do GLB só mudaram nos quadros 59 a 118. A atualização parcial foi feita durante o teste. O comando padrão ainda refaz todos os planos quando a fonte muda.
- A reconstrução em uma pasta nova gerou um GLB idêntico byte a byte. O Studio reproduziu a revisão 2 do rascunho. Verificados o fim do clipe, o retorno ao início e o avanço até o fim outra vez.
- Conferidos os 360 quadros de cada painel após comprimir o vídeo. O índice de similaridade estrutural (SSIM) mínimo foi 0,969 na comparação de cada quadro com a própria imagem de origem. O teste verifica a montagem e a compressão de cada painel.
- H.264 e AAC estéreo a 48 kHz, 15 s, −19,1 LUFS integrados e pico verdadeiro de −1,8 dBTP. Reprodução e busca até 14,83 s no Chromium. A segunda execução reconheceu o vídeo existente e manteve seu SHA-256. Testes em celular físico e em resolução vertical de publicação seguem pendentes.
