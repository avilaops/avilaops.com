# Refatoração estrutural do site

> Execução local nesta sessão, conforme solicitação do usuário. A direção visual e a migração MDX existentes são a especificação de comportamento.

**Objetivo:** separar conteúdo, apresentação e configuração, mantendo as 508 páginas e as interações existentes.

**Arquitetura:** configurações de marca e navegação compartilhadas; consultas de conteúdo em funções tipadas; layout composto por cabeçalho SEO e rodapé independentes; home dividida em seções; estilos organizados por responsabilidade, com a ordem das regras responsivas preservada.

**Stack:** Astro, React, MDX, TypeScript e testes nativos do Node. Sem nova aplicação, publicação ou nova migração dos artigos.

**Especificação:** [direção já aprovada](../../redesign-plan.md).

## Restrições e pontos de revisão

- Preservar títulos, canonicals, textos e URLs das páginas existentes.
- Preservar navegação por teclado, busca, briefing e cópia dos prompts.
- Não reexecutar a conversão dos MDX nem sobrescrever edições editoriais.
- Verificar rotas duplicadas, barras finais e campos editoriais que possam gerar colisões.
- Comparar capturas antes/depois para detectar alterações de cascata CSS.

## Tarefas

- [x] Registrar baseline de tipos e dos 24 casos de navegador.
- [x] Testar e extrair funções de rotas, índice da biblioteca e artigos relacionados para `src/lib/content.ts`; integrar às rotas e à busca.
- [x] Centralizar marca, contatos, produtos e navegação; separar SEO, rodapé e seções da home em componentes tipados.
- [x] Modularizar e formatar CSS e componentes; remover o índice gerado obsoleto e manter as ferramentas de migração como arquivo histórico.
- [x] Rodar testes, tipos, build, auditoria das 508 páginas e regressões visuais/funcionais; atualizar a prévia local.

## Evidência de conclusão

`npm test`, `npm run check`, `npm run build`, `python scripts/verify-migration.py` e `npm run test:design`, além da comparação das capturas em `reports/refactor-before/` e `reports/design/`.

Resultado: seis testes unitários passaram; tipos com zero diagnósticos; build de 509 páginas incluindo 404; 508 rotas e 818 imagens auditadas sem falhas ou links internos pendentes; 24 casos de navegador passaram. Dez capturas novas ficaram idênticas pixel a pixel às capturas anteriores. Revisão independente não encontrou regressões importantes. Nenhum MDX editorial foi reimportado ou reformatado nesta etapa.
