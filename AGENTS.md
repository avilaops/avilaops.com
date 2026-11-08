# Padrão da marca

- Escreva **Avila**, sem acento, em toda referência à marca, aos produtos e ao nome da empresa. Preserve os demais acentos do português.
- Apresente as aplicações somente como **Mail, CRM, ERP, E-Commerce, CMS e TMS**, sem prefixar seus nomes com a marca. O produto da rota `/lojas/` se chama **E-Commerce**.
- Não use travessões nos textos. Prefira vírgula, ponto ou dois-pontos conforme a frase.
- A identidade visual usa as cores do símbolo: azul `#0054FE`, vermelho `#F82926` e amarelo `#FDC401`. Use os tokens CSS da marca para botões e destaques.
- Aplique o padrão também a títulos, descrições, legendas, textos alternativos, créditos, dados estruturados e configurações.
- Preserve os caminhos e URLs existentes ao alterar nomes de apresentação.
- `npm run check:brand` verifica esse padrão e também roda antes de `check` e `build`. Importações de snapshots antigos devem passar por `normalizeBrandText` em `scripts/lib/brand.mjs`.
