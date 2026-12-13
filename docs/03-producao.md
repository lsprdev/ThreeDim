# 03 · Produção por roteiro

[Índice](README.md) · [Exemplo de episódio](exemplos/episodio.json) · [Perfil de canal](exemplos/canal.json)

Um pedido como “Crie um vídeo de 50 segundos sobre o desaparecimento de um avião, com estética investigativa, narração grave e final surpreendente” começa por uma pergunta verificável. A revelação final precisa decorrer das fontes. Se o caso permanece sem solução, a conclusão deve deixar essa incerteza clara.

## Fluxo por episódio

| Ordem | Trabalho | Saída e verificação |
|---|---|---|
| 1 | Pesquisa e verificação | Lista de afirmações, evidências, datas e possíveis divergências. Conferir fontes primárias quando disponíveis. |
| 2 | Roteiro narrativo | Gancho, contexto, descoberta e fechamento. Ler em voz alta e ajustar a duração. |
| 3 | Planejamento visual | Plano a plano com personagem, ação, câmera, luz e som. Identificar reconstituições. |
| 4 | Seleção de modelos | Fixar versões dos recursos, licenças e lista do que falta criar. |
| 5 | Prévia | Gerar início, meio e fim dos planos. Conferir escala, cortes, silhueta e áreas reservadas. |
| 6 | Narração | Calcular custo, consultar tomadas salvas e gerar apenas falas necessárias. Preservar áudio bruto e dados de tempo. |
| 7 | Animação e sincronização | Recalcular o tempo dos planos com a voz real, manter pausas e ajustar ações aos eventos narrados. |
| 8 | Legendas e sonorização | Conferir pronúncia, texto, SRT, efeitos, volume e entendimento no alto-falante de celular. |
| 9 | Renderização | Guardar imagens sem texto por plano. Compor o corte, gerar a capa e validar o MP4. |
| 10 | Distribuição | Preparar arquivos e textos por plataforma. Após revisão e autorização, registrar o link e o histórico da publicação. |

## Contrato proposto

O [JSON de exemplo](exemplos/episodio.json) contém oito cenas de 45 segundos no total, ou 1.350 quadros a 30 fps. Ele documenta a interface futura. Os testes de 10 segundos usam [outro formato de planos](../episodes/001-rockstar/reels/planos.json). O montador da produção horizontal também tem um [roteiro próprio](../episodes/001-rockstar/producao/filme/roteiro.json).

- Resolva os padrões do sistema, depois o perfil do canal, o episódio e as escolhas de cada plano, nessa ordem. Registre os valores finais no histórico de produção.
- Use um identificador permanente por plano para que inserir uma cena antes dele não invalide todo o material. Valide durações positivas, soma, proporção, fps e referências aos recursos e fontes.
- `narration` contém a leitura. `caption` substitui a grafia para exibição quando necessário. Conserve a pronúncia de siglas e nomes no roteiro e mostre a grafia oficial na legenda.
- Calcule os cortes pelos tempos acumulados. Arredonde a posição acumulada em quadros e use intervalos com o fim exclusivo. O primeiro quadro do plano seguinte coincide com o limite final do anterior.
- Quando a fala não couber, revise o texto ou redistribua a duração. Recalcule cortes e legendas. Evite cortar uma palavra para satisfazer a previsão inicial.

## Cache e revisões

Durante a edição, compare as chaves dos planos antes de processar novamente. A chave inclui entradas, parâmetros, sementes e versão da ferramenta. A tabela pressupõe que os planos ainda estejam em cache. Após a entrega, o motor descarta as imagens intermediárias e mantém as fontes necessárias para gerá-las outra vez.

| Alteração | Recalcular | Reutilizar |
|---|---|---|
| Cor da legenda | Camada de texto e composição final | Imagens, fala e tempos |
| Grafia de um nome, com pronúncia igual | Legendas, SRT e composição | Voz e renderização |
| Luz ou posição de câmera | Imagem do plano e composição | Áudio e imagens dos demais planos |
| Frase narrada ou voz | Tomada afetada, alinhamento e tempos dependentes | Modelos e planos cujo conteúdo e duração continuem iguais |
| Música ou intensidade de um efeito | Mixagem e montagem do áudio | Imagem, narração e texto |
| Modelo compartilhado | Planos que utilizam a versão alterada | Episódios fixados em outra versão |

Combine texto falado, voz, idioma, modelo, pronúncia, contexto e parâmetros de síntese na chave da voz. Use tempos fornecidos com a gravação quando existirem. Para fala e transcrição sem marcas, avalie o [Forced Alignment do ElevenLabs](https://elevenlabs.io/docs/overview/capabilities/forced-alignment). Confira o custo antes de processar. Em caso de falha de rede, consulte a tarefa existente antes de iniciar outra.

## Entrega pretendida

`episodes/<id>/` guarda fontes, roteiro, plano de edição, versões dos modelos, tomadas e decisões. A [finalização](07-renderizacao.md) mantém uma única entrega em `exports/<id>/reel.mp4`. Gere arquivos adicionais como SRT, capa ou outro corte somente quando solicitados. Preserve o histórico como parâmetros reproduzíveis.
