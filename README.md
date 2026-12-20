# ThreeDim

Estúdio local para contar histórias com animação 3D. A primeira referência é o documentário da Rockstar. Os [canais](docs/06-canais.md) compartilham as ferramentas de produção para Instagram Reels, TikTok, YouTube Shorts e vídeos horizontais. Cada página tem sua linguagem, identidade e direção de voz.

## Componentes do ThreeDim

| Nome | Função | Referência |
|---|---|---|
| **ThreeDim Studio** | Aplicativo para Mac, editor 3D e MCP | [Guia do estúdio](docs/04-estudio.md) |
| **ThreeDim Engine** | Animação, câmeras e renderização com Three.js | [Arquitetura](docs/02-arquitetura.md) |
| **ThreeDim Library** | Acervo de modelos, movimentos e objetos | [Galeria interativa e piloto](docs/08-biblioteca.md) |
| **ThreeDim Reels** | Produção de vídeos verticais para Instagram, TikTok e YouTube | [Experimento vertical](docs/01-experimento.md) |

## Comece por aqui

No Mac, abra **ThreeDim Studio.app** na raiz ou rode `make`. Para a primeira montagem, consulte os [requisitos do aplicativo](docs/04-estudio.md). Use `make web` para abrir [Projetos no navegador](http://127.0.0.1:4317/projetos) ou `make serve` para iniciar o servidor dos links abaixo.

Para o [@HighTechInSeconds](channels/hightechinseconds/README.md), use [`$hightechinseconds`](.agents/skills/hightechinseconds/SKILL.md) no Codex. A skill reúne a identidade Volt, os ganchos em inglês americano, a escolha entre Three.js e Blender e a [produção de voz e efeitos](docs/17-audio.md) do ElevenLabs. Veja o [plano de pilotos](channels/hightechinseconds/plano.md). Com o kit importado, `node channels/hightechinseconds/kit.mjs --painel` recria o ensaio local em `local/channels/hightechinseconds/index.html`.

Rode **`make painel`** para abrir a [tier list mais recente do HTIS](http://127.0.0.1:4317/painel) no navegador do Mac. No [painel local](channels/hightechinseconds/README.md#pautas), compare ganchos, guarde favoritas e ajuste o plano semanal. A [edição de 20/12](channels/hightechinseconds/pautas/2026-12-20.md) reúne 26 pautas, incluindo o [longo sobre agentes e computadores quânticos](episodes/027-quantum/roteiro.md) com o [filme em 16:9 de 9min09s](episodes/027-quantum/filme.md), e a [grade de 21 a 27/12](channels/hightechinseconds/pautas/2026-12-20.md#semana). Para pesquisar novos assuntos, use [`$pautas-tech`](.agents/skills/pautas-tech/SKILL.md).

No Codex, use [`$threedim-reels`](.agents/skills/threedim-reels/SKILL.md) para pedir um roteiro, um Reel completo ou a troca do [patrocinador em cena](.agents/skills/threedim-reels/references/patrocinio.md). Um exemplo de pedido seria “Use $threedim-reels para criar um Reel de 45 segundos sobre o caminho das malas no aeroporto. Reserve o bolso da mala para uma marca futura. Por enquanto, deixe a capa lisa.”

- Em **[Páginas](http://127.0.0.1:4317/paginas)**, consulte os [enredos e capítulos](docs/16-paginas.md), o elenco e o acervo de cada novela cadastrada neste Mac.
- Em **Editar cena**, ajuste câmera, objetos, horário, clima e iluminação. **Nova cena** cria um rascunho livre. O rascunho fica separado da montagem aprovada.
- Em **Biblioteca → Importar GLB**, cadastre um modelo com a origem e a licença. O acervo pessoal fica no Mac.
- Em **[Biblioteca → Avulsos](http://127.0.0.1:4317/#conjunto/avulsos)**, escolha um dos [16 modelos independentes](docs/13-objetos.md) ou abra o [Canto de leitura](http://127.0.0.1:4317/cena/nova?conjunto=leitura).
- Em **Biblioteca → Turno da noite**, escolha uma das [14 peças do Blender](docs/12-acervo.md) ou [monte o escritório completo](http://127.0.0.1:4317/cena/nova?conjunto=turno). Em uma instalação nova, rode `make acervo`.
- Em **[Biblioteca → Elenco](http://127.0.0.1:4317/#conjunto/elenco)**, teste [seis personagens do Blender](docs/14-elenco.md). Escolha ação, expressão e acessórios antes de criar a cena.
- Para conferir [as expressões de Miguel](docs/12-acervo.md#miguel), abra o [retrato animado](http://127.0.0.1:4317/#conjunto/turno). O controle **Expressão** também fica no editor.
- Para ver os [detalhes do escritório](docs/12-acervo.md#detalhes), [aproxime o teclado](http://127.0.0.1:4317/#conjunto/turno/teclado/detalhe) ou [abra o plano de digitação](http://127.0.0.1:4317/cena/nova?conjunto=turno-digitacao) e pressione espaço.
- Para pedir uma alteração, anote o ajuste, salve a cena e use **Copiar pedido com ID**. Cole o texto na conversa com o [agente conectado por MCP](docs/04-estudio.md#mcp).
- A capa abre o modelo 3D. **Assistir** abre o vídeo principal, inclusive os cinco minutos da Rockstar. O menu **…** dá acesso aos demais cortes e às opções do episódio.

| Para | Abra |
|---|---|
| Consultar o documentário de referência | [Fontes e montagem](episodes/001-rockstar/producao/filme/fontes.md) · [Player por capítulos](episodes/001-rockstar/index.html) (requer o MP4 local) |
| Comparar o mesmo trecho em 9:16 | [Quadros lado a lado](episodes/001-rockstar/reels/testes.jpg) · [Revisão dos planos](docs/01-experimento.md) |
| Comparar legendas no mesmo quadro | [Roteiro e legendas](http://127.0.0.1:4317/roteiro/003-mary-celeste) · [Planejamento, voz e comparação](docs/03-producao.md) |
| Revisar o Mary Celeste | [Veleiro em 3D](http://127.0.0.1:4317/#ambientes/ocean) · [Reel local de 55 s](http://127.0.0.1:4317/media/003-mary-celeste/reel) · [Roteiro, áudio e renderização](docs/09-mary-celeste.md) |
| Revisar o amigo secreto | [Reel local de 35,8 s](http://127.0.0.1:4317/media/013-amigo-secreto/reel) · [Elenco e montagem](episodes/013-amigo-secreto/fontes.md) · [Próximas pautas](channels/observeacena/README.md) |
| Revisar o código de barras | [Reel de 41 s](http://127.0.0.1:4317/media/004-codigo-de-barras/reel) · [Cena 3D](http://127.0.0.1:4317/cena/004-codigo-de-barras) · [Blender e renderização](docs/10-codigo-de-barras.md) |
| Ver a demonstração de patrocínio no quarto do Davi | [Reel de 51 s](http://127.0.0.1:4317/media/006-ar-condicionado/reel) · [Cena 3D](http://127.0.0.1:4317/cena/006-ar-condicionado) · [Trocar a inserção](docs/15-ar-condicionado.md) |
| Comparar Three.js, EEVEE e Cycles | [Turno da noite, 15 s](http://127.0.0.1:4317/media/005-investigador/reel) · [Cena 3D](http://127.0.0.1:4317/cena/005-investigador) · [Medições e reprodução](docs/11-investigador.md) |
| Explorar ambientes | [Quarto, escritório, rua, sala de pistas e oceano](http://127.0.0.1:4317/#ambientes) · [Guia de enquadramentos](docs/08-biblioteca.md#ambientes) |
| Inspecionar modelos e cenas | [Galeria 3D](episodes/001-rockstar/assets/index.html) · [52 planos](episodes/001-rockstar/planos-filme.jpg) |
| Consultar o plano do estúdio | [Documentação](docs/README.md) · [Checklist por fase](CHECKLIST.md) |
| Trabalhar com o agente de código | [AGENTS.md](AGENTS.md) |

A pasta `episodes/001-rockstar/` contém a produção existente e os testes verticais. O [catálogo](library/catalog.json) referencia esses modelos sem criar cópias. O [segundo episódio](episodes/002-mouse/fontes.md) testa o manequim articulado em uma bancada. O painel de produção ainda está em planejamento.

## O que fica na máquina de produção

Consulte o [mapa de pastas e dados locais](docs/02-arquitetura.md#pastas) para localizar os arquivos editáveis, as entregas e o cache.

O Git inclui o código, os testes, os roteiros, as imagens de referência e os modelos 3D do catálogo original. A pasta `local/` contém os modelos particulares e rascunhos e precisa de backup separado. Vídeos, áudios, dados de tomadas, `.env`, dependências instaladas, cache e entregas ficam locais. Mantenha uma cópia de segurança separada das mídias originais.

O player horizontal usa `episodes/001-rockstar/rockstar.mp4`. A finalização vertical depende da faixa de áudio de `episodes/001-rockstar/reels/rockstar-vertical.mp4`. Sem essas mídias, é possível testar o motor com `pnpm test` e gerar a [prévia visual da Rockstar](docs/07-renderizacao.md) com `pnpm threedim preview rockstar` no macOS.

Com a referência de áudio local, rode `pnpm threedim render rockstar` para gerar ou reutilizar `exports/001-rockstar/reel.mp4` com voz, legendas amarelas e câmera de 62° no corredor. A [edição escolhida](episodes/001-rockstar/reels/edicao.json) fica no episódio. Consulte o [guia de prévia e entrega](docs/07-renderizacao.md) para testar mudanças sem acumular vídeos.

Para remontar o [terceiro episódio](episodes/003-mary-celeste/fontes.md), rode `pnpm threedim render mary-celeste` com a tomada original no disco. O comando usa a voz existente, sem acesso à conta. A narração atual é para testes não comerciais com atribuição ao ElevenLabs.

Guarde as credenciais do ElevenLabs no ambiente ou em `.env` na raiz. As vozes dos testes precisam de revisão de licença antes de uso comercial.
