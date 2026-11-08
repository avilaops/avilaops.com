# Conteúdo em português e inglês

O site mantém os caminhos portugueses e relaciona cada um ao equivalente inglês em `config/translations.json`. A home inglesa usa `/en/`, e a marca usa `/en/brand/`. As demais traduções preservam o caminho original sob `/en/`.

Os arquivos MDX em inglês ficam em `src/content/pages/en/`, com a home em `src/content/pages/en.mdx`. Cada tradução tem `language: "en-US"` e `translationOf` apontando para o caminho português. Títulos, descrições, corpo, legendas e textos alternativos são traduzidos. Referências brasileiras, números, autoria, datas e recursos de mídia são preservados.

Os índices e relacionados são separados por idioma. As listagens inglesas usam os metadados dos artigos traduzidos, evitando manter cópias divergentes de títulos e descrições. O menu, rodapé, formulário de briefing, controles de leitura e botão de copiar prompts também respeitam o idioma.

## Atualizar ou adicionar uma tradução

1. Edite o MDX português e seu equivalente inglês.
2. Para uma nova página, acrescente o par de caminhos ao mapa de traduções.
3. Configure o canonical inglês com o caminho completo e a barra final.
4. Use links para os equivalentes ingleses e preserve URLs de imagens, arquivos e integrações externas.
5. Rode `npm test`, `npm run check` e `npm run build`.
6. Com Python, Beautiful Soup e Playwright instalados, execute `python scripts/check-english.py` contra o build usando `DESIGN_STATIC_DIST=1`.

O sitemap e os alternates `hreflang` usam o mesmo mapa de traduções. As demonstrações ficam fora do sitemap e mantêm `noindex`.

## Importar um lote completo

`scripts/prepare-english.py prepare` cria o inventário de origem e os lotes em `reports/english/`. `scripts/stage-english.py` prepara traduções revisadas a partir de um JSON de metadados e corpo. Esses arquivos temporários ficam fora da coleção publicada.

`scripts/integrate-english.py` informa a cobertura e detecta alterações na origem desde a preparação. `scripts/verify-english-staging.py` compara estrutura de títulos, tabelas, blocos de código, autoria, datas e destinos das imagens dos artigos. A integração com `--integrate` exige cobertura completa e nenhuma inconsistência registrada.

Os relatórios temporários não substituem os arquivos MDX versionados. Depois de integrados, os conteúdos finais ficam no Git com o restante do site.

## Verificação da ampliação de 8 de novembro de 2026

Foram integradas 509 versões inglesas, incluindo 373 artigos completos. A coleção bilíngue contém 1.018 páginas, e o build gera 1.019 contando a página 404. A auditoria de migração verificou todas as páginas e 820 imagens, sem falhas nem links internos sem destino.

Os 21 testes de lógica, a checagem de tipos e o build passaram. O teste inglês verificou 509 páginas e 24 combinações de rota e largura, além de menu, busca, alternância de idioma, briefing, cópia de prompt e faixa automática. Os 24 testes de interface portuguesa e 15 de integração internacional também passaram. Os testes de briefing preparam a mensagem sem enviá-la.

A publicação usa o código `0bc824ad93bc847185ae1fd418363b7bdf121c76`, aprovado no [workflow 42476709339](https://github.com/avilaops/avilaops.com/actions/runs/42476709339). O release está em `/var/www/avilaops-site-20261108T114331Z-0bc824ad93bc`, com backup do Caddy preservado em `/etc/caddy/Caddyfile.before-avilaops-site-20261108T114331Z-0bc824ad93bc`. O teste de saúde do deploy passou. A política de segurança não foi enfraquecida.
