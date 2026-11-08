# Leitura e descoberta de conteúdo

Escopo autorizado pela solicitação de continuar melhorando o site e pela identidade visual já definida.

## Entrega

- Cabeçalho acessível durante a rolagem, com fundo discreto após sair do topo.
- Sumário expansível nos artigos em telas menores, mantendo o sumário lateral no desktop.
- Indicador de progresso de rolagem dos artigos e atalho para retornar ao início da leitura.
- Busca com várias palavras, filtros com contagem, limpeza explícita e estado compartilhável pela URL.
- Preservar as 508 rotas, metadados, textos e nomes de aplicações. Sem backend ou envio de dados externos.

## Execução e verificação

- [x] Escrever testes de busca, serialização de filtros e cálculo do progresso.
- [x] Implementar funções puras e integrar o estado da biblioteca à URL, incluindo voltar/avançar.
- [x] Implementar cabeçalho fixo à rolagem, sumário móvel e progresso com respeito à preferência de movimento reduzido.
- [x] Verificar tipos, marca, build, navegador em três larguras e todas as rotas.

Evidências em `reports/reading-search-*` e `reports/design/`. A comparação visual integral com o baseline anterior não se aplica aos artigos e à biblioteca, pois essas interfaces recebem melhorias intencionais.

Resultado: 11 testes de lógica passaram; tipos sem diagnósticos; build de 509 páginas incluindo 404; auditoria de 508 rotas e 818 imagens sem falhas ou links pendentes. Os testes específicos de leitura e histórico da biblioteca passaram, assim como os 24 casos de navegador existentes. O navegador foi conferido contra o servidor local e contra os arquivos reais do build, servidos por interceptação de requisições do Playwright. A revisão independente não identificou problemas importantes.
