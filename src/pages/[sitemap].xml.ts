import { getCollection } from 'astro:content';
import { canonicalPageUrl, isIndexablePage } from '../lib/seo';
export function getStaticPaths() {
  return [
    'sitemap-paginas',
    'sitemap-posts',
    'sitemap-categorias',
    'sitemap-imagens',
  ].map((sitemap) => ({ params: { sitemap } }));
}
export async function GET({ params }: { params: { sitemap: string } }) {
  const pages = await getCollection('pages');
  const type = params.sitemap;
  const filtered = pages
    .filter((p) => isIndexablePage(p.data.path))
    .filter((p) =>
      type === 'sitemap-posts'
        ? p.data.kind === 'article'
        : type === 'sitemap-categorias'
          ? p.data.kind === 'listing'
          : type === 'sitemap-paginas'
            ? !['article', 'listing'].includes(p.data.kind)
            : Boolean(p.data.image),
    );
  const escape = (s: string) =>
    s.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
  const urls = filtered
    .map(
      (p) =>
        `<url><loc>${escape(canonicalPageUrl(p.data.canonical))}</loc>${type === 'sitemap-imagens' ? `<image:image><image:loc>${escape(p.data.image)}</image:loc></image:image>` : ''}</url>`,
    )
    .join('');
  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">${urls}</urlset>`,
    { headers: { 'Content-Type': 'application/xml' } },
  );
}
