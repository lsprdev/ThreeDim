# 02 · ThreeDim Engine e ThreeDim Library

[Índice](README.md) · [Fluxo de produção](03-producao.md)

O Three.js organiza geometria, hierarquias e câmeras. Já é possível [revisar um plano da Rockstar](07-renderizacao.md) e [testar um manequim em uma nova cena](08-biblioteca.md). Cada episódio ainda tem um adaptador próprio.

<a id="modelagem"></a>
## Modelagem no Blender

Toda a geometria visível nas novas produções deve ser modelada no Blender, à mão ou com scripts executados nele. Isso inclui os ambientes inteiros, da arquitetura aos objetos mais distantes da câmera. Guarde a fonte editável e registre a origem e a versão de cada GLB. Apenas reexportar uma malha criada em outra ferramenta pelo Blender não atende a esse critério.

Antes da entrega, compare os modelos usados em cada plano com as fontes do Blender. Verifique se a montagem adiciona malhas de cenário, adereços ou personagens por código. Se encontrar alguma, substitua-a por um modelo do Blender. A grade e o piso de referência do editor ficam fora do vídeo. Os ambientes e manequins procedurais dos pilotos anteriores continuam disponíveis para revisar essas produções.

No [episódio 004](10-codigo-de-barras.md), o [script do Blender](../library/objects/checkout_blender.py) constrói os quatro conjuntos do [manifesto](../episodes/004-codigo-de-barras/modelos.json), inclusive a gôndola e as caixas ao fundo. O [Three.js](../episodes/004-codigo-de-barras/film.ts) carrega os GLBs, anima as peças, controla câmeras e luzes e compõe o visor, o feixe de luz e as legendas.

## Responsabilidades das pastas

```text
ThreeDim/
├── engine/
│   ├── animation/     characters/    cameras/
│   ├── lighting/      effects/       renderer/
│   └── subtitles/     audio/
├── library/
│   ├── characters/    environments/  objects/
│   └── animations/    music/         sound-effects/
├── channels/
│   ├── misterios/     tecnologia/    historia/
├── episodes/
│   ├── 001-rockstar/
│   │   ├── assets/    capitulos/     producao/
│   │   └── reels/
│   └── 002-mouse/
├── studio/
├── exports/
└── docs/
```

O **ThreeDim Engine** (`engine/`) define o comportamento das cenas. A **ThreeDim Library** (`library/`) guarda recursos e variações, com identificador, versão, origem, licença, escala, pontos de contato e dependências. `channels/` define a identidade da página. `episodes/` guarda a obra, suas fontes e as versões usadas. `studio/` edita esses dados. `exports/` contém arquivos derivados para distribuição.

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
