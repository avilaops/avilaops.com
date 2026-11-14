# Microsoft Advertising • UET

Tag: `343286282`. Hosts permitidos: `avilaops.com` e `www.avilaops.com`.

A integração manual está em `CookiePreferences.astro` e `src/lib/microsoft-uet.ts`. Não adicionar uma segunda instalação dessa tag pelo GTM ou Zaraz.

O consentimento de publicidade começa negado. A biblioteca `bat.bing.net/bat.js` só é carregada após a opção `marketing` do Zaraz estar aceita. O estado é atualizado antes de inicializar a UET. Aceites repetidos não criam uma segunda instância. A revogação envia `denied` e remove cookies próprios `_uetvid`, `_uetsid`, `_clck` e `_clsk`, além dos cookies publicitários já tratados pelo site.

O site usa navegações completas, portanto `enableAutoSpaTracking` fica desativado e cada carregamento consentido envia um `pageLoad`. Não foram criadas metas de conversão ou eventos de compra fictícios.

O Clarity está habilitado na configuração UET fornecida pelo usuário. Não foi acrescentado outro script Clarity. O comportamento dessa integração remota deve ser conferido no navegador após a publicação.

Validação local: `npm test`, `npm run check`, `npm run build`. A recepção dos eventos na Microsoft só pode ser confirmada após a publicação e teste de rede ou UET Tag Helper.
