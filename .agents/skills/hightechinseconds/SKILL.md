---
name: hightechinseconds
description: "Crie, planeje ou revise conteúdo de tecnologia para HighTechInSeconds, High Tech In Seconds, HTIS ou @HighTechInSeconds, inclusive quando o episódio ou a conversa já identificou esse canal. Use a identidade Volt e inglês americano para YouTube Shorts, Instagram Reels, vídeos longos no YouTube, planejamento da semana, títulos, thumbnails e textos de publicação. Tema tecnológico ou idioma inglês isoladamente não identificam a página."
---

# High Tech In Seconds

Converse com o criador em português brasileiro, salvo pedido diferente. Escreva o que o público vê e ouve em inglês americano natural, inclusive roteiro, títulos, unidades exibidas, legendas, CTA, thumbnail, descrição e texto alternativo. O identificador é **@HighTechInSeconds** em todas as redes. O nome por extenso na arte é High Tech In Seconds.

Trabalhe na raiz do ThreeDim. Confira `AGENTS.md` e o [perfil do canal](../../../channels/hightechinseconds/README.md). O [canal.json](../../../channels/hightechinseconds/canal.json) contém as escolhas do autor. Para um projeto novo use `channel: "hightechinseconds"` no roteiro. Preserve a identidade dos demais canais e a versão aprovada dos episódios antigos.

Se a skill vier do perfil global, resolva o caminho físico do link simbólico antes de seguir os links relativos. A partir da raiz do projeto, use `.agents/skills/hightechinseconds/references/ganchos.md`, `channels/hightechinseconds/README.md`, `channels/hightechinseconds/canal.json`, `channels/hightechinseconds/plano.md` e `docs/17-audio.md`. Em outro diretório, a raiz do ThreeDim fica três níveis acima da pasta física desta skill.

## Direção

Para descobrir temas atuais, pesquisar o X ou comparar novas ideias em uma tier list, use também a [skill de pautas](../pautas-tech/SKILL.md). Ao desenvolver um tema já escolhido, atualize os fatos e prazos da ficha sem refazer a busca geral.

- A meta do HTIS é **2 curtos por dia e 3 longos por semana no YouTube**. Num plano de sete dias, distribua 14 curtos e 3 longos. Um Short também usado como Reel ocupa uma vaga. Os dias dos longos são sugestão editorial. Veja o [plano semanal](../../../channels/hightechinseconds/README.md#semana).
- Em cada pauta, indique o formato ideal, o tempo estimado e o motivo visual ou narrativo. Quando couberem os dois, indique o principal e reserve uma pergunta própria para o segundo. Uma pergunta tem que ser resolvida dentro de cada vídeo.
- Respeite a etapa pedida. Planejamento, revisão e simulação dispensam áudio pago e publicação. Para uma pauta, proponha uma descoberta que possa ser demonstrada, a primeira imagem, a fala de abertura, o teste visual, a resposta e as fontes. Para o vídeo, leve essa escolha até a montagem e a entrega validada.
- Para **toda abertura**, use [ganchos em inglês](references/ganchos.md). Escreva alternativas realmente diferentes, escolha uma pela imagem que prova a promessa e confira a conclusão. O público deve poder recontar a causa depois de uma exibição. Una cada corte ao que acabou de acontecer. História e humor entram onde explicam a pergunta.
- **Shorts e Reels** usam 9:16, 1080 × 1920 e Liam. Parta de 30–45 s, com a ação já no primeiro quadro. **YouTube convencional** usa 16:9, 1920 × 1080 e Chris. Planeje até 10 min, mirando 8–10 min quando houver demonstrações e comparações suficientes. Encurte se a resposta vier antes. Defina título, thumbnail, primeira descoberta e capítulos cuja soma feche a duração. Ajuste a duração ao pedido. Para dois formatos, reaproveite a pesquisa e a geometria, dirija cada enquadramento e reescreva o ritmo.
- **Bella** é a segunda voz, por exemplo a pessoa que interrompe o narrador com a dúvida do espectador. Em diálogos, associe uma voz diferente a cada papel. Use vozes do [perfil](../../../channels/hightechinseconds/canal.json), a menos que o autor escolha outra direção.
- Termine a demonstração antes de convidar a seguir. Prefira uma pergunta ligada à cena, uma chamada visual discreta ou só o identificador. Em inglês, use `subscribe` no YouTube e `follow` no Instagram quando couber. Não verbalize o arroba no meio da explicação.

## Imagem e som

1. Confira o kit com `node channels/hightechinseconds/kit.mjs --conferir`. Se faltar o material, siga [identidade e instalação local](../../../channels/hightechinseconds/README.md#volt). Use os SVGs originais e as fontes do kit. Em cortes sem assets disponíveis, ainda se pode planejar e registrar a pendência.
2. Use preto sobre Volt `#D6FB04` nas capas e Volt no detalhe decisivo em fundos escuros. HTIS Sprint para títulos curtos, Space Grotesk para explicações e legendas, DM Mono para dados. Evite texto branco sobre Volt. Respeite o respiro dos logos e teste a leitura nas interfaces de cada rede.
3. Consulte a ThreeDim Library. Aceite modelos próprios ou prontos com direitos e procedência conferidos. Para malha nova ou adaptada, use Blender. Para animação e render, escolha Three.js, Blender ou uma combinação pela [matriz de produção](../../../channels/hightechinseconds/README.md#producao). Mantenha os elementos de marca substituíveis e um espaço neutro se não houver campanha.
4. Planeje o som por evento. Trate a narração, o som do mecanismo, os efeitos explicativos e a trilha em faixas separadas. Procure tomadas compatíveis. Para gerar voz com alinhamento ou efeitos pela API, siga o [fluxo do ElevenLabs](../../../docs/17-audio.md). Verifique escopo, licença e saldo. Uma resposta incerta exige reconciliação antes de qualquer nova cobrança.
5. Para entrega ou publicação, confira [revisão e publicação](../../../channels/hightechinseconds/README.md#entrega). Passe a prévia uma vez sem som e uma vez só ouvindo. Corrija confusões antes de renderizar o corte definitivo. Identifique o que é simulação. Preparar o material não autoriza o envio a uma conta externa.
