# Como a LIS chegou a US$ 18,6 milhões com ações de US$ 6?

Short do [High Tech In Seconds](../../channels/hightechinseconds/README.md) em inglês americano. Uma ação com uma faixa laranja passa por dois vendedores. Na primeira vez a empresa oferece um papel novo. Na segunda, o dono do papel o revende a outro investidor. É o vendedor que muda.

- [Ficha de 16/12/2026](../../channels/hightechinseconds/pautas/2026-12-16.md#pauta-ipo), item 23, identificador `ipo`. A ficha original estimava 37 s para a multiplicação. A edição de produção de 18/12 inclui o motivo da oferta, os custos e a segunda venda. A notícia da semana é o fechamento no dia 17. A explicação da revenda continua útil depois da estreia.
- [Projeto](projeto.json), [revisão de clareza](revisao.md), [roteiro completo](leitura.json), [cortes e legendas](edicao.json), [texto para YouTube](descricao.txt) e [legenda do Instagram](instagram.txt).
- Uma entrega em `exports/024-ipo/reel.mp4` e os derivados `reel.srt`, `capa.jpg` e `previa.jpg` na mesma pasta. O [ThreeDim Studio](http://127.0.0.1:4317/painel#produzidos) registra a produção com a estrela preservada. Nenhuma publicação externa.

## Apuração

Fontes consultadas em 18/12/2026. Atualizamos os fatos para a data de produção preservando a pesquisa original. O sinal no X serviu para descobrir a pauta.

| Questão | Evidência e limite |
| --- | --- |
| O que a empresa faz? | A [LIS Technologies](https://www.globenewswire.com/news-release/2026/12/17/3424037/0/en/lis-technologies-announces-closing-of-its-initial-public-offering.html) desenvolve tecnologia a laser para a cadeia de combustível nuclear. O [prospecto, seção Use of Proceeds](https://www.sec.gov/Archives/edgar/data/1973276/000149315226057152/form424b4.htm), estima que cerca de 67,5% dos recursos líquidos iriam para pesquisa e desenvolvimento. O vídeo dá essa finalidade como parte do plano. A gravura de uma usina representa o uso final do combustível. |
| Que datas importam? | A [precificação](https://www.globenewswire.com/news-release/2026/12/16/3422289/0/en/lis-technologies-announces-pricing-of-its-initial-public-offering.html) foi anunciada em 15/12 às 19h20 no horário do leste dos EUA. A negociação começou em 16/12 na Nasdaq. A [empresa confirmou o fechamento](https://www.globenewswire.com/news-release/2026/12/17/3424037/0/en/lis-technologies-announces-closing-of-its-initial-public-offering.html) em 17/12. O vídeo mostra o fechamento, data que a primeira pesquisa ainda não podia confirmar. |
| O que o investidor compra? | Uma [ação representa participação na empresa](https://www.investor.gov/introduction-investing/investing-basics/investment-products/stocks). A [primeira oferta pública](https://www.investor.gov/introduction-investing/investing-basics/glossary/initial-public-offering-ipo) é explicada na fala antes da sigla IPO. Para a oferta da LIS usamos as ações novas descritas no prospecto. |
| Quem recebe o dinheiro? | Na emissão a empresa capta recursos no [mercado primário](https://www.investor.gov/introduction-investing/investing-basics/glossary/primary-market). No exemplo, outro investidor compra a mesma ação diretamente do titular. O dinheiro dessa revenda no [mercado secundário](https://www.investor.gov/introduction-investing/investing-basics/glossary/secondary-market) vai ao titular. Os US$ 10 são inventados para a demonstração. Não usamos uma cotação de mercado nem calculamos o lucro do investidor. |

### A conta

A [capa do prospecto final 424B4](https://www.sec.gov/Archives/edgar/data/1973276/000149315226057152/form424b4.htm) e o [comunicado de fechamento](https://www.globenewswire.com/news-release/2026/12/17/3424037/0/en/lis-technologies-announces-closing-of-its-initial-public-offering.html) sustentam a oferta-base de 3.100.000 ações a US$ 6,00. A opção de até 465.000 ações adicionais, com prazo de 30 dias, fica fora de todos os cálculos. O total bruto se refere às ações dessa emissão. Para avaliar a empresa inteira seriam necessários outros dados.

| Operação | Resultado |
| --- | --- |
| 100.000 ações × US$ 6,00 | US$ 600.000 por pilha ilustrada |
| 31 pilhas × US$ 600.000 | US$ 18.600.000 brutos |
| Desconto de colocação de 6,5% × US$ 6,00 | US$ 0,39 por ação, total de US$ 1.209.000 |
| US$ 6,00 menos US$ 0,39 | US$ 5,61 por ação antes das outras despesas, total de US$ 17.391.000 |
| Despesa de 1,15% sobre o bruto e demais despesas estimadas | US$ 213.900 e cerca de US$ 767.786 |
| Bruto menos todos os custos estimados | Cerca de US$ 16,4 milhões líquidos |

Os custos adicionais estão em *Underwriting* no [prospecto](https://www.sec.gov/Archives/edgar/data/1973276/000149315226057152/form424b4.htm). Os números publicados levam a US$ 2.190.686 em custos estimados, arredondados para US$ 2,2 milhões no recibo. A estimativa líquida vem de *Use of Proceeds*. O recibo da animação ilustra o cálculo. O comunicado de fechamento informa o bruto e não apresenta uma liquidação final das despesas.

## Montagem

| Intervalo em segundos | O que acompanhar |
| --- | --- |
| 0 a 8,85 | A [prensa](modelo.mjs) imprime uma [ação com uma faixa](gravura.mjs). O visor pergunta pelo total. |
| 8,85 a 17,06 | A câmera entra no selo, a [ilustração](origem.mjs) mostra a pesquisa e a usina. |
| 17,06 a 28,87 | As letras do nome completo formam IPO. A [primeira venda](troca.mjs) acontece entre a LIS e o narrador. |
| 28,87 a 42,91 | Um [maço](economia.mjs) representa cem mil ações. A câmera abre em três fileiras de dez e uma pilha avulsa. |
| 42,91 a 53,91 | O mostrador fecha a multiplicação. A lâmina separa a comissão em escala no valor de uma ação. |
| 53,91 a 60,44 | A fita da impressora passa para o recibo do lote inteiro. O líquido aparece como estimativa. |
| 60,44 a 75 | A [revenda hipotética](troca.mjs) inverte o papel do narrador. O recorte final destaca o vendedor de cada operação. |
| 75 a 77,2 | [Segundos](../018-htis-finais/README.md), sorteado na [rotação do canal](../../channels/hightechinseconds/motion/rotacao.json), completa o Short. |

As ações físicas, a prensa, o gráfico de participação e os maços são recursos visuais. A faixa, as pessoas e as duas transferências individuais fazem parte de uma simulação. A participação destacada fica ampliada para leitura. As pilhas agrupam a conta sem sugerir que a LIS vendeu trinta e um lotes físicos. A proporção numérica da fita da comissão é exata.

### Imagem

A consulta à [ThreeDim Library](../../library/catalog.json) não encontrou uma prensa de ações com os elementos necessários. A [modelagem original](modelar.py) foi feita no Blender 5.3.1. O editável fica em `local/024-ipo/prensa.blend`. O [GLB](prensa.glb) e o [manifesto de origem, versão e hash](modelos.json) preservam a prensa, o rolo, a lâmina, a folha subdividida e a pilha. Toda a geometria vem desse arquivo. A animação em Three.js controla pose, flexão das folhas, materiais e câmera. A gravura, os retratos, o feixe, a rede e os cálculos são desenhos próprios em Canvas 2D.

O [compositor](cena.mjs) segue Pulso e usa a [tipografia e as marcas](arte.mjs) do kit Volt 1.0. O verde aparece nos números e gestos decisivos. A placa da prensa fica neutra, sem campanha. A [capa](cena.mjs) propõe “Six bucks at a time?” com a resposta em forma de pergunta no visor. Texto alternativo em inglês — “A steel printer feeds out a cream-colored LIS share with an orange stripe. Its counter reads $18,600,000 with a question mark.”

### Som

O [plano de áudio](audio.json) coincidiu com a revisão de Claude Opus 5.5 antes da primeira tomada. Não havia fala igual nem efeito de alimentação e corte de papel na biblioteca consultada. Usamos a [síntese com tempos](https://elevenlabs.io/docs/api-reference/text-to-speech/convert-with-timestamps) para Liam e a [API de efeitos](https://elevenlabs.io/docs/api-reference/text-to-sound-effects/convert) para um ciclo de impressora. Conferimos o plano Creator, os [modelos](https://elevenlabs.io/docs/overview/models) e as [condições de uso comercial](https://elevenlabs.io/docs/help-center/legal/can-i-publish-the-content-i-generate-on-the-platform) em 18/12. A assinatura paga cobre o conteúdo elegível, sujeita aos termos e à exclusão de serviços beta. Antes de publicar, conferir as condições da conta e os controles de conteúdo sintético da plataforma.

- Uma voz em `eleven_v4` e um efeito de 2,4 s em `eleven_text_to_sound_v3`. A estimativa conservadora era de 1.244 créditos. O [extrato](consumo.json) registrou 505 e 26, total de **531 créditos**. A contagem veio de dois intervalos de 2 s separados no [relatório da conta](https://elevenlabs.io/docs/api-reference/legacy/usage/get). Não houve repetição paga. A chamada veio do acervo.
- A [mixagem](mixar.py) preserva a velocidade e os 73,04 s da voz original. As pausas são inseridas nos silêncios. A última fala termina antes do convite em 75 s. O som da impressora reaparece em trechos de durações diferentes. O programa sintetiza a catraca, a dobra, o carimbo, os pagamentos e a trilha original a 120 BPM. A música recua na pergunta final.
- Voz, ambiente, mecanismo, efeitos e música ficam em pistas independentes durante a edição. A tomada original, a marcação por caractere e os recibos privados ficam em `episodes/024-ipo/tomada/`, fora do Git. O arquivo de [consumo](consumo.json) registra os hashes sem credenciais ou identificadores de requisição.

## Reprodução local

Na raiz do projeto, com o kit do canal, as tomadas locais, o parecer privado, o Chromium e as três chamadas aprovadas disponíveis. Os comandos reutilizam os originais. A simulação do ElevenLabs não faz uma geração.

```sh
E=episodes/024-ipo
node channels/hightechinseconds/kit.mjs --conferir
node channels/hightechinseconds/revisar.mjs "$E/leitura.json" --conferir "$E/audio.json"
python3 -B engine/production/elevenlabs.py "$E/audio.json"
node "$E/render.mjs" --validar
uv run --offline --no-project --python 3.12 --with numpy==2.5.5 --with scipy==1.18.1 python -B "$E/mixar.py"
node "$E/render.mjs" --previa
node "$E/render.mjs" --planos todos 1080
node "$E/render.mjs" --capa
node "$E/render.mjs" --corpo
node "$E/render.mjs" --finalizar
uv run --offline --no-project --python 3.12 --with numpy==2.5.5 --with scipy==1.18.1 python -B "$E/conferir.py"
```

Para abrir o painel use `make painel`. A opção `node "$E/render.mjs" --prova 2,30.96,41.87,53.46,58.86,70.5 540` permite revisar instantes isolados. Para reconstruir a geometria, defina `BLENDER` com o executável local e use `"$BLENDER" --background --factory-startup --offline-mode --disable-autoexec --python-exit-code 1 --python episodes/024-ipo/modelar.py`. Isso substitui o editável, o GLB e o manifesto do episódio. O GLB já incluído permite renderizar sem essa etapa.

## Verificação

Em 18/12/2026, Apple M4, macOS 27.2.1, Blender 5.3.1, Three.js r187, Node 26.15.0, Chromium 151.0.7922.34 com Metal e FFmpeg 9.1. Desenho sem cache de imagem, com voz e efeito já gravados. A prévia de 360 × 640 levou 19,43 s na revisão final. As duas execuções dos 75 quadros de prova em Full HD levaram 3,45 s e 2,74 s. O corpo levou 87,72 s. A montagem e a folha de contato levaram 9,65 s.

- A [entrega local](http://127.0.0.1:4317/media/024-ipo/reel) tem 2.316 quadros em 77,2 s, 42,18 MiB, vídeo H.264 a 30 fps em 1080 × 1920 BT.709 e áudio AAC estéreo a 48 kHz. A [auditoria](conferir.py) confere o hash, a duração dos dois fluxos e 53 legendas contíguas. O convite entra no quadro de índice 2.250.
- Comparei o início, o meio e o fim dos 25 planos e a passagem para o convite. As duas execuções finais produziram os mesmos 75 hashes. Ao comparar os quadros de referência com a entrega em YUV 4:2:0, o SSIM médio foi de 0,997849, com mínimo de 0,993657. Na redução a 90 × 160 o verde de destaque ocupou em média 0,98% da área, com máximo de 3,83%.
- A auditoria encontrou 10 + 10 + 10 + 1 pilhas em dois instantes do MP4. A parte destacada da fita mediu 50 px diante de 720 px na parte preservada, proporção de 6,49% ante 6,50% de referência. Nas duas operações, a faixa laranja e o dinheiro mudaram de lado em sentidos opostos. O zero apareceu na empresa após a pausa da pergunta.
- A escuta isolada e o teste em mono preservaram as duas vendas, as siglas e os valores. A mixagem final mediu −15,98 LUFS e −2,66 dBTP. A correlação do áudio entregue com a referência ficou acima de 0,9999, com diferença de zero amostras em doze intervalos e no convite. A conferência dos intervalos do corpo usa a pista temporária antes da limpeza. A conferência do convite continua disponível depois.
- A prévia sem áudio terminou em velocidade normal. No painel, a ficha abriu o MP4 pelo botão de Produzidos. O Chromium com janela de 360 × 640 chegou a 77,2 s, com zero quadros perdidos e nenhum travamento registrado. As favoritas coincidem com o registro anterior. O vídeo é o sétimo produzido no canal. O `make check` passou com os [testes de cálculo e rotação](../../channels/hightechinseconds/motion/finalizar.test.mjs) e de [histórico e repetição de pauta](../../channels/hightechinseconds/pautas/montar.test.mjs).
- O [roteiro](leitura.json), os [parâmetros](edicao.json) e o [render](render.mjs) permitem retomar a montagem. Após a aprovação técnica, o cache do episódio conserva apenas `final.json`. O hash SHA-256 do MP4 é `5b495b0bb7a3493da7a3d176233ba5528b9098492f87cb984b13f648c17a93bd`. Não houve teste em telefone físico nem medição de retenção.
