# Carrossel de aplicações

A faixa da home mantém Mail, CRM, ERP, E-Commerce, CMS e TMS e inclui EngOps, ArxisBIM e a integração n8n. Os destinos adicionais abrem as aplicações existentes, sem alterar suas permissões ou autenticação.

`railApplications`, em `src/data/site.ts`, separa essa faixa do catálogo de produtos usado nas demais seções. A faixa é contínua e automática, em largura total, sem setas ou saltos entre páginas. Duas sequências de mesma largura formam um loop visual contínuo. A cópia decorativa fica fora da navegação por teclado e dos leitores de tela.

O movimento pausa ao passar o mouse e também pode ser pausado por um botão discreto. Ao navegar por teclado, os links originais ficam disponíveis em uma faixa estática rolável. A preferência de movimento reduzido desativa a animação. Sem JavaScript, os links também permanecem disponíveis em uma faixa estática rolável.

O símbolo n8n foi preservado a partir do repositório oficial e é servido pelo próprio site. As fontes estão em `docs/brand-assets.md`.

O teste `npm run test:carousel` verifica movimento em quatro larguras, continuidade na emenda, pausa, retomada, links das cópias, movimento reduzido e fallback sem JavaScript. Para verificar o build, defina `DESIGN_STATIC_DIST=1`; para produção, use `DESIGN_ORIGIN=https://avilaops.com` após publicar.
