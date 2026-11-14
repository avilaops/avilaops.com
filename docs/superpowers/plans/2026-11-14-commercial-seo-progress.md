# Registro • plano 2026-11-14-commercial-seo.md

Autorização: usuário pediu “resolve então” após investigação, e adicionou organização do sitemap durante a implementação.

Base site: origin/main 4f6b1bf, com consentimento/UET e normalização de entidades existentes.

Pré-verificação: metadados e sitemap convergem apenas em SeoHead/rotas públicas; agentes editam worktrees distintas. Lojas tem fluxo separado de CI.

Decisão: usar Service para a contratação das aplicações; Google exige preço e avaliação reais para SoftwareApplication aprimorado, dados indisponíveis na maioria dos produtos. Não fabricar campos para apagar avisos históricos.

- Tarefa 1 • implementação completa; testes vermelhos antes e verdes depois, check sem diagnósticos.
- Tarefa 2 • integrada em 0f3eadf, mantém 1.020 URLs; 70 testes integrados verdes. Auditorias antigas e parser XML registrados na worktree sitemap/reports/.
- Tarefa 3 • PR https://github.com/avilaops/lojas.avilaops.com/pull/251 revisado, CI verde e integrado em 335eeb0; deploy de produção em acompanhamento pelo run43582151096.
- Tarefa 4 • pendente.

Decisão de integração: os scripts de verificação e a preparação de redirects agora percorrem os filhos do índice. Imagens recebem nomes a partir de descrições verificadas, sem inferir novos créditos ou licenças. Os 5 slugs históricos de Bereta conferidos estão fora do sitemap atual; 5 produtos presentes retornaram 200. App e PK terminaram em timeout; não foram apresentados como validados.
