# Como funciona o código de barras?

[Guia do piloto](../../docs/10-codigo-de-barras.md) · [Narração](narracao.txt) · [Legendas](legendas.srt) · [Descrição](descricao.txt)

## Apuração de 13 de dezembro de 2026

| Trecho | Afirmação e evidência | Limite da cena |
|---|---|---|
| 0–10 s e 28–41 s | No varejo, o identificador do item permite consultar o preço no cadastro. A [GS1 explica o que o símbolo contém](https://support.gs1.org/support/solutions/articles/43000734158-are-the-description-and-price-of-the-item-included-in-the-barcode-) e descreve exceções, como certos produtos com medida variável e cupons. | A embalagem de um litro, a loja e a promoção de R$ 8,90 para R$ 5,90 são fictícias. A cena trata do preço no caixa. |
| 10–23 s | O [guia técnico da Omron, p. 39](https://assets.omron.eu/downloads/latest/manual/en/q284_code_reader_technical_manual_en.pdf?v=3#page=39) descreve a varredura a laser, o espelho, a detecção e o processamento. O [manual da RVSI, p. 65](https://cybarcode.com/sites/cy/files/manuals/rvsi_cimatrix/7655_technical_manual.pdf#page=65) detalha a diferença de reflexão entre barras e espaços. | É uma ilustração em câmera lenta do princípio óptico. Raios, cor do sensor, gráfico de dois níveis e abertura da carcaça são recursos didáticos. Leitores por câmera usam outro método de aquisição. |
| 23–31 s | A [introdução à leitura industrial](https://cdn.i-pulse.nl/isotron/production/products/957/introduction-to-industrial-barcode-reading-en-isotron.pdf#page=12) relaciona larguras, reflexão e sinal. A [GS1, figura 4-7](https://ref.gs1.org/guidelines/2d-in-retail/1.2.0/GS1-2DRetailPOS-Guideline-i1.2-r-2026-12-10#page=27) mostra o GTIN de exemplo 9521101530018 em EAN-13. | A etiqueta e a animação usam o mesmo padrão de 95 módulos. O identificador é de demonstração. A busca no visor é simulada. |

A validação independente com ZXing encontrou o mesmo número nos quadros 250 e 848 do MP4. Isso testa a legibilidade da imagem e a codificação. A cena não comprova medidas físicas ou certificação para impressão.
