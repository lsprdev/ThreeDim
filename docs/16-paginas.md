# 16 · Páginas, enredos e capítulos

[Abrir Páginas no Studio](http://127.0.0.1:4317/paginas) · [Índice](README.md) · [Skill ThreeDim Reels](../.agents/skills/threedim-reels/SKILL.md)

Uma **página** representa uma identidade editorial. O gênero é uma característica da página. Cada **enredo** reúne a história, seu elenco e o acervo próprio. Um **capítulo** guarda as falas, as ações, a descrição do post e a duração prevista. O vídeo e o rascunho 3D entram em Projetos quando começa a produção daquele capítulo.

## No Studio

Abra **Páginas** na barra superior. Se houver várias páginas ou enredos, os seletores aparecem ao lado do nome. Escolha um capítulo ou procure por número, título, personagem, local ou trecho do texto. A busca ignora acentos. No celular, use **Índice**. O endereço do leitor inclui página, enredo, capítulo e aba.

- **Roteiro** separa a fala inicial, as demais falas e as rubricas. Os nomes abrem fichas do elenco e as referências ao final abrem o acervo. O botão **Copiar** prepara a descrição para uso manual.
- **Elenco** indica os capítulos listados no campo de elenco do roteiro, incluindo participações por áudio, mensagem, foto ou vídeo. Confira o tipo de atuação antes de modelar.
- **Acervo** reúne fichas de cenários e objetos. Os números levam aos capítulos de referência. Uma ficha sem modelo aparece como “A modelar”. Use um identificador de GLB da Biblioteca para ligar a ficha ao modelo. Guarde o mesmo ID enquanto durar a continuidade visual. Para estados diferentes de um objeto, descreva o que muda em cada cena.

## Arquivos privados

Os dados ficam em `local/paginas/<pagina>/`, fora do Git. Inclua essa pasta nos seus backups pessoais. Os perfis de produção em `channels/` continuam atendendo ao planejador de Reels. Os projetos anteriores preservam seus identificadores e saídas.

| Caminho a partir da página | Uso |
|---|---|
| `pagina.json` | Nome exibido, gênero e identificador editorial. O nome pode mudar sem alterar o ID da pasta. |
| `<enredo>/roteiro.json` | Título e capítulos numerados em sequência. O importador inclui o SHA-256 do PDF original. |
| `<enredo>/capa.png` | Miniatura da capa. |
| `<enredo>/continuidade.json` | Fichas opcionais e vínculos com projetos existentes. Mantenha as decisões de direção separadas do texto importado. |

O [contrato de leitura](../studio/series.ts) aceita uma lista `assets` com `kind` (`personagem`, `cenario` ou `objeto`), `name`, `note` e, quando aplicáveis, `chapters` e `model`. Para personagens, use o nome do roteiro. As aparições vêm do elenco de cada capítulo. Para objetos e cenários, indique uma lista de números de capítulo. Em `projects`, associe o número do capítulo ao ID do projeto 3D já criado. O Studio é um leitor dessas fichas. O cadastro e as alterações são feitos nos arquivos locais.

## Adicionar uma novela do mesmo formato

Execute na raiz. Escolha IDs estáveis e exclusivos, com letras minúsculas, números e hífens. Para a segunda novela, preserve o ID da página e mude o ID do enredo.

```sh
uv run --no-project --with pymupdf python studio/novela.py "roteiro.pdf" minha-pagina 01-historia --nome "Minha página" --genero Drama
```

O [importador](../studio/novela.py) lê localmente o modelo de PDF com capa, índice, um capítulo por página e marcação tipográfica de personagens, falas e rubricas. Confere número, duração, ordem, post e soma declarada. Não envia o PDF a um serviço de transcrição. Outros layouts podem precisar de adaptação. Um enredo existente não é sobrescrito. Nenhuma conta de rede social é criada.

## Da leitura à produção

Feche o visual e as vozes do núcleo inicial antes de animar os capítulos em lote. Registre roupa, estado dos objetos e posição de câmera que precisa ser repetida. A abertura e o encerramento seguem a dramaturgia. Use a fala de um personagem para iniciar a ação e preserve revelações futuras. Ao planejar patrocínio, reserve uma superfície neutra fora dos elementos que funcionam como pista. Consulte [patrocínio em cena](15-ar-condicionado.md).

O [teste de navegação](../studio/series.test.ts) usa dois perfis e dois enredos por perfil em uma pasta temporária. Verifica isolamento, busca, fichas, troca de capítulo e navegação em 320 px. A produção audiovisual continua usando um adaptador por episódio.
