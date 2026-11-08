# Refatoração orientada pelas skills de marketing

## Direção

Usar Product Marketing, CRO, Copywriting e Site Architecture para tornar a oferta e os próximos passos mais claros. Preservar o título e a identidade visual aprovados, as 508 rotas e os padrões de marca. Sem preços, garantias, resultados inventados ou publicação externa.

## Mudanças

- Contexto compartilhado em `.agents/product-marketing.md`, com fatos e lacunas separados.
- Subtítulo da home mais específico sobre produtos próprios e projetos; CTA alinhado ao briefing e microcopy explicando o WhatsApp.
- Briefing com nome, empresa e assunto obrigatórios; e-mail e detalhes opcionais; seleção inicial por contexto e fallback acessível para abrir/copiar o resumo.
- Próximo passo nos artigos escolhido por assunto, com uma solução relacionada e o assunto levado ao briefing. Assuntos sensíveis não recebem promessa comercial específica.

## Validação

- [x] Testes para seleção de assunto, geração da mensagem e encaminhamento contextual.
- [x] Implementação e verificação de marca/tipos.
- [x] Testes de navegador com campos opcionais, pré-seleção, fallback e links contextuais.
- [x] Build, regressões e auditoria das rotas existentes.

Resultado: 16 testes unitários aprovados, Astro sem erros ou avisos, build com 509 páginas incluindo 404, 24 verificações responsivas aprovadas e fluxos de leitura/busca/briefing sem erros de navegador. Auditoria: 508 rotas e 818 imagens, sem falhas ou links internos pendentes. Revisão independente de código sem problemas relevantes.

Essas mudanças tratam clareza e fricção observáveis. Uma melhoria de taxa de conversão só poderá ser afirmada após medição; não há baseline comercial disponível.
