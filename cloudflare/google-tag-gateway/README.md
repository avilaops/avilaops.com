# Medição autorizada • gateway first-party

O Worker encaminha o endpoint `/avmetrics/` da Avila ao gateway Google, com o contêiner e destino existentes. A inicialização continua na bridge de consentimento. O gateway não injeta HTML nem cria uma preferência de analytics.

O arquivo `deployment.json` registra nome, metadados de runtime, observabilidade e rotas. A publicação usa a API Cloudflare com um multipart contendo `metadata` e `worker.mjs`; Workers Dev e previews ficam desabilitados. Configuração e rotas são aplicadas separadamente do deploy Pages. As credenciais ficam na conexão, fora deste repositório.

## Verificação

`npm test` inclui os testes do Worker. O cenário de runtime e de navegador deve confirmar o header `X-Avila-Gateway: manual-cloudflare`, carregamento somente após analytics autorizado, um page_view inicial com `G-T7DZ51MVZK`, identidade pertencente ao navegador e interrupção depois da revogação.

O cliente usa `?id=GTM-MTG7CHVV` explicitamente. Para bundles anteriores em cache, GET/HEAD de script sem id continua aceito quando o navegador fornece Fetch Metadata. Navegação de documento, destinos diferentes, credenciais, outros hosts e métodos não previstos são recusados.

## Corte e retorno

1. Guardar a configuração nativa e o mapa atual de rotas da zona.
2. Publicar o Worker revisado e verificar data de compatibilidade, observabilidade e rotas específicas.
3. Conferir script/health. A integração nativa tem precedência sobre as rotas do Worker: enquanto habilitada, a resposta não apresenta o marker próprio. Fazer o corte monitorado com o snapshot pronto para retorno.
4. Desabilitar somente o Google Tag Gateway nativo e imediatamente confirmar HTTP 200 e `X-Avila-Gateway: manual-cloudflare` em script/health. Preservar endpoint, ID, hideOriginalIp e setUpTag no snapshot. Zaraz e seu consentimento continuam com a configuração existente.
5. Confirmar ausência da injeção nativa no HTML e do download de `/avmetrics/` antes da escolha, além do fluxo autorizado e da revogação. Verificar os outros aplicativos da zona, pois a integração nativa atua na zona inteira.
6. Se a verificação falhar, restaurar a configuração nativa anterior e verificar sua resposta antes de desfazer as rotas próprias. Preservar as regras de robots.txt e todas as rotas alheias ao gateway.

O Worker mantém somente os cookies GA4 desta propriedade no subrequest, remove Set-Cookie da resposta, zera headers de IP e filtra headers por allowlist. Os dados de evento e identificadores existentes pertencem ao tag do navegador. Logs próprios usam somente um código constante de falha, e as queries de observabilidade são ocultadas.

## Corte verificado • 14/11/2026

Worker publicado em `avilaops-consent-google-gateway`, somente nas rotas comerciais root/www. O Gateway nativo ficou com `enabled:false`; os outros quatro campos foram preservados. Scripts e health retornaram 200 com o marker próprio. Lojas e Mail continuaram com HTTP 200 e sem o bootstrap nativo global.

Chromium confirmou ausência de download GTM antes da escolha e após recusa, uma única visualização inicial autorizada para `G-T7DZ51MVZK` com coletor 204 e identificadores gerados pelo navegador. Eventos repetidos da CMP não duplicaram essa visualização. Revogação removeu os cookies GA4, ativou o bloqueio e não enviou novo evento na observação de seis segundos; o recarregamento manteve a recusa. Nenhum diálogo abriu automaticamente. Isso comprova o fluxo testado, sem prometer processamento dos eventos no relatório GA4 ou pontuação PageSpeed específica.
