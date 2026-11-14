import { getCollection } from 'astro:content';
import { languageAlternates } from '../lib/i18n';
import { site } from '../data/site';
import { canonicalPageUrl, isIndexablePage } from '../lib/seo';
export async function GET() {
  const pages = await getCollection('pages');
  const urls = pages
    .filter((p) => isIndexablePage(p.data.path))
    .map(
      (p) =>
        `<url><loc>${canonicalPageUrl(p.data.canonical).replaceAll('&', '&amp;')}</loc>${languageAlternates(
          p.data.path,
        )
          .map(
            (alt) =>
              `<xhtml:link rel="alternate" hreflang="${alt.language}" href="${new URL(alt.href, site.origin).href}"/>`,
          )
          .join('')}</url>`,
    )
    .join('');
  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">${urls}</urlset>`,
    { headers: { 'Content-Type': 'application/xml' } },
  );
}
