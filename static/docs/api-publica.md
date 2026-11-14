# Avila Ops • Consulta de conteúdo público

Esta interface permite consultar o catálogo de páginas, produtos, serviços e artigos públicos do site institucional. Agentes e integrações podem localizar um conteúdo pela descrição e seguir sua URL para ler a página.

## Consultar o catálogo

Faça uma requisição GET a https://avilaops.com/ai-catalog.json com `Accept: application/json`. O mesmo catálogo está disponível em https://avilaops.com/.well-known/ai-catalog.json.

Não é necessário criar conta ou enviar credenciais. A resposta contém o catálogo completo; filtros e busca são feitos pelo cliente. Não há paginação nem parâmetros de escrita.

O objeto JSON possui:

- `specVersion`: versão do formato do catálogo.
- `host`: nome de apresentação e domínio do publicador.
- `entries`: lista dos conteúdos públicos. Cada entrada contém `identifier`, `displayName`, `type`, `url`, `description` e `representativeQueries`.

As entradas são atualizadas a cada publicação do site. A quantidade de páginas pode mudar. Use cache, evite consultas repetitivas desnecessárias e respeite as regras de https://avilaops.com/robots.txt ao seguir as URLs.

## Escopo

Esta é uma consulta somente de leitura ao conteúdo institucional. Contato comercial, orçamento e contratação continuam disponíveis em https://avilaops.com/ e pelo WhatsApp https://wa.me/5517997811471.

As APIs de operações dos produtos exigem seus próprios acessos e não fazem parte deste catálogo público. Esta interface não cria pedidos, altera cadastros ou oferece um endpoint de saúde dos produtos.

## Descrição técnica e descoberta

- OpenAPI 3.1: https://avilaops.com/openapi-publico.json
- API Catalog conforme RFC 9727: https://avilaops.com/.well-known/api-catalog
- Resumo para leitura automatizada: https://avilaops.com/llms.txt
- Referência do protocolo: https://www.rfc-editor.org/rfc/rfc9727.html

Contato: comercial@avilaops.com.
