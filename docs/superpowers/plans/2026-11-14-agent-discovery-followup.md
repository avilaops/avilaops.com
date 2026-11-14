# Continuação da descoberta de agentes

Objetivo • corrigir os itens aplicáveis ao site institucional e manter o contato pelo WhatsApp.

Arquitetura • cabeçalhos Link na origem estática; índice Agent Skills 0.2.0 com hash do artefato; regras de transformação Cloudflare para entregar os arquivos Markdown já gerados quando solicitados explicitamente. A conversão gerenciada não está disponível no plano atual. Preservar redirecionamentos legados, HTML padrão, regras privadas, Content Signals e sitemaps.

Escopo • consulta pública do acervo e links comerciais. OAuth, MCP servidor e A2A dependem de serviços próprios e não são anunciados sem implementação real. DNS-AID e DNSSEC já possuem alterações externas recentes; verificar seu estado sem substituir esses registros.

- [ ] Link headers e skill pública de consulta, com digest e documentação.
- [ ] Regras de negociação e cache restritas aos hosts institucionais, com exclusões de aliases.
- [ ] Validação dos arquivos, revisão independente e CI.
- [ ] Publicação e testes de HTML/Markdown, redirects, formatos e nova auditoria externa.
