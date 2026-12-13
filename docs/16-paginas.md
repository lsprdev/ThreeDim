# 16 · Páginas, enredos e capítulos

[Abrir Páginas no Studio](http://127.0.0.1:4317/paginas) · [Índice](README.md) · [Skill ThreeDim Reels](../.agents/skills/threedim-reels/SKILL.md)

Uma **página** representa uma identidade editorial. O gênero é uma característica da página. Cada **enredo** reúne a história, seu elenco e o acervo próprio. Um **capítulo** guarda as falas, as ações, a descrição do post e a duração prevista. O vídeo e o rascunho 3D entram em Projetos quando começa a produção daquele capítulo.

## No Studio

Abra **Páginas** na barra superior. Se houver várias páginas ou enredos, os seletores aparecem ao lado do nome. Escolha um capítulo ou procure por número, título, personagem, local ou trecho do texto. A busca ignora acentos. No celular, use **Índice**. O endereço do leitor inclui página, enredo, capítulo e aba.

- **Roteiro** separa a fala inicial, as demais falas e as rubricas. Os nomes abrem fichas do elenco e as referências ao final abrem o acervo. O botão **Copiar** prepara a descrição para uso manual.
- **Assistir ao capítulo** e **Abertura** reproduzem os vídeos no leitor quando o projeto correspondente tem um Reel. Feche o player para voltar à mesma posição no roteiro. **Abrir cena 3D** leva ao rascunho do projeto. Esse estudo de enquadramento pode mostrar apenas uma das cenas do vídeo.
- **Elenco** indica os capítulos listados no campo de elenco do roteiro, incluindo participações por áudio, mensagem, foto ou vídeo. Confira o tipo de atuação antes de modelar.
- **Acervo** reúne fichas de cenários e objetos. Os números levam aos capítulos de referência. Uma ficha sem modelo aparece como “A modelar”. Use um identificador de GLB da Biblioteca para ligar a ficha ao modelo. Guarde o mesmo ID enquanto durar a continuidade visual. Para estados diferentes de um objeto, descreva o que muda em cada cena.
- **Universo** reúne os lugares, as mídias, os núcleos e os moradores compartilhados pela página. Cada ficha mostra o papel em cada enredo e permite voltar ao capítulo correspondente. As sugestões ficam em **Ideias para outras histórias**, separadas das aparições confirmadas.

## Arquivos privados

Os dados ficam em `local/paginas/<pagina>/`, fora do Git. Inclua essa pasta nos seus backups pessoais. Os perfis de produção em `channels/` continuam atendendo ao planejador de Reels. Os projetos anteriores preservam seus identificadores e saídas.

| Caminho a partir da página | Uso |
|---|---|
| `pagina.json` | Nome exibido, gênero e identificador editorial. O nome pode mudar sem alterar o ID da pasta. |
| `universo.json` | Fichas compartilhadas pela página. A aba Universo aparece quando esse arquivo está presente. |
| `<enredo>/roteiro.json` | Título e capítulos numerados em sequência. O importador inclui o SHA-256 do PDF original. |
| `<enredo>/capa.png` | Miniatura da capa. |
| `<enredo>/continuidade.json` | Fichas opcionais e vínculos com projetos existentes. Mantenha as decisões de direção separadas do texto importado. |

O [contrato de leitura](../studio/series.ts) aceita uma lista `assets` com `kind` (`personagem`, `cenario` ou `objeto`), `name`, `note` e, quando aplicáveis, `chapters` e `model`. Para personagens, use o nome do roteiro. As aparições vêm do elenco de cada capítulo. Para objetos e cenários, indique uma lista de números de capítulo. Em `projects`, associe o número do capítulo ao ID do projeto 3D já criado. O Studio é um leitor dessas fichas. O cadastro e as alterações são feitos nos arquivos locais.

### Vincular a abertura e os capítulos

Em `continuidade.json`, use `opening` para o projeto da abertura e `projects` para os capítulos produzidos. A abertura é compartilhada por todo o enredo. Cada vídeo é lido de `exports/<id>/reel.mp4`. Recarregue a página depois de vincular ou exportar um vídeo.

```json
{
  "opening": "101-privado-vila-abertura",
  "projects": {
    "1": "102-privado-vila-01",
    "2": "103-privado-vila-02"
  }
}
```

Para produções privadas, siga a convenção `episodes/<numero>-privado-<id>/`. O Git ignora esses diretórios. Inclua os arquivos de cada episódio, os MP4 e todo o conteúdo de `local/` no backup pessoal com o Studio fechado. A biblioteca e os rascunhos editáveis ficam em `local/estudio.sqlite`.

## De figurante a protagonista

Escolha um ID estável por ficha de `universo.json`. Se alguém aparece sem crédito, informe os capítulos em `chapters`. Quando entrar no elenco de outro enredo, use `castAs` com o nome naquele roteiro. O Studio calcula as aparições, inclusive por telefone ou imagem. O exemplo supõe duas novelas já importadas na mesma página.

```json
{
  "title": "Vila da Estação",
  "ideas": ["Quem deixou a carta na bilheteria?"],
  "entries": [
    {
      "id": "doroteia",
      "kind": "morador",
      "name": "Doroteia",
      "note": "Usa um lenço estampado.",
      "appearances": [
        { "story": "01", "role": "Figurante na janela", "chapters": [1] },
        { "story": "02", "role": "Protagonista", "castAs": "Dora" }
      ]
    }
  ]
}
```

Use `lugar`, `midia` ou `nucleo` com capítulos explícitos para os demais tipos de ficha. A propriedade opcional `model` aponta para um GLB da Biblioteca. O elenco usa o modelo do morador se houver vínculo por `castAs` e o enredo não definir uma versão própria. Personagens com o mesmo nome permanecem independentes até terem vínculo explícito. Um vínculo inválido deixa a aba com um aviso e mantém os roteiros acessíveis.

Ao reutilizar um lugar, confira a planta, os acessos, a decoração e a época da cena. Em um retorno de personagem, registre o que ele já viu e o que sabe naquele momento. Isso evita antecipar revelações quando as histórias acontecem em paralelo.

## Adicionar uma novela do mesmo formato

Execute na raiz. Escolha IDs estáveis e exclusivos, com letras minúsculas, números e hífens. Para a segunda novela, preserve o ID da página e mude o ID do enredo.

```sh
uv run --no-project --with pymupdf python studio/novela.py "roteiro.pdf" minha-pagina 01-historia --nome "Minha página" --genero Drama
```

O [importador](../studio/novela.py) lê localmente o modelo de PDF com capa, índice, um capítulo por página e marcação tipográfica de personagens, falas e rubricas. Confere número, duração, ordem, post e soma declarada. Não envia o PDF a um serviço de transcrição. Outros layouts podem precisar de adaptação. Um enredo existente não é sobrescrito. Nenhuma conta de rede social é criada.

## Da leitura à produção

Feche o visual e as vozes do núcleo inicial antes de animar os capítulos em lote. Registre roupa, estado dos objetos e posição de câmera que precisa ser repetida. A abertura e o encerramento seguem a dramaturgia. Use a fala de um personagem para iniciar a ação e preserve revelações futuras. Ao planejar patrocínio, reserve uma superfície neutra fora dos elementos que funcionam como pista. Consulte [patrocínio em cena](15-ar-condicionado.md).

O [teste de navegação](../studio/series.test.ts) usa dois perfis e dois enredos por perfil em uma pasta temporária. Verifica isolamento, busca, fichas, troca de capítulo e navegação em 320 px. Também percorre a passagem de figurante a protagonista, confere o link do modelo e simula vínculos inválidos. O catálogo simulado verifica a escolha da mídia, a ausência de Reel e a liberação do vídeo ao fechar o player. Confira também a reprodução e a busca no tempo com os MP4 reais. A produção audiovisual continua usando um adaptador por episódio.
