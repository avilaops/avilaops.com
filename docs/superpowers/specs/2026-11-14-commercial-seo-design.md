# SEO comercial • produtos e metadados

O usuário autorizou implementar e publicar os ajustes após conferir os relatórios do Search Console. A estrutura técnica válida precisa descrever os produtos, suas funções e os destinos comerciais.

## Abordagem

Refinar o conteúdo e a normalização já existentes em Astro, preservando rotas e a identidade dos produtos. Títulos e H1 de Mail, CRM, ERP, E-Commerce, CMS e TMS serão claros em português e inglês. Imagens recebem nomes e legendas a partir de suas descrições reais; breadcrumbs recebem um nome de lista sem alterar as etapas. O selo das lojas mantém o crédito Avila Ops e passa a apresentar E-Commerce e ligar `/lojas/`.

Metadados de serviços descrevem a contratação das aplicações. Não criar Product/SoftwareApplication incompletos apenas para obter cartões de produto: faltam preços públicos e avaliações verificadas para a maioria das aplicações. Não inventar avaliações, gratuidade, frete, números ou capacidades. Créditos e descrições existentes permanecem verdadeiros.

O sitemap passa a um índice com filhos por tipo, XML legível e somente URLs canônicas indexáveis; hreflang é preservado. O relatório de 404 do domínio não é uma lista do sitemap atual. URLs sem substituto não recebem redirecionamento genérico.

## Alternativas e execução

Uma reescrita completa do site ampliaria desnecessariamente a tarefa. Renomear arquivos de mídia quebraria referências existentes. A escolha do agente é uma alteração localizada nos textos e na geração dos metadados, com worktrees isoladas e CI antes da publicação. O pedido “resolve então” autoriza seguir com essa implementação sem outra rodada de aprovação.

## Aceite

Código sem regressões de consentimento/UET, robots autorizado, links e rotas preservados; testes significativos e CI verdes; revisão independente; publicação e leitura pública confirmando títulos, dados, sitemap e selo.
