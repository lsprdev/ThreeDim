# O patrocinador infiltrado

A surpresa está em descobrir **onde** a marca aparece. A relação publicitária precisa ser explícita. Aplique as regras editoriais do ThreeDim à campanha do pedido atual.

## Escolha o modo

| Situação | Cena e fala | Texto do post |
|---|---|---|
| Sem campanha confirmada | Superfície neutra. Um marcador discreto pode aparecer na revisão. Na entrega, suprima o anúncio inteiro e ligue as falas vizinhas. | Retire identificação publicitária, links e chamadas herdadas do anúncio. |
| Demonstração solicitada | Use a marca indicada para o teste. Mostre “Patrocinador · Demonstração” durante a inserção e sinalize a dramatização. | Comece com `#publi` e explicite a simulação e o destino do link. |
| Campanha confirmada | Use a arte e as informações aprovadas. Mostre “Patrocinador” e inclua a identificação na fala. | Comece com `#publi` e cumpra exatamente a orientação dada na fala sobre onde encontrar a empresa. |

Limite a uma marca patrocinadora por vídeo e a dois vídeos patrocinados por dia. Ao planejar publicações, confira as outras inserções da data. O controle do calendário é editorial. Se a informação faltar, sinalize que o limite diário ainda precisa de conferência. Nenhuma dessas escolhas autoriza publicar.

## Escreva dois cortes que funcionem

1. **Antes.** Plante o objeto no ambiente. O personagem precisa dele por uma razão da própria história. Termine a frase antes do corte e deixe uma pergunta em aberto.
2. **Dentro.** Reserve uma janela de **5 a 8 segundos**, com início e fim em cortes e pausas da voz. Revele a marca em perspectiva, deixe o nome e o endereço legíveis e reduza a trilha. A fala contém a palavra literal **patrocinador**, quem é, o que faz e onde encontrar. Confira a duração da locução real. Se faltar tempo, encurte o texto. Evite empilhar slogans ou apressar a voz.
3. **Depois.** Volte à pergunta interrompida com um movimento, ruído ou enquadramento reconhecível. Leia em sequência a última frase anterior e a primeira posterior. Elas precisam fazer sentido sem a inserção. Deixe toda relação com a marca dentro da janela, inclusive pronomes e chamadas.
4. **Teste a promessa.** Para uma marca real, confira o domínio e a oferta em material oficial. Para uma marca fictícia solicitada, identifique a simulação e trate o endereço de exemplo como ilustrativo. Se a fala disser “link na descrição”, inclua o link. Se mencionar comentário fixado, prepare o texto desse comentário. Não invente oferta, cliente real ou depoimento. Guarde a origem e o escopo de uso da arte.

O corte direto encurta a história pela duração da inserção. **Se as duas versões precisarem ter a mesma duração**, planeje uma alternativa editorial do mesmo tamanho. Por exemplo, durante sete segundos, o close da marca no copo de café pode dar lugar aos dedos da personagem amassando o papel ao ouvir um barulho. Mantenha o mesmo gesto na entrada e na saída. Evite preencher a diferença com silêncio ou imagem parada.

### Três formas de fazer a ponte

| História | Antes e suporte em cena | Volta para o assunto |
|---|---|---|
| Ar-condicionado, episódio 006 | O personagem importou fones para revenda. Um close na caixa revela quem cuidou da importação. | Volte ao quarto mostrando os dois ajustes do aparelho. |
| Por que a mala demora a sair na esteira? | Uma viajante confere o destino na capa da mala. A marca pode ficar no bolso da capa, longe da etiqueta de triagem. | Um ruído de roletes acompanha o corte para o trajeto interno da bagagem. |
| Como os fusos mudam a hora de chegada? | A personagem confere o voo no celular. Reserve um cartão na tela, sem cobrir os horários. | Aproxime os dois relógios e compare a mesma hora em cidades diferentes. |

Exemplo de leitura para um serviço de viagens, com campos para preencher apenas depois de conferir a campanha.

> O patrocinador de hoje é [nome]. Ele compara preços de passagens. O link tá na descrição.

Escolha outra ponte se o objeto parecer uma desculpa para mostrar a marca. O nome, o serviço e a frase devem caber no assunto. Ao trocar de setor, confira também se a história continua verdadeira.

## Separe o que muda

- **Blender** — crie no objeto uma superfície com UV e nome estável. Confira orientação, escala, normais, sobreposição e contato. Deixe o material base utilizável sem a marca. Para uma tela, preserve informações essenciais ao enredo.
- **Three.js** — encontre o nó pelo nome, preserve a proporção do logo e desenhe a arte por código. Use material iluminado em papel ou placa, luminosidade de tela em dispositivos. Isole o material se outras instâncias compartilharem a malha. Mostre a identificação em região livre das legendas e da interface da rede. Confira visibilidade durante todo o movimento.
- **Edição** — mantenha separados texto, arte, cor, endereço, fala, tempos relativos e descrição da campanha. Para episódios novos, prefira tomada editorial limpa e locução publicitária avulsa. A história deve poder ser montada com a campanha desativada desde o início.
- **Tempo** — defina o início `a` e a duração `d` em quadros inteiros. Na montagem com inserção, avance a história até `a`, rode o trecho publicitário com relógio local de 0 a `d` e retome a história no quadro `a`. Desloque os eventos posteriores em `d`, inclusive música, efeitos, ações e SRT. Na montagem limpa, use o relógio editorial direto. Evite aplicar o deslocamento duas vezes.
- **Teste** — em pasta temporária, confira a versão neutra e a troca da peça. Fora da janela, compare os mesmos momentos editoriais com os tempos corrigidos. Cheque pausas, continuidade dos gestos, cortes, legibilidade, destino do link e ausência de vestígios da campanha antiga. A troca requer recompor a imagem e o áudio. Preserve a animação existente.

## Se o pedido for sobre o episódio 006

Consulte `docs/15-ar-condicionado.md` e `episodes/006-ar-condicionado/{edit,film,graphics,mix,render}.ts`. Nesse piloto, o relógio original **já contém** a inserção de 16,4 a 22,7 s. A retirada encurta o Reel de 51 para 44,7 s. O conjunto `Lote` usa o nó `Etiqueta`. A leitura original contém a marca e fica intacta como fonte.

- Para trocar a campanha, atualize `campanha.json`, incluindo arte, leitura isolada de 5 a 6,3 s e legendas relativas à janela. Verifique o aviso de demonstração em `graphics.ts`, o vínculo da nova marca com a importação e a descrição. Execute `pnpm threedim render ar-condicionado`.
- Para retirar, `pnpm threedim render ar-condicionado --sem-patrocinio`. Atualize a descrição separadamente. Confira o áudio do MP4 entregue, pois o texto da tomada original ainda menciona a marca.
- Ambos os comandos atualizam o SRT e podem substituir a entrega validada. Para comparar, use uma raiz de teste com saídas e SRT independentes. Para novos episódios, adapte os limites à locução escolhida e não reutilize a marca, as durações ou a leitura do piloto.
