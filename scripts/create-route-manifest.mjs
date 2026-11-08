import { createHash } from 'node:crypto';
import { mkdir, readFile, stat, writeFile } from 'node:fs/promises';
import path from 'node:path';

const origin = 'https://avilaops.com';
const outputDirectory = path.resolve('public');
const reportDirectory = path.resolve('reports');

function decodeXml(value) {
  return value.replaceAll('&amp;', '&').replaceAll('&lt;', '<').replaceAll('&gt;', '>').replaceAll('&quot;', '"').replaceAll('&#39;', "'");
}

function values(xml, tag) {
  return [...xml.matchAll(new RegExp(`<${tag}>([^<]+)</${tag}>`, 'gi'))].map((match) => decodeXml(match[1].trim()));
}

function destination(url) {
  const pathname = decodeURIComponent(url.pathname);
  const segment = pathname === '/' ? '' : pathname.replace(/^\/+|\/+$/g, '');
  return path.join(outputDirectory, segment, 'index.html');
}

function assetUrls(html) {
  const urls = new Set();
  const expression = /(?:src|href|poster)\s*=\s*["']([^"'#?]+)(?:\?[^"']*)?["']/gi;
  for (const match of html.matchAll(expression)) {
    try {
      const url = new URL(match[1], origin);
      const extension = path.posix.extname(url.pathname).toLowerCase();
      if (url.origin === origin && ['.avif', '.css', '.gif', '.ico', '.jpeg', '.jpg', '.js', '.png', '.svg', '.webp', '.woff', '.woff2'].includes(extension)) urls.add(url.href);
    } catch {}
  }
  return urls;
}

const index = await (await fetch(`${origin}/sitemap.xml`)).text();
const sitemapUrls = values(index, 'loc');
const sitemapDocuments = await Promise.all(sitemapUrls.map(async (url) => ({ url, xml: await (await fetch(url)).text() })));
await mkdir(outputDirectory, { recursive: true });
await writeFile(path.join(outputDirectory, 'sitemap.xml'), index);
for (const sitemap of sitemapDocuments) {
  const file = path.join(outputDirectory, new URL(sitemap.url).pathname.replace(/^\/+/, ''));
  await mkdir(path.dirname(file), { recursive: true });
  await writeFile(file, sitemap.xml);
}
const robots = await (await fetch(`${origin}/robots.txt`)).text();
await writeFile(path.join(outputDirectory, 'robots.txt'), robots);
await writeFile(path.join(outputDirectory, '_headers'), '/midia/*\n  Cache-Control: public, max-age=31536000, immutable\n');
const routes = new Set();
const assets = new Set();
for (const sitemap of sitemapDocuments) {
  for (const value of values(sitemap.xml, 'loc')) {
    const url = new URL(value);
    if (url.origin === origin) routes.add(url.href);
  }
  for (const value of values(sitemap.xml, 'image:loc')) {
    const url = new URL(value);
    if (url.origin === origin) assets.add(url.href);
  }
}

const routeResults = [];
for (const value of [...routes].sort()) {
  const url = new URL(value);
  const file = destination(url);
  try {
    await stat(file);
    const html = await readFile(file, 'utf8');
    for (const asset of assetUrls(html)) assets.add(asset);
    routeResults.push({ url: value, destination: path.relative(process.cwd(), file), title: html.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1].trim() ?? null, sha256: createHash('sha256').update(html).digest('hex') });
  } catch (error) {
    routeResults.push({ url: value, error: error instanceof Error ? error.message : String(error) });
  }
}

const manifest = {
  origin,
  exportedAt: new Date().toISOString(),
  sitemapIndexUrl: `${origin}/sitemap.xml`,
  sitemapUrls,
  routes: routeResults,
  assets: [...assets].sort(),
  summary: {
    routesDiscovered: routes.size,
    routesExported: routeResults.filter((route) => !route.error).length,
    routeFailures: routeResults.filter((route) => route.error).length,
    assetsDiscovered: assets.size,
  },
};
await writeFile(path.join(reportDirectory, 'route-manifest.json'), `${JSON.stringify(manifest, null, 2)}\n`);
console.log(JSON.stringify(manifest.summary, null, 2));
if (manifest.summary.routeFailures) process.exitCode = 1;
