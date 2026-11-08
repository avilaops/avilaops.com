# Carrossel de aplicações

A faixa da home mantém Mail, CRM, ERP, E-Commerce, CMS e TMS e inclui EngOps, ArxisBIM e a integração n8n. Os destinos adicionais abrem as aplicações existentes, sem alterar suas permissões ou autenticação.

`railApplications`, em `src/data/site.ts`, separa essa faixa do catálogo de produtos usado nas demais seções. A faixa exibe três aplicações por vez no celular, seis em telas médias e nove em telas largas. Os demais itens ficam acessíveis por rolagem horizontal e por teclado, inclusive sem JavaScript.

O símbolo n8n foi preservado a partir do repositório oficial e é servido pelo próprio site. As fontes estão em `docs/brand-assets.md`.

O teste `npm run test:carousel` verifica a quantidade de links visíveis em quatro larguras, o acesso por teclado e a ausência do botão de pausa. Para verificar o build, defina `DESIGN_STATIC_DIST=1`; para produção, use `DESIGN_ORIGIN=https://avilaops.com` após publicar.
