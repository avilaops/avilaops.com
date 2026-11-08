import { createHash } from 'node:crypto';
import { mkdir, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';

const origin = 'https://avilaops.com';
const sitemapIndexUrl = `${origin}/sitemap.xml`;
const outputDirectory = path.resolve('public');
const reportDirectory = path.resolve('reports');
const concurrency = 6;

function digest(value) {
  return createHash('sha256').update(value).digest('hex');
}

function decodeXml(value) {
  return value
    .replaceAll('&amp;', '&')
    .replaceAll('&lt;', '<')
    .replaceAll('&gt;', '>')
    .replaceAll('&quot;', '"')
    .replaceAll('&#39;', "'");
}

function locValues(xml, tag = 'loc') {
  const expression = new RegExp(`<${tag}>([^<]+)</${tag}>`, 'gi');
  return [...xml.matchAll(expression)].map((match) => decodeXml(match[1].trim()));
}

function sameOriginUrl(value) {
  try {
    const url = new URL(value, origin);
    return url.origin === origin ? url : null;
  } catch {
    return null;
  }
}

function outputPath(url, contentType) {
  const pathname = decodeURIComponent(url.pathname);
  const isHtml = contentType?.includes('text/html') || !path.posix.extname(pathname);
  if (isHtml) {
    const segment = pathname === '/' ? '' : pathname.replace(/^\/+|\/+$/g, '');
    return path.join(outputDirectory, segment, 'index.html');
  }
  return path.join(outputDirectory, pathname.replace(/^\/+/, ''));
}

async function fetchRequired(url) {
  const response = await fetch(url, {
    headers: { 'user-agent': 'AvilaOpsStaticMigration/1.0 (+https://avilaops.com)' },
    redirect: 'follow',
  });
  if (!response.ok) {
    throw new Error(`${url} returned HTTP ${response.status}`);
  }
  return response;
}

async function writeResponse(url, response) {
  const bytes = new Uint8Array(await response.arrayBuffer());
  const destination = outputPath(url, response.headers.get('content-type') ?? '');
  await mkdir(path.dirname(destination), { recursive: true });
  await writeFile(destination, bytes);
  return { destination: path.relative(process.cwd(), destination), bytes: bytes.byteLength };
}

function titleFromHtml(html) {
  return html.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1].trim() ?? null;
}

function assetUrlsFromHtml(html) {
  const urls = new Set();
  const expression = /(?:src|href|poster)\s*=\s*["']([^"'#?]+)(?:\?[^"']*)?["']/gi;
  for (const match of html.matchAll(expression)) {
    const url = sameOriginUrl(match[1]);
    if (!url) continue;
    const extension = path.posix.extname(url.pathname).toLowerCase();
    if (['.avif', '.css', '.gif', '.ico', '.jpeg', '.jpg', '.js', '.png', '.svg', '.webp', '.woff', '.woff2'].includes(extension)) {
      urls.add(url.href);
    }
  }
  return urls;
}

async function pooled(items, callback) {
  const results = [];
  let next = 0;
  async function worker() {
    while (next < items.length) {
      const index = next++;
      results[index] = await callback(items[index]);
    }
  }
  await Promise.all(Array.from({ length: Math.min(concurrency, items.length) }, worker));
  return results;
}

async function main() {
  await rm(outputDirectory, { recursive: true, force: true });
  await mkdir(outputDirectory, { recursive: true });
  await mkdir(reportDirectory, { recursive: true });

  const sitemapIndex = await (await fetchRequired(sitemapIndexUrl)).text();
  const sitemapUrls = locValues(sitemapIndex);
  const sitemapDocuments = await pooled(sitemapUrls, async (url) => ({ url, xml: await (await fetchRequired(url)).text() }));

  const routes = new Set();
  const sitemapAssets = new Set();
  for (const sitemap of sitemapDocuments) {
    for (const value of locValues(sitemap.xml)) {
      const url = sameOriginUrl(value);
      if (url) routes.add(url.href);
    }
    for (const value of locValues(sitemap.xml, 'image:loc')) {
      const url = sameOriginUrl(value);
      if (url) sitemapAssets.add(url.href);
    }
  }

  const pageResults = await pooled([...routes].sort(), async (url) => {
    try {
      const response = await fetchRequired(url);
      const html = await response.text();
      const destination = outputPath(new URL(url), response.headers.get('content-type') ?? 'text/html');
      await mkdir(path.dirname(destination), { recursive: true });
      await writeFile(destination, html);
      return {
        url,
        status: response.status,
        title: titleFromHtml(html),
        sha256: digest(html),
        destination: path.relative(process.cwd(), destination),
        assets: [...assetUrlsFromHtml(html)],
      };
    } catch (error) {
      return { url, error: error instanceof Error ? error.message : String(error) };
    }
  });

  for (const page of pageResults) {
    for (const asset of page.assets ?? []) sitemapAssets.add(asset);
  }
  const assets = [...sitemapAssets].sort();
  const routeManifest = {
    origin,
    exportedAt: new Date().toISOString(),
    sitemapIndexUrl,
    sitemapUrls,
    routes: pageResults,
    assets,
    summary: {
      routesDiscovered: routes.size,
      routesExported: pageResults.filter((entry) => !entry.error).length,
      routeFailures: pageResults.filter((entry) => entry.error).length,
      assetsDiscovered: assets.length,
    },
  };
  await writeFile(path.join(reportDirectory, 'route-manifest.json'), `${JSON.stringify(routeManifest, null, 2)}\n`);

  if (process.env.SKIP_ASSETS === 'true') {
    console.log(JSON.stringify(routeManifest.summary, null, 2));
    return;
  }

  const assetResults = await pooled(assets, async (url) => {
    try {
      const response = await fetchRequired(url);
      const written = await writeResponse(new URL(url), response);
      return { url, status: response.status, ...written };
    } catch (error) {
      return { url, error: error instanceof Error ? error.message : String(error) };
    }
  });

  const robots = await fetchRequired(`${origin}/robots.txt`);
  await writeResponse(new URL(`${origin}/robots.txt`), robots);
  await writeFile(path.join(outputDirectory, '_headers'), '/assets/*\n  Cache-Control: public, max-age=31536000, immutable\n');

  const manifest = {
    origin,
    exportedAt: new Date().toISOString(),
    sitemapIndexUrl,
    sitemapUrls,
    routes: pageResults,
    assets: assetResults,
    summary: {
      routesDiscovered: routes.size,
      routesExported: pageResults.filter((entry) => !entry.error).length,
      routeFailures: pageResults.filter((entry) => entry.error).length,
      assetsDiscovered: assets.length,
      assetsExported: assetResults.filter((entry) => !entry.error).length,
      assetFailures: assetResults.filter((entry) => entry.error).length,
    },
  };
  await writeFile(path.join(reportDirectory, 'export-manifest.json'), `${JSON.stringify(manifest, null, 2)}\n`);
  console.log(JSON.stringify(manifest.summary, null, 2));
  if (manifest.summary.routeFailures || manifest.summary.assetFailures) process.exitCode = 1;
}

await main();
