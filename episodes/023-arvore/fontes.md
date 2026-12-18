# Which Part of This Christmas Tree Is Real?

[Pauta de 17/12](../../channels/hightechinseconds/pautas/2026-12-17.md#pauta-arvore) · [Revisão](revisao.md) · [Roteiro](leitura.json) · [Locução e papel](audio.json) · [Edição](edicao.json) · [YouTube](descricao.txt) · [Instagram](instagram.txt)

Short de @HighTechInSeconds em inglês americano, 18/12/2026. A molécula se chama Christmascene. O formato de árvore foi observado com um microscópio. As luzes da apresentação de Natal dos pesquisadores foram calculadas e coloridas. Na versão do canal, o espectador pode olhar para um único carbono e ver como o padrão de elétrons muda quando selecionamos outro estado.

## Entrega

O [vídeo local](http://127.0.0.1:4317/media/023-arvore/reel) dura 90,2 s. O corpo ocupa 88 s e o encerramento **Clique** ocupa 2,2 s. A previsão de 64 s do painel deu lugar à duração da leitura, às pausas e à comparação das duas técnicas. A [ficha do Studio](projeto.json) vincula a produção à pauta `arvore`. O encerramento vem da [rotação do canal](../../channels/hightechinseconds/motion/rotacao.json).

- A pasta `exports/023-arvore/` contém um único vídeo, `reel.mp4`, a legenda em inglês `reel.srt`, a capa `capa.jpg` e a seleção de 12 quadros `previa.jpg`.
- Texto alternativo da capa em inglês — A Christmas tree made of linked green spheres glows with blue, red and gold lights. A gold star sits at the top. The caption asks “Which part is real?”
- O final encerra a história antes de pedir para seguir o canal. A página do cartão tem uma faixa neutra na base e a composição admite uma inserção. O episódio saiu sem campanha.

## Apuração

Consultas em 18/12/2026. As imagens dos pesquisadores serviram de referência para identificar a estrutura. Todos os planos e toda a trilha desta edição foram produzidos para o canal, com o encerramento do [episódio 018](../018-htis-finais/README.md).

| O que aparece | Evidência e limite |
|---|---|
| Do cartão ao laboratório | [Entrevista de João Henriques ao The Guardian, 12/12](https://www.theguardian.com/science/2026/dec/12/worlds-tiniest-christmas-tree-created). Ele e Joaquín Fernández-Rossier desenharam a árvore com pentágonos e hexágonos para o cartão de 2025. A equipe alemã preparou o precursor e a suíça trabalhou com a superfície metálica sob ultra-alto vácuo. Os dois selos no cartão são figuras genéricas. O cartão e o laço são criações nossas. |
| INL, TU Dresden, Max Planck e Empa | [Comunicado de 10/12 do Max Planck Institute of Microstructure Physics](https://www.mpi-halle.mpg.de/christmascene). A referência de localização do INL é Portugal, como informam o instituto e os pesquisadores. O texto da Chemistry World cita a Espanha. Usamos o dado primário. |
| Molécula aquecida sobre ouro | [Demonstração original da equipe](https://www.youtube.com/watch?v=wr_qevZ_Prs) por volta de 7–12 s para a superfície de ouro. A [Chemistry World](https://www.chemistryworld.com/news/rocking-around-the-christmascene-the-worlds-smallest-christmas-tree/4024640.article) explica o aquecimento do precursor. A região difusa indica a localização da molécula inicial. O mostrador sem unidade e a passagem à árvore são ilustrações. Não inferimos temperatura, trajetória ou estrutura dos intermediários. |
| Composição, tamanho e fio de cabelo | O [instituto](https://www.mpi-halle.mpg.de/christmascene) arredonda a altura para um nanômetro e estima cerca de 50 mil exemplares na largura de um fio. A [entrevista](https://www.theguardian.com/science/2026/dec/12/worlds-tiniest-christmas-tree-created) e a demonstração dão 39 carbonos, 17 hidrogênios e 1,3 nm. A multiplicação dá um fio de cerca de 65 µm. A fileira é esquemática. |
| Os dois anéis do tronco | Nos instantes de 24 a 30 s da [demonstração](https://www.youtube.com/watch?v=wr_qevZ_Prs), a estrutura sobre a imagem de força atômica revela quatro fileiras de hexágonos na copa e mais um pentágono e um hexágono no tronco. A ponta detecta forças minúsculas. A tela do Short diz “RECONSTRUCTION” e “SCAN MODEL”. A imagem foi desenhada a partir das ligações. |
| Força, corrente e luzes | O [NIST](https://www.nist.gov/pml/scanning-tunneling-microscope/scanning-tunneling-microscope-introduction) explica a corrente de tunelamento no vão. O [comunicado da pesquisa](https://www.mpi-halle.mpg.de/christmascene) distingue as medições com AFM e STM dos padrões coloridos calculados. Mudar a tensão permite estudar estados com energias diferentes. Os mapas desse Short são didáticos e não contêm pixels da experiência. |
| A estrela que some | Usamos um modelo de orbitais π inspirado na [aula 31 de Química Física do MIT](https://ocw.mit.edu/courses/5-61-physical-chemistry-fall-2007/f236323f96932627d5e916fc63fd3f55_lecture31.pdf). O efeito é uma demonstração própria. A fala e o letreiro “OUR SIMPLIFIED MODEL” identificam essa escolha. Nenhuma estrela foi medida pelo laboratório. |

A [matéria da Ars Technica](https://arstechnica.com/science/2026/12/celebrate-the-holidays-with-this-nanoscale-christmas-tree/) apareceu na pesquisa de 17/12. A cobertura ajudou a priorizar a pauta sazonal. A apuração técnica usa as fontes acima.

## Como a simulação funciona

O [cálculo](molecula.py) identifica vértices compartilhados dos anéis. Cada carbono tem três vizinhos se incluirmos o hidrogênio de borda quando necessário. A rede contém 39 carbonos, 50 ligações entre carbonos e 17 ligações com hidrogênios. A posição das esferas é ilustrativa. O mesmo conjunto de pontos orienta a arte no papel, a malha no espaço, a reconstrução do mapa e os traços de contagem.

Diagonalizamos uma matriz simétrica de 39 por 39. Cada carbono fornece um orbital. Usamos zero na diagonal e −1 para primeiros vizinhos ligados. Para cada autovetor normalizado, o quadrado do módulo de seu coeficiente no sítio é o peso local do estado. As energias estão em unidades relativas. O programa testa a normalização, o resíduo e a ausência de degenerescência nos estados usados.

- Os mapas em cinza do seletor de tensão usam os índices 18 e 21, contados a partir de zero em energia crescente. Cada imagem representa um padrão. Os dois ajustes ilustram o instrumento sem atribuir volts à experiência.
- A comparação entre dois pontos de um ramo usa os sítios 14 e 16 do estado A. Seus pesos são aproximadamente 0,0073 e 0,0555. A régua e a luz mostram a diferença.
- No topo, o peso do estado A, de índice 8, é aproximadamente 0,10475, o maior da distribuição. No estado B, de índice 9, ele cai a zero na precisão numérica. Os dois sítios nas laterais do anel superior, de índices 2 e 4, passam de 0,00033 para 0,08333. A câmera trava na troca. A cor, o tamanho do halo e a estrela ajudam a ler o contraste.

A aproximação ignora o efeito do ouro, a relaxação da estrutura, o spin e as interações eletrônicas detalhadas. A peça não prevê tensões específicas, nem a corrente real da ponta. A edição faz uma transição entre os dois padrões. A forma da estrela é gráfica.

## Produção e direitos

- A ThreeDim Library não oferecia um conjunto apropriado. O [script do Blender](modelar.py) cria os átomos, elos, superfície de ouro, ponta, fio de cabelo, folha e capa articulada. A fonte editável fica em `local/023-arvore/arvore.blend`. O [registro](modelos.json) identifica o [GLB](arvore.glb), seus grupos e as quatro distribuições. Na fonte, a molécula está montada ao lado dos protótipos.
- O [Three.js](modelo.mjs) posiciona as instâncias do GLB, ilumina as esferas e registra a projeção de cada centro. A [direção](cena.mjs) sincroniza o [cartão e a escala](cartao.mjs), os [instrumentos](laboratorio.mjs), as [luzes](luz.mjs) e a [tipografia Pulso](arte.mjs). O kit Volt 1.0 fica no acervo privado do canal. O vídeo utiliza as fontes e marcas carregadas pelo canal.
- A [mixagem](mixar.py) combina uma composição instrumental própria a 120 BPM, celesta, percussão, ruído e efeitos sincronizados. Os sons da força e da corrente são sonificações criadas aqui. A animação, as fotos, os mapas e a gravação musical da equipe científica não foram incorporados.
- A consulta ao ElevenLabs confirmou o plano Creator e Liam antes das tomadas. Conferimos os [modelos](https://elevenlabs.io/docs/overview/models) e as [condições de uso](https://elevenlabs.io/docs/help-center/legal/can-i-publish-the-content-i-generate-on-the-platform). As condições comerciais do plano pago excluem serviços beta. A origem do convite consta no [registro do 018](../018-htis-finais/README.md#voz-e-custo).
- As duas respostas de geração vieram sem valor individual no cabeçalho. O [extrato por intervalo](https://elevenlabs.io/docs/api-reference/legacy/usage/get) identificou os dois eventos em janelas separadas de dois segundos. [Consumo observado](consumo.json) de 615 créditos em `eleven_v4` e 24 em `eleven_text_to_sound_v3` para o cartão, total de **639 créditos**. O planejamento conservador estimava 1.486. Nenhum reprocessamento pago. A segunda mixagem, os sinos e os ajustes dos cortes são locais.

## Reprodução

Na raiz do projeto, com o kit, as tomadas de voz e papel, os três encerramentos e o Chromium disponíveis. O registro da revisão fica na área privada do canal. Os arquivos de voz, a marca e o MP4 ficam fora do Git. A simulação do áudio não faz chamadas pagas.

```sh
E=episodes/023-arvore
node channels/hightechinseconds/kit.mjs --conferir
node channels/hightechinseconds/revisar.mjs "$E/leitura.json" --conferir "$E/audio.json"
python3 -B engine/production/elevenlabs.py "$E/audio.json"
node "$E/render.mjs" --validar
uv run --offline --no-project --python 3.12 --with numpy==2.5.5 --with scipy==1.18.1 "$E/mixar.py"
node "$E/render.mjs" --previa
node "$E/render.mjs" --planos todos 1080
node "$E/render.mjs" --capa
node "$E/render.mjs" --corpo
node "$E/render.mjs" --finalizar
uv run --offline --no-project --python 3.12 --with numpy==2.5.5 --with scipy==1.18.1 python -B "$E/conferir.py"
```

Para reconstruir o modelo e a fonte, defina `BLENDER` com o executável local e use `"$BLENDER" --background --factory-startup --offline-mode --disable-autoexec --python-exit-code 1 --python episodes/023-arvore/modelar.py`. O comando substitui o editável, o GLB e o registro do próprio episódio. Os dados de energia nascem no mesmo processo com o NumPy do Blender. O GLB registrado permite renderizar sem reconstruí-lo.

Para testar a revelação, use `node "$E/render.mjs" --prova 77.51,80.3 540`. A auditoria mede sincronismo contra a mixagem temporária enquanto ela está presente. Depois da validação basta conservar `final.json` no cache do episódio. A finalização com o mesmo identificador conserva o convite.

## Verificação

Apple M4, macOS 27.2.1, Blender 5.3.1, Three.js r187, Node 26.15.0, Chromium 151.0.7922.34 com Metal e FFmpeg 9.1. A prévia a 360 × 640 levou 24,53 s. As provas Full HD levaram 6,57 s na primeira execução e 6,98 s na segunda. Os 162 pares de imagens tiveram SHA-256 idêntico. A do corpo em 1080 × 1920 sem cache de imagem levou 113,63 s e a finalização com o encerramento pronto e a montagem da prancha levou 11,77 s. A voz e o papel foram reaproveitados em todos os renders.

- **Imagem.** H.264, BT.709, 30 fps, 2.706 quadros, 57.513.066 bytes ou 54,85 MiB. Inspeção em três momentos dos 54 planos. A comparação por SSIM entre os 162 PNGs convertidos em BT.709 4:2:0 e os quadros correspondentes do MP4 deu média de 0,9973 e mínimo de 0,9904. O verde vivo ocupou 0,52% em média e 3,33% no pico da medição a 90 × 160.
- **Revelação.** A [auditoria](conferir.py) recalculou os quatro estados e conferiu os vértices nos dois troncos. Em 107 quadros da troca de energia, o topo passou de RGB médio (253, 247, 236) a (42, 125, 110). O vermelho dos dois ramos passou de 73 a 251. O hidrogênio acima do carbono continuou no mesmo recorte.
- **Som e texto.** AAC estéreo a 48 kHz, −16,01 LUFS e pico de −2,66 dBTP. As 12 janelas de áudio e o convite apresentaram diferença de zero amostras na correlação. São 63 legendas contíguas. O render confere cada palavra de Liam com a locução aprovada. A escuta da emenda inclui a fala “If that clicked, hit follow.”
- **Studio.** O [histórico](http://127.0.0.1:4317/painel#produzidos) abriu a entrega pelo botão da pauta. O Chromium em janela vertical de 360 × 640 chegou ao fim em velocidade normal, 2.706 quadros, zero perdas e zero travamentos registrados. `make check` passou, inclusive os [testes de conectividade, energias e encerramentos](../../channels/hightechinseconds/motion/finalizar.test.mjs) e o [vínculo com a pauta](../../channels/hightechinseconds/pautas/montar.test.mjs).
- **Arquivo.** SHA-256 `b991746d6b64b94f1e581a3cb1987bde1cb63648768a7970735262ad80b63e90`.
- **Em aberto.** A experiência em aparelho físico, a interface de cada rede e a retenção real não foram medidas. A publicação fica com o canal.
