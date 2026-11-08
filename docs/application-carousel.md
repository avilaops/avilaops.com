# Carrossel de aplicações

A faixa da home mantém Mail, CRM, ERP, E-Commerce, CMS e TMS e inclui EngOps, ArxisBIM e a integração n8n. Os destinos adicionais abrem as aplicações existentes, sem alterar suas permissões ou autenticação.

`railApplications`, em `src/data/site.ts`, separa essa faixa do catálogo de produtos usado nas demais seções. O carrossel usa rolagem nativa com setas, teclado, gesto de toque e scroll snap. Não gira automaticamente e respeita movimento reduzido. Sem JavaScript, os links permanecem disponíveis em uma faixa rolável, sem botões inativos.

O símbolo n8n foi preservado a partir do repositório oficial e é servido pelo próprio site. As fontes estão em `docs/brand-assets.md`.

O teste `npm run test:carousel` verifica quatro larguras, navegação até as extremidades, teclado, toque nativo, imagem e fallback sem JavaScript. Para verificar o build, defina `DESIGN_STATIC_DIST=1`; para produção, use `DESIGN_ORIGIN=https://avilaops.com` após publicar.
