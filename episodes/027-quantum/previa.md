# A mensagem e o qubit · prévia de direção

[Filme no ThreeDim Studio](http://127.0.0.1:4317/media/027-quantum/reel) · [Roteiro do episódio](roteiro.md) · [Fontes por cena](fontes.md) · [Leitura](revisao.md) · [Edição](abertura.json)

**High Tech In Seconds · 20/12/2026 · YouTube horizontal · 2min27s**

Esta página registra o corte aprovado. A entrega atual é o [filme de nove capítulos](filme.md). O criador escolheu a abertura A. A mensagem fictícia do laboratório dá uma consequência pessoal à pergunta. O corte termina no par de níveis que representa zero e um. Na continuação, a câmera segue um dos cabos até o estágio frio. O roteiro completo mantém o teto de dez minutos e os capítulos de aplicações, privacidade e proteção pós-quântica.

## Para assistir

Abra [a sala de revisão local](http://127.0.0.1:4327/) se o servidor do episódio estiver rodando. A sala e o cartão no ThreeDim Studio abrem o filme completo. A primeira parte conserva os pontos de revisão abaixo. O arquivo local `exports/027-quantum/assistir.html` abre sem servidor ao lado do MP4. Use **CC** para ativar as legendas em inglês.

| Ponto de revisão | O que procurar |
|---|---|
| [0:00 · A mensagem](http://127.0.0.1:4327/#t=0) | A tela mostra apenas uma notificação. O trabalho é enviado de outra máquina. |
| [0:10 · O jogo](http://127.0.0.1:4327/#t=10.3) | Os pares acesos são vizinhos. O aviso *Toy example* identifica a adaptação. |
| [0:27 · A troca](http://127.0.0.1:4327/#t=26.93) | As etiquetas B e C trocam de lugar. Os dígitos 1100 e as posições A, B, C, D da linha superior ficam parados. A lupa retorna ao problema de leitura descrito na [pré-publicação da Pasqal](fontes.md#f01). |
| [0:50 · Outro exemplo](http://127.0.0.1:4327/#t=49.77) | Dois caminhos partem do agente. A animação distingue o programa local da escolha de um processador remoto. |
| [1:04 · A pergunta](http://127.0.0.1:4327/#t=63.6) | As duas frequências vêm do [tutorial da AWS](fontes.md#f04). A câmera abre a partir da resposta de Chris. O comando de autorização aparece depois, em um fluxo ilustrado. |
| [1:29 · De volta à Pasqal](http://127.0.0.1:4327/#t=89.27) | Cada ponto do modelo passa a representar um [átomo neutro](fontes.md#f05). Feixes e esferas estão ampliados. O corte na câmara é uma convenção gráfica. |
| [1:47 · Outra arquitetura](http://127.0.0.1:4327/#t=107.07) | A estrutura dourada envolve um pequeno circuito. A câmera encontra a cápsula na parte de baixo e o círculo acompanha a passagem à lâmina. |
| [1:57 · Fabricação](http://127.0.0.1:4327/#t=116.6) | O [padrão no silício](fontes.md#f08) dá lugar ao capacitor e à [junção de Josephson](fontes.md#f09). A vista em camadas amplia o isolante. |
| [2:12 · Energia](http://127.0.0.1:4327/#t=132.3) | A segunda distância encurta. O pulso destaca o par inferior e o [terceiro nível](fontes.md#f10) continua visível. As distâncias, frequências e dimensões são esquemáticas. |

A pergunta de direção é se o retorno aos quatro pontos liga o caso do agente à máquina com clareza. A mudança de escala aos 1min47s permite decidir quanto tempo dar ao equipamento no próximo capítulo.

## Referências visuais

Examinei amostras de quadros da prévia pública de vídeos do [IMPERIAL](https://www.youtube.com/@IMPERIALYT/videos) em 20/12/2026. **Documentário animado em 3D com dioramas e gráficos em movimento** descreve o tratamento. Em inglês, *3D animated documentary*, *miniature diorama* e *mixed-media motion graphics* são termos úteis para pesquisa. Não encontrei uma denominação oficial exclusiva.

| Referência | Observação | Aplicação própria |
|---|---|---|
| [The Genius Design of Communist Kiosks](https://www.youtube.com/watch?v=nh9gsXdC9Ak) · 28/10/2025 | Miniatura numa mesa de trabalho, mudanças de foco, vista explodida e papéis. | A notificação, o instrumento de leitura, as fichas destacáveis e o papel dividem a bancada. |
| [Why Swiss Money Looks Weird](https://www.youtube.com/watch?v=PdW63lP-yI8) · 17/04/2024 | Close no material impresso e cor pontual para isolar o objeto. | Papel de pesquisa, lente de aumento e transição entre metal e silício. |
| [How Britain Defeated its Hitler](https://www.youtube.com/watch?v=ujj1sUW_kzA) · 06/07/2026 | Vistas de conjunto e detalhes da miniatura dão referências de escala. | Primeiro a câmara inteira, depois o seu interior. Primeiro os estágios do refrigerador, depois a cápsula. |

A ligação profissional com o canal Fern é apresentada pelo próprio autor em [Why I Joined Fern as an Art Director](https://www.youtube.com/watch?v=XVrkVP3jTtE), de 27/11/2026. O estudo foi visual. Não foi feita reprodução da edição nem da trilha dos vídeos. A estrutura física se orienta também pelas [fotografias do equipamento da IBM](https://www.popsci.com/technology/in-photos-journey-to-the-center-of-a-quantum-computer/) e pelo [material da fabricante sobre criogenia](https://www.ibm.com/quantum/blog/modular-cryogenics).

## Como esta prévia foi construída

- **Imagem.** A bancada, a ficha e a estrutura dos laboratórios são originais. O [script do Blender](modelar.py) grava `local/027-quantum/laboratorio.blend` e o [GLB](laboratorio.glb). O [registro](modelos.json) identifica o modelo do telefone do 026, as versões e os hashes. A ThreeDim Library foi consultada antes da modelagem. Nenhum plano contém foto, vídeo ou geometria de terceiros. As maquetes combinam características visuais de equipamentos da mesma família. São ilustrações sem escala metrológica.
- **Câmera.** O [Three.js](lente.mjs) controla foco por profundidade, luz, reflexo, sombras e enquadramento. [A bancada](bancada.mjs), [o monitor](telas.mjs) e [o laboratório](laboratorio.mjs) têm relógio comum. A superfície `Mesa_Patrocinio` tem UV próprio e permanece neutra. Não há campanha na prévia.
- **Identidade.** O grafite, o detalhe Volt, Space Grotesk e DM Mono vêm do [perfil HTIS](../../channels/hightechinseconds/README.md#volt). As anotações ajudam a seguir o que muda na própria imagem. A assinatura fica discreta na bancada e no player.
- **Voz.** Uma tomada autorizada de Chris pelo adaptador do projeto. Foram enviados os 1.945 caracteres do item `abertura`. A gravação tem 122,720 s. Inserções de silêncio em pausas naturais somam 22,667 s, incluindo a entrada. A cauda sonora completa os 147 s. A velocidade e a ordem das palavras permanecem originais.
- **Consumo.** O cabeçalho da tomada não trouxe o débito. O [extrato](consumo.json) retornou 856 créditos no intervalo de dois segundos em torno do registro, frente à estimativa de 1.945. É um total agregado, sujeito a eventual uso simultâneo. A prévia usou só a primeira tomada do [plano](audio.json). As outras quatro foram gravadas depois da aprovação e constam no [registro do filme](filme.md#som). Nenhum reprocessamento pago.
- **Som.** [Mixagem original](mixar.py) com voz, sala, trilha, mecanismos e efeitos separados a 48 kHz. O motivo de quatro notas volta na óptica. Cliques acompanham as fichas e a camada musical recua antes de *Zero*. Os sons da máquina são de desenho sonoro. A [legenda](assistir.mjs) deriva dos tempos da voz e das pausas da edição.

## Reprodução local

A fonte editável, o kit Volt e a tomada original são privados. Os comandos abaixo usam somente arquivos locais. A reconstrução da malha é opcional se o GLB e o registro já estiverem presentes. Mantenha o cache original até validar a nova gravação.

```sh
# Caso a malha mude, a partir da raiz do projeto
blender --background --factory-startup --offline-mode --disable-autoexec --python-exit-code 1 --python episodes/027-quantum/modelar.py
node channels/hightechinseconds/kit.mjs --conferir
node episodes/027-quantum/render.mjs --validar

# Requer a tomada já guardada e os pacotes no cache do uv
uv run --offline --no-project --python 3.12 --with numpy==2.5.5 --with scipy==1.18.1 python -B episodes/027-quantum/mixar.py
node episodes/027-quantum/render.mjs --prova 4.8,28.1,33.9,71.6,97.3,109,122.6,128.5,143.7 960
node episodes/027-quantum/render.mjs --previa
node episodes/027-quantum/assistir.mjs --previa
uv run --offline --no-project --python 3.12 --with numpy==2.5.5 --with scipy==1.18.1 python -B episodes/027-quantum/conferir.py

# Opcional para acesso pelo endereço local do player
node episodes/027-quantum/assistir.mjs --previa --servir
```

O [renderizador da prévia](render.mjs) usa o [Pulso](../../channels/hightechinseconds/motion/render.mjs), compõe em pasta temporária e substitui a prévia depois da validação. O modo `--planos` aceita `--planos todos 512 pasta-existente` para conferir início, meio e fim de cada plano. A codificação do YouTube horizontal é independente dos limites dos curtos.

## Verificação

Em 20/12/2026, a prévia fechou em 147 s. A estimativa de leitura para as mesmas 11 cenas era de 158 s. Os resultados seguintes correspondem à revisão dos três primeiros capítulos.

| Etapa | Resultado |
|---|---|
| Ambiente | Apple M4, macOS 27.2.1, Blender 5.3.1, Three.js r187, Chromium 151.0.7922.34 com Metal, Node.js 26.15.0 e FFmpeg 9.1. |
| Montagem | Mixagem local em 6,52 s com a tomada guardada. Render e codificação em 460,29 s, sem reaproveitar quadros. A medição começa depois da inicialização do navegador e termina ao fechar o FFmpeg, antes da validação. Parte da suíte de testes rodou ao mesmo tempo. |
| Vídeo | 44 planos, 4.410 quadros a 30 fps, 1.920 × 1.080, H.264, YUV 4:2:0, BT.709, início rápido e 146,91 MiB. O [validador](../../engine/renderer/vertical.ts) conferiu o arquivo temporário antes da substituição. |
| Som | AAC estéreo, 48 kHz, alvo de 256 kb/s. Medição de −15,60 LUFS integrados e pico real de −2,68 dBTP. Na soma em mono, a correlação entre o WAV e a faixa decodificada ficou em 0,99998. Também conferimos a diferença entre os canais. |
| Enquadramento | Início, meio e fim de cada plano em 512 × 288, somando 132 amostras. Detalhes revistos em 18 amostras de 1.920 × 1.080. |
| Legendas | 60 entradas em inglês, sem sobreposição temporal e com as mesmas 345 palavras da locução. A [sala](sala.html) posiciona as legendas para manter visíveis as letras do painel, as barras e o eixo de energia. O SRT externo contém apenas tempos e texto. |

A [auditoria do MP4](conferir.py) decodificou todos os quadros e examinou detalhes em cópias reduzidas a 960 × 540. Aos 16 s as luzes estavam em x = 244 e 404. Aos 33,93 s, em 265 e 552. A segunda luz passou de B para C. Aos 71,6 s as barras mediam 255 e 262 px, proporção compatível com as 493 e 507 ocorrências do exemplo. Aos 97,33 s os quatro átomos estavam em 167, 377, 582 e 782 px.

O player foi testado no Chromium por HTTP e também por arquivo local. Conferimos os oito atalhos, o acesso direto por tempo, a ativação das legendas, a pausa, o fim do vídeo e a reabertura. Não houve rolagem lateral nas larguras de 320, 390, 800, 1.150, 1.280 e 1.440 px. A rota de mídia do ThreeDim Studio reconheceu a duração e as dimensões. O Studio e o player responderam a pedidos parciais do MP4 com HTTP 206. O HTML e o SRT servidos corresponderam aos arquivos locais.

Em uma reprodução contínua no Chromium a partir do player local, com janela de 1.440 × 900 e legendas ativas, o navegador reportou os 4.410 quadros sem perda. As 60 legendas foram ativadas ao longo dos 147 s. Não houve pausa, espera após o primeiro segundo ou erro de reprodução. Também conferimos visualmente o centro dos 44 planos do MP4 sem legendas e uma amostra por legenda com o CC ativo.

Os 129 testes de `make check` passaram depois do render. Na primeira execução, o teste do giroscópio ultrapassou o limite de cinco segundos para clicar em um botão durante a renderização. Não alteramos o teste nem o limite. A escuta por trechos cobriu todo o áudio do MP4 em mono após o ajuste dos mecanismos. A escuta em fones, o teste em aparelho físico e a decisão de direção com o criador ficaram pendentes nesse ensaio. O criador aprovou a direção antes da continuação.
