# Ferramentas de produção

## Animação

As cinco skills vieram de [CloudAI-X/threejs-skills](https://github.com/CloudAI-X/threejs-skills/tree/main/skills), com a [licença MIT](skills/LICENSE). Estão disponíveis como arquivos de projeto para consulta direta. O material acompanha a r186. O filme usa a versão local r94 do Three.js em `../vendor`. Ao iniciar uma cena, confira a revisão do motor e use os carregadores da mesma revisão.

| Trabalho | Guia local |
|---|---|
| Articulação, transições e expressões | [Animação](skills/threejs-animation/SKILL.md) |
| Construção de malhas e instâncias | [Geometria](skills/threejs-geometry/SKILL.md) |
| Superfícies e reflexos | [Materiais](skills/threejs-materials/SKILL.md) |
| Direção de luz e sombras | [Iluminação](skills/threejs-lighting/SKILL.md) |
| Modelos GLB e glTF | [Carregamento](skills/threejs-loaders/SKILL.md) |

## Voz em português

[voz.py](voz.py) usa a CLI instalada ou a cópia em cache do npx. Lê a chave do ambiente ou do arquivo privado na raiz. Mantenha esse arquivo fora da pasta publicada do vídeo.

Execute na raiz do projeto. Os três comandos abaixo não geram áudio. O primeiro valida o pedido localmente. Os outros dois consultam a assinatura e as vozes padrão e dependem da rede e das permissões de leitura da chave.

```sh
python3 episodes/001-rockstar/producao/studio/voz.py simular episodes/001-rockstar/producao/abertura/roteiro.json
python3 episodes/001-rockstar/producao/studio/voz.py conta
python3 episodes/001-rockstar/producao/studio/voz.py vozes
```

Para gerar uma tomada, use um texto em português em TXT ou uma lista JSON de trechos com o campo `texto`. O exemplo de geração abaixo envia o roteiro à API e consome créditos. Substitua o ID da voz por um dos retornados pela consulta e escolha uma pasta nova.

```sh
python3 episodes/001-rockstar/producao/studio/voz.py gerar roteiro.txt --voz ID_DA_VOZ --saida tomadas/01
```

O modelo é o Eleven Multilingual v2. A integração pede [áudio e tempos em uma chamada](https://elevenlabs.io/docs/api-reference/text-to-speech/convert-with-timestamps) e salva `voz.mp3`, `tempos.json` e `legendas.srt`. Para ajustar os cortes à fala, use os tempos da gravação. Os tempos estimados do roteiro de entrada não controlam a duração do áudio.

O [plano Free](https://elevenlabs.io/pricing/api) tem restrições de acesso à Voice Library pela API. Consulte a [licença do plano](https://elevenlabs.io/pricing) antes de gerar o áudio de uma publicação comercial.
