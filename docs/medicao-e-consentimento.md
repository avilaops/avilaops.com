# Medição e consentimento

O site usa o contêiner `GTM-MTG7CHVV`, destinado à propriedade `G-T7DZ51MVZK`, somente em `avilaops.com` e `www.avilaops.com`. O script passa pelo Google Tag Gateway em `/avmetrics/`.

O gateway é o Worker de `cloudflare/google-tag-gateway/`, sem injeção automática de HTML. A integração nativa da zona deve permanecer desabilitada: ela carregava o contêiner antes da escolha de analytics, mesmo com `setUpTag:false`. O Worker mantém o endpoint e os IDs existentes, filtra headers e não encaminha o IP original. O loader autorizado informa explicitamente o ID no parâmetro `id`.

O consentimento do Zaraz é a fonte das preferências. Os propósitos têm IDs `analytics` e `marketing`. O componente do rodapé acompanha `zarazConsentAPIReady` e `zarazConsentChoicesUpdated` e publica `avila_consent_update` com dois booleanos na camada de dados. Por escolha do responsável em 2026-11-14, o rodapé oferece um controle discreto de preferências: o modal abre somente ao clicar. O Zaraz mantém `consent.hideModal: true`, sem abertura automática. A ausência de uma preferência não concede consentimento.

O contêiner precisa de um modelo que aplique `setDefaultConsentState` e `updateConsentState` pelas APIs nativas do GTM. Inicialização e atualização ficam limitadas aos dois hosts comerciais. As tags GA4 exigem `analytics_storage`. A Google tag envia a visualização inicial; a tag separada de `page_view` fica pausada para evitar duplicidade.

Sem consentimento de estatísticas, o site não inicializa a visita. Após o aceite, publica `gtm.js` uma vez por página. Revogar bloqueia o envio da tag pelo controle `ga-disable`, atualiza os estados e remove os cookies próprios de medição que foram recusados. A escolha de publicidade é independente. Previews não inicializam o GA4.

A configuração correspondente do Zaraz deve manter o consentimento habilitado e atribuir Amplitude ao propósito `analytics`. Configuração do site, GTM e Cloudflare precisam acompanhar a publicação. Não adicionar outro remetente GA4, nem marcar cliques ou envio de formulário não confirmado como venda ou lead concluído.

Validação: `npm test`, `npm run check`, build e teste em navegador. Em produção, conferir ausência de cookies GA antes da escolha, recusa, aceite, revogação, uma visualização inicial e recebimento na propriedade correta. Uma tag carregada ou um HTTP bem-sucedido sozinho não prova processamento no GA4.
