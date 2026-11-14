# Sitemap • organização e validação

`/sitemap.xml` é um `sitemapindex` que apresenta os quatro endpoints existentes:

| Endpoint | Conteúdo | Inventário em 14/11/2026 |
| --- | --- | ---: |
| `/sitemap-paginas.xml` | Páginas comerciais e legais | 100 URLs |
| `/sitemap-posts.xml` | Artigos | 746 URLs |
| `/sitemap-categorias.xml` | Listagens, categorias e paginação | 174 URLs |
| `/sitemap-imagens.xml` | Imagens locais existentes, agrupadas por página | Inventário completo calculado no build |

Os três primeiros filhos preservam as mesmas 1.020 URLs canônicas do sitemap público anterior. Os vínculos `pt-BR`, `en-US` e `x-default` permanecem nos filhos HTML, com 3.060 relações. O filho de imagens preserva as referências anteriores e acrescenta as outras imagens efetivamente referenciadas pelas páginas publicadas.

`src/lib/sitemap.ts` concentra a serialização e os filtros. Uma página entra somente quando sua canônica corresponde à sua própria rota interna indexável. Rotas de demonstração, 404, API, painel, assets, canônicas externas, aliases e entradas duplicadas ficam de fora. As traduções precisam existir no mesmo inventário. Imagens precisam usar o domínio do site, uma extensão de imagem e um arquivo real no site publicado; a verificação de arquivos ocorre durante o build.

`scripts/image-sitemap.mjs` completa o sitemap no hook `astro:build:done`, lendo o HTML gerado das páginas já presentes nos três sitemaps HTML. Reúne `img`, variantes de `srcset`, Open Graph, Twitter e referências de imagens em JSON-LD. O `contentUrl` de um ImageObject identifica o arquivo; seu `url` pode identificar uma página de apresentação e não é tratado como arquivo quando há `contentUrl`. Os arquivos originais do sitemap permanecem como referências iniciais.

Cada página recebe vários elementos `image:image`, com deduplicação por URL e somente `image:loc`. O limite de 1.000 imagens por página é validado; excedê-lo interrompe o build em vez de omitir imagens silenciosamente. Tags depreciadas de título, legenda e licença não são adicionadas ao XML. A geração também rejeita arquivos ausentes, imagens de rotas privadas, caminhos que escapem de `dist`, páginas sem canônica correspondente e diretivas que impeçam indexação.

Os XMLs usam indentação, namespaces próprios para HTML e imagens e escape de entidades. `/sitemap.css` oferece títulos e separação visual no navegador por meio de CSS para XML, sem XSLT ou JavaScript. A representação continua sendo XML de sitemap. O índice e os quatro rótulos foram verificados no Brave.

Ferramentas que consumiam diretamente todos os `<loc>` de `/sitemap.xml` precisam agora percorrer os filhos do `sitemapindex`. Os quatro nomes de endpoints e a configuração de `robots.txt` permanecem os mesmos.

## Verificação • 14/11/2026

Na organização inicial, os testes de `tests/sitemap.test.ts` verificaram descoberta dos filhos, partição, rejeição de URLs legadas e assets, hreflang existente, imagens locais e entidades XML. Os cinco testes falharam com a implementação vazia antes de passar com a implementação real. A suíte completa daquele momento passou com 59 testes e `npm run check` terminou com zero erros, avisos ou hints. Os cinco documentos gerados também foram lidos por um parser XML real.

A ampliação para várias imagens acrescenta testes de deduplicação, limite por página e geração completa pelo hook, em `tests/image-sitemap-build.test.ts`. Os testes usam HTML com componentes já renderizados, metadados, URLs escapadas, strings de scripts, srcset com data URI e vírgulas, além de arquivos temporários para verificar existência e contenção no diretório de saída. A auditoria que motivou a ampliação conferiu 1.011 URLs de imagens e encontrou 540 fora do sitemap original, embora acessíveis aos buscadores.

O inventário foi comparado literalmente às 1.020 URLs verificadas em produção no relatório `reports/search-console-redirects/sitemap-after.json` do checkout principal: nenhuma adição e nenhuma exclusão. Evidências desta tarefa ficam em `reports/sitemap/`, diretório ignorado pelo Git. A publicação e o build integrado são coordenados pela alteração principal de SEO.

## Histórico de 404 • consulta em 14/11/2026

| Rota no domínio principal | HTTP observado | Presença no sitemap |
| --- | ---: | --- |
| `/ca` e `/ca/` | 404 | Ausentes |
| `/criar-site/` | 404 | Ausente |
| `/portfolio/` | 404 | Ausente |
| `/termos/` | 404 | Ausente |
| `/guias/depoimento-de-cliente-que-soa-verdadeiro/` | 301 para `/blog/depoimento-de-cliente-que-soa-verdadeiro/` | Alias ausente; destino presente e HTTP 200 |

`/presenca-digital-para-pequenas-empresas/` e `/termos-de-servico/` retornam 200 e são candidatos à avaliação de equivalência para `/criar-site/` e `/termos/`. Esta alteração não cria esses redirecionamentos. Não foi identificado substituto comprovado para `/ca` ou `/portfolio`.

O relatório histórico abrange o domínio inteiro, incluindo aplicações e lojas. O sitemap principal não contém hosts dessas aplicações, `_next/static`, JavaScript, CSS ou fontes. Nos sitemaps consultados de lojas, as tipologias foram:

| Host consultado | Inventário atual | Observação |
| --- | --- | --- |
| `lojas.avilaops.com` | 14 URLs | 6 páginas e 8 entradas de blog; o índice de lojas referencia 2 sitemaps |
| `bereta-rodas.lojas.avilaops.com` | 6.483 URLs | 8 páginas, 2 categorias e 6.473 produtos pneu ou roda |
| `demo.lojas.avilaops.com` | 14 URLs | 8 páginas, 2 categorias e 4 produtos |
| `brilhax.lojas.avilaops.com` | 108 URLs | 8 páginas, 10 categorias e 90 produtos; as canônicas usam `brilhax.com` |

Nenhum desses inventários contém assets JS, CSS ou fontes. Bereta não inclui `/$` ou `/&`, e Brilhax não inclui `/categoria/mercado-livre`. As consultas a `pkvedacoes.lojas.avilaops.com` e `app.avilaops.com` terminaram em timeout, sem conclusão sobre seus sitemaps.

Os cinco produtos históricos de Bereta abaixo retornaram 404 e estavam ausentes do sitemap atual:

- `/produtos/pneu-175-65-14-pirelli-p1-cinturate-82t-1510`
- `/produtos/pneu-175-70-14-pirelli-cinturiato-p1-84t-3282`
- `/produtos/pneu-205-55-16-michelin-primacy-4-tl-91v-4783`
- `/produtos/roda-15x6-krmai-s35-4x100-preta-diamantada-et39-gm-onix-turbo-rs-6504`
- `/produtos/roda-20x8-krmai-k73-5x112-preta-diamantada-5773`

Uma amostra de cinco produtos presentes, escolhidos no início, meio e fim do sitemap de Bereta, retornou 200 com canônica igual à URL. Essa amostra não valida individualmente os 6.473 produtos nem as 171 URLs históricas. Produtos removidos não recebem redirecionamento genérico para a página inicial nesta alteração.
