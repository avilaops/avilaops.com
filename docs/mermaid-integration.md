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
Mermaid e produz o SVG em modo estrito, sem CDN. As explicações podem ser
exploradas com mouse ou teclado. O botão percorre as etapas por alguns segundos
e encerra a animação. O percurso é ilustrativo e não executa ações nos sistemas.
Com movimento reduzido, o resultado é apresentado imediatamente. Uma falha de
rede mantém a versão textual disponível.

O diagrama alterna a direção de acordo com a largura real do componente,
incluindo colunas de leitura. Renderizações são protegidas contra resultados
antigos após redimensionamento. O exemplo de automação inclui uma decisão entre
integração e revisão humana. As ilustrações não prometem integrações fora do
escopo contratado.

Nesta atualização: 268 páginas, sendo 58 páginas comerciais e 210 artigos,
contando português e inglês. O relatório de cobertura fica em
`reports/business-flow-coverage.json`; o verificador confere os diagramas no
build e os controles no navegador sob uma política sem `unsafe-eval`.

```powershell
npm test
npm run check
npm run build
$env:DESIGN_STATIC_DIST='1'
node scripts/business-flow-coverage.mjs
python scripts/check-business-flows.py
```
