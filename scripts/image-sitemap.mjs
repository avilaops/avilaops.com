import { readFileSync, writeFileSync, statSync } from 'node:fs';
import { resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import domino from '@mixmark-io/domino';
import { renderSitemap } from '../src/lib/sitemap.ts';

const imageExtension = /\.(?:avif|gif|jpe?g|png|svg|webp)$/i;

// A URL token can contain commas (including data URLs); descriptors end at a comma.
function srcsetUrls(value) {
  const urls = [];
  let position = 0;
  while (position < value.length) {
    while (position < value.length && /[\s,]/.test(value[position])) position++;
    const start = position;
    while (position < value.length && !/\s/.test(value[position])) position++;
    const token = value.slice(start, position);
    if (!token) break;
    urls.push(token.replace(/,+$/, ''));
    if (token.endsWith(',')) continue;
    while (position < value.length && value[position] !== ',') position++;
    position++;
  }
  return urls;
}

function schemaImages(value, add) {
  if (Array.isArray(value)) {
    for (const child of value) schemaImages(child, add);
  } else if (value && typeof value === 'object') {
    if (value['@type'] === 'ImageObject') add(value.contentUrl || value.url);
    for (const [key, child] of Object.entries(value)) {
      if (
        [
          'image',
          'logo',
          'screenshot',
          'thumbnailUrl',
          'primaryImageOfPage',
        ].includes(key)
      ) {
        if (Array.isArray(child)) child.forEach(add);
        else add(child);
      }
      schemaImages(child, add);
    }
  }
}

/** Read actual HTML nodes; strings in scripts and CSS backgrounds are not image nodes. */
export function collectImageUrls(html, pageUrl) {
  const document = domino.createDocument(html);
  const images = new Set();
  const add = (raw) => {
    if (typeof raw !== 'string' || !raw.trim()) return;
    try {
      const url = new URL(raw, pageUrl);
      if (
        ['https:', 'http:'].includes(url.protocol) &&
        imageExtension.test(url.pathname)
      )
        images.add(url.href);
    } catch {
      /* Malformed or inline URLs cannot identify a public image file. */
    }
  };
  for (const image of Array.from(document.querySelectorAll('img[src]')))
    add(image.getAttribute('src'));
  for (const node of Array.from(
    document.querySelectorAll('img[srcset], picture source[srcset]'),
  )) {
    srcsetUrls(node.getAttribute('srcset')).forEach(add);
  }
  for (const meta of Array.from(document.querySelectorAll('meta'))) {
    const key = (
      meta.getAttribute('property') ||
      meta.getAttribute('name') ||
      ''
    ).toLowerCase();
    if (
      [
        'og:image',
        'og:image:url',
        'og:image:secure_url',
        'twitter:image',
        'twitter:image:src',
      ].includes(key)
    )
      add(meta.getAttribute('content'));
  }
  for (const script of Array.from(
    document.querySelectorAll('script[type="application/ld+json"]'),
  )) {
    try {
      schemaImages(JSON.parse(script.textContent), add);
    } catch (error) {
      throw new Error(`Invalid JSON-LD on ${pageUrl}`, { cause: error });
    }
  }
  return [...images];
}

function sitemapDocument(file) {
  return domino.createDocument(readFileSync(file, 'utf8'));
}

/** Complete the image sitemap after every page and public asset has been generated. */
export function writeImageSitemap({ dir, origin }) {
  const root = resolve(fileURLToPath(dir));
  const localPath = (pathname) => {
    const target = resolve(root, '.' + decodeURIComponent(pathname));
    if (target !== root && !target.startsWith(root + sep))
      throw new Error(`Path outside build directory: ${pathname}`);
    return target;
  };
  const imageExists = (pathname) => {
    try {
      return (
        statSync(localPath(pathname), { throwIfNoEntry: false })?.isFile() ??
        false
      );
    } catch {
      return false;
    }
  };
  const existing = new Map();
  for (const node of Array.from(
    sitemapDocument(resolve(root, 'sitemap-imagens.xml')).getElementsByTagName(
      'url',
    ),
  )) {
    const loc = node.getElementsByTagName('loc')[0]?.textContent;
    const images = Array.from(node.getElementsByTagName('image:loc')).map(
      (image) => image.textContent,
    );
    existing.set(loc, images);
  }
  const locations = new Set();
  for (const name of ['paginas', 'posts', 'categorias']) {
    const document = sitemapDocument(resolve(root, `sitemap-${name}.xml`));
    for (const node of Array.from(document.getElementsByTagName('loc')))
      locations.add(node.textContent);
  }
  const pages = [...locations].map((loc) => {
    const url = new URL(loc);
    if (url.origin !== new URL(origin).origin)
      throw new Error(`External sitemap page: ${loc}`);
    const file = localPath(
      url.pathname.endsWith('/') ? url.pathname + 'index.html' : url.pathname,
    );
    const html = readFileSync(file, 'utf8');
    const document = domino.createDocument(html);
    const canonical = document
      .querySelector('link[rel="canonical"]')
      ?.getAttribute('href');
    if (canonical !== loc) throw new Error(`Canonical mismatch on ${loc}`);
    for (const meta of Array.from(document.querySelectorAll('meta[name]'))) {
      if (
        ['robots', 'googlebot', 'googlebot-image', 'bingbot'].includes(
          meta.getAttribute('name').toLowerCase(),
        )
      ) {
        const directive = meta.getAttribute('content') || '';
        if (/\b(noindex|noimageindex|none)\b/i.test(directive))
          throw new Error(`Blocked sitemap page ${loc}: ${directive}`);
      }
    }
    return {
      data: { path: url.pathname, canonical: loc, kind: 'landing', image: '' },
      images: [...(existing.get(loc) || []), ...collectImageUrls(html, loc)],
    };
  });
  const xml = renderSitemap(pages, 'sitemap-imagens', origin, imageExists);
  writeFileSync(resolve(root, 'sitemap-imagens.xml'), xml);
  const document = domino.createDocument(xml);
  const images = Array.from(document.getElementsByTagName('image:loc')).map(
    (node) => node.textContent,
  );
  return {
    pages: document.getElementsByTagName('url').length,
    references: images.length,
    uniqueImages: new Set(images).size,
  };
}

export default function imageSitemap({ origin }) {
  return {
    name: 'complete-image-sitemap',
    hooks: {
      'astro:build:done': ({ dir, logger }) => {
        const stats = writeImageSitemap({ dir, origin });
        logger.info(
          `Image sitemap: ${stats.pages} pages, ${stats.references} references, ${stats.uniqueImages} unique images`,
        );
      },
    },
  };
}
