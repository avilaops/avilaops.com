# WhatsApp direto • software sob medida e parcerias

## Goal
Priorizar desenvolvimento de software sob medida e levar visitantes diretamente ao WhatsApp. Atrair agências e consultorias que precisam de execução técnica, com mensagem própria para parceria.

## Architecture
Links HTML nativos com telefone centralizado na configuração e mensagens localizadas. Home, menu, artigos e chamadas comerciais existentes usam o mesmo gerador. Formulário e páginas explicativas são apoio opcional. Quatro novas páginas PT/EN de software e parceria mantêm o estilo existente.

## Stack
Astro, MDX, TypeScript, React apenas no formulário existente, testes Node e Playwright.

## Spec and global constraints
Decisões do usuário de 14/11/2026: software sob medida lidera; parceiros são agências e consultorias; chegar ao WhatsApp o mais rápido possível. Preservar URLs, identidade, produtos e correções SEO. Usar • nos separadores. Não inventar resultados, preços, SLAs, comissões ou direitos contratuais. Não enviar mensagens reais durante testes. Publicação já autorizada na sessão.

## Review focus
Conversa disponível em um clique inclusive no celular; intenção e idioma corretos; links externos e recursos não alterados; catálogo e dados estruturados coerentes; formulário opcional funcional; SEO e rotas anteriores preservados.

- [x] Gerador WhatsApp e componente compartilhado com testes de idioma, contexto e codificação.
- [x] Atualizar chamadas compartilhadas e visibilidade móvel.
- [x] Reposicionar home e criar páginas de apoio em PT/EN.
- [x] Atualizar metadados, catálogo semântico, llms e contexto de marketing.
- [x] Verificar testes, tipos, navegação real e revisão independente.
- [ ] Publicar, verificar versão em produção e registrar evidências.

## Verificação antes da publicação
84 testes Node passaram. Astro check sem erros, avisos ou hints. Teste de marketing no Chromium passou com cliques interceptados, formulário, recuperação de janela bloqueada, clipboard, links contextuais e contato sem JavaScript. Home e cabeçalho verificados em 320, 390, 768, 1024, 1250 e 1440 px. Revisão independente sem achados pendentes após corrigir o contexto das páginas antigas de serviços. Build completo será verificado no CI Linux, pois o build nativo Windows desta máquina apresenta falha de memória conhecida.
