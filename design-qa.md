# Revisão visual e funcional — Avila Ops

**final result: passed**

## Referências e comparação

Referências: capturas fornecidas pelo usuário da home Stripe e do menu aberto. A solicitação é uma adaptação para a Avila Ops, com conteúdo e identidade próprios.

A comparação da home considera a área de conteúdo da referência de 751 × 852 pixels, descontada a barra do navegador, e `reports/design/home-reference-751.png` no mesmo tamanho. Também foram abertos a referência e o resultado na mesma sessão de revisão. Menu: referência fornecida e `reports/design/menu-768.png`. Artigo e contato: `article-390.png`, `article-1440.png` e `contact-390.png`.

## Superfícies verificadas

- **Tipografia:** Manrope nos títulos e DM Sans no texto, servidas localmente. Hierarquia, quebras, espaçamento e leitura conferidos em 390, 768 e 1440 pixels. A escolha de famílias próprias é intencional; não é uma reprodução da fonte proprietária da referência.
- **Layout:** degradê diagonal, espaço em branco, linhas discretas, CTAs e menu amplo seguem a direção visual solicitada. Marca, títulos e faixa de produtos são Avila Ops. Não foram reutilizados clientes ou logos da Stripe.
- **Cores:** azul escuro para texto, violeta nas ações e degradê azul/lilás/rosa/laranja. Estados de foco e botão estão visíveis. O degradê estático é uma adaptação, não uma cópia da animação original.
- **Imagens:** logo e imagens do acervo real. As referências AVIF ausentes foram removidas na migração; o navegador recebe arquivos existentes. A auditoria dos arquivos gerados é registrada separadamente em `reports/migration-validation.json`.
- **Conteúdo:** textos migrados e metadados preservados; três páginas novas recuperam links editoriais/produto. Uma refatoração não equivale a uma revisão factual de todo o acervo. FAQ visível da home corresponde aos dados estruturados preservados.

## Correções encerradas

- Overflow horizontal e coluna de texto comprimida na página original.
- Seleção de imagens responsivas que não existiam no snapshot.
- Extração incompleta de índices legados, que capturava apenas o primeiro card.
- Links de e-mail e telefone alterados durante a normalização de URLs.
- Cópia dos sete prompts de IA e seus destinos de navegação por fragmento, identificados em revisão independente e conferidos novamente no build.

## Validação funcional

`scripts/check-design.py` passou em 24 combinações de página e largura: sem overflow ou imagens quebradas nas páginas examinadas. Foram testados abertura do menu, Escape, retorno do foco, navegação para CRM, busca com e sem resultados, paginação de resultados, formulário de briefing e cópia real para a área de transferência. A abertura do WhatsApp foi interceptada localmente; nenhuma mensagem foi enviada.

`npm run check` terminou sem erros, avisos ou sugestões. `npm run build` gerou o site estático. O resultado permanece em prévia local; não foi publicado no servidor de produção.

## Refatoração estrutural — verificação adicional

A extração da home em nove seções, de SEO e rodapé, dos dados compartilhados e dos módulos CSS passou em seis testes unitários, tipos sem diagnósticos, build e auditoria das 508 páginas e 818 imagens. Os 24 casos funcionais foram executados novamente.

Dez capturas foram regeneradas e comparadas pixel a pixel com o baseline, todas idênticas. A ferramenta exige capturas posteriores ao baseline para impedir comparações com arquivos antigos. Evidência: `reports/refactor-visual-comparison.json`. Revisão independente não identificou regressões importantes.

## Melhorias de leitura e biblioteca

Sumário móvel expansível, cabeçalho disponível durante a rolagem, progresso do artigo e retorno ao início foram conferidos em celular e desktop. O alinhamento dos links considera o cabeçalho para manter os títulos visíveis. O menu foi testado com clique real no cabeçalho após rolar, com navegação de foco e Escape preservando a posição.

A biblioteca foi conferida com links compartilhados, recarregamento, histórico voltar/avançar, contagem por tema, limpeza de filtros, paginação e pesquisa com múltiplas palavras. Não houve erros de execução no navegador. Os 24 casos de regressão também passaram contra os arquivos do build. Capturas: `reading-toc-390.png`, `reading-progress-1440.png` e `library-shared-search-760.png`, em `reports/design/`.

## Limites da inspeção visual atual

As capturas cobrem páginas representativas, e não uma inspeção visual individual de centenas de páginas. A auditoria de todas as rotas, metadados, imagens e links internos é automatizada. Não foi feita medição de Core Web Vitals em produção nem revisão editorial factual integral.
