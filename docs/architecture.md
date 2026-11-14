# Arquitetura do site

## Conteúdo e rotas

`src/content/pages/` contém os 508 documentos MDX. O esquema em `src/content.config.ts` valida os metadados. A rota `src/pages/[...slug].astro` consulta a coleção, rejeita caminhos inválidos ou duplicados e renderiza cada página com o layout compartilhado.

`src/lib/content.ts` concentra normalização de links e slugs, validação de caminhos, criação do índice da biblioteca, busca e seleção de artigos relacionados. As funções não dependem do navegador ou do runtime Astro e são testadas com o executor nativo do Node. A biblioteca recebe somente os campos de artigos necessários à interface; não há índice gerado paralelo que precise de sincronização.

## Configuração e dados

- `config/site.json`: marca, origem, logo, e-mail, WhatsApp e localização dos componentes compartilhados.
- `src/data/site.ts`: catálogo de produtos e grupos de navegação. Menu, home e rodapé usam esses dados.
- `src/data/home.ts`: serviços e guias destacados na home.
- `config/redirects.json`: aliases históricos, mantidos também no desenvolvimento pelo middleware.

Referências editoriais e canonicals dos documentos MDX continuam pertencendo a cada documento. Alterar a configuração da marca não reescreve os artigos nem seus metadados.

## Apresentação

`src/layouts/PageLayout.astro` define a estrutura de leitura, o sumário e os blocos relacionados. `SeoHead.astro` emite metadados e dados estruturados; `SiteFooter.astro` monta o rodapé com a navegação compartilhada. Seus contratos usam os tipos da coleção de conteúdo.

`src/components/Home.astro` organiza nove seções independentes em `src/components/home/`: hero, faixa de produtos, soluções, plataforma, conhecimento, processo, depoimentos, FAQ e chamada final. O arquivo MDX da home mantém a mesma entrada pública. A FAQ continua usando as perguntas do próprio documento, preservando a correspondência com o JSON-LD.

O menu é renderizado em Astro e recebe interações de `src/lib/navigation-client.ts`, incluindo foco, teclado e preferência de idioma. React fica na biblioteca e no briefing, sem hidratação na home. Os componentes MDX em `src/components/mdx/` compõem páginas com cartões, seções, ações, conteúdo incorporado e blocos de código copiáveis.

`src/components/reading/` acrescenta sumário expansível no celular, progresso da rolagem do artigo e retorno ao início. O progresso usa `src/lib/reading.ts`; a atualização visual é agrupada por frame e reage a mudanças de tamanho do conteúdo. O cabeçalho continua disponível ao rolar e o foco do menu retorna sem mover a leitura.

A biblioteca combina palavras da consulta sem distinguir caixa ou acentos. O estado usa `q`, `tema` e `mostrar` na URL, administrados por `src/lib/library-state.ts`. Consultas digitadas substituem a entrada atual do histórico; trocar de tema cria uma entrada para permitir voltar e avançar. Outros parâmetros, como UTMs, são preservados.

## Estilos

`src/styles/global.css` é o ponto único de importação. Tokens e estilos básicos vêm primeiro; navegação, rodapé, home, conteúdo, biblioteca e formulários têm arquivos próprios. `responsive.css` permanece por último para preservar a precedência original dos breakpoints.

Ao reorganizar regras, compare as capturas antes/depois. A ordem de importação faz parte do comportamento do CSS.

## Verificação

```powershell
npm test
npm run check
npm run build
python scripts/verify-migration.py
npm run test:design
npm run test:experience
```

O teste de navegador cobre 24 combinações de página e largura, mais busca, menu, briefing, cópia e âncoras. A auditoria completa compara rotas, títulos, canonicals, imagens e links internos. Para comparar uma refatoração com capturas previamente salvas em `reports/refactor-before/`, rode `python scripts/compare-design.py` (Pillow necessário).

`npm run format` formata o código e os estilos com Prettier, sem reformatar nem reimportar os documentos MDX.

Para testar o HTML e os assets compilados diretamente no navegador, defina `$env:DESIGN_STATIC_DIST='1'` antes dos testes de navegador. Nesse modo o Playwright atende as requisições com arquivos de `dist/`, sem exigir um servidor adicional. Não é uma medição de cabeçalhos HTTP da futura hospedagem.
