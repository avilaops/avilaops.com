// Keep imports from historical snapshots aligned with the current brand policy.
export function normalizeBrandText(text) {
  return text
    .replace(/(?<![\p{L}\p{N}_])(?:[\u00c1\u00e1]|[Aa]\u0301)vila(?![\p{L}\p{N}_])/giu,
      name => name.normalize('NFD').replace(/\u0301/g, ''))
    .replace(/\bAvila Lojas\b/gi, 'Avila E-Commerce')
    .replace(/%C3%81vila/g, 'Avila')
    .replace(/%C3%A1vila/g, 'avila')
    .replace(/\bAvila%20Lojas\b/gi, 'E-Commerce')
    .replace(/\bAvila(?:\s+|%20)+(Mail|CRM|ERP|E-Commerce|CMS|TMS)\b/gi, (_, name) => ({ mail: 'Mail', crm: 'CRM', erp: 'ERP', 'e-commerce': 'E-Commerce', cms: 'CMS', tms: 'TMS' })[name.toLowerCase()])
    .replace(/[ \t]*[\u2013\u2014][ \t]*/g, ', ')
    .replace(/&(?:m|n)dash;|&#(?:8211|8212);|&#x201[34];/gi, ', ');
}
