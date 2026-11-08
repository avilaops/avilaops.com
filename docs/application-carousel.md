# Carrossel de aplicações

A faixa da home mantém Mail, CRM, ERP, E-Commerce, CMS e TMS e inclui EngOps, ArxisBIM e a integração n8n. EngOps e ArxisBIM abrem suas aplicações. O link do n8n abre a página de implantação, que também oferece acesso à instância da Avila Ops.

`railApplications`, em `src/data/site.ts`, separa essa faixa do catálogo de produtos usado nas demais seções. A faixa exibe três aplicações por vez no celular, seis em telas médias e nove em telas largas. A faixa se move automaticamente. Ao navegar por teclado, com movimento reduzido ou sem JavaScript, os itens ficam acessíveis por rolagem horizontal.

O símbolo n8n foi preservado a partir do repositório oficial e é servido pelo próprio site. As fontes estão em `docs/brand-assets.md`.

O teste `npm run test:carousel` verifica o movimento automático, o espaçamento em quatro larguras, a navegação por teclado e a ausência do botão de pausa. Para verificar o build, defina `DESIGN_STATIC_DIST=1`; para produção, use `DESIGN_ORIGIN=https://avilaops.com` após publicar.
