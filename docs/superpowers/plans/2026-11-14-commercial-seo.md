# SEO comercial • plano de implementação

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans for the site; the independent sitemap and Lojas subprojects use dispatching-parallel-agents. Steps use checkbox syntax for tracking.

**Goal:** Publicar descrições comerciais claras e metadados precisos, com sitemap organizado e link correto do produto nas lojas.

**Architecture:** Manter Astro, sua coleção MDX e normalizeSiteSchema. Lojas preserva Next.js e publica somente pela CI. Subprojetos independentes usam worktrees diferentes; o sitemap será integrado no PR do site.

**Tech Stack:** Astro, TypeScript, MDX, Node tests, Next.js e GitHub Actions.

**Spec:** ../specs/2026-11-14-commercial-seo-design.md

## Global Constraints

- Produtos: Mail, CRM, ERP, E-Commerce, CMS e TMS; marca Avila sem acento; separador •.
- Não inventar preços, avaliações, frete, capacidades ou licenças de mídia.
- Preservar URLs, consentimento/UET e robots autorizado; não incluir trabalho concorrente.
- Builds e testes do Lojas somente no GitHub CI.

## Review Focus

- Normalização não modifica os objetos de origem ou créditos de imagens.
- Nome descritivo corresponde à imagem e ao idioma; imagem decorativa não ganha alegações artificiais.
- Títulos, H1 e dados das aplicações são coerentes e sem preços inventados.
- Índice e sitemaps filhos preservam canônicos/hreflang e excluem assets/rotas privadas.
- Publicação usa main atual, valida respostas reais e mantém o crédito das lojas.

### Task 1: Metadados e conteúdo do site

**Files:** src/lib/schema.ts, src/lib/product-metadata.ts, src/components/layout/SeoHead.astro, src/layouts/PageLayout.astro, src/pages/[...slug].astro, src/content/pages/{mail,crm,erp,lojas,cms,tms}.mdx e en equivalentes; tests/schema.test.ts e tests/product-metadata.test.ts.

**Interfaces:** normalizeSiteSchema aceita contexto opcional de título e descrição de imagens. Funções de product-metadata consomem dados reais da página e imagens Markdown e retornam identidades Service e ImageObject, sem avaliações/ofertas fictícias.

- [ ] Escrever e executar testes que falham para nomes de ImageObject/BreadcrumbList e extração de imagens reais.
- [ ] Implementar normalização imutável, nomes de imagens sem substituir créditos e identidade Service dos seis produtos.
- [ ] Atualizar títulos, descrições e H1 PT/EN; preservar logotipo e rotas.
- [ ] Executar npm test e CI de check/build; revisar e commitar arquivos desta tarefa.

### Task 2: Sitemap e 404

**Files:** src/pages/sitemap.xml.ts, src/pages/[sitemap].xml.ts, helper/testes de sitemap e apresentação; scripts de auditoria em reports/.

**Interfaces:** índice em sitemap.xml aponta endpoints existentes por tipo. cloudflare/prepare-pages.mjs deve ler destinos dos filhos para conservar os redirects /guias antigos.

- [ ] Implementador independente escreve teste falhando para índice, filtros, XML e hreflang; implementa e fornece commit.
- [ ] Integrar commit, adaptar a preparação dos redirects ao índice e verificar URLs 404 fornecidas.

### Task 3: Selo das lojas

**Files:** Footer.tsx e registro da equipe no repositório Lojas.

**Interfaces:** href https://avilaops.com/lojas/ (origem configurável) e texto “E-Commerce • loja virtual por Avila Ops”.

- [ ] Implementador independente fornece draft PR, CI e diff; não executa build/teste local.
- [ ] Revisar, concluir CI, integrar e acompanhar publicação pela CI.

### Task 4: Publicar e conferir

- [ ] Revisão independente dos dois diffs, corrigindo problemas importantes.
- [ ] Integrar PRs verdes e aguardar deployments.
- [ ] Conferir HTML/DOM de produtos PT/EN, metadados, todos os URLs do sitemap, robots e selos públicos.
- [ ] Registrar SHAs, runs, URLs e limitações reais; atualizar o usuário com resultados publicados.
