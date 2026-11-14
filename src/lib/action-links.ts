import { createWindow } from '@mixmark-io/domino';
import { whatsappContactHref, whatsappContext } from './whatsapp.ts';

interface ContactActionsOptions {
  phone: string;
  email?: string;
  origin: string;
  pathname: string;
}

/** Upgrade legacy MDX conversion buttons while keeping informational links intact. */
export function rewriteContactActions(
  html: string,
  options: ContactActionsOptions,
): string {
  const document = createWindow(`<body>${html}</body>`).document;
  const ownOrigin = new URL(options.origin);
  const seen = new Set<string>();
  for (const anchor of Array.from(
    document.querySelectorAll('a[href]'),
  ) as HTMLAnchorElement[]) {
    if (anchor.hasAttribute('data-keep-briefing')) continue;
    let url: URL;
    try {
      url = new URL(anchor.getAttribute('href')!, options.origin);
    } catch {
      continue;
    }
    const commercialEmail =
      url.protocol === 'mailto:' &&
      options.email &&
      url.pathname.toLowerCase() === options.email.toLowerCase();
    const contactPage =
      ['http:', 'https:'].includes(url.protocol) &&
      [ownOrigin.hostname, `www.${ownOrigin.hostname}`].includes(
        url.hostname,
      ) &&
      /^\/(?:en\/)?(?:criar-meu-resumo|contato)\/?$/.test(url.pathname);
    if (!commercialEmail && !contactPage) continue;
    const context = whatsappContext(
      options.pathname,
      commercialEmail ? '' : url.search,
    );
    const href = whatsappContactHref(options.phone, context);
    if (seen.has(href)) {
      const parent = anchor.parentElement;
      anchor.remove();
      if (
        parent?.tagName === 'P' &&
        !parent.textContent?.trim() &&
        !parent.children.length
      )
        parent.remove();
      continue;
    }
    seen.add(href);
    anchor.setAttribute('href', href);
    anchor.setAttribute('target', '_blank');
    anchor.setAttribute('rel', 'noopener noreferrer');
    anchor.setAttribute('data-whatsapp-contact', context.intent!);
    anchor.textContent =
      context.intent === 'partnership'
        ? context.language === 'en-US'
          ? 'Discuss a partnership'
          : 'Quero ser parceiro'
        : context.language === 'en-US'
          ? 'Talk on WhatsApp'
          : 'Falar pelo WhatsApp';
  }
  return document.body.innerHTML;
}
