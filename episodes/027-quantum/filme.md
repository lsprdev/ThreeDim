# O agente, a mensagem e o qubit · filme horizontal

**High Tech In Seconds · 027 · 20/12/2026 · 9min09s · inglês americano · 16:9**

[Assistir com capítulos e CC](http://127.0.0.1:4327/) · [Vídeo no Studio](http://127.0.0.1:4317/media/027-quantum/reel) · [Texto para o YouTube](publicacao.md)

[Prévia aprovada](previa.md) · [Roteiro](roteiro.md) · [Apuração](fontes.md) · [Revisão](revisao.md) · [Consumo](consumo.json)

Em 20/12/2026 o criador aprovou a direção da abertura A, a passagem pela AWS e a revelação da máquina a 1min47s. O filme segue em 16:9. O último segundo de escurecimento da prévia dá lugar ao resfriamento do chip. O programa que abre a história termina na mesma bancada.

A pasta local `exports/027-quantum/` contém um único vídeo, `reel.mp4`. Abra `assistir.html` na mesma pasta para rever os capítulos sem servidor. O botão **CC** ativa o inglês. A sala permite baixar o MP4 e a legenda `reel.srt`. A capa `capa.jpg` usa um quadro do laboratório a 108,94 s. A imagem `previa.jpg` reúne seis momentos do filme. A publicação e o agendamento continuam a cargo do criador.

<a id="capitulos"></a>
## Capítulos e decisões de montagem

Os botões da sala apontam para os quadros de corte. Os tempos da descrição e da ficha usam os segundos inteiros já transcorridos. O número de cada quadro parte de zero. As 37 cenas ocupam 16.414 quadros em 166 planos. O convite do canal ocupa outros 66 quadros.

| Início no player | Cenas | Primeiro quadro | Planos | O que observar |
|---|---|---:|---:|---|
| [0:00](http://127.0.0.1:4327/#t=0) | [01–04](roteiro.md#cap-01) | 0 | 15 | Um exemplo didático de quatro pontos reproduz a confusão de rótulos descrita pela equipe da Pasqal. |
| [0:49](http://127.0.0.1:4327/#t=49.766667) | [05–07](roteiro.md#cap-02) | 1.493 | 12 | A tela do tutorial da AWS mostra mil execuções no simulador local. O envio ao equipamento é outra etapa. |
| [1:29](http://127.0.0.1:4327/#t=89.266667) | [08–11](roteiro.md#cap-03) | 2.678 | 17 | A câmera passa dos átomos presos por luz para outro projeto de máquina, com circuitos supercondutores. |
| [2:25](http://127.0.0.1:4327/#t=145.966667) | [12–15](roteiro.md#cap-04) | 4.379 | 19 | O cabo leva o sinal e pode conduzir calor. As placas revelam a função do refrigerador. |
| [3:27](http://127.0.0.1:4327/#t=207.366667) | [16–20](roteiro.md#cap-05) | 6.221 | 25 | Há 95 quadros para o espectador fazer uma previsão. As setas mostram como as amplitudes se somam ou se cancelam. |
| [4:46](http://127.0.0.1:4327/#t=286.333334) | [21–24](roteiro.md#cap-06) | 8.590 | 17 | As quatro voltas acompanham a orientação orbital. A comparação separa a medição do cálculo híbrido. |
| [5:51](http://127.0.0.1:4327/#t=351.466667) | [25–27](roteiro.md#cap-07) | 10.544 | 12 | A bancada volta para distinguir um erro de interpretação de uma falha física. O exemplo do Willow é um teste de memória. |
| [6:28](http://127.0.0.1:4327/#t=388.933334) | [28–32](roteiro.md#cap-08) | 11.668 | 23 | O laudo fictício precisa de sigilo. O aparelho também precisa conferir a origem e a integridade da atualização. |
| [7:42](http://127.0.0.1:4327/#t=462.966667) | [33–37](roteiro.md#cap-09) | 13.889 | 26 | A tela separa os padrões do NIST por função. O exemplo do iMessage tem cronologia própria. Voltam o teste e o aviso do laboratório. |
| [9:07](http://127.0.0.1:4327/#t=547.133334) | Convite | 16.414 | — | A [rotação](../../channels/hightechinseconds/motion/rotacao.json) escolheu `seconds`. O [relógio](convite.mjs) e a tipografia ocupam a tela horizontal. |

## Modelos e referências de produção

A primeira coleção de [modelos](modelos.json) inclui o GLB do telefone do episódio 026. A [segunda coleção](maquetes.json) usa as mesmas unidades e conserva as posições das cinco placas. Ambas se originam no Blender. A ThreeDim Library tinha aparelhos como um telefone e um notebook lacrado. Para manter as proporções da abertura, o filme reutiliza o telefone, o notebook aberto, o leitor e os instrumentos já em cena.

O [ferramental das malhas](oficina.py) é comum ao [laboratório](modelar.py) e aos [novos conjuntos](maquetes.py). As fontes editáveis ficam em `local/027-quantum/laboratorio.blend` e `local/027-quantum/maquetes.blend`. As distâncias e os movimentos dos esquemas estão ampliados. As superfícies de patrocínio continuam neutras.

Além da [apuração por cena](fontes.md), a disposição dos cloros no anel se orienta pela [figura da American Mathematical Society](https://mathvoices.ams.org/mathmedia/tonys-take-march-april-2026/) consultada em 20/12/2026. Entre os dois carbonos ligados ao cloro ficam cinco carbonos de um lado e seis do outro. O marcador lateral acompanha a orientação orbital. Nenhum elétron percorre a circunferência. A imagem e os mapas são esquemas originais, sem amostras de microscopia incorporadas.

<a id="som"></a>
## Voz e desenho de som

A [leitura aprovada](leitura.json) tem 1.217 palavras em 37 cenas. O [plano de voz](audio.json) divide o inglês americano de Chris em cinco tomadas. Foram preservadas a ordem das palavras e a velocidade original. O [mapa de sincronização](sincronia.json) indica as pausas e os pontos usados para ajustar o movimento às falas. A segunda tomada começa no quadro 4.379. A [mixagem da abertura](mixar.py) é a mesma da prévia, com um desvanecimento de 20 ms no ponto de junção. A [continuação](audiofinal.py) separa voz, ambiente, música, mecanismos e efeitos. A música recua antes da previsão e da resposta final.

| Tomada | Cenas | Estimativa em créditos | Consumo em créditos |
|---|---|---:|---:|
| Abertura reutilizada | 01–11 | 1.945 | 856 |
| Refrigerador | 12–15 | 804 | 354 |
| Interferência | 16–20 | 995 | 438 |
| Molécula e correção de erros | 21–27 | 1.396 | 614 |
| Privacidade | 28–37 | 2.122 | 934 |
| Total | 01–37 | 7.262 | 3.196 |

O [registro de consumo](consumo.json) associa os intervalos às variações registradas no histórico do serviço. A continuação consumiu 2.340 créditos dos 5.317 estimados. Não houve nova cobrança pela abertura ou pelo [convite de Liam](../018-htis-finais/edicao.json), nem reprocessamento pago. Os números estão em créditos da conta. Não há estimativa monetária na edição.

## Reprodução e reconstrução local

Abra o HTML junto ao MP4 ou inicie a sala na raiz do ThreeDim com o kit Volt disponível.

```sh
node episodes/027-quantum/assistir.mjs --filme --servir
```

Para reconstruir, mantenha os MP3 e alinhamentos originais em `episodes/027-quantum/tomada/`, o kit do canal, os dois GLBs do episódio, o telefone do 026 e a exportação `exports/018-htis-finais/03-segundos.mp4`. Os comandos usam o ambiente local e os pacotes guardados pelo uv. A [montagem](finalizar.mjs) substitui a entrega local após verificar o novo vídeo. Os comandos abaixo não chamam o serviço de voz.

```sh
ep=episodes/027-quantum
python_episodio_quantico() {
  uv run --offline --no-project --python 3.12 --with numpy==2.5.5 --with scipy==1.18.1 python -B "$@"
}
node "$ep/render.mjs" --validar
python_episodio_quantico "$ep/mixar.py"
python_episodio_quantico "$ep/sincronizar.py"
node "$ep/producao.mjs" --validar

# Se não houver vídeo anterior, criar a abertura a partir dos originais.
if [ ! -f exports/027-quantum/reel.mp4 ] && [ ! -f .cache/threedim/027-quantum/preview.mp4 ]
then
  node "$ep/render.mjs" --previa
fi
node "$ep/assistir.mjs" --legendas
node "$ep/producao.mjs" --abertura
python_episodio_quantico "$ep/audiofinal.py"
node "$ep/producao.mjs" --render 4,5,6,7,8,9
node "$ep/producao.mjs" --assinatura seconds
node "$ep/finalizar.mjs"
node "$ep/assistir.mjs" --filme
node "$ep/artefinal.mjs"
python_episodio_quantico "$ep/auditar.py" --pistas
make check
```

O modo `--abertura` prioriza a prévia, depois o MP4 entregue. Se o material de abertura mudar, gere outra prévia e confira os [planos da abertura](previa.md#reprodução-local) antes de remontar. A seleção `seconds` reproduz a rotação já registrada para este episódio. Para rever início, meio e fim dos novos planos, passe `--painel 4,5,6,7,8,9 576` e uma pasta temporária como último argumento ao [renderizador](producao.mjs). Após descartar os intermediários, mantenha o recibo `.cache/threedim/027-quantum/final.json` e use `auditar.py` sem `--pistas`.

<a id="verificacao"></a>
## Verificação de 20/12/2026

A produção usou Apple M4, macOS 27.2.1, Blender 5.3.1, Three.js r187, Chromium 151.0.7922.34 com Metal para o 3D, Node.js 26.15.0 e FFmpeg 9.1. As medições do render incluem a geração de quadros e a codificação depois de iniciar o navegador. Houve sobreposição parcial dos capítulos 7 e 8.

| Etapa | Resultado observado |
|---|---|
| Imagem | O corte conserva os primeiros 4.379 quadros da prévia aprovada e substitui os 31 quadros da saída temporária. Os capítulos 4 a 9 foram renderizados sem cache de vídeo em 158,41, 188,18, 181,94, 169,62, 300,88 e 298,61 s, respectivamente. A assinatura escolhida levou 4,18 s. |
| Som | As tomadas estavam em disco. A mixagem das quatro novas partes levou 39,15 s. A montagem por cópia do H.264 com nova codificação de áudio levou 5,15 s antes da verificação. |
| Arquivo | 465.409.003 bytes, H.264, 1.920 × 1.080, YUV 4:2:0, BT.709, 30 fps e início rápido. O vídeo e o AAC estéreo a 48 kHz têm 549,333333 s. O alvo de codificação de áudio foi 256 kb/s. O resultado mediu −15,59 LUFS integrados e −2,38 dBTP de pico real. |
| Integridade | O [finalizador](finalizar.mjs) comparou tempos e hashes dos 16.480 pacotes de vídeo com as oito partes da montagem. A [auditoria](auditar.py) decodificou a sequência inteira, examinou as transições e conferiu os marcadores do experimento e das quatro voltas. Os quatro quadros escuros antes do convite fazem parte da transição. |
| Enquadramento | Abertura com 132 amostras. Outros 366 quadros de inspeção cobriram início, meio e fim dos 122 novos planos. As três opções de convite foram revistas em nove momentos cada. |
| Legenda | 228 entradas em inglês, com até duas linhas de 37 caracteres e sem sobreposição de tempos. A comparação com o texto original considera a grafia PQ3 e o convite. O último tempo termina em 00:09:09,333. |
| Reprodução | O Studio mostrou o cartão em 16:9 e reproduziu trechos dos nove capítulos até o encerramento. Os dois servidores responderam com HTTP 206 a pedidos parciais do MP4. Os nove botões, o acesso por tempo e o CC funcionaram por HTTP e via arquivo local. As larguras de 320, 390, 800, 1.080, 1.150, 1.280 e 1.440 px não tiveram rolagem horizontal. |

O primeiro teste de som usou correlação acima de 0,90 para a diferença entre os canais e parou em 0,89089 na abertura. A faixa lateral tem nível baixo e esse critério não separava o efeito da compressão AAC de um erro de edição. A verificação seguinte reproduziu a codificação a partir das seis fontes preservadas. O SHA-256 do fluxo AAC resultou idêntico ao do MP4. Em cada uma das cinco mixagens, a correlação com a faixa decodificada ficou acima de 0,9998 nos canais individuais e 0,9999 em mono. A conferência por escuta cobriu o filme inteiro em trechos mono.

Uma captura por legenda no Chromium permitiu rever as 228 posições. Depois da primeira inspeção, foram reposicionadas legendas na comparação das imagens da molécula, na explicação das chaves e na volta aos pontos. As [posições](sala.html) valem para a sala local. O SRT contém apenas texto e tempos. O aplicativo de destino controla a posição na publicação.

Na reprodução contínua, a sala local no Chromium em janela de 1.440 × 900 chegou a 549,333333 s. O navegador reportou 16.480 quadros, zero perdas, nove capítulos e todas as 228 legendas ativas nos respectivos momentos. Não houve interrupção, erro ou espera depois do primeiro segundo. O teste contínuo rodou com o som mudo, separado da escuta por trechos. O ajuste de posição de legendas foi conferido com novas capturas e a sala foi testada novamente por HTTP e offline.

A suíte `make check` passou nos 130 testes. O [teste da linha do tempo](../../channels/hightechinseconds/motion/finalizar.test.mjs) cobre a continuidade dos planos, as cinco tomadas, a previsão e o convite. Os 42 endereços da apuração são distintos. As onze referências da [descrição](publicacao.md) estão no mapa. Ainda faltam escuta em fones e teste em aparelho físico. Não houve envio ao YouTube.
