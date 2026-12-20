# Apuração · agentes e computadores quânticos

[Roteiro](roteiro.md) · [Direção da prévia](previa.md) · [Leitura original](leitura.json) · [Parecer editorial](revisao.md) · [Ficha e capítulos](../../channels/hightechinseconds/pautas/2026-12-20.md#pauta-agentes-quanticos)

**Corte de 20/12/2026, 17h00 de Brasília.** Todas as referências abaixo foram consultadas em 20/12/2026. São 42 endereços, com algumas fontes da mesma equipe. As notas indicam onde a evidência termina. As datas junto aos itens indicam a publicação ou a versão quando confirmada.

## O que sustenta a história

| Trecho | Tipo de evidência | Limite que o corte deve manter |
|---|---|---|
| [01–04](roteiro.md#cap-01) | Relato do grupo da Pasqal | O erro de ordenação é real segundo a equipe. A sequência 1100, as letras e a linha de quatro pontos são um exemplo didático. |
| [05–07](roteiro.md#cap-02) | Tutorial da AWS | 493 + 507 = 1.000 execuções simuladas. Não transportar o gráfico para o processador real nem colocar a máquina da IBM dentro do tutorial. |
| [08–11](roteiro.md#cap-03) e [12–15](roteiro.md#cap-04) | Documentação de duas arquiteturas e fotografia de laboratório | Os átomos presos por luz e os circuitos supercondutores ilustram escolhas diferentes. A seção aberta do refrigerador é um esquema. A temperatura é aproximada. |
| [16–20](roteiro.md#cap-05) | Previsão de um modelo ideal | Uma única medição dá um bit. Os percentuais são probabilidades teóricas, sem coleta de amostras em máquina física. |
| [21–24](roteiro.md#cap-06) | Física, microscopia e cálculo híbrido | Quatro voltas para a orientação da base orbital. O desenho não é uma trajetória física do elétron. A ponta realiza a síntese. O cálculo ajuda a interpretar. |
| [25–27](roteiro.md#cap-07) | Memória com correção de erros | Somente um teste específico sustenta a melhora citada. Não extrapolar para aplicações ou prazos. |
| [28–32](roteiro.md#cap-08) | Cenário fictício e orientação de segurança | O laudo e a atualização separam dois objetivos em uma conexão simplificada. Um mesmo protocolo pode usar os dois. Nada aqui demonstra leitura de uma mensagem. |
| [33–37](roteiro.md#cap-09) | Padrões oficiais e implementação anunciada | Separar as funções dos FIPS da história do PQ3. O risco de longo prazo depende da capacidade futura das máquinas. As atualizações levam tempo. |

## Como a pesquisa foi dividida

**Grok** procurou usos de agentes com equipamentos físicos. A segunda consulta trouxe a pista da Pasqal pelo índice público, além de kits, anúncios e um link para o X. A primeira tentativa não deu material utilizável. Não houve leitura direta confirmada do post. Não usamos engajamento, supostos resultados individuais ou medo generalizado como evidência.

**Claude Opus 5.5** pesquisou a construção, o caminho dos sinais e a distinção entre benchmark e aplicação. Algumas pistas eram apenas resumos de busca. As informações aproveitadas passaram pela conferência das páginas correspondentes. A leitura independente do roteiro foi uma etapa separada.

**Conferência editorial** de métodos, legendas e contexto. A publicação da Pasqal e a página do produto são da mesma organização. A contagem do guia da AWS está no passo 2. A superfície citada no resumo da Science é NaCl, enquanto o texto de divulgação da IBM faz uma descrição diferente. Usamos o artigo para a preparação da amostra e o relato da IBM para identificar as imagens. A história de privacidade segue orientações públicas de migração e documentação de produtos.

**Fora da seleção.** Ficaram de fora os multiplicadores de velocidade de benchmarks, previsões de ano para máquinas futuras e uma explicação universal da cor dourada. As fontes de engenharia comprovam a função dos estágios, dos cabos e do isolamento. Não atribuímos a todos os aparelhos a composição de uma peça específica.

## Índice por capítulo

Os tempos correspondem ao [filme](filme.md#capitulos), arredondados para baixo no segundo anterior ao corte. As janelas do roteiro registram o planejamento.

- [0:00 · Um agente, quatro pontos e uma mensagem](roteiro.md#cap-01) — [F01](#f01) · [F03](#f03) · [F30](#f30) · [F32](#f32) · [F02](#f02)

- [0:49 · O que o agente envia](roteiro.md#cap-02) — [F04](#f04) · [F03](#f03)

- [1:29 · Onde fica o qubit?](roteiro.md#cap-03) — [F01](#f01) · [F05](#f05) · [F06](#f06) · [F07](#f07) · [F09](#f09) · [F13](#f13) · [F08](#f08) · [F11](#f11) · [F10](#f10)

- [2:25 · Por que parece um lustre?](roteiro.md#cap-04) — [F12](#f12) · [F18](#f18) · [F14](#f14) · [F15](#f15) · [F11](#f11) · [F13](#f13) · [F16](#f16) · [F17](#f17) · [F19](#f19) · [F09](#f09)

- [3:27 · E se medirmos no meio?](roteiro.md#cap-05) — [F07](#f07) · [F20](#f20) · [F21](#f21)

- [4:46 · O mistério das quatro voltas](roteiro.md#cap-06) — [F22](#f22) · [F25](#f25) · [F23](#f23) · [F24](#f24) · [F26](#f26) · [F27](#f27)

- [5:51 · Confiar em uma resposta](roteiro.md#cap-07) — [F01](#f01) · [F18](#f18) · [F27](#f27) · [F28](#f28) · [F29](#f29)

- [6:28 · Duas notificações, duas perguntas](roteiro.md#cap-08) — [F30](#f30) · [F35](#f35) · [F31](#f31) · [F37](#f37) · [F33](#f33) · [F34](#f34) · [F38](#f38) · [F32](#f32)

- [7:42 · A mudança que já cabe no bolso](roteiro.md#cap-09) — [F32](#f32) · [F30](#f30) · [F41](#f41) · [F42](#f42) · [F36](#f36) · [F37](#f37) · [F38](#f38) · [F39](#f39) · [F40](#f40) · [F01](#f01) · [F03](#f03) · [F31](#f31)

## O agente e o destino do trabalho

<a id="f01"></a>
### F01 · [Dalyac et al. · Agente e processadores da Pasqal](https://arxiv.org/html/2607.25834v1)

28/07/2026 · pré-publicação, autores da Pasqal · Cenas 01, 02, 03, 04, 08, 25, 36, 37

Seção III.3.3 do exemplo C e figura 4. O agente atribuiu violações a um efeito físico. Especialistas descobriram uma divergência entre a ordem das posições dos átomos e a dos bits medidos. O experimento de coloração usou o FC1. Os outros estudos também incluem SA1. Os quatro pontos e a sequência 1100 são nossos.

<a id="f02"></a>
### F02 · [Pasqal · Disponibilização do fluxo de experimentos](https://investors.pasqal.com/news-releases/news-release-details/pasqal-launches-ai-assisted-workflow-accelerate-cloud-qpu)

08/10/2026 · anúncio da fabricante · Cena 04

Contexto de quem constrói os processadores e de como o serviço é oferecido. A data do anúncio é posterior ao estudo. A empresa também assina a pré-publicação.

<a id="f03"></a>
### F03 · [Pasqal · Neutral-Atom Agentic Toolkit](https://www.pasqal.com/neutral-atom-agentic-toolkit/)

Documentação comercial · FAQ · Cenas 01, 07, 36

A página descreve emulação prévia, confirmação do número de execuções e testes em FC1 e SA1. A aprovação é uma escolha deste fluxo de trabalho. Não vale automaticamente para todo agente.

<a id="f04"></a>
### F04 · [AWS · Using AI agents with Amazon Braket](https://aws.amazon.com/blogs/quantum-computing/using-ai-agents-with-amazon-braket/)

09/12/2026 · tutorial da AWS · Cenas 05, 06, 07

Figura 1 e passos 2 a 5. Na opção local, o agente executa o código no computador do usuário. O exemplo traz 493 ocorrências de 000 e 507 de 111 no simulador local. O envio ao dispositivo físico vem depois da escolha, do preço e da aprovação do exemplo. Sem contagem física publicada nesse trecho.

## Átomos e circuitos

<a id="f05"></a>
### F05 · [Pasqal · Átomos neutros e pinças ópticas](https://www.pasqal.com/technology/)

Descrição de engenharia da fabricante · Cena 08

Lasers focalizados prendem e controlam átomos individuais de rubídio numa câmara de vácuo. Sustenta a primeira máquina. A IBM ilustra outra arquitetura.

<a id="f06"></a>
### F06 · [Pasqal · The Power of Neutral Atom Quantum Processors](https://www.pasqal.com/wp-content/uploads/2025/12/2025.12-Pasqal-Quantum-Computer-Brochure.pdf)

Material técnico · PDF, pp. 8–10 · Cena 08

Descreve a associação dos dois estados de energia de um átomo a um qubit. Usar os estados como representação. A luz dos pontos é uma convenção de desenho.

<a id="f07"></a>
### F07 · [NIST · Quantum Computing Explained](https://www.nist.gov/quantum-information-science/quantum-computing-explained)

Material didático · Cenas 09, 16

Bits clássicos com dois estados distinguíveis, qubits, superposição, medição, emaranhamento, erros e diferença entre tarefas. O interruptor é uma analogia. O resultado observado em cada medida do exemplo é um único bit.

<a id="f08"></a>
### F08 · [IBM · Da lâmina de silício aos circuitos](https://www.ibm.com/quantum/blog/300mm-fab)

12/11/2025 · relato de fabricação · Cena 10

Em “Fabricating chips—quantum or classical”, a IBM descreve o corte do silício, a deposição de metais e a gravação de padrões na lâmina. A dimensão da lâmina não é a do chip.

<a id="f09"></a>
### F09 · [IBM Quantum Learning · Running quantum circuits](https://quantum.cloud.ibm.com/learning/en/courses/quantum-computing-in-practice/running-quantum-circuits)

Material didático da fabricante · Cenas 09, 10, 11, 15

O transmon contém uma junção de Josephson e um capacitor. Duas camadas supercondutoras separadas por barreira isolante, pulsos calibrados de micro-ondas, controles à temperatura ambiente e transmissão pelo refrigerador.

<a id="f10"></a>
### F10 · [Krantz et al. · A Quantum Engineer’s Guide to Superconducting Qubits](https://arxiv.org/pdf/1904.06560)

2019 · revisão técnica, PDF p. 5 · Cena 11

A junção torna os intervalos entre energias desiguais. Isso permite selecionar preferencialmente os dois níveis inferiores. O terceiro continua existindo e pode sofrer excitação indesejada.

<a id="f11"></a>
### F11 · [Google Quantum AI · Por dentro do laboratório](https://blog.google/technology/research/behind-the-scenes-google-quantum-ai-lab/)

09/12/2024 · visita técnica · Cenas 10, 13

Circuitos supercondutores, conexões, encapsulamento, filtros para reduzir perturbações e fios que levam micro-ondas. Confirma o princípio geral em outro laboratório.

<a id="f12"></a>
### F12 · [Departamento de Energia dos EUA · Supercondutividade](https://www.energy.gov/science/doe-explainssuperconductivity)

Atualização de 11/03/2026 · explicação pública · Cena 12

Abaixo da temperatura crítica alguns materiais transportam corrente contínua sem dissipação resistiva. A operação do qubit impõe ainda uma exigência de ruído térmico.

## Por dentro do refrigerador

<a id="f13"></a>
### F13 · [IBM · Refrigeradores de diluição e criostatos](https://www.ibm.com/quantum/blog/modular-cryogenics)

19/08/2026 · engenharia da IBM · Cenas 09, 14

Legenda do lustre dourado, processador preso ao estágio inferior, criostato isolado a vácuo e novas geometrias. A foto aberta revela o interior. A forma cilíndrica não é obrigatória.

<a id="f14"></a>
### F14 · [Bluefors · O percurso do sinal e do calor](https://bluefors.com/stories/cryogenic-measurement-infrastructure-for-quantum-computing/)

Engenharia criogênica · Cenas 13, 15

A fiação precisa entregar sinais e conduzir pouco calor para os estágios mais frios. Entradas e saídas usam componentes de condicionamento, incluindo filtros e amplificadores.

<a id="f15"></a>
### F15 · [Bluefors · Ancoragem dos cabos em cada estágio](https://bluefors.com/products/quantum-io/coaxial-wiring/)

Especificação de cabos coaxiais · Cena 13

As seções sobre cabos e ancoragem térmica mostram como os conectores fazem contato em sucessivos estágios. O desenho reúne princípios comuns, sem identificar uma peça específica da IBM como Bluefors.

<a id="f16"></a>
### F16 · [Bluefors · Como funciona a refrigeração por diluição](https://bluefors.com/stories/how-does-a-dilution-refrigerator-work/)

14/02/2023 · explicação da fabricante · Cena 14

Na câmara de mistura, a passagem do hélio-3 para a fase diluída rica em hélio-4 requer energia e retira calor. O chip é montado na placa fria, fora do banho do diagrama.

<a id="f17"></a>
### F17 · [Bluefors · Blindagem, vácuo e estágios](https://bluefors.com/stories/components-of-the-dilution-refrigerator-measurement-system/)

14/02/2023 · guia ilustrado · Cena 14

O diagrama identifica placas a diferentes temperaturas, pré-resfriamento, blindagens e invólucro de vácuo. Mostrar um corte aberto como ilustração.

<a id="f18"></a>
### F18 · [IBM Quantum Learning · Noise and errors](https://quantum.cloud.ibm.com/learning/en/courses/tools-for-quantum-advantage/noise-and-errors)

Material didático · seções de ruído térmico e erros · Cenas 12, 25

Calor pode mudar a ocupação dos níveis do qubit. Perturbações de fase podem afetar o resultado mesmo sem uma troca de população. A temperatura depende do dispositivo.

<a id="f19"></a>
### F19 · [Popular Science · Visita fotográfica ao laboratório da IBM](https://www.popsci.com/technology/in-photos-journey-to-the-center-of-a-quantum-computer/)

07/09/2022 · reportagem de Charlotte Hu · Cenas 14, 15

No equipamento fotografado, a placa do processador está em torno de 10 a 15 milikelvins. 0,01 K é uma aproximação deste caso. A reportagem também documenta os sinais que voltam para a eletrônica de leitura.

## Um qubit, vários qubits e uma molécula

<a id="f20"></a>
### F20 · [IBM Quantum Learning · Superposition with Qiskit](https://quantum.cloud.ibm.com/learning/en/modules/quantum-mechanics/superposition-with-qiskit)

Experimento didático de um qubit · Cenas 16, 17, 18, 19, 20

As seções de superposição e interferência desenvolvem o efeito de uma e de duas operações Hadamard. As setas representam amplitudes reais neste exemplo. O gráfico mostra probabilidades do modelo ideal.

<a id="f21"></a>
### F21 · [IBM Quantum Learning · Medição de um sistema](https://quantum.cloud.ibm.com/learning/en/courses/basics-of-quantum-information/single-systems/quantum-information)

Regra de medição, seção “Measuring quantum states” · Cenas 18, 20

Medir na base 0/1 deixa um dos dois estados, com probabilidade dada pelo quadrado do módulo da amplitude. Daí segue o nosso terceiro controle, com medição intermediária e resultado descartado.

<a id="f22"></a>
### F22 · [IBM Quantum Learning · Estado de vários sistemas](https://quantum.cloud.ibm.com/learning/en/courses/basics-of-quantum-information/multiple-systems/quantum-information)

Curso básico · “Entangled states” · Cena 21

Em um estado puro emaranhado não há descrição completa como produto de estados individuais. As duas barras do tutorial da AWS, isoladamente, não demonstram emaranhamento.

<a id="f23"></a>
### F23 · [Richard P. Feynman · Simulating physics with computers](https://link.springer.com/article/10.1007/BF02650179)

Junho de 1982 · registro bibliográfico · Cena 22

Confirma autor, título e data de publicação. O contexto da ideia de simular sistemas quânticos usando outros sistemas quânticos vem também da retrospectiva da IBM. Evitar atribuir a invenção a uma única pessoa.

<a id="f24"></a>
### F24 · [Rončević et al. · A molecule with half-Möbius topology](https://www.science.org/doi/10.1126/science.aea3321)

05/03/2026 · artigo na Science, resumo estruturado · Cenas 23, 24

A equipe obteve C₁₃Cl₂ por manipulação com ponta em superfície de NaCl. Microscopia e cálculos investigaram os estados da molécula. Nos estados singletos helicoidais, uma base de orbitais π gira 90° por volta, com período de quatro voltas. O marcador orientado representa a base, sem desenhar um elétron percorrendo uma pista.

<a id="f25"></a>
### F25 · [IBM Research · Microscopia e simulação da molécula](https://research.ibm.com/blog/half-mobius-molecule)

05/03/2026 · relato da equipe participante · Cenas 21, 22, 23, 24

O texto discute a ideia de Feynman e a capacidade de representar sistemas com muitos elétrons. A legenda da comparação distingue o mapa de microscopia de tunelamento e o simulado. Para o substrato vale a descrição da Science. A narração omite o material de suporte.

<a id="f26"></a>
### F26 · [Equipe de cálculo · Simulação da estrutura eletrônica](https://arxiv.org/abs/2603.08696)

09/03/2026 · pré-publicação, revisão de 13/03 · Cena 24

Descreve cálculos de química quântica com processadores supercondutores. O trabalho discute um caminho de pesquisa. Não mede ganho universal de velocidade.

<a id="f27"></a>
### F27 · [Ars Technica · Análise independente do caso da molécula](https://arstechnica.com/science/2026/03/quantum-computing-meets-the-mobius-molecule/)

Março de 2026 · reportagem de John Timmer · Cenas 24, 25

Explica o uso combinado de cálculos clássicos e amostragem quântica e pondera a contribuição da máquina. Usar a imagem e a comparação como evidência desta aplicação.

## Memória e correção de erros

<a id="f28"></a>
### F28 · [Google Research · Making quantum error correction work](https://research.google/blog/making-quantum-error-correction-work/)

09/12/2024 · equipe do experimento · Cenas 26, 27

Qubits de dados e de verificação protegem informação lógica. No Willow, arranjos maiores do experimento tiveram menos erros por ciclo. Isso depende das condições daquele teste.

<a id="f29"></a>
### F29 · [Acharya et al. · Quantum error correction below the surface code threshold](https://arxiv.org/abs/2408.13687)

24/08/2024 · manuscrito do estudo, DOI da Nature no registro · Cenas 26, 27

O resumo descreve memórias quânticas com correção de erros. Trata-se de conservar informação em um teste, sem extrapolar o resultado para programas completos.

## Privacidade, identidade e confiança

<a id="f30"></a>
### F30 · [NIST · What Is Post-Quantum Cryptography?](https://www.nist.gov/cybersecurity-and-privacy/what-post-quantum-cryptography)

Orientação pública do NIST · Cenas 01, 28, 31, 32, 33, 37

Proteção de informações que continuam sensíveis no futuro, incerteza sobre datas e tempo necessário para migrar serviços. O laudo médico é uma situação hipotética. Não projetamos uma data de ameaça.

<a id="f31"></a>
### F31 · [NCSC britânico · Preparing for Quantum-Safe Cryptography](https://www.ncsc.gov.uk/paper/preparing-for-quantum-safe-cryptography)

Orientação de segurança · papéis dos protocolos · Cenas 29, 31, 32, 37

Distingue estabelecimento de chaves, confiança em assinaturas e sigilo de longo prazo. As recomendações de cronograma foram consultadas nas publicações mais recentes do NIST.

<a id="f32"></a>
### F32 · [Centro Canadense de Segurança Cibernética · ITSAP.00.017](https://www.cyber.gc.ca/en/guidance/preparing-your-organization-quantum-threat-cryptography-itsap00017)

Orientação de segurança · definições e exemplos · Cenas 01, 31, 33, 37

Diferencia confidencialidade e autenticidade. A criptografia pós-quântica pode operar em computadores convencionais. É um objetivo de proteção, sem garantia eterna.

<a id="f33"></a>
### F33 · [NIST · Chave pública](https://csrc.nist.gov/glossary/term/public_key)

Glossário do CSRC · Cena 30

Parte pública de um par de chaves. A verificação da assinatura usa a chave pública correspondente, com uma fonte de confiança.

<a id="f34"></a>
### F34 · [NIST · Chave privada](https://csrc.nist.gov/glossary/term/private_key)

Glossário do CSRC · Cena 30

A parte privada fica com seu dono. Ela é usada para assinar no exemplo do software.

<a id="f35"></a>
### F35 · [NIST · Security Considerations for Code Signing](https://csrc.nist.gov/pubs/cswp/5/security-considerations-for-code-signing/final)

26/01/2018 · guia de assinatura de software · Cenas 28, 30

Uma assinatura permite conferir o signatário e detectar modificações mesmo em um pacote público. Não assegura que o programa seja livre de defeitos.

## A transição pós-quântica

<a id="f36"></a>
### F36 · [NIST · Anúncio dos três primeiros padrões finais](https://www.nist.gov/news-events/news/2024/08/nist-releases-first-3-finalized-post-quantum-encryption-standards)

13/08/2024 · comunicado oficial · Cena 34

Identifica os três primeiros padrões finalizados. A data é a da publicação, não a origem das ideias. Os nomes aparecem na tela depois de apresentar cada função.

<a id="f37"></a>
### F37 · [NIST · FIPS 203, ML-KEM](https://csrc.nist.gov/pubs/fips/203/final)

13/08/2024 · resumo da norma · Cenas 29, 34

Estabelece um segredo compartilhado. O protocolo pode usar esse segredo para proteger a comunicação. Não atribuir ao mecanismo, isoladamente, a cifração do laudo.

<a id="f38"></a>
### F38 · [NIST · FIPS 204, ML-DSA](https://csrc.nist.gov/pubs/fips/204/final)

13/08/2024 · resumo da norma · Cenas 30, 34

Geração e verificação de assinaturas digitais. Autenticação de quem assinou e detecção de alterações.

<a id="f39"></a>
### F39 · [NIST · FIPS 205, SLH-DSA](https://csrc.nist.gov/pubs/fips/205/final)

13/08/2024 · resumo da norma · Cena 34

Outro padrão para assinaturas digitais. Os dois nomes na tela são opções distintas para a mesma função.

<a id="f40"></a>
### F40 · [Apple Security Research · PQ3 no iMessage](https://security.apple.com/blog/imessage-pq3/)

21/02/2024 · anúncio técnico da Apple · Cena 35

O projeto híbrido introduziu proteção pós-quântica no início da conversa e na renovação de chaves entre dispositivos compatíveis. O anúncio antecede agosto. Não afirmar equivalência exata com os FIPS, nem estender o exemplo a SMS ou a todas as notificações.

<a id="f41"></a>
### F41 · [NIST · Transição para os padrões pós-quânticos](https://csrc.nist.gov/pubs/ir/8547/final)

Outubro de 2026 · orientação final IR 8547 · Cena 33

Contexto para a migração gradual de organizações e serviços. Não usar marcos de transição como previsão de capacidade de uma máquina.

<a id="f42"></a>
### F42 · [NIST · Posicionamento sobre a migração](https://www.nist.gov/pqc/nist-statement-implications-recent-research-cryptographic-security)

03/12/2026 · posicionamento oficial · Cenas 33, 37

Na data de corte, o NIST reafirmava a confiança nos padrões pós-quânticos e a urgência de migrar. Revalidar a orientação imediatamente antes de gravar.

## Antes de gravar

Reabrir as páginas da Pasqal e da AWS, conferir a versão do estudo, rever a orientação atual do NIST e verificar a documentação dos sistemas compatíveis com PQ3. As fontes servem para apurar as afirmações. Se for preciso reproduzir fotografia, figura, logotipo ou interface de terceiros, conferir licença e crédito separadamente. Para a proposta, usar esquemas próprios e distinguir reconstrução, valor ideal e observação.
