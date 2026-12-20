# Revisão editorial · 027

[Roteiro](roteiro.md) · [Prévia das cenas 01 a 11](previa.md) · [Cena a cena](leitura.json) · [Apuração](fontes.md)

**Estado em 20/12/2026** · O criador escolheu a abertura A, aprovou a prévia em 16:9 e autorizou quatro tomadas adicionais. A versão 3 orienta o [filme completo](filme.md).

## O que precisa ficar claro

O agente facilita preparar e enviar um experimento. Uma vez corrigida a interpretação do resultado, a mesma máquina continua sem a capacidade que colocaria o laudo fictício em risco. A migração já importa porque o tempo de sigilo pode ultrapassar o tempo de uma atualização.

O primeiro teste visual deve se resolver por volta de 30 segundos. As letras mudam de lugar sobre os números, os pontos de cima continuam em ordem alfabética e o resultado muda de A e B para A e C. No retorno, a interpretação está certa e o processador continua o mesmo.

## Leitura própria

- **01–07.** O espectador conhece a situação do laudo antes do nome da empresa. A figura é pequena de propósito. O resultado físico relatado pelos autores e a tabela simulada do tutorial entram em cenas distintas.
- **08–15.** Onde fica a informação, como escolhemos dois níveis e o que pode alterá-los? O fio conduz o olhar da sala até a placa fria. Outro sinal sai do chip e reaparece como um bit comum.
- **16–24.** Um qubit em zero, lido na base usual, responde de modo diferente quando há medição no meio. A molécula justifica por que cientistas querem controlar sistemas quânticos. Os elétrons não percorrem o desenho como carros em uma pista.
- **25–32.** A falha inicial estava no mapeamento. O ruído físico é outro problema. O teste de memória ilustra um avanço limitado. A cena do telefone separa o segredo compartilhado da assinatura e remete o risco a certas formas de criptografia de chave pública.
- **33–37.** A proteção pós-quântica já pode usar hardware comum. A data do exemplo da Apple vem antes das normas finais. A última fala responde ao título e ao texto de capa sem depender de uma falha da IA.

## Parecer independente

O revisor do canal usou `claude-opus-5-5` em leituras independentes de `leitura.json`. Recebeu apenas formato, tempos, narração, texto de tela e ações visíveis. A consulta de referências pelo Claude foi outra tarefa. Os pareceres integrais ficam no armazenamento local do canal.

| Versão em 20/12 · Brasília | Identificador da leitura | Resultado e decisão |
|---|---|---|
| 1 · 16h58 | `0ac473863de0bcb814e9ba60ecb90b19b5b441d1d1c490999b262b1c196e5c2a` | REVISAR. O final podia atribuir a segurança ao erro do agente. Identificamos a miniatura de quatro pontos como exemplo e reescrevemos as cenas 36 e 37 para conceder ao agente o julgamento perfeito e manter o mesmo processador. |
| 2 · 16h59 | `f34ca067ea781451702b9fac60ba701fcbc14194c40ada499c535a5e96892075` | REVISAR. A imagem precisava revelar a inversão de uma contribuição. Ajustamos as cenas 18 e 19. A cópia hipotética e a razão para sua permanência foram explicitadas na cena 32. |
| 3 · 17h00 | `0249f574918d40c006bfbed882d874c8f0aa436364e09b197f788b95e558ae02` | APROVADO, sem ajustes. O reconto distinguiu o experimento real, o simulador, a diferença entre as arquiteturas, a medição, o alcance da demonstração científica e a necessidade de preservar sigilo por muitos anos. |

O veredito vale exclusivamente para a terceira leitura. Acompanhamos a ideia de risco atual para dados que precisam continuar sigilosos, sem assumir uma data de capacidade futura. Uma mudança de ordem, imagem, texto legível ou fala exige nova leitura antes de gerar mídia.

## Orçamento de tempo

| Capítulo | Cenas | Palavras | Janela antes do convite | Palavras por minuto |
|---|---|---:|---:|---:|
| 01 · [Um agente, quatro pontos e uma mensagem](roteiro.md#cap-01) | 01–04 | 114 | 52 s | 132 |
| 02 · [O que o agente envia](roteiro.md#cap-02) | 05–07 | 95 | 43 s | 133 |
| 03 · [Onde fica o qubit?](roteiro.md#cap-03) | 08–11 | 136 | 63 s | 130 |
| 04 · [Por que parece um lustre?](roteiro.md#cap-04) | 12–15 | 142 | 61 s | 140 |
| 05 · [E se medirmos no meio?](roteiro.md#cap-05) | 16–20 | 164 | 80 s | 123 |
| 06 · [O mistério das quatro voltas](roteiro.md#cap-06) | 21–24 | 143 | 64 s | 134 |
| 07 · [Confiar em uma resposta](roteiro.md#cap-07) | 25–27 | 83 | 37 s | 135 |
| 08 · [Duas notificações, duas perguntas](roteiro.md#cap-08) | 28–32 | 169 | 80 s | 127 |
| 09 · [A mudança que já cabe no bolso](roteiro.md#cap-09) | 33–37 | 171 | 77,8 s | 132 |
| Total antes do convite | 01–37 | 1.217 | 557,8 s | 131 |

A contagem separa termos por espaços. Deixa tempo para observar o desenho e apostar. As 1.217 palavras a 140 por minuto correspondem a aproximadamente 522 s de fala, com cerca de 36 s para pausas dentro da previsão. A 130 por minuto, com 35 s de pausas e 2,2 s de convite, o total ficaria perto de 9min59s. A edição final segue as pausas e a articulação das tomadas reais.

**Fim previsto** · 557,8 s de roteiro com pausas + 2,2 s do convite conhecido = 560 s, ou 9min20s. Chris no corpo, Liam no convite existente. Na [prévia horizontal](previa.md), as cenas 01 a 11 ocupam 147 s dos 158 s previstos no papel. A diferença de 11 s não foi extrapolada para o resto do episódio. A [tomada de abertura](consumo.json) preservou as 345 palavras do trecho. Com a continuação autorizada, o corte final soma 16.414 quadros de narrativa e 66 do canal.

## Conferência local

```sh
node channels/hightechinseconds/revisar.mjs episodes/027-quantum/leitura.json --conferir episodes/027-quantum/audio.json
make check-pautas
make check
```

O verificador compara todas as falas planejadas com a leitura. O [renderizador](render.mjs) confere a tomada e os tempos de Chris para as 11 primeiras cenas. O [sincronizador](sincronizar.py) compara os quatro áudios restantes, seus tempos e as falas das cenas 12 a 37.
