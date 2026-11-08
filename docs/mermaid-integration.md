# Mermaid nas páginas reais

A integração adiciona diagramas próprios para dez tipos de processo: visão geral,
CRM, E-Commerce, ERP, Mail, CMS, TMS, engenharia, automação e infraestrutura.
As regras em `src/lib/business-flows.ts` selecionam o tema pela rota e pelo tipo
de conteúdo. O idioma vem da página. As rotas e o conteúdo existente permanecem
preservados, incluindo as demos criadas para cada produto.

As homes usam o componente diretamente. Os destaques das páginas comerciais
usam a integração em `components/mdx/Hero.astro`. Artigos com tema correspondente
recebem um diagrama compacto após o texto e antes do próximo passo. Páginas
legais, listas, contato e conteúdos sem correspondência continuam sem diagrama.

O componente `BusinessFlow.astro` tem uma alternativa HTML completa, com todas
as etapas e explicações. Quando ele se aproxima da tela, o cliente carrega
Mermaid e produz o SVG em modo estrito, sem CDN. A demonstração percorre todas
as etapas automaticamente e repete o ciclo, sem botões. Cada etapa tem um ícone
vetorial próprio, numeração, destaque e explicação sincronizada. Pontos de luz
percorrem as conexões nativas do SVG.

O ciclo e as partículas pausam com hover, foco visível do teclado, toque mantido,
aba oculta ou diagrama fora da tela. Movimento reduzido apresenta o processo
completo de forma estática. Uma falha de rede mantém a versão textual disponível.
A explicação completa também está disponível para leitores de tela, sem anúncio
contínuo das mudanças automáticas.

A apresentação em `flow-grid.ts` aplica uma grade responsiva ao SVG produzido
pelo Mermaid. Ela preserva identidades dos nós, relações, título acessível,
descrição e definições nativas das setas. A grade tem três colunas em áreas largas,
duas em áreas intermediárias e cartões compactos no celular. Fluxos com decisão
usam uma composição própria para mostrar as alternativas sem cruzar conexões.
`flow-icons.ts` fornece os ícones e suas associações por tema e etapa.
Renderizações antigas são descartadas após mudanças de largura. O percurso é
ilustrativo e não executa ações nos sistemas.

Nesta atualização: 268 páginas, sendo 58 páginas comerciais e 210 artigos,
contando português e inglês. O relatório de cobertura fica em
`reports/business-flow-coverage.json`; o verificador confere os diagramas no
build, o ciclo automático e as pausas no navegador sob uma política sem `unsafe-eval`.

```powershell
npm test
npm run check
npm run build
$env:DESIGN_STATIC_DIST='1'
node scripts/business-flow-coverage.mjs
python scripts/check-business-flows.py
```
