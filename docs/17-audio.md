# 17 · Voz e efeitos pelo ElevenLabs

[Índice](README.md) · [Adaptador](../engine/production/elevenlabs.py) · [Plano de exemplo](../channels/hightechinseconds/audio.exemplo.json) · [Testes locais](../engine/production/test_elevenlabs.py)

A locução dá o ritmo. O som mostra onde olhar e quando alguma coisa mudou. No [pagamento por aproximação](../episodes/016-aproximacao/fontes.md), a aproximação física, as ilustrações do campo e a resposta da maquininha pediram sons diferentes. Guarde cada camada separada. Assim, trocar o bip ou a cor do título preserva a interpretação.

## Planejar sem custo

Procure primeiro a narração e os efeitos disponíveis. Confira texto falado, interpretação, duração, uso comercial e se o som corresponde à ação. Para material antigo, consulte os registros do episódio, inclusive nos casos em que a geração foi feita fora deste adaptador. Os registros automáticos têm alcance local ao episódio.

O [perfil](../channels/hightechinseconds/canal.json) do HTIS define inglês americano, Liam em 9:16, Chris em 16:9 e Bella para o segundo papel. O [planejador](03-producao.md) escolhe a voz principal. O adaptador de áudio trata cada fala ou efeito como uma tomada. Para testar sem rede, sem chave e sem criar arquivos de produção, rode na raiz com Python 3.

```sh
python3 engine/production/elevenlabs.py channels/hightechinseconds/audio.exemplo.json
make check-audio
```

O teste usa um som sintético local, FFmpeg e FFprobe. A simulação do exemplo soma 64 caracteres e dois efeitos de 1,2 s e 5 s. Com as taxas de planejamento do perfil, resulta em 64 + 48 + 200 = 312 créditos estimados. As taxas são editáveis e devem ser revistas com a conta antes de produzir. Planejar não autoriza despesas.

## Preparar o episódio

Para o HTIS, conclua a [revisão de contexto do roteiro](../.agents/skills/hightechinseconds/SKILL.md#contexto) e obtenha a [aprovação do Claude Opus 5.5](../channels/hightechinseconds/README.md#leitura) antes de gerar voz ou efeitos. Na skill, rode `node channels/hightechinseconds/revisar.mjs "$E/leitura.json" --conferir "$E/audio.json"` com `E` apontando para o episódio. Avance apenas com saída 0. O comando compara a locução com a versão aprovada sem enviar dados. Se o roteiro mudar, atualize a leitura e submeta a versão completa antes de solicitar outra tomada.

Em `episodes/<id>/audio.json`, informe `channel`, `format` e `items` como no exemplo. Se houver `roteiro.json`, mantenha o mesmo canal e formato. O áudio pode herdar o formato e a voz do roteiro. Para cada item use um `id` estável, em letras minúsculas, números, hífen ou sublinhado, e um `text`.

| Tipo | Texto e parâmetros | Direção |
|---|---|---|
| `speech` | Texto que deve ser pronunciado. `voice` opcional por fala, depois por plano de áudio, roteiro, formato ou padrão do canal, nessa ordem. | Use pontuação natural e confira a leitura de siglas, números, nomes, inserções e a transição de volta à história. |
| `effect` | Descreva fonte, ação, distância, espaço e o que excluir. Defina `seconds` de 0,5 a 30, `loop` booleano e, se necessário, `influence` de 0 a 1. | Dê continuidade ao motor com um loop. Use uma tomada curta para a busca do braço. Um pulso criado para ilustrar dados deve soar distinto do som real do aparelho. |

Exemplo de uma fala adicional para o plano de som, com a dúvida da audiência.

```json
{"id":"pergunta","type":"speech","voice":"bella","text":"So what does an SSD have to wait for?"}
```

Use a forma falada na síntese e a forma legível nas legendas. O [016](../episodes/016-aproximacao/leitura.mjs) prepara a pronúncia antes de consultar o serviço. O [montador do episódio](../episodes/016-aproximacao/montar.mjs) verifica o texto completo contra os caracteres devolvidos. O mesmo cuidado vale em inglês, por exemplo com `RPM` e `7,200`. Confira a interpretação em contexto, especialmente quando um patrocinador for citado.

## Consulta e tomada autorizada

O modo `--consultar` faz apenas leituras de assinatura, modelos de fala e vozes para os itens novos. Precisa de `ELEVENLABS_API_KEY` no ambiente ou em `.env` privado da raiz. O script não envia o roteiro nesse modo. O saldo e o catálogo podem mudar. Em 16/12/2026 uma consulta real confirmou as três vozes e o modelo de fala do HTIS. O plano de exemplo não aceita geração paga.

```sh
python3 engine/production/elevenlabs.py channels/hightechinseconds/audio.exemplo.json --consultar
```

Confira a versão da voz, o modelo, os direitos e o escopo autorizado. Para uma produção autorizada, simule o manifesto real e selecione **um item por chamada**. A sintaxe é `python3 engine/production/elevenlabs.py episodes/<id>/audio.json --gerar <item> --limite <créditos>`. Substitua os campos entre sinais de menor e maior. O último argumento é o teto da **estimativa desse item**, sem garantia de débito final. O orçamento do planejador é independente. O adaptador recusa orçamento insuficiente, falta de saldo ou arquivo de exemplo e não altera configurações da conta.

- Fala usa `eleven_v4` com tempos por caractere. Efeitos usam `eleven_text_to_sound_v3`. O perfil seleciona `mp3_44100_192`. Confira a disponibilidade do formato no plano. Conserve o original antes de mixar a 48 kHz.
- Os arquivos privados vão para `tomada/<item>.mp3`. A fala `voz` produz `tempos.json`. Outras falas produzem `tempos-<item>.json`. A montagem por episódio ainda converte tempos em cortes, palavras ou legendas. Esses JSONs de caracteres e o `palavras.json` do planejador têm funções diferentes.
- `tomada/registros/` guarda o modelo, o papel, o custo estimado, o crédito informado quando houver e os hashes dos arquivos. O pedido é identificado por canal, idioma, rota, formato, texto, voz e parâmetros. O mesmo pedido recupera o original mesmo sob outro nome. A troca de ordem na montagem, por si só, não pede outra síntese. Mudança de interpretação ou texto pede um novo ID para preservar a tomada anterior. Registre a razão de cada regravação e some separadamente o custo adicional.
- **Em caso de falha** preserve o registro pendente e o material recuperável. Consulte o histórico e o extrato da conta antes de qualquer nova tentativa. Se houve geração, recupere o arquivo e os tempos disponíveis do serviço, confira o resultado e reconcilie o registro com o débito real. Se o cabeçalho de cobrança faltar, o valor fica a conferir. Ausência de recibo não significa custo zero. Nunca contorne uma pendência trocando o ID.

Para o [encerramento do HTIS](../episodes/018-htis-finais/README.md), preserve as três tomadas aprovadas. A [rotação](../channels/hightechinseconds/README.md#finais) reutiliza a gravação do encerramento sorteado sem novo consumo por vídeo. A consulta de uso agregada de 16/12/2026 indicou 38 créditos em três eventos, um por intervalo de gravação, frente aos 88 estimados. Confira o campo de unidade antes de registrar consumo. Um extrato agregado pode incluir outras atividades quando há solicitações simultâneas. Não descreva esse resultado como recibo individual.

## Montagem e validação

Marque o quadro da ação, o início, o pico, a distância e o fim de cada efeito. Mantenha voz, mecanismo, sons explicativos e música em pistas separadas. Use transições breves em loops e reduza as outras pistas sob a fala. Confira o começo e o fim da frase em ambos os lados de cada corte. Teste em mono e em fones, em volume reduzido, sem imagem e sem som. Meça duração, loudness integrado e pico verdadeiro depois da codificação. Compare com a [referência de produção](03-producao.md#comparacao).

Os [testes](../engine/production/test_elevenlabs.py) usam respostas simuladas para os pedidos de geração. Conferem seleção, validação, saldo, reuso, integridade, falha de rede e preservação de áudio com tempos incompatíveis. A [primeira gravação de Liam pelo adaptador](../episodes/017-anc/fontes.md) atendeu aos três cortes iniciais de 18 s. O saldo variou em 101 créditos. O [relatório de uso](https://elevenlabs.io/docs/api-reference/analytics/workspace/usage) confirmou 101 créditos em um evento no intervalo da gravação. O quarto corte copiou a faixa AAC da versão B sem nova geração ou cobrança. O ensaio visual do canal usa efeitos anteriores e amostras de catálogo apenas para escolha de timbre.

## Referências do serviço

Consultadas em 16/12/2026. A [síntese com tempos](https://elevenlabs.io/docs/api-reference/text-to-speech/convert-with-timestamps) e a [geração de efeitos](https://elevenlabs.io/docs/api-reference/text-to-sound-effects/convert) documentam parâmetros e formatos. O [guia de efeitos](https://elevenlabs.io/docs/overview/capabilities/sound-effects) explica a estimativa por duração e a migração para SFX v3. O limite mínimo usado aqui segue a especificação do endpoint. Reveja os [modelos disponíveis](https://elevenlabs.io/docs/overview/models), a [assinatura](https://elevenlabs.io/docs/api-reference/user/subscription/get) e as [condições de publicação](https://elevenlabs.io/docs/help-center/legal/can-i-publish-the-content-i-generate-on-the-platform) antes do uso comercial. Confira os direitos que valiam quando cada tomada foi criada.
