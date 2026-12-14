# Produção de um Reel no ThreeDim

Caminhos de projeto partem da raiz do repositório. O guia de [patrocínio](patrocinio.md) trata da passagem entre os cortes. O episódio `006-ar-condicionado` é uma implementação de referência, com tempos, marca e arquivos locais próprios.

## Do pedido ao primeiro quadro

1. **Identifique o episódio.** Para uma história nova, escolha o próximo número livre e um nome estável em `episodes/NNN-assunto/`. Registre o título em `projeto.json`. Em uma revisão, confirme o estado dos arquivos e identifique se a alteração afeta o roteiro, a imagem, o áudio ou apenas a composição.
2. **Faça uma leitura de teste.** Escreva `narracao.txt` em português falado. Marque o ponto em que o público faz uma previsão e o instante em que a imagem a confirma ou derruba. Em `fontes.md`, vincule fatos a fontes e datas, separe a história inventada e registre créditos e direitos. Em ficção, identifique a premissa sem fabricar evidência.
3. **Desenhe o plano.** Para cada intervalo, defina a informação nova, o gesto que conduz o olhar, a distância da câmera, a luz e a deixa de som. Planeje o objeto que receberá a marca, o começo e o fim da inserção e o primeiro gesto da volta. Teste a versão limpa antes da voz paga.
4. **Escolha o elenco e as peças.** Consulte `docs/14-elenco.md` e `docs/13-objetos.md`. Prefira proporções, roupa e expressão adequadas à ação. Combine o olhar com o próximo corte. Use uma pausa antes de uma surpresa, antecipação antes do movimento e reação depois do contato.

## Blender e ThreeDim Studio

- Consulte o acervo e procure modelos prontos com origem e licença verificáveis. Preserve o original externo e teste escala, texturas e articulações. Adapte no Blender e modele ali as peças que faltarem. Ajuste escala real, pivôs e orientação na fonte. Separe as partes que se movem e a superfície com UV do anunciante. Use bordas, parafusos, costura, rótulos e acabamentos conforme a distância da câmera.
- Preserve o `.blend` editável em `local/`. Para modelagem por código, guarde o gerador em `library/`. Exporte GLBs reutilizáveis e sem marca para uma pasta temporária. Veja `library/objects/ar_condicionado.py` e `episodes/006-ar-condicionado/import.ts` para a troca de eixos, agrupamento, importação com miniatura e gravação dos identificadores em `modelos.json`. Preserve modelos usados por episódios antigos.
- Confira se existem dois apoios sobrepostos ao combinar um personagem e os móveis. Veja os pés no chão, mãos em contato, sombras, colisões, escala e detalhes em movimento. Faça início, meio e fim dos planos em 9:16 e amostre os próprios quadros de toque.
- Crie um rascunho navegável no Studio. Se usar o MCP, leia a revisão, execute `prever_cena` e salve com a revisão lida conforme `docs/04-estudio.md`. O rascunho não substitui a montagem final.

## Montagem do filme

| Trabalho | Ponto de partida e decisão |
|---|---|
| Planejar | `docs/03-producao.md` e `pnpm threedim plan <id> --json` quando houver roteiro e canal compatíveis. O planejador não cria um filme novo sozinho. |
| Editar | No episódio, use `edit.ts` para planos, ações, fala e janelas em um relógio comum. Arredonde limites acumulados e use fim exclusivo. Mantenha a versão com e sem inserção coerente. |
| Animar | `film.ts` expõe `film(width, height, models)` para `studio/capture.ts`. Faça `frame(n, text)` depender do número do quadro. Confirme que pular para o meio reproduz os mesmos gestos. `graphics.ts` pode receber visores, etiqueta e legendas. |
| Iluminar | Use luz principal motivada pelo ambiente, recorte no assunto e contraste entre fundo e ação. Teste materiais com a câmera final. Em `engine/effects/lens.ts`, preserve leitura de olhos, termômetros, números e logotipo ao dosar desfoque e brilho. |
| Integrar | Adapte `render.ts` e `mix.ts` ao novo episódio. Confira `engine/renderer/vertical.ts`, registre o comando em `engine/renderer/cli.ts`, os módulos públicos necessários em `studio/server.ts` e a cobertura de tipos em `tsconfig.json`. Mantenha tomadas, originais, credenciais e arquivos de trabalho privados. |
| Reutilizar | Inclua as entradas que afetam o resultado na assinatura do render, inclusive versão dos GLBs, voz, arte e tempos. Teste o reaproveitamento sem mudanças e a invalidação após uma troca. O comando do 006 substitui a entrega dele, portanto use o adaptador do episódio alvo. |

## Voz, som e legendas

- Compare a voz, o idioma, o texto, as pausas, o modelo, a licença e o hash das tomadas existentes. Para gerar pelo ElevenLabs, use o conector disponível e o escopo autorizado para o episódio. Confira saldo, custo e condições da conta antes de gastar. Registre o custo real e a atribuição exigida. Proteja as tomadas brutas em `tomada/`. Se uma chamada puder ter concluído, procure a gravação antes de repetir.
- Ajuste os tempos à leitura real. Faça as ações coincidirem com palavras audíveis ou instantes de contato. Confira nomes e siglas. Use a grafia oficial nas legendas mesmo que a síntese precise de uma leitura fonética.
- Monte uma base sonora discreta. Separe voz, música e efeitos. Sincronize ruídos com a ação e abaixe a música durante a fala. Um breve silêncio antes da revelação pode dar mais clareza que um impacto extra. Confira volume, picos e inteligibilidade.
- Use a mesma lista de tempos para o texto incorporado e `legendas.srt`. Agrupe por sentido, realce o dado que muda e mantenha o texto livre dos rostos, mãos, interfaces e marca. Confira na imagem vertical. Faça `poster.jpg` legível como miniatura e `descricao.txt` coerente com a versão entregue.

## Conferência da entrega

O [verificador local](../scripts/revisar.mjs) lê `.cache/threedim/<id>/final.json` do renderizador vertical, `exports/<id>/reel.mp4`, `episodes/<id>/legendas.srt` e `descricao.txt`. Requer Node e FFprobe. Os dois exemplos abaixo usam entregas locais já renderizadas. Substitua o ID e os tempos pelos do episódio atual. Passe o início e o fim da inserção em segundos do vídeo final, nos limites dos planos.

```sh
node .agents/skills/threedim-reels/scripts/revisar.mjs 006-ar-condicionado --insercao 16.4 22.7 --pranchas
node .agents/skills/threedim-reels/scripts/revisar.mjs 004-codigo-de-barras --sem-patrocinio
```

Sem `--pranchas`, a conferência é só de leitura. Ela compara hash, formato, tempos de áudio e vídeo, cortes, intervalos do SRT e identificação publicitária no texto. Com `--pranchas`, o FFmpeg extrai início, meio e fim de cada plano em uma pasta temporária indicada na saída. Inspecione as imagens e remova apenas essa pasta depois da revisão.

Ainda é preciso **assistir e ouvir**. Confira a palavra “patrocinador” na locução, o nome, serviço e destino, a troca de cena, o retorno à história e a ausência de marca residual na versão limpa. O verificador não transcreve a voz, não identifica logos e não valida licença ou agenda. Se não puder ouvir, informe essa limitação.

Use `make check` para alterações de código e acrescente testes dos cortes, das legendas e da troca de campanha. No Studio, abra a cena e busque no início, na inserção e no fim do MP4. Registre em `CHECKLIST.md` o que foi testado. Conserve somente a entrega final em `exports/<id>/reel.mp4`. Para repetir uma comparação use saídas temporárias, sem sobrescrever a versão aprovada.
