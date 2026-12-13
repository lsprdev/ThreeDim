# 05 · Custos e produtividade

[Índice](README.md) · [Experimento medido](01-experimento.md) · [Plano de pilotos](06-canais.md)

## Metas a validar

Os intervalos abaixo vieram do planejamento. Eles ainda precisam de medição em episódios comparáveis. A coluna de produção individual usa estimativas de trabalho, inclusive um total aproximado com tempo de render variável.

| Etapa | Individual | Com a engine madura |
|---|---:|---:|
| Pesquisa e roteiro | 5–15 min | 3–8 min |
| Preparação de modelos | 15–40 min | 1–5 min |
| Animações | 15–40 min | 2–8 min |
| Narração e legendas | 5–10 min | 1–3 min |
| Renderização | Variável | 3–10 min |
| Total estimado por vídeo | 45–120 min | 10–34 min |

A hipótese é reduzir de 60% a 80% do trabalho ativo em histórias com acervo reaproveitável. Cenários inéditos, apuração difícil e movimentos que exigem interação física podem elevar o tempo. A medição de 58,3 segundos para uma amostra de 10 segundos em 720 × 1280 cobre só a renderização daquele corte.

Para cada piloto, registre o tempo de edição humana, a espera por serviços, o tempo de máquina e a duração total desde a pauta. Compare a mesma tarefa com e sem reaproveitamento. Calcule a economia como `100 × (tempo de referência − tempo observado) / tempo de referência`. Compare medianas por tipo de episódio. Inclua retrabalho e falhas. Use a revisão de qualidade como condição para aceitar a economia.

## Estimativa de voz

A tomada adicional do documentário consumiu 3.533 créditos para 228 segundos, cerca de 15,5 créditos por segundo de fala. Trata-se de uma aproximação baseada em uma tomada. O texto, o modelo e as configurações afetam o custo. Não use a duração final do vídeo quando ela inclui pausas longas.

| Fala a gerar | Créditos aproximados |
|---|---:|
| 30 segundos | 465 |
| 45 segundos | 697 |
| 60 segundos | 930 |
| 30 vídeos de 45 segundos | 20.920 |
| 60 vídeos de 45 segundos | 41.840 |

Os totais mensais são arredondados e excluem novas tentativas. Com margem de 20% para regravação, 30 vídeos de 45 segundos ficariam perto de 25.100 créditos. Meça separadamente geração, regravação, alinhamento, música e efeitos quando forem cobrados. Consulte o saldo da conta e a estimativa do serviço antes do lote.

## Licença e orçamento

Em 13/12/2026, a [página de preços do ElevenLabs](https://elevenlabs.io/pricing) indicava Starter com 30 mil créditos por mês, licença comercial e mensalidade regular de US$ 6, antes de descontos e impostos. É a primeira opção a avaliar para 30 vídeos mensais nessa hipótese. A previsão para 60 já ultrapassa a franquia.

A [documentação de cobrança e licença](https://elevenlabs.io/docs/overview/administration/billing) reserva o uso do Free para fins não comerciais com atribuição. Trate as tomadas produzidas no Free como material de teste. Para um canal comercial, gere as falas finais sob licença compatível e guarde a evidência do plano e das condições da voz na data de geração. Confira novamente antes de distribuir. A aquisição de um plano futuro não deve ser tomada como prova de autorização para gravações antigas.

## Registro mínimo por episódio

| Grupo | Campos |
|---|---|
| Identificação | Canal, episódio, versão, data e responsável pela revisão |
| Produção | Duração total e narrada, planos novos, recursos reutilizados e correções |
| Execução | Resolução, fps, máquina, tempo ativo, render, espera, falhas e reaproveitamento de cache |
| Serviços | Modelo, perfil de voz, licença, créditos estimados e reais por tentativa |
| Resultado | Exportação aprovada, erros observados e histórico da publicação por plataforma |

No décimo e no centésimo episódio, reveja o custo de manutenção do acervo, quantos modelos foram usados novamente e quais ações continuam sendo programadas sob medida. O custo marginal pode cair se o ganho de reutilização superar o tempo de manutenção.
