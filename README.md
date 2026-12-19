# Avila Ops · Astro, React e MDX

Refatoração do site B2B com HTML estático, componentes compartilhados e conteúdo MDX. Foram migradas **505 rotas de conteúdo**: 415 páginas do snapshot atual e 90 rotas adicionais do release legado (incluindo índices e paginações). Três páginas novas recuperam destinos de links que já estavam quebrados: comanda digital, depoimentos e comparação de pacotes. São **508 páginas de conteúdo**; redirecionamentos e 404 ficam fora dessa conta.

```powershell
npm install
npm run dev       # http://localhost:3000
npm run check     # tipos e componentes
npm run build     # exportação estática em dist/
npm run preview   # prévia da exportação
```

O código-fonte está no repositório privado `avilaops/avilaops.com`. O site atual é publicado em Cloudflare Pages pelo workflow `.github/workflows/cloudflare-pages.yml`, usando `dist/` e as versões textuais geradas no CI. Veja [a publicação Pages](cloudflare/README.md). O site fica somente no Cloudflare Pages: não há cópia nem deploy no servidor `applications`. `deploy:legacy-preview` é uma prévia separada e não atualiza a hospedagem atual.

- Páginas e artigos: `src/content/pages/**/*.mdx`.
- Esquema de conteúdo: `src/content.config.ts`.
- Layout, navegação, home e componentes MDX: `src/layouts/` e `src/components/`.
- Cores, tipografia e responsividade: `src/styles/global.css`.
- Aliases históricos: `config/redirects.json` e `src/middleware.ts`.
- Biblioteca: busca e filtros em React, alimentados diretamente pela coleção MDX em cada build.
- Fontes: Manrope e DM Sans hospedadas no próprio site.
- Configuração compartilhada da marca e contatos: `config/site.json`; produtos e navegação: `src/data/site.ts`.
- Home composta por nove seções em `src/components/home/`; SEO e rodapé em `src/components/layout/`.
- Estilos separados por responsabilidade e importados por `src/styles/global.css`.
- Contratos de rotas e busca testados com `npm test`; rotas MDX duplicadas ou inválidas interrompem o build com uma mensagem específica.
- Briefing: formulário local que prepara uma mensagem no WhatsApp; o visitante revisa e envia. Não há armazenamento nem backend de leads nesta etapa.

Leia [o guia de conteúdo](docs/content-guide.md) para criar ou editar páginas. A migração preserva os textos existentes; não representa uma revisão editorial ou factual de centenas de artigos.

Todas as **509 páginas de origem** têm equivalentes em inglês. A coleção tem **1.018 páginas MDX**, além da página 404 gerada separadamente. As traduções preservam os caminhos portugueses e usam `/en/`, com `/en/brand/` para a marca. Veja [o guia de conteúdo bilíngue](docs/english-content.md) para editar traduções e [a integração internacional](docs/international-integration.md) para o histórico do seletor e das preferências.

Veja [a arquitetura do código](docs/architecture.md) para alterar componentes, configuração e estilos.

## Reproduzir a migração

Os snapshots `public/` e `reports/legacy-source/` são arquivos de recuperação, não a fonte editorial do site novo. Os assets usados pelo site em `static/` estão versionados para permitir builds a partir do clone. As cópias antigas no servidor `applications` foram removidas em 01/12/2026; os snapshots versionados são a única fonte de recuperação.

```powershell
npm run migrate:collect             # BeautifulSoup 4 necessário
npm run migrate:mdx                 # preserva MDX já existente
npm run build
python scripts/verify-migration.py
npm run test:design                 # Python Playwright + Chromium
```

Não use `migrate-mdx.mjs --force` depois de editar conteúdo: essa opção substitui os arquivos pelo snapshot. `reports/migration-inventory.json` registra a origem e a contagem; `reports/migration-validation.json` registra a cobertura e os links que precisam de revisão. Os scripts de migração leem produção; não publicam nem alteram o servidor.

## Histórico da migração estática anterior

Em 01/12/2026 o domínio deixou de ter cópia no servidor `applications`: os releases em `/var/www`, o bloco do Caddy e os backups citados abaixo foram removidos. Os caminhos desta seção são apenas histórico.

This project is the static replacement for the public Avila Ops website.
Since 2026-11-07, `avilaops.com` is served independently from the CMS by Caddy
on `applications`, using `/var/www/avilaops-site-20261107`.
At the time of the static restoration, this local directory had no Git repository metadata. The Astro source is now versioned separately in `avilaops/avilaops.com`.

The CMS domain association was removed and the `avilaops` site was suspended.
Its documents and media remain available for recovery. Other CMS sites were
not changed. `www.avilaops.com` redirects permanently to the main domain.
Routes outside the exported snapshot, including `/criar-meu-resumo/`, retain
the previous static release as a fallback. Historical CMS path redirects were
copied into Caddy; they point to paths on this same domain, never to the CMS.

## Migration contract

- Preserve every public URL discovered from the production sitemap.
- Preserve the document head, canonical URL, structured data, page body and
  same-origin media for each exported route.
- Treat the exported `public/` directory as a reproducible snapshot, not as a
  hand-edited source of truth.
- `standalone/` is a derived deployment directory. The preparation script
  replaces the CMS contact forms on `/contato` and `/mail` with the WhatsApp
  contact already present in the snapshot. It does not submit messages.
- Do not point `avilaops.com` at this project or disable CMS publication until
  the generated report has no failed routes and a private deployment has been
  compared with production.

## Commands

```powershell
npm run export:public
npm run verify:export
npm run prepare:standalone
$env:PREVIEW_ORIGIN = 'https://avilaops.com'
npm run verify:preview
```

The exporter reads the live sitemap index and writes the static site to
`public/`. It uses bounded concurrency and leaves an auditable manifest in
`reports/export-manifest.json`.

Do not rerun the exporter as part of routine deployment: the live domain now
serves this static site, not the original CMS. Preserve the original snapshot.
Deploy the contents of `standalone/` after preparation. The existing `cf deploy`
command is a separate preview workflow and does not update the Caddy deployment.

## Restoration evidence and recovery

- Production verification: 415 routes, six sitemap/robots files, and 12 sampled
  assets passed on 2026-11-07; see `reports/preview-validation.json`.
- Caddy configuration before/after: `reports/Caddyfile.before-restore` and
  `reports/Caddyfile.after-restore`.
- Server configuration backup:
  `/etc/caddy/Caddyfile.bak-20261107-avilaops-site`.
- CMS site/domain data backup:
  `/opt/backups/cms-avilaops-domain-before-20261107.sql`.
  This dump includes other site rows: restore only the `avilaops` site/domain
  records if recovery is needed, never replay it blindly against the live DB.
- Original static release remains at `/var/www/avilaops.com`.
- Additional legacy link audit: 61 linked paths outside the snapshot checked,
  no redirects to the CMS. Five paths return 404 and require content review:
  `/autor/nicolas-avila/pagina/2`, `/loja-virtual/`, `/comanda-digital/`,
  `/guias/depoimento-de-cliente-que-soa-verdadeiro/`, and
  `/guias/tres-faixas-de-preco-por-que-a-do-meio-vende/`.
  Details: `reports/legacy-links-validation.json`.
- To restore CMS serving, first restore the exact `avilaops` domain association
  from the backup and reactivate its site, then restore and validate the saved
  Caddy configuration before reloading Caddy. Check for unrelated Caddy changes
  made since the backup before replacing the current configuration.
