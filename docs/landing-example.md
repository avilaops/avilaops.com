# Modelo de landing page com Astro, MDX e Mermaid

O exemplo mantém a identidade aprovada da Avila: fundo claro, azul como destaque,
acentos vermelhos e amarelos, tipografia Manrope e uma chamada para contato.
A apresentação do serviço é acompanhada por um diagrama que permite explorar
três processos ilustrativos, sem números de resultado ou depoimentos inventados.

- Português: `/exemplo-landing/`.
- Inglês: `/en/exemplo-landing/`.
- Conteúdo e diagramas: `src/components/examples/ConnectedLanding.astro`.
- Apresentação e movimentos: `src/styles/connected-landing.css`.
- Entradas MDX: `src/content/pages/exemplo-landing.mdx` e sua tradução.

Mermaid é carregado por importação dinâmica apenas nas páginas que usam o
componente. O SVG é produzido a partir de três definições locais e confiáveis,
em modo `strict`. O visitante pode consultar a definição do fluxo em um
`details`. Não existe editor de código nem execução de conteúdo fornecido pelo
visitante. O exemplo não modifica a política de segurança do site.

A página oferece transições, entrada do destaque, animação breve nas conexões e
revelação de seções ao rolar. Os efeitos respeitam movimento reduzido. Os botões
funcionam com teclado e preservam o foco. Sem JavaScript, a explicação e a lista
do fluxo continuam disponíveis. Se o carregamento do Mermaid falhar, os botões
ainda alternam a explicação em texto.

É um modelo local para avaliação visual. As rotas recebem `noindex, follow`.
Os botões de contato usam o formulário existente do site. As outras páginas
preservam suas integrações e seu comportamento.

```powershell
npm run dev
npm run check
npm run build
$env:DESIGN_STATIC_DIST='1'
python scripts/check-landing-example.py
```
