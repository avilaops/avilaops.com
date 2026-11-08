# Publicar conhecimento útil para empresas B2B

## A fonte é MDX

Cada arquivo em `src/content/pages/` corresponde a uma página. O campo `path` define a URL; a posição do arquivo é apenas organização. Todos usam o mesmo layout e o mesmo menu. Alterações entram no índice da biblioteca durante o build, sem banco de dados ou índice externo.

Exemplo de novo artigo em `src/content/pages/blog/como-organizar-uma-rotina.mdx`:

```mdx
---
path: "/blog/como-organizar-uma-rotina"
title: "Como organizar uma rotina da empresa | Avila Ops"
heading: "Como organizar uma rotina da empresa"
description: "Uma descrição específica do problema, do público e do que o guia ajuda a decidir."
canonical: "https://avilaops.com/blog/como-organizar-uma-rotina/"
kind: "article"
category: "Operação"
author: "Nome de quem escreveu e revisou"
published: "2026-11-08"
modified: "2026-11-08"
words: 500
schemas: []
---

# Como organizar uma rotina da empresa

Comece pela resposta direta à dúvida de quem chegou aqui.

## Quando isso faz sentido?

Descreva o contexto e os limites.

## Como colocar em prática?

1. Mostre um primeiro passo concreto.
2. Inclua um exemplo de uma situação real ou identifique o exemplo como ilustrativo.
3. Explique como acompanhar o resultado.
```

O build valida campos obrigatórios. O sumário usa títulos `##`; autoria, data e tempo de leitura aparecem no artigo; conteúdos da mesma categoria formam os links relacionados. Atualize `words` quando fizer uma edição grande para manter o tempo de leitura adequado. Se houver uma imagem social, adicione `image` com URL absoluta de um asset existente.

## Componentes disponíveis

Use Markdown para parágrafos, listas, imagens, links, tabelas e código. Blocos de código recebem botão de copiar. Quando uma página pede uma composição, importe componentes:

```mdx
import Section from '@components/mdx/Section.astro';
import Cards from '@components/mdx/Cards.astro';
import Card from '@components/mdx/Card.astro';
import Actions from '@components/mdx/Actions.astro';

<Section>

## Escolha o seu próximo passo

<Cards>

<Card>

### Organizar o atendimento

Explique o resultado e para quem ele faz sentido.

[Conhecer a solução](/crm/)

</Card>

</Cards>

<Actions>

[Conversar com a equipe](/contato/)

</Actions>

</Section>
```

A home usa o componente `Home.astro`, chamado pelo MDX da página inicial. Interações React usam `client:load`, como no briefing. Evite hidratar conteúdo que pode ser HTML estático.

## Padrão editorial B2B

- Escreva para uma decisão ou problema específico; evite artigos que só definem um termo sem ajudar a agir.
- Diga para quem serve, quando faz sentido e quando a recomendação deixa de valer.
- Inclua passos, exemplos, perguntas para avaliar e uma forma de acompanhar o resultado.
- Diferencie fatos verificáveis, experiência da equipe e exemplos ilustrativos. Vincule fontes primárias quando houver afirmações técnicas ou números.
- Registre autoria e data da revisão. Não invente clientes, resultados, depoimentos ou garantias.
- Use links relacionados com intenção e uma chamada para contato compatível com a leitura.

## Verificar uma mudança

Rode `npm run check` e `npm run build`. Abra a página no celular e no desktop; confira imagens, links, hierarquia dos títulos e busca. Para auditoria completa da migração, `python scripts/verify-migration.py` compara os arquivos gerados com o inventário preservado. Artigos novos são gerados automaticamente, mas não fazem parte desse inventário histórico.

## Publicação

`dist/` é o resultado publicável. A produção usa Caddy e ainda não foi trocada pelo projeto Astro. Preserve os aliases de `config/redirects.json` e a regra histórica `/guias/* → /blog/*`, com exceção de `/guias/ia/*`, ao preparar uma publicação. O middleware aplica essas regras no desenvolvimento; arquivos de redirecionamento estático não substituem regras HTTP 301 no servidor.
