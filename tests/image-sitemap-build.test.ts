import test from 'node:test';
import assert from 'node:assert/strict';
import {
  mkdtempSync,
  mkdirSync,
  writeFileSync,
  readFileSync,
  rmSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { resolve, join, dirname, basename } from 'node:path';
import { pathToFileURL } from 'node:url';
import imageSitemap, {
  collectImageUrls,
  writeImageSitemap,
} from '../scripts/image-sitemap.mjs';

const origin = 'https://avilaops.com';
const xml = (urls: string[]) =>
  `<urlset>${urls.map((url) => `<url><loc>${origin}${url}</loc></url>`).join('')}</urlset>`;

function fixture(t: { after: (fn: () => void) => void }) {
  const root = mkdtempSync(join(tmpdir(), 'avila-image-sitemap-'));
  const dist = join(root, 'dist');
  mkdirSync(dist);
  const file = (name: string, body: string) => {
    const destination = join(dist, name);
    mkdirSync(dirname(destination), { recursive: true });
    writeFileSync(destination, body);
  };
  t.after(() => {
    assert.equal(dirname(resolve(root)), resolve(tmpdir()));
    assert.ok(basename(root).startsWith('avila-image-sitemap-'));
    rmSync(root, { recursive: true, force: true });
  });
  file('sitemap-paginas.xml', xml(['/lojas/']));
  file('sitemap-posts.xml', xml([]));
  file('sitemap-categorias.xml', xml([]));
  file(
    'sitemap-imagens.xml',
    `<urlset xmlns:image="http://www.google.com/schemas/sitemap-image/1.1"><url><loc>${origin}/lojas/</loc><image:image><image:loc>${origin}/preserved.jpg</image:loc></image:image></url></urlset>`,
  );
  file('preserved.jpg', 'existing image');
  return { root, dist, file };
}

test('collects rendered images, responsive variants and JSON-LD bytes without treating landing pages as images', () => {
  const html = `<!doctype html><html><head>
    <meta property="og:image" content="/social.webp">
    <meta name="twitter:image" content="/social.webp">
    <script type="application/ld+json">{"@graph":[{"@type":"Article","image":"/article.webp"},{"@type":"ImageObject","contentUrl":"/logo.png","url":"/logo/","thumbnailUrl":"/logo.svg"}]}</script>
    </head><body><picture><source srcset="/small.webp 400w, /large.webp 1200w"><img src="/content.webp?a=1&amp;b=2" alt="Product"></picture>
    <img srcset="data:image/png;base64,AAA 1x, /comma.webp?crop=a,b 2x">
    <img src="data:image/png;base64,AAA" alt="Icon">
    <script>const markup = '<img src="/not-rendered.webp">';</script>
    <div style="background-image:url(/background.webp)"></div></body></html>`;
  assert.deepEqual(
    new Set(collectImageUrls(html, origin + '/lojas/')),
    new Set(
      [
        '/social.webp',
        '/article.webp',
        '/logo.png',
        '/logo.svg',
        '/small.webp',
        '/large.webp',
        '/content.webp?a=1&b=2',
        '/comma.webp?crop=a,b',
      ].map((path) => origin + path),
    ),
  );
});

test('build hook publishes all existing images per canonical page, preserving old entries and excluding unlisted pages', (t) => {
  const { dist, file } = fixture(t);
  file(
    'lojas/index.html',
    `<link rel="canonical" href="${origin}/lojas/"><meta name="robots" content="index,follow"><meta property="og:image" content="/social.webp"><main><img src="/screen.webp?a=1&amp;b=2"><img src="/screen.webp?a=1&amp;b=2"><img src="/missing.webp"><img src="https://other.example/remote.jpg"><img src="/painel/private.png"></main>`,
  );
  for (const name of ['screen.webp', 'social.webp', 'painel/private.png'])
    file(name, 'image');
  file('painel/index.html', '<img src="/private-only.webp">');
  file('private-only.webp', 'image');
  const messages: string[] = [];
  const integration = imageSitemap({ origin });
  integration.hooks['astro:build:done']({
    dir: pathToFileURL(dist + '/'),
    logger: { info: (message: string) => messages.push(message) },
  });
  const result = readFileSync(join(dist, 'sitemap-imagens.xml'), 'utf8');
  assert.equal((result.match(/<url>/g) ?? []).length, 1);
  assert.equal((result.match(/<image:image>/g) ?? []).length, 3);
  assert.match(result, /screen\.webp\?a=1&amp;b=2/);
  assert.match(result, /preserved\.jpg/);
  assert.doesNotMatch(
    result,
    /missing|remote|private|image:title|image:caption|lastmod/,
  );
  assert.ok(messages.length > 0);
  assert.equal(
    readFileSync(join(dist, 'sitemap-paginas.xml'), 'utf8'),
    xml(['/lojas/']),
  );
});

test('build stops if a sitemap page is missing or has conflicting indexing directives', (t) => {
  const { dist, file } = fixture(t);
  assert.throws(
    () => writeImageSitemap({ dir: pathToFileURL(dist + '/'), origin }),
    /lojas/,
  );
  file(
    'lojas/index.html',
    `<link rel="canonical" href="${origin}/lojas/"><meta name="robots" content="noimageindex">`,
  );
  assert.throws(
    () => writeImageSitemap({ dir: pathToFileURL(dist + '/'), origin }),
    /noimageindex/,
  );
});

test('encoded image traversal and missing images cannot escape the build directory', (t) => {
  const { root, dist, file } = fixture(t);
  writeFileSync(join(root, 'outside.webp'), 'outside');
  file(
    'lojas/index.html',
    `<link rel="canonical" href="${origin}/lojas/"><img src="/%2e%2e%2foutside.webp"><img src="/missing.webp">`,
  );
  writeImageSitemap({ dir: pathToFileURL(dist + '/'), origin });
  const result = readFileSync(join(dist, 'sitemap-imagens.xml'), 'utf8');
  assert.match(result, /preserved\.jpg/);
  assert.doesNotMatch(result, /outside|missing/);
});
