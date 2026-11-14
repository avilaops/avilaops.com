import { site } from '../data/site';
import { renderSitemapIndex } from '../lib/sitemap';

export function GET() {
  return new Response(renderSitemapIndex(site.origin), {
    headers: { 'Content-Type': 'application/xml; charset=utf-8' },
  });
}
