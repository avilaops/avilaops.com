# Sitemap de imagens completo • 14/11/2026

O usuário forneceu as orientações oficiais do Google para sitemaps de imagens, índice de sitemaps e miniaturas. O sitemap publicado contém uma imagem por página; a auditoria completa encontrou 540 URLs adicionais de imagens referenciadas em HTML e metadados fora desse inventário. Elas são rastreáveis, mas podem ser informadas explicitamente ao buscador.

## Implementação

1. Permitir várias imagens por página no serializador existente. Deduplicar por página, preservar namespaces, escapar XML, validar arquivos locais e respeitar o limite de 1.000 imagens por URL.
2. Após o build do Astro, extrair as referências do HTML efetivamente produzido, usando o parser DOM já presente na árvore de dependências, declarado diretamente como dependência de desenvolvimento. Considerar img, picture/srcset, metadados de imagem e URLs de conteúdo de ImageObject. Não confundir ImageObject.url de uma página de apresentação com contentUrl do arquivo.
3. Gerar sitemap-imagens.xml a partir das páginas presentes nos três sitemaps HTML. Validar que arquivos de páginas e imagens permaneçam dentro de dist; rejeitar hosts externos, arquivos ausentes e rotas privadas. Manter os outros sitemaps, canônicas, hreflang e URLs das imagens.
4. Testar primeiro os comportamentos de várias imagens e o pipeline completo com arquivos temporários. Executar suíte completa e check de tipos. O CI Linux realiza o build completo, evitando repetir a falta de memória já observada no build nativo Windows.
5. Revisar o diff, publicar e comparar o XML de produção com as 1.011 imagens públicas verificadas. Reenviar o sitemap ao Search Console e registrar os novos totais sem prometer inclusão automática nas buscas.

## Critérios de conclusão

- Várias image:image por página, apenas com image:loc, sem tags depreciadas.
- Cobertura das imagens públicas referenciadas e existentes, com origem e página corretas.
- Índice de quatro sitemaps e 1.020 canônicas HTML preservados.
- Testes, tipos, build e auditoria de produção aprovados.
