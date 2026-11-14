# Negociação de conteúdo público

O publicador já gera `/index.md`, `/crm/index.md` e equivalentes das páginas HTML. As regras entregam esses arquivos quando um pedido GET ou HEAD usa `Accept: text/markdown` ou uma lista iniciada por `text/markdown,`. Pedidos de navegador e `q=0` continuam usando o comportamento normal de HTML.

A regra aplica-se somente a avilaops.com e www.avilaops.com, a caminhos canônicos com barra final, fora de `/api/`, `/painel/`, `/.well-known/` e dos aliases de `config/redirects.json`. Os caminhos legados de `/guias/` continuam passando pelos redirects; as páginas atuais de `/guias/ia/` podem ser negociadas. Outros subdomínios não são afetados.

`request-rules.json` contém a regra da fase `http_request_transform`. `response-rules.json` adiciona `Vary: Accept` somente às URLs candidatas à negociação, preservando valores existentes, e ajusta os metadados da representação negociada. O `noindex` das URLs explícitas `.md` não é aplicado à representação do URL canônico HTML.

As regras são publicadas pela API de Rulesets da Cloudflare. Os arquivos incluem metadados locais; envie somente `{ "rules": [...] }` ao endpoint da fase e valide primeiro com `dry_run=true`. Antes de aplicar, leia os rulesets atuais e preserve regras externas; adicione ou atualize somente os refs `avila_public_markdown`, `avila_accept_vary` e `avila_markdown_representation`. Ao criar novos aliases, atualize a lista de exclusão da regra. Valide sempre os redirects com e sem `Accept: text/markdown`.

Verifique HTML padrão, Markdown explícito, `Vary`, ausência de `noindex` no URL canônico negociado, manutenção do `noindex` no arquivo `.md`, os formatos JSON/XML/imagem e uma URL inexistente. As regras podem ser desativadas individualmente para reverter a negociação sem retirar os arquivos de texto ou alterar o site HTML.
