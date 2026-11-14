import { isPagePath, toPageHref } from './content.ts';
import { languageAlternates } from './i18n.ts';
import { canonicalPageUrl, isIndexablePage } from './seo.ts';

export const sitemapDefinitions = [
  { name: 'sitemap-paginas', label: 'Páginas' },
  { name: 'sitemap-posts', label: 'Artigos' },
  { name: 'sitemap-categorias', label: 'Categorias' },
  { name: 'sitemap-imagens', label: 'Imagens' },
] as const;

export type SitemapType = (typeof sitemapDefinitions)[number]['name'];

export interface SitemapPage {
  data: { path: string; canonical: string; kind: string; image: string };
  images?: readonly string[];
}

const namespace = 'http://www.sitemaps.org/schemas/sitemap/0.9';
const preamble =
  '<?xml version="1.0" encoding="UTF-8"?>\n' +
  '<?xml-stylesheet type="text/css" href="/sitemap.css"?>\n';
const escapeXml = (value: string) =>
  value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&apos;');

export function renderSitemapIndex(origin: string): string {
  const children = sitemapDefinitions.map(
    ({ name, label }) =>
      `  <!-- ${label} -->\n  <sitemap>\n    <loc>${escapeXml(new URL(`/${name}.xml`, origin).href)}</loc>\n  </sitemap>`,
  );
  return `${preamble}<sitemapindex xmlns="${namespace}">\n${children.join('\n')}\n</sitemapindex>\n`;
}

function canonicalEntries(pages: readonly SitemapPage[], origin: string) {
  const seen = new Set<string>();
  return pages.flatMap(({ data, images }) => {
    try {
      const path = data.path.replace(/\/+$/, '') || '/';
      if (
        !isPagePath(path) ||
        !isIndexablePage(path) ||
        /^\/(?:api|painel|_next)(?:\/|$)/.test(path) ||
        /\.(?:css|m?js|map|woff2?|ttf|otf|eot|avif|gif|jpe?g|png|svg|webp)$/i.test(
          path,
        )
      )
        return [];
      const url = new URL(canonicalPageUrl(data.canonical));
      if (
        url.href !== new URL(toPageHref(path), origin).href ||
        seen.has(url.href)
      )
        return [];
      seen.add(url.href);
      return [{ data, images, loc: url.href }];
    } catch {
      return [];
    }
  });
}

function imageUrl(
  image: string,
  origin: string,
  imageExists: (pathname: string) => boolean,
): string | undefined {
  if (!image) return;
  try {
    const url = new URL(image, origin);
    const decoded = new URL(origin);
    decoded.pathname = decodeURIComponent(url.pathname).replaceAll('\\', '/');
    const pathname = decoded.pathname.replace(/^\/+/, '/');
    if (
      url.origin === new URL(origin).origin &&
      !url.username &&
      !url.password &&
      !url.hash &&
      !/^\/(?:api|painel|_next)(?:\/|$)/.test(pathname) &&
      /\.(?:avif|gif|jpe?g|png|svg|webp)$/i.test(url.pathname) &&
      imageExists(url.pathname)
    )
      return url.href;
  } catch {
    return;
  }
}

export function renderSitemap(
  pages: readonly SitemapPage[],
  type: SitemapType,
  origin: string,
  imageExists: (pathname: string) => boolean,
): string {
  const entries = canonicalEntries(pages, origin);
  const canonicalUrls = new Set(entries.map(({ loc }) => loc));
  const images = type === 'sitemap-imagens';
  const urls = entries.flatMap(({ data, images: references = [], loc }) => {
    if (
      (type === 'sitemap-posts' && data.kind !== 'article') ||
      (type === 'sitemap-categorias' && data.kind !== 'listing') ||
      (type === 'sitemap-paginas' && ['article', 'listing'].includes(data.kind))
    )
      return [];
    const pageImages = images
      ? [
          ...new Set(
            [data.image, ...references]
              .map((image) => imageUrl(image, origin, imageExists))
              .filter((image): image is string => Boolean(image)),
          ),
        ]
      : [];
    if (images && !pageImages.length) return [];
    if (pageImages.length > 1000) {
      throw new Error(`Image sitemap exceeds 1000 images on ${loc}`);
    }
    const extra = images
      ? pageImages
          .map(
            (image) =>
              `    <image:image>\n      <image:loc>${escapeXml(image)}</image:loc>\n    </image:image>`,
          )
          .join('\n')
      : languageAlternates(data.path)
          .filter((alt) => canonicalUrls.has(new URL(alt.href, origin).href))
          .map(
            (alt) =>
              `    <xhtml:link rel="alternate" hreflang="${escapeXml(alt.language)}" href="${escapeXml(new URL(alt.href, origin).href)}"/>`,
          )
          .join('\n');
    return [
      `  <url>\n    <loc>${escapeXml(loc)}</loc>${extra ? `\n${extra}` : ''}\n  </url>`,
    ];
  });
  const extension = images
    ? 'xmlns:image="http://www.google.com/schemas/sitemap-image/1.1"'
    : 'xmlns:xhtml="http://www.w3.org/1999/xhtml"';
  const label = sitemapDefinitions.find(({ name }) => name === type)!.label;
  return `${preamble}<!-- ${label} • ${urls.length} URLs canônicas -->\n<urlset xmlns="${namespace}" ${extension}>\n${urls.join('\n')}\n</urlset>\n`;
}
