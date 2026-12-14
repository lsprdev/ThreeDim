# @observeacena

A página mostra o que acontece por trás de uma situação familiar. Cada vídeo parte de uma pergunta que dá pra entender sem contexto e termina com uma resposta que o público consegue ver. O assunto pode mudar.

## Próxima pauta

**“Mandei o Pix errado. E agora?”** Abrir no instante em que Caio reconhece o nome errado no comprovante. Cortar do rosto dele para o telefone. A pergunta precisa caber nos três primeiros segundos, inclusive sem áudio.

Antes de fechar o roteiro, consultar o Banco Central e o atendimento oficial da instituição retratada. Distinguir erro de destinatário e suspeita de fraude. Checar o que cada pessoa pode fazer e quais resultados dependem de terceiros. Evitar prometer recuperação do dinheiro. Usar uma interface fictícia e dados inventados.

A cena precisa de um celular, dois personagens e um ambiente. Começar com o acervo abaixo. Se houver demonstração da LSPR, associá-la à organização de pedidos de uma loja. Preservar a separação entre o serviço da empresa e qualquer ação bancária. A apuração ainda está pendente.

## Como montar cada Reel

- **0 a 3 s** — Mostrar a ação e fazer a pergunta. Legendar a fala, sem vinheta.
- **Desenvolvimento** — Mostrar a consequência e um detalhe que explique o mecanismo. Alternar ação, reação e demonstração. Em diálogo, usar uma voz por personagem e rever a pronúncia em contexto.
- **Meio** — Se houver campanha ou teste solicitado, reservar de 5 a 8 s dentro da duração total. Usar um objeto da cena, identificar o patrocinador e retomar a pergunta. Conferir o corte sem inserção e as [regras da página](../../.agents/skills/threedim-reels/references/patrocinio.md).
- **Fecho** — Mostrar a resposta e deixar o personagem fazer o convite para seguir como parte da cena. Manter @observeacena legível e separado do contato do anunciante.

Alvo de 30 a 40 segundos em 9:16, 1080 × 1920, 30 fps. Conferir a atuação em movimento e a leitura sem som. O [amigo secreto](../../episodes/013-amigo-secreto/fontes.md) é a referência de diálogo, animação e chamada final. A ação da boca acompanha a intensidade das falas e requer revisão visual.

## Fila inicial de ideias

Planejar duas pautas por dia como experiência editorial. Aproximadamente metade dos vídeos explora tecnologia e dinheiro. Alternar com pequenos dramas brasileiros e, ocasionalmente, mistérios e hipóteses. As cinco ideias abaixo vieram do resumo do autor. As perguntas e cenas são propostas. Não há publicação nem geração de voz agendada.

| Ordem | Pauta | Pergunta para testar | O que mostrar |
|---|---|---|---|
| 1 | Pix enviado por engano | Mandei o Pix errado. E agora? | Destinatário, reação e caminhos verificados |
| 2 | Wi-Fi no quarto | Por que o sinal morre bem aqui? | Mesma casa, dois pontos de medição e uma parede no corte lateral |
| 3 | Maquininha | Quem aprova a compra tão rápido? | Do toque do cartão à resposta na tela |
| 4 | Garagem do condomínio | Quem estacionou na minha vaga? | Número da vaga, reação do morador e pista no retrovisor |
| 5 | Fone com cancelamento de ruído | Como um som apaga outro? | Ruído externo e comparação com o cancelamento ligado |

## O que já está pronto

1. Consultar primeiro a ThreeDim Library. Lia e Caio, do artista Canino3d, estão no Studio em pose de revisão. Para animar, usar `Lia.glb` e `Caio.glb` de `local/013-amigo-secreto/`. O [manifesto](../../episodes/013-amigo-secreto/modelos.json) registra as versões, os originais externos e a licença CC BY 4.0. Manter o crédito e indicar as alterações. O [controle de atuação](../../episodes/013-amigo-secreto/ator.mjs) contém gestos específicos daquele roteiro. Ajustar os tempos para as novas falas.
2. Para cenas de loja e escritório, há celulares, notebook e mesas no acervo. O [gerador de escritório](../../library/objects/firma.py) e a fonte `local/biblioteca/firma.blend` permitem revisões. As peças de Natal estão no [gerador da casa](../../library/objects/natal.py).
3. Se faltar algo, buscar modelos prontos de personagens, objetos ou ambientes com licença compatível. Testar o GLB antes de escolher pelo anúncio. Conferir escala, orientação, texturas, deformação, mãos, olhos e mandíbula. Manter o original e adaptar no Blender. Modelar o que faltar ou for mais rápido construir.
4. A foto e a locução do Pedro ficam em `local/biblioteca/lspr/`. O autor preferiu a [tomada sem a sigla falada](../../episodes/013-amigo-secreto/patrocinio.txt). O áudio Free fica restrito a testes internos. Conferir escopo e direitos para cada uso.

## Evidência para decidir

Em 14/12/2026, o autor relatou 1.507 visualizações e 29 segundos médios no vídeo do código de barras, contra 38 visualizações no do ar-condicionado. As janelas de medição e a média do segundo vídeo não foram informadas. Duas publicações ainda deixam em aberto o perfil demográfico do público e o efeito de cada tema.

Na próxima comparação, usar a mesma janela de observação. Registrar visualizações, permanência aos três segundos, tempo médio, conclusão, compartilhamentos e seguidores ganhos. Conferir a queda imediatamente antes e depois do patrocínio. Para testar uma abertura, preservar o restante da edição.
