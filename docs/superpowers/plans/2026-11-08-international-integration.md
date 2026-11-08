# Integração das adições de produção

Escopo autorizado: incorporar à refatoração local as mudanças descritas em `docs/BRAND.md`, preservando o trabalho local e consultando produção somente para leitura.

## Decisões

- Manter Astro, React e MDX e as URLs existentes. Adicionar `/en/`, `/marca/` e `/en/brand/` a partir do conteúdo publicado, com estilos compartilhados.
- Definir idioma por página, com português padrão. Traduzir a interface das páginas inglesas, sem apresentar páginas portuguesas como traduções.
- Usar pares explícitos de tradução para os links de idioma e hreflang. Páginas sem tradução levam à home do outro idioma com identificação clara.
- Sugerir inglês pelo idioma do navegador, sem redirecionar. Respeitar escolha explícita, armazenada em cookie, sem depender do armazenamento para navegar.
- Preservar o logo oficial publicado e sua licença. Não redesenhar nem inventar arquivos vetoriais.
- Atualizar metadados e sitemap para as novas páginas. Não publicar, alterar Caddy, criar repositório remoto ou configurar deploy nesta etapa.

## Verificação

- [x] Snapshot separado das adições de produção e comparação com a origem local.
- [x] Contratos testados para idiomas, pares de tradução e preferência.
- [x] Conteúdo MDX, navegação, sugestão e SEO integrados.
- [x] Tipos, marca, build, navegação responsiva, SEO e auditoria de rotas validados.

Resultado: 19 testes unitários aprovados; Astro sem erros, avisos ou hints; build de 512 páginas incluindo 404; 15 verificações responsivas das páginas internacionais e 24 verificações de design aprovadas. Fluxos de leitura, busca, briefing e idioma aprovados, inclusive preferência antiga, armazenamento bloqueado e navegação sem JavaScript. Auditoria: 511 rotas e 819 imagens, sem falhas ou links internos pendentes. Revisão independente de código sem problemas pendentes. Produção permaneceu intacta.
