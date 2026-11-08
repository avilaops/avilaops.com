# Versão inglesa completa

Pedido: desenvolver em inglês todas as páginas, preservando a versão portuguesa e a faixa contínua nas duas homepages.

## Base e escopo

Há 509 páginas de origem: 373 artigos, 87 índices/listagens, 46 landing pages e três páginas legais. A apresentação inglesa e a página inglesa de marca já existem. A origem soma 318.148 palavras declaradas; os índices repetem títulos e resumos dos artigos.

Usar inglês dos Estados Unidos, marca Avila sem acento, nomes Mail, CRM, ERP, E-Commerce, CMS, TMS, EngOps, ArxisBIM e n8n. Não usar travessões. Não inventar preços, garantias, depoimentos, resultados ou direitos legais. Preservar fatos, números, empresas, endereços, autoria, imagens e datas.

## Arquitetura

- Preservar todas as URLs portuguesas. Criar equivalentes sob `/en/`, com exceções existentes para a home e `/marca/` → `/en/brand/`.
- Conteúdo editorial em MDX, com `language: en-US` e vínculo explícito à página de origem.
- Traduzir conteúdo e metadados de verdade. Não publicar cópias portuguesas com rótulo inglês.
- Gerar listagens a partir dos artigos traduzidos para manter títulos, resumos, links e paginação consistentes.
- Localizar navegação, biblioteca, briefing, leitura e SEO. Separar índices e relacionados por idioma.
- Preservar exemplos de código executável, URLs de mídia e identificadores técnicos. Traduzir prosa e textos de interface; recursos originais com texto em imagem continuam sendo recursos originais.
- Hreflang recíproco, canonical e sitemap por página. Reescrever links internos para traduções existentes.

## Execução

- [x] Publicar a faixa contínua compartilhada em português e inglês.
- [x] Preparar manifesto e glossário; traduzir os artigos em três lotes independentes.
- [x] Traduzir páginas de produto, serviço, institucionais e legais.
- [x] Implementar listagens e componentes localizados.
- [x] Integrar conteúdo, revisar cobertura, links, metadados, idiomas e builds.
- [ ] Publicar somente após a versão inglesa completa estar consistente.

As traduções em andamento ficam inicialmente em `reports/english/staged/`, fora da coleção publicada, para não alterar a produção durante a execução.
