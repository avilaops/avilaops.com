import { getCollection } from 'astro:content';
import { statSync } from 'node:fs';
import { resolve } from 'node:path';
import { site } from '../data/site';
import {
  renderSitemap,
  sitemapDefinitions,
  type SitemapType,
} from '../lib/sitemap';

export function getStaticPaths() {
  return sitemapDefinitions.map(({ name }) => ({ params: { sitemap: name } }));
}

export async function GET({ params }: { params: { sitemap: SitemapType } }) {
  const pages = await getCollection('pages');
  const imageExists = (pathname: string) =>
    statSync(resolve('static', `.${decodeURIComponent(pathname)}`), {
      throwIfNoEntry: false,
    })?.isFile() ?? false;
  return new Response(
    renderSitemap(pages, params.sitemap, site.origin, imageExists),
    { headers: { 'Content-Type': 'application/xml; charset=utf-8' } },
  );
}
