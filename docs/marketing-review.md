# Revisão de marketing aplicada

## Atualização de 14/11/2026 • WhatsApp direto

O usuário definiu software sob medida como oferta principal e agências e consultorias como público de parcerias. Os CTAs comerciais agora abrem o WhatsApp diretamente, com mensagens de projeto ou parceria em português e inglês. O cabeçalho mantém o botão visível no celular; o formulário permanece opcional. A home e os metadados refletem essa oferta, com páginas de apoio em `/solucoes/software-sob-medida/` e `/parceiros/` e versões em inglês. Os resultados de conversão continuam sem medição. Abrir o WhatsApp não comprova envio de mensagem ou venda.

O registro abaixo documenta a etapa anterior, que usava o briefing como entrada.

As skills Product Marketing, CRO, Copywriting e Site Architecture orientaram esta etapa. O contexto compartilhado está em `.agents/product-marketing.md`, com fatos do projeto e informações ainda desconhecidas separados.

## Mudanças

- Product Marketing: descrição mais concreta de produtos próprios e projetos sob medida, preservando o título aprovado da home.
- Copywriting: CTA “Descrever meu projeto” alinhado ao destino e explicação de que a mensagem será revisada no WhatsApp antes do envio.
- CRO: nome, empresa e assunto obrigatórios; e-mail e detalhes opcionais. O resumo preparado pode ser revisado, copiado ou aberto por um link caso a janela automática não funcione. Editar os campos remove o resumo anterior para evitar envio de informações desatualizadas.
- Site Architecture: artigos encaminham para uma solução relacionada e levam o assunto ao briefing. Conteúdos sensíveis usam orientação geral. Os caminhos existentes foram preservados.

## Critério editorial

O site já tinha uma voz e uma direção visual aprovadas. Esta etapa fez ajustes pontuais. Não adicionou preços, garantias, depoimentos ou resultados comerciais sem evidência.

O CTA escolhido descreve a ação imediata. “Conversar sobre meu projeto” e “Preparar meu resumo” são alternativas para uma futura comparação com visitantes reais.

## Como avaliar

Estas são hipóteses para reduzir dúvidas e esforço. Ainda não há baseline de conversão, perfil de cliente ideal validado ou pesquisa com clientes no projeto.

Uma medição futura pode acompanhar acesso ao briefing, conclusão do resumo e abertura do WhatsApp. Abrir o WhatsApp não comprova envio da mensagem ou aquisição de cliente. Nenhuma ferramenta de rastreamento ou campanha foi publicada nesta etapa.

## Verificação técnica

`npm test` cobre a geração da mensagem, a seleção de assunto e o encaminhamento contextual. `npm run test:marketing` exercita o fluxo no navegador, inclusive bloqueio da janela, cópia, campos opcionais e validação de e-mail. As verificações de experiência e design cobrem as demais interações e tamanhos de tela.
