# 02 · ThreeDim Engine e ThreeDim Library

[Índice](README.md) · [Fluxo de produção](03-producao.md)

O Three.js organiza geometria, hierarquias e câmeras. Já é possível [revisar um plano da Rockstar](07-renderizacao.md) e [testar um manequim em uma nova cena](08-biblioteca.md). Cada episódio ainda tem um adaptador próprio.

<a id="modelagem"></a>
## Modelos prontos e modelagem no Blender

Antes de criar uma peça, consulte a ThreeDim Library. Reutilize personagens, objetos e ambientes prontos quando isso reduzir o trabalho e a licença permitir o uso previsto. Preserve o original e registre autor, origem, licença, alterações e versão de cada GLB. Modelos externos continuam identificados como tais após passar pelo Blender.

Modele a geometria nova no Blender e faça ali os ajustes de malha. Guarde as fontes editáveis. Antes da entrega, compare cada plano com o manifesto, confira materiais, escala e articulações e mantenha a grade do editor fora do vídeo. O Three.js monta e anima as peças no fluxo habitual. No [HTIS](../channels/hightechinseconds/README.md#producao), o Blender também pode animar e renderizar planos inteiros. Registre a escolha e preserve câmera, escala, duração e espaço de cor nas trocas entre ferramentas. Os ambientes procedurais dos pilotos anteriores continuam disponíveis para revisão.

No [amigo secreto](../episodes/013-amigo-secreto/fontes.md), a equipe reutilizou os dois personagens fornecidos pelo autor, acrescentou expressões no Blender e preservou os esqueletos originais. O [manifesto](../episodes/013-amigo-secreto/modelos.json) distingue modelos externos, adaptações e objetos próprios.

No [episódio 004](10-codigo-de-barras.md), o [script do Blender](../library/objects/checkout_blender.py) constrói os quatro conjuntos do [manifesto](../episodes/004-codigo-de-barras/modelos.json), inclusive a gôndola e as caixas ao fundo. O [Three.js](../episodes/004-codigo-de-barras/film.ts) carrega os GLBs, anima as peças, controla câmeras e luzes e compõe o visor, o feixe de luz e as legendas.

No [teste do investigador](11-investigador.md), o Blender também define a atuação e os movimentos de câmera. O Three.js reproduz as curvas do GLB, aproxima a iluminação e renderiza um dos três painéis. O ThreeDim monta a comparação, sincroniza o som e valida a entrega.

<a id="pastas"></a>
## Responsabilidades das pastas

```text
ThreeDim/
├── .agents/skills/
│   ├── hightechinseconds/
│   ├── pautas-tech/
│   └── threedim-reels/
├── channels/
│   ├── hightechinseconds/
│   │   ├── canal.json
│   │   └── pautas/
│   ├── misterios/canal.json
│   └── observeacena/README.md
├── desktop/
├── docs/
├── engine/
│   ├── animation/     cameras/       characters/    effects/
│   └── lighting/      production/    renderer/      subtitles/
├── episodes/
│   ├── 001-rockstar/
│   ├── 002-mouse/
│   ├── 003-mary-celeste/
│   ├── 004-codigo-de-barras/
│   └── 005-investigador/
├── library/
│   └── environments/  objects/       thumbs/
└── studio/
```

O **ThreeDim Engine** (`engine/`) define o comportamento das cenas. A **ThreeDim Library** (`library/`) guarda recursos, geradores do Blender e o catálogo. Cada perfil em `channels/` define a identidade de uma página. Cada pasta de `episodes/` reúne roteiro, fontes, montagem, versões dos modelos e mixagem da história. O **ThreeDim Studio** combina a interface e o servidor em `studio/` com a janela nativa em `desktop/`.

### Dados locais fora do Git

| Caminho | Conteúdo e conservação |
|---|---|
| `local/` | Fontes editáveis do Blender e banco do Studio com GLBs e rascunhos. Incluir no backup. |
| `local/channels/<canal>/` | Kits privados por versão, amostras e painel local. O [manifesto do HTIS](../channels/hightechinseconds/kit.json) permite validar a cópia. |
| `episodes/` | Também contém mídias originais e tomadas privadas. Incluir no backup junto com as fontes. |
| `exports/<episódio>/reel.mp4` | Uma entrega validada por episódio. |
| `.cache/threedim/` | Prévias em uso, registros técnicos e clipes para retomar a renderização. O [motor gerencia a limpeza](07-renderizacao.md). |
| `node_modules/` e `ThreeDim Studio.app/` | Dependências e aplicativo compilado, recriáveis com `make setup` e `make desktop`. |

O [protótipo de renderização](07-renderizacao.md) usa TypeScript executado pelo Node.js, FFmpeg e um adaptador para o primeiro episódio. A timeline e o cache são compartilháveis. O adaptador ainda depende da cena e das bibliotecas do episódio. O filme usa [Three.js r94](../episodes/001-rockstar/producao/vendor/three.js), [cenas em JavaScript](../episodes/001-rockstar/producao/mundo.cjs), shaders, um [renderizador nativo](../episodes/001-rockstar/producao/render.cpp) via ANGLE/SwiftShader, Python, Swift e FFmpeg. O código novo deve respeitar as diferenças entre a revisão local e versões recentes.

## 1 · Personagens e animação

A [referência original](../episodes/001-rockstar/producao/filme/cenas.cjs) combina partes do corpo, roupas e poses por código. O novo [manequim](../engine/characters/actor.ts) usa Three.js r187 e recebe [poses calculadas pelo tempo](../engine/animation/motion.ts). A [galeria](08-biblioteca.md) permite testar os movimentos e o figurino. Os itens abaixo descrevem o escopo mais amplo da biblioteca.

- Oferecer manequins masculinos e femininos, proporções variadas, máscaras e roupas trocáveis. Fixar as escolhas do personagem no episódio para evitar mudanças de um plano ao outro.
- Usar esqueleto articulado e transições entre repouso, respiração, caminhada, corrida, digitação e interação com objetos. Separar a trajetória global da pose local.
- Usar cinemática inversa para apoiar pés no chão e mãos em maçanetas, celulares e teclados. Definir pontos de contato no cenário e no objeto. Conferir deslizamento, colisões e limites das articulações.
- Calcular a pose pelo tempo da cena para que uma revisão de um único quadro reproduza a mesma ação.

Exemplo de interface desejada, ainda sem implementação genérica.

```js
actor.walkTo(door)
actor.lookAt(camera)
actor.openDoor()
actor.sitOn(bed)
actor.pickUp(phone)
```

O [teste de contato](../engine/animation/motion.test.ts) verifica dois ajustes de altura do banco, o movimento do celular e o posicionamento da mão, entre outras ações. A adaptação a móveis de formatos diferentes continua em aberto.

## 2 · Ambientes e objetos

| Categoria | Recursos a catalogar ou criar |
|---|---|
| Residencial | Quarto, cozinha, apartamento |
| Corporativo | Escritório, laboratório, servidores |
| Urbano | Ruas, estacionamentos, becos |
| Investigativo | Tribunal, delegacia, sala de evidências |
| Natureza | Floresta, oceano, montanhas |
| Histórico | Castelos, vilarejos, palácios |

A [biblioteca de ambientes](08-biblioteca.md#ambientes) traz cinco cenas com escala em metros, pontos de contato e uma linha de circulação por ambiente. Cada uma oferece três enquadramentos, além da revisão com as luzes Noir, Fria e Natural. O [controle de atmosfera](../engine/lighting/atmosphere.ts) varia o horário, o clima e a paleta da decoração preservando os apoios. Mantenha uma versão fixa dos recursos em cada episódio finalizado.

## 3 · Câmeras

O [motor de câmera](../engine/cameras/cinematic.ts) e a [lente](../engine/effects/lens.ts) foram testados no [Mary Celeste](09-mary-celeste.md). A correção de enquadramento recebe pontos 3D e deslocamento manual por código. A detecção automática de partes do corpo e o editor visual continuam no plano.

Ofereça travelling, aproximação lenta, dolly zoom, órbita, close, acompanhamento de caminhada, mudança de foco e tremor discreto de câmera na mão. Cada movimento recebe sujeito, duração, posição inicial e final, distância focal, ponto de foco e curva de aceleração.

O alvo é 9:16 com composição nativa. Calcule o espaço ocupado pelo rosto, mãos e objeto principal ao longo do plano. Sobreponha as áreas dos botões, textos e descrições por plataforma. Reposicione a câmera ou a legenda quando houver interferência. Preserve um modo manual e teste o quadro inicial, o intermediário e o final antes da renderização completa.

## 4 · Luz, efeitos e renderização

| Recurso proposto | Benefício | Verificação visual |
|---|---|---|
| Materiais PBR | Diferenciar pele sintética, tecido, vidro e metal | Comparar sob luz fria e quente |
| Oclusão de ambiente | Reforçar contato e profundidade | Sombras sutis nos pés, móveis e cantos |
| Desfoque de movimento | Suavizar deslocamentos rápidos | Mãos e objetos continuam legíveis |
| Profundidade de campo | Conduzir o olhar entre sujeitos | Conferir foco e contornos durante a transição |
| Bloom | Dar presença a fontes luminosas | Neons preservam forma e cor |
| Luz volumétrica | Criar fachos e atmosfera na névoa | Conferir contraste e ruído em movimento |
| Correção e gradação de cor | Dar continuidade à identidade do canal | Comparar planos lado a lado |
| Anti-aliasing temporal | Reduzir cintilação de bordas finas | Verificar rastros e reiniciar histórico em cortes |

O [shader de lente](../episodes/001-rockstar/producao/filme/lente.frag) já experimenta foco, brilho e contraste de contato. Avalie os novos efeitos isoladamente. Se um efeito usar quadros anteriores, inclua o histórico necessário ao renderizar um trecho e descarte-o no corte. Aplique a tipografia depois dos efeitos de lente.

A [comparação entre SwiftShader e Metal](07-renderizacao.md#metal) mediu o tempo, a memória e a semelhança dos quadros no Apple M4. Para revisar a Rockstar, o motor permite optar pelo Metal. As entregas finais continuam com SwiftShader. O ganho na captura em Chromium do piloto do mouse ainda precisa de um teste próprio.

## 5 · Legendas

Receber texto revisado e intervalos de fala. Preservar nomes, datas, valores e siglas na grafia de exibição. Usar destaque da palavra pronunciada, entrada e saída animadas, estilos por canal e regras de quebra em uma ou duas linhas. Evitar cobrir o sujeito, a ação e os controles dos aplicativos. Exportar SRT independente e uma versão com texto incorporado.

## 6 · Áudio

Combinar narração, música, atmosfera, passos, portas, chuva e impactos. Sincronizar efeitos com ações, reduzir a música durante a fala e medir volume integrado e picos após a mistura. Guardar a voz original e seus tempos independentemente da trilha. Uma troca de iluminação ou legenda deve custar zero novas gerações de voz. Consulte [dependências e reaproveitamento](03-producao.md).
