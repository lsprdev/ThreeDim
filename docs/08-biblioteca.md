# 08 · ThreeDim Library

[Índice](README.md) · [Checklist](../CHECKLIST.md#fase-1) · [Fontes do piloto](../episodes/002-mouse/fontes.md)

## Abrir e revisar

O comando `make` abre o [seletor de projetos](04-estudio.md) no macOS. Clique em **Biblioteca** para acessar os modelos. A aba **Projetos** leva de volta à seleção.

Na raiz, use Node 24.12 ou mais recente e pnpm. Execute `pnpm install --frozen-lockfile` na primeira vez. Depois, rode `pnpm studio` e mantenha o processo ativo enquanto usa a [galeria local](http://127.0.0.1:4317/). É preciso um navegador com WebGL 2. O [servidor](../studio/server.ts) escuta em 127.0.0.1. A importação e a gravação de rascunhos usam a [biblioteca local do Studio](04-estudio.md). Para mudar a porta, use `pnpm studio 4318` e o endereço impresso no terminal.

| Para avaliar | Onde olhar |
|---|---|
| Movimento completo | Abra a [sequência de 14 s](http://127.0.0.1:4317/#sequencia). O manequim se aproxima da porta, olha para ela e alcança a maçaneta aos 2 s. Ele se senta aos 7 s, digita e pega o celular entre 11 e 13 s. |
| Contato | Escolha **Usar o mouse** e o botão **Detalhe da mão**. Pause em 02s 08f. Avance e recue um quadro por vez. Em **Digitar**, confira as teclas. Em **Pegar celular**, alterne entre o banco de 42 cm e o de 46 cm. |
| Modelo e luz | Arraste para girar, use a roda do mouse para aproximar, escolha 9:16 e restaure a câmera. Alterne entre Noir, Fria e Natural. A busca aceita termos sem acento. |
| Cenas do mouse | Selecione **Mouse de madeira** e depois [Explorar as 9 cenas](http://127.0.0.1:4317/#cenas/mouse). Cada item da lista pausa no primeiro quadro do plano. Use os controles para continuar, repetir ou alterar a velocidade. A mesa aparece aos 4 s, as rodas aos 14 s e o clique entre 35 e 40 s. |

O [catálogo](../library/catalog.json) referencia os 12 GLBs e as respectivas miniaturas da Rockstar nos caminhos originais. São modelos estáticos. A ficha registra versão, origem, uso previsto, escala em metros, dimensões e hash de integridade. O ajuste do tamanho no visor preserva o arquivo. A licença comercial ainda precisa de revisão. O [mouse de madeira](../library/objects/mouse.ts) e o [manequim](../engine/characters/actor.ts) são modelos criados por código com duas miniaturas próprias.

No manequim, combine três proporções de corpo com camisa, moletom ou suéter. Há opções de máscara de tecido, visor, óculos e relógio. O visor desabilita os óculos. As escolhas da galeria duram até recarregar a página. O piloto usa seu próprio figurino e iluminação. Ao voltar à biblioteca, os ajustes anteriores são restaurados.

<a id="ambientes"></a>
## Ambientes reutilizáveis

Em **Biblioteca**, abra **Ambientes** ou use a [seleção direta](http://127.0.0.1:4317/#ambientes). Selecione a miniatura e escolha um dos três enquadramentos. Experimente **9:16**, arraste para girar e use a roda para aproximar. O botão **Restaurar câmera** recupera a vista selecionada. Em telas estreitas, os controles ficam abaixo da imagem. **Maquetes** reúne o quarto e a fachada em GLB para inspecionar os volumes originais.

Ative **Pontos de contato** para localizar os apoios no enquadramento. As marcas são uma sobreposição de revisão. Indicam as coordenadas projetadas, inclusive quando há algo na frente do ponto. A seleção de câmera e a luz são locais à sessão. O Studio não altera roteiros nem exportações ao navegar.

| Ambiente | Origem da composição | Vistas disponíveis |
|---|---|---|
| [Quarto à noite](http://127.0.0.1:4317/#ambientes/bedroom) | [Quarto do hotel](../episodes/001-rockstar/producao/mundo.cjs) adaptado para o [residencial](../library/environments/bedroom.ts) | Quarto, cabeceira e bancada |
| [Escritório](http://127.0.0.1:4317/#ambientes/office) | Fileiras e mesas de [cenas.cjs](../episodes/001-rockstar/producao/filme/cenas.cjs) no [corporativo](../library/environments/office.ts) | Corredor central, estação de trabalho e vista da cidade |
| [Rua de tijolos](http://127.0.0.1:4317/#ambientes/street) | Casas do plano `home` de [lugares.cjs](../episodes/001-rockstar/producao/filme/lugares.cjs) no [urbano](../library/environments/street.ts) | Rua, entrada e janela acesa |
| [Sala de pistas](http://127.0.0.1:4317/#ambientes/investigation) | Painel do plano `case` de [lugares.cjs](../episodes/001-rockstar/producao/filme/lugares.cjs) com [sala e objetos fictícios](../library/environments/investigation.ts) | Sala de investigação, painel e documentos |
| [Oceano e Mary Celeste](http://127.0.0.1:4317/#ambientes/ocean) | [Mar](../library/environments/sea.ts) e [veleiro](../library/objects/brigantine.ts) procedurais do episódio 003 | Veleiro, timão e convés |

Em **Atmosfera**, alterne entre noite, entardecer e dia. Selecione tempo limpo, névoa ou chuva. A decoração altera a paleta dos objetos. A chuva na rua e no mar ocupa um volume externo. Nos interiores ela fica junto às janelas e pode estar fora do enquadramento. O controle de reprodução aparece na chuva e no oceano, com oito segundos para inspecionar o movimento. A opção **Pontos de contato** acompanha o balanço do navio. As escolhas de atmosfera valem para a sessão da galeria. O [Reel](09-mary-celeste.md) tem direção própria por plano.

As cinco cenas usam Three.js r187. Os arquivos de produção em r94 e os GLBs permanecem no episódio. A [fábrica](../library/environments/index.ts) cria a cena sob demanda. Cada chamada usa recursos próprios. Dentro da mesma cena, mesas repetidas compartilham malhas e materiais. Instâncias agrupam teclas, janelas e grades. A unidade é o metro e o eixo Y representa a altura.

```ts
import { createEnvironment } from './library/environments/index.ts'
import { dispose } from './engine/shapes.ts'

const room = createEnvironment('office')
const view = room.views[1]
const seat = room.contacts.Assento.clone()
const [start, end] = room.path
// Use room.scene, view.eye e view.target na composição.
// Ao encerrar a cena, libere os recursos.
dispose(room.scene)
```

O [contrato de ambiente](../library/environments/kit.ts) inclui posição, alvo e campo de visão de cada câmera, limites de órbita, contatos, um trecho de circulação e iluminação. O [teste de geometria](../library/environments/environments.test.ts) confere os apoios com tolerância de 22 mm e amostra a altura do piso em 17 pontos do trajeto. O trecho serve de referência para bloquear uma caminhada. Ainda falta calcular colisões do corpo inteiro e adaptar o manequim a cada móvel.

### Natureza e história nos próximos pilotos

- **P2 · Mary Celeste.** [Reconstrução documentada](../episodes/003-mary-celeste/fontes.md). O piso e os contatos usam coordenadas locais do casco. Use `anchor.localToWorld(ponto.clone())` após `animate(t)` para projetá-los.
- **P3 · Correio pneumático.** Construir uma agência de época com balcão e encaixes modulares. Conferir as referências históricas antes de definir materiais. Separar a vista externa do corte ilustrativo do tubo.
- **P4 · Código de barras.** Testar a reutilização da mesa do escritório, medir os ajustes no tampo e validar a distância entre o leitor e o produto.
- **P5 · Fusos horários.** Adaptar uma estação a partir do módulo de balcão e testar relógios sincronizados. Florestas, montanhas, castelos e vilarejos aguardam pautas que os utilizem.

## Como a animação funciona

Um esqueleto com 49 ossos posiciona peças rígidas. A [amostragem de poses](../engine/animation/motion.ts) recebe ação, instante e altura do assento. Ela controla oito opções de reprodução, incluindo uma sequência composta. As transições são programadas. O controle dos braços e das pernas resolve a posição de cotovelos e joelhos a partir do alcance de dois segmentos. A [bancada](../library/environments/lab.ts) e o ator usam os mesmos alvos para o botão, as teclas, o telefone e a maçaneta. A câmera acompanha o personagem durante a sequência.

Os contatos valem para esta geometria. Um móvel diferente exige ajustar seus pontos de apoio. O teste de interseção verifica articulações específicas no tampo, sem simular colisões de todas as malhas. As ações ainda precisam de adaptação para destinos arbitrários e para outros esqueletos. O celular é um exercício separado de animação.

## Prévia do episódio 002

O [roteiro de câmera](../episodes/002-mouse/shots.ts) contém nove planos. O navegador reproduz a cena em tempo real e pode pular quadros em máquinas mais lentas. Para conferir todos os quadros em velocidade constante, rode `pnpm threedim preview mouse`. Não é necessário iniciar a galeria antes. O comando requer FFmpeg com libx264, FFprobe e Chromium compatível com Playwright. Se preciso, indique o executável em `THREEDIM_CHROMIUM` ou instale o navegador com `pnpm exec playwright-core install chromium`.

A [captura](../studio/preview.ts) envia os quadros diretamente ao FFmpeg. O vídeo é H.264, 540 × 960, 30 fps e 45 s. As cartelas provisórias entram na imagem. Ainda não há faixa de áudio, síntese de voz, alinhamento ou edição independente de legendas neste piloto.

A [área de trabalho](../engine/renderer/storage.ts) substitui a prévia anterior após a verificação. Em `.cache/threedim/002-mouse/`, ficam apenas `preview.mp4`, `prancha.jpg` e `preview.json` como arquivos de revisão. A prancha mostra o início, o meio e o fim de cada plano em uma linha. A prévia do mouse recalcula todos os planos. O reaproveitamento por plano da [Rockstar](07-renderizacao.md) ainda depende do adaptador daquele episódio. A pasta de entregas fica intacta.

<a id="mouse-blender"></a>
## Mouse de madeira no Blender

O [modelo do episódio 002](../library/objects/mouse_blender.py) é um estudo visual independente do [mouse em Three.js](../library/objects/mouse.ts). A caixa mede 98 × 113 mm. O encaixe do botão acompanha a referência do episódio. As duas rodas medem 28 mm de diâmetro e giram em eixos perpendiculares. Os materiais, os contatos, a fiação e os detalhes dos sensores são uma interpretação artística. Veja as [fontes do episódio](../episodes/002-mouse/fontes.md).

No Mac de produção, abra **Mouse de madeira · Blender** em Projetos para revisar o enquadramento vertical. No Blender, a cena **ThreeDim · Mouse de madeira** tem nove conjuntos sob o objeto **Mouse de madeira**. O giro de cada roda usa o eixo X local do respectivo pivô. O botão vermelho tem um controle de curso próprio. Para inspecionar a montagem, oculte as hierarquias 01 a 04 ou veja a imagem do mecanismo. A edição de peças individuais é feita no Blender. O Studio permite transformar o conjunto inteiro.

O arquivo de trabalho e as duas imagens ficam em `local/mouse-madeira/`. O Studio mantém o GLB no acervo privado. Esses arquivos ficam fora do Git. Para reproduzir em outra máquina com Blender 5.3.1, use na raiz o comando abaixo. Substitua `blender` pelo caminho do executável quando necessário e escolha uma pasta de saída vazia.

```sh
blender --background --factory-startup --offline-mode --disable-autoexec --python-exit-code 1 \
  --python library/objects/mouse_blender.py -- .cache/revisao-mouse
```

A opção `--preview` após a pasta gera somente as imagens de teste em resolução reduzida. A execução completa produz `mouse.blend`, `mouse.glb`, `previa.jpg` e `mecanismo.jpg`. O arquivo Blender preserva a textura incorporada e os modificadores. O GLB leva apenas o objeto, com menos segmentos nos chanfros, textura JPEG e sem o relevo procedural. O [Studio](04-estudio.md) aceita o arquivo em **Biblioteca → Importar GLB**.

Na revisão de 13/12/2026, o arquivo reabriu com a textura de 2048 × 2048. As duas pistas e a sapata tocaram o piso em Z igual a zero. O GLB tem 93 malhas, 12 materiais e 92.304 triângulos. O editor abriu o modelo via Chromium. O MCP devolveu a mesma imagem nos quadros 0, 120 e 239 do rascunho estático em 9:16. A animação de desmontagem aguarda aprovação visual.

## Testes de 13/12/2026

- `pnpm typecheck` verifica os tipos. `pnpm test` inclui o [teste de movimento](../engine/animation/motion.test.ts) com oito ações, três proporções e duas alturas, além da integridade do catálogo e da cobertura de 1.350 quadros.
- `pnpm test:studio` roda o [teste da galeria](../studio/check.test.ts) no Chromium. Confere se os modelos abrem, se a imagem muda, os controles, a navegação e a área dos textos nos 27 quadros de revisão. Janelas de 1400 × 880 e 390 × 844 simulam os dois tamanhos. A validação em celular físico continua pendente.
- `pnpm test:render` verifica os planos, o cache e a recuperação do renderizador anterior. O SHA-256 do Reel original continuou igual após o teste. O player horizontal foi conferido em simulação com `node episodes/001-rockstar/producao/filme/validar.cjs`.

Medição local em Apple M4 com macOS 27.2.1, SSD externo, Node 26.15.0, Three.js r187, Chromium 151.0.7922.34, SwiftShader e FFmpeg 9.1. Sem cache de planos. A primeira prévia de 540 × 960 a 30 fps levou 3,0 s para iniciar, 117,9 s para capturar e codificar e 1,3 s para verificar e montar a prancha. O tempo varia com a carga da máquina. Não houve consumo de créditos do ElevenLabs.

Após corrigir a aproximação da mão e o enquadramento, a execução que gerou a prévia atual levou 3,4 s para iniciar, 131,4 s para capturar e codificar e 1,4 s para verificar. Total de 2 min 16 s, com testes no navegador em paralelo. O arquivo tem 8,3 MiB. Os 27 quadros da prancha foram revisados em 9:16.
