# ThreeDim

Estúdio local para contar histórias curtas com animação 3D. A primeira referência é o documentário da Rockstar. O objetivo é transformar técnicas usadas nesse filme em ferramentas reutilizáveis para Instagram Reels, TikTok e YouTube Shorts.

## Componentes do ThreeDim

| Nome | Função | Referência |
|---|---|---|
| **ThreeDim Studio** | Painel de produção e edição | [Plano do estúdio](docs/04-estudio.md) |
| **ThreeDim Engine** | Animação, câmeras e renderização com Three.js | [Arquitetura](docs/02-arquitetura.md) |
| **ThreeDim Library** | Acervo de modelos, movimentos e objetos | [Galeria interativa e piloto](docs/08-biblioteca.md) |
| **ThreeDim Reels** | Produção de vídeos verticais para Instagram, TikTok e YouTube | [Experimento vertical](docs/01-experimento.md) |

## Comece por aqui

Com Node.js 24.12 ou mais recente e pnpm, rode na raiz do projeto

```sh
pnpm install --frozen-lockfile
pnpm studio
```

A galeria e o piloto funcionam sem credenciais do ElevenLabs. Abra a [biblioteca local](http://127.0.0.1:4317/) para girar os modelos, trocar o figurino e testar a sequência completa. A aba [Piloto 01](http://127.0.0.1:4317/#piloto) mostra o mouse de madeira em nove planos verticais. A [prévia de 45 segundos](docs/08-biblioteca.md) usa cartelas provisórias e ainda não tem áudio.

| Para | Abra |
|---|---|
| Consultar o documentário de referência | [Fontes e montagem](episodes/001-rockstar/producao/filme/fontes.md) · [Player por capítulos](episodes/001-rockstar/index.html) (requer o MP4 local) |
| Comparar o mesmo trecho em 9:16 | [Quadros lado a lado](episodes/001-rockstar/reels/testes.jpg) · [Revisão dos planos](docs/01-experimento.md) |
| Inspecionar modelos e cenas | [Galeria 3D](episodes/001-rockstar/assets/index.html) · [52 planos](episodes/001-rockstar/planos-filme.jpg) |
| Consultar o plano do produto | [Documentação](docs/README.md) · [Checklist por fase](CHECKLIST.md) |
| Trabalhar com o agente de código | [AGENTS.md](AGENTS.md) |

A pasta `episodes/001-rockstar/` contém a produção existente e os testes verticais. O [catálogo](library/catalog.json) referencia esses modelos sem criar cópias. O [segundo episódio](episodes/002-mouse/fontes.md) testa o manequim articulado em uma bancada. O painel de produção ainda está em planejamento.

## O que fica na máquina de produção

O Git inclui o código, os testes, os roteiros, as imagens de referência e os modelos 3D. Vídeos, áudios, dados de tomadas, `.env`, dependências instaladas, cache e entregas ficam locais. Mantenha uma cópia de segurança separada das mídias originais.

O player horizontal usa `episodes/001-rockstar/rockstar.mp4`. A finalização vertical depende da faixa de áudio de `episodes/001-rockstar/reels/rockstar-vertical.mp4`. Sem essas mídias, é possível testar o motor com `pnpm test` e gerar a [prévia visual da Rockstar](docs/07-renderizacao.md) com `pnpm threedim preview rockstar` no macOS.

Com a referência de áudio local, rode `pnpm threedim render rockstar` para gerar ou reutilizar `exports/001-rockstar/reel.mp4` com voz, legendas amarelas e câmera de 62° no corredor. A [edição escolhida](episodes/001-rockstar/reels/edicao.json) fica no episódio. Consulte o [guia de prévia e entrega](docs/07-renderizacao.md) para testar mudanças sem acumular vídeos.

Guarde as credenciais do ElevenLabs no ambiente ou em `.env` na raiz. As vozes dos testes precisam de revisão de licença antes de uso comercial.
