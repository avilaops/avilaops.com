# Internacionalização incorporada à refatoração

A integração inicial descrita abaixo foi ampliada para todas as 509 páginas de origem. O funcionamento e a manutenção do conjunto atual estão em [conteúdo bilíngue](english-content.md).

As instruções em `docs/BRAND.md` e as adições publicadas em `/var/www/avilaops-site-20261107` foram consultadas somente para leitura. Uma cópia separada dos arquivos utilizados está em `reports/international-source/`; ela não substitui a origem Astro nem os snapshots anteriores.

## Conteúdo

- `/en/`: apresentação institucional inglesa, serviços e contatos publicados, com os estilos compartilhados da refatoração.
- `/marca/`: identidade oficial, logotipo para download e instruções de uso em português.
- `/en/brand/`: identidade oficial em inglês.
- `/avila-ops-logo.webp`: arquivo original de produção, preservado byte a byte, com dimensões 512 por 462.

As páginas são MDX e podem ser editadas em `src/content/pages`. O conteúdo compartilhado da marca está em `BrandAssets.astro`; a apresentação inglesa está em `InternationalHome.astro`.

## Idioma e descoberta

O esquema de conteúdo aceita `language: "pt-BR"` ou `"en-US"`, com português padrão. HTML, Open Graph, navegação e rodapé usam o idioma correspondente. Todos os pares registrados em `config/translations.json` têm hreflang recíproco e x-default. O sitemap principal inclui as versões e seus pares, exceto as demonstrações com noindex.

O seletor mantém o visitante na página equivalente quando existe tradução. Para caminhos desconhecidos, o link informa que leva à home inglesa. Não há redirecionamento obrigatório, geolocalização ou falsa associação de traduções.

A primeira preferência de idioma do navegador pode exibir uma sugestão de inglês. A escolha explícita fica em cookie por um ano e no armazenamento local quando disponível. As escolhas `pt` e `en` gravadas pela versão de produção continuam sendo respeitadas. Bloqueios de armazenamento não impedem navegação. Os links e o conteúdo funcionam sem JavaScript; a sugestão depende dele.

## Limites

O conteúdo inglês inclui artigos, produtos, serviços, glossário, índices, políticas e a demonstração incorporada. Os recursos originais de mídia são preservados, inclusive texto presente dentro de imagens. Nenhum SVG foi gerado ou prometido como download a partir do WebP.

A origem Astro está versionada no repositório privado `avilaops/avilaops.com`. A publicação usa releases separados de `dist/` com validação e rollback do Caddy. Os arquivos locais adicionados anteriormente, inclusive a demonstração em `/us/demo/auto-shop/`, foram preservados.

## Verificação

`npm test`, `npm run check`, `npm run build` e `npm run test:international` verificam contratos, tipos, páginas, preferências, responsividade, SEO e integridade do logo. O teste de internacionalização também verifica navegação sem JavaScript e com armazenamento bloqueado. Para testar o artefato gerado, use `DESIGN_STATIC_DIST=1` com Playwright, após o build.
