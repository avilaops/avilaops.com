import test from 'node:test';
import assert from 'node:assert/strict';
import { renderSitemapIndex, renderSitemap } from '../src/lib/sitemap.ts';

const origin = 'https://avilaops.com';
const page = (path: string, kind = 'landing', overrides = {}) => ({
  data: {
    path,
    canonical: origin + (path === '/' ? '/' : path + '/'),
    kind,
    image: origin + '/og-default.png',
    ...overrides,
  },
});
const imageExists = (path: string) => path === '/og-default.png';

test('sitemap index discovers all four existing child endpoints as XML', () => {
  const xml = renderSitemapIndex(origin);
  assert.match(
    xml,
    /<sitemapindex xmlns="http:\/\/www.sitemaps.org\/schemas\/sitemap\/0.9">/,
  );
  assert.deepEqual(
    [...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map((match) => match[1]),
    [
      'https://avilaops.com/sitemap-paginas.xml',
      'https://avilaops.com/sitemap-posts.xml',
      'https://avilaops.com/sitemap-categorias.xml',
      'https://avilaops.com/sitemap-imagens.xml',
    ],
  );
  assert.match(xml, /\n  <sitemap>\n    <loc>/);
  assert.doesNotMatch(xml, /<url>/);
});

test('children partition existing canonical pages and exclude legacy or private URLs', () => {
  const pages = [
    page('/crm'),
    page('/termos-de-servico', 'legal'),
    page('/blog/guia', 'article'),
    page('/blog', 'listing'),
    page('/404'),
    page('/us/demo/auto-shop'),
    page('/en/us/demo/auto-shop'),
    page('/exemplo-landing'),
    page('/guias/guia', 'article', { canonical: origin + '/blog/guia/' }),
    page('/ca', 'landing', { canonical: origin + '/missing/' }),
    page('/criar-site', 'landing', {
      canonical: origin + '/presenca-digital/',
    }),
    page('/portfolio', 'landing', {
      canonical: 'https://bereta-rodas.avilaops.com/',
    }),
    page('/termos', 'legal', { canonical: origin + '/termos-de-servico/' }),
    page('/_next/static/chunks/old.js'),
    page('/api/private'),
    page('/painel'),
    page('/style.css'),
    page('/font.woff2'),
    page('/tracked', 'landing', { canonical: origin + '/tracked/?ref=old' }),
    page('/hash', 'landing', { canonical: origin + '/hash/#old' }),
    page('/invalid', 'landing', { canonical: 'invalid' }),
    page('/crm'),
  ];
  const locations = (
    type: 'sitemap-paginas' | 'sitemap-posts' | 'sitemap-categorias',
  ) =>
    [
      ...renderSitemap(pages, type, origin, imageExists).matchAll(
        /<loc>(.*?)<\/loc>/g,
      ),
    ].map((match) => match[1]);
  assert.deepEqual(locations('sitemap-paginas'), [
    origin + '/crm/',
    origin + '/termos-de-servico/',
  ]);
  assert.deepEqual(locations('sitemap-posts'), [origin + '/blog/guia/']);
  assert.deepEqual(locations('sitemap-categorias'), [origin + '/blog/']);
});

test('HTML children preserve reciprocal hreflang only for existing indexable translations', () => {
  const pages = [page('/crm'), page('/en/crm'), page('/marca')];
  const xml = renderSitemap(pages, 'sitemap-paginas', origin, imageExists);
  assert.equal(
    (xml.match(/hreflang="pt-BR" href="https:\/\/avilaops.com\/crm\/"/g) ?? [])
      .length,
    2,
  );
  assert.equal(
    (
      xml.match(/hreflang="en-US" href="https:\/\/avilaops.com\/en\/crm\/"/g) ??
      []
    ).length,
    2,
  );
  assert.equal(
    (
      xml.match(/hreflang="x-default" href="https:\/\/avilaops.com\/crm\/"/g) ??
      []
    ).length,
    2,
  );
  assert.doesNotMatch(xml, /href="https:\/\/avilaops.com\/en\/brand\/"/);
});

test('image sitemap emits only images that exist locally and escapes XML entities', () => {
  const pages = [
    page('/crm', 'landing', {
      image: origin + '/og-default.png?size=2&crop=center',
    }),
    page('/en/crm', 'landing', { image: '/og-default.png' }),
    page('/missing-image', 'landing', { image: origin + '/missing.webp' }),
    page('/external-image', 'landing', {
      image: 'https://brilhax.avilaops.com/photo.png',
    }),
    page('/script-image', 'landing', { image: origin + '/app.js' }),
    page('/data-image', 'landing', { image: 'data:image/png;base64,AAA' }),
  ];
  const xml = renderSitemap(pages, 'sitemap-imagens', origin, imageExists);
  assert.equal((xml.match(/<url>/g) ?? []).length, 2);
  assert.match(
    xml,
    /<image:loc>https:\/\/avilaops.com\/og-default.png\?size=2&amp;crop=center<\/image:loc>/,
  );
  assert.match(
    xml,
    /<image:loc>https:\/\/avilaops.com\/og-default.png<\/image:loc>/,
  );
  assert.doesNotMatch(xml, /missing|brilhax|app\.js|data:image|xhtml:link/);
});

test('page locations escape ampersands without changing the canonical route', () => {
  const xml = renderSitemap(
    [page('/a&b')],
    'sitemap-paginas',
    origin,
    imageExists,
  );
  assert.match(xml, /<loc>https:\/\/avilaops.com\/a&amp;b\/<\/loc>/);
  assert.doesNotMatch(xml, /<loc>[^<]*&(?!amp;)/);
});

test('image sitemap includes every valid image on a page once and rejects private files', () => {
  const xml = renderSitemap(
    [
      {
        ...page('/crm'),
        images: [
          '/og-default.png',
          origin + '/screen.webp?size=2&crop=center',
          '/screen.webp?size=2&crop=center',
          '/missing.webp',
          '/painel/private.png',
          'https://other.example/photo.jpg',
        ],
      },
    ],
    'sitemap-imagens',
    origin,
    (path) =>
      ['/og-default.png', '/screen.webp', '/painel/private.png'].includes(path),
  );
  assert.equal((xml.match(/<url>/g) ?? []).length, 1);
  assert.equal((xml.match(/<image:image>/g) ?? []).length, 2);
  assert.match(xml, /screen\.webp\?size=2&amp;crop=center/);
  assert.doesNotMatch(xml, /private|missing|other\.example/);
});

test('a page exceeding the Google image limit fails instead of silently dropping images', () => {
  const entry = {
    ...page('/gallery', 'landing', { image: '' }),
    images: Array.from({ length: 1001 }, (_, i) => `/image-${i}.webp`),
  };
  assert.throws(
    () => renderSitemap([entry], 'sitemap-imagens', origin, () => true),
    /1000/,
  );
});

test('encoded private image paths are excluded after decoding the filesystem path', () => {
  const entry = {
    ...page('/gallery', 'landing', { image: '' }),
    images: [
      '/%70ainel/private.png',
      '/painel%2fprivate.png',
      '/api%2fsecret.png',
      '/painel%5cprivate.png',
      '/%2fpainel/private.png',
      '/%5fpainel/normal.png',
    ],
  };
  const xml = renderSitemap([entry], 'sitemap-imagens', origin, () => true);
  assert.doesNotMatch(xml, /%70ainel|painel%2f|api%2f|painel%5c|%2fpainel/);
  assert.match(xml, /%5fpainel\/normal\.png/);
});
