---
name: threedim-reels
description: Produza ou revise Reels, Shorts e TikToks de curiosidades e mininovelas em 3D no ThreeDim, do roteiro ao MP4 vertical, com Blender, Three.js e vozes em português brasileiro. Use também para organizar enredos por página e capítulo, integrar ou retirar um patrocinador em cena ou repetir o estilo do Reel do ar-condicionado.
---

# ThreeDim Reels

Use o episódio 006 como referência de acabamento. Para ficção em partes, siga o roteiro e a continuidade do enredo. Responda em português brasileiro.

## Escolha a entrega

- **Pauta ou roteiro** — entregue o recorte factual, a leitura em voz alta, os planos e a ponte para a inserção. Respeite o limite do pedido. Uma ideia ou simulação de custos dispensa geração paga.
- **Reel completo** — prossiga até o MP4 validado, as legendas, a capa, a descrição e a cena de revisão no Studio. Use [produção e revisão](references/producao.md) ao trabalhar no projeto.
- **Troca ou remoção de anúncio** — comece pela [inserção em cena](references/patrocinio.md). Preserve os planos e a narração editorial aprovados. Confirme a versão que deve ficar em `exports/` pelo pedido atual.

Para executar no projeto, localize a raiz do ThreeDim, leia `AGENTS.md`, `docs/README.md` e `CHECKLIST.md` e confira as alterações locais. Se o projeto estiver ausente, ainda é possível planejar roteiro, cenas e inserção. Identifique o que depende do acervo local.

## Ficção em partes

Consulte `docs/16-paginas.md` e identifique página, enredo e capítulo em `local/paginas/`. Preserve o roteiro original. Ao receber um PDF para organização, separe texto, falas, rubricas e post. Confira a soma das durações e as fichas do enredo. A importação não inicia produção de vídeo ou geração de voz.

Consulte `universo.json` da página quando existir. Reutilize a identidade e o modelo dos moradores e lugares pelo ID da ficha. Confira a data da cena e os capítulos de referência antes de retomar uma participação. Registre ideias de novos enredos em `ideas` e aguarde a escolha do autor para incorporá-las à história.

Leia também a saída do capítulo anterior e a abertura do próximo. Respeite as durações do autor e quem diz cada fala. Diferencie presença em cena, telefone, mensagem e gravação. Mantenha por personagem a voz, o modelo e as variações de roupa. Registre o estado de cada objeto antes e depois da ação. Reutilize o cenário entre capítulos, inclusive o eixo de câmera. Marque sugestões de adaptação separadamente.

Preserve o gancho na primeira fala e a revelação ou pergunta no fim. Evite narrador explicativo onde o roteiro pede diálogo. Reserve a superfície de [patrocínio](references/patrocinio.md) fora das pistas. Sem campanha, preserve o ritmo original e mantenha a superfície neutra.

## Dirija a história de curiosidades

1. **Defina a pergunta e a imagem que vai respondê-la.** Exemplo do 006 — o controle marca 17 °C, mas dois termômetros chegam a 24 °C juntos. Confira em fontes primárias as condições em que a afirmação vale. Registre as exceções que mudam a conclusão. Identifique simulações, reconstruções e personagens fictícios.
2. **Abra com uma ação reconhecível.** Mostre a escolha da pessoa e a consequência inesperada já nos primeiros segundos. Dê ao personagem um objetivo concreto. Escreva para a voz, em frases curtas que funcionam sem ler a tela.
3. **Faça cada plano revelar algo.** Alterne reação, gesto, detalhe e demonstração. Use corte interno para um mecanismo oculto, tela dividida para uma comparação ou mudança de escala para distância e tempo. A legenda acompanha a fala. Reserve a imagem para a evidência.
4. **Prepare o patrocinador desde o roteiro.** Selecione um objeto que continuaria em cena sem anunciante. Plante-o antes, aproxime a câmera quando fizer sentido e retome a ação interrompida. Siga o [guia do patrocinador infiltrado](references/patrocinio.md), inclusive quando a superfície ficar neutra.
5. **Feche a pergunta.** Volte ao gesto ou enquadramento inicial com uma decisão diferente ou um detalhe que agora o público entende. Corte chamadas genéricas que atrasem essa resposta.

Para @observeacena, leia `channels/observeacena/README.md` na raiz do projeto. Faça a pergunta nos primeiros 3 s e planeje 30–40 s no total. Para os demais canais, comece com 35–60 s em 9:16, 1080 × 1920 a 30 fps. Declare se o tempo inclui a inserção. Respeite o formato pedido e ajuste os cortes à leitura real. Para cada plano, anote tempo, fala, ação, câmera e som. Use a duração necessária para ler cada detalhe em uma tela pequena.

## Limites práticos

Prefira modelos prontos de personagens, objetos e cenários quando facilitarem a produção. Verifique a origem e a licença e teste o arquivo real. Use o Blender para adaptações e para toda a geometria nova, incluindo fundo e suporte da marca. Use Three.js para direção, movimento, luz, materiais, texto e captura. Reaproveite modelos de origem verificada. Mantenha a marca fora do GLB.

Antes do ElevenLabs, confira tomada existente, escopo autorizado, licença e créditos. Não herde autorização ou marca de um vídeo anterior. Diante de uma resposta de cobrança incerta, consulte o histórico antes de tentar novamente. Para testes técnicos, prefira áudio local. Publicação e envio externo exigem autorização específica.

Na entrega, dê acesso direto ao filme e aos arquivos relevantes. Informe duração, posição da inserção, custos reais, escolhas editoriais importantes e limites da validação. Preserve um único MP4 definitivo salvo pedido diferente.
