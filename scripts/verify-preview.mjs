import { readFile, writeFile } from 'node:fs/promises';

const previewOrigin = process.env.PREVIEW_ORIGIN;
if (!previewOrigin) throw new Error('Set PREVIEW_ORIGIN to the Worker preview URL.');

const manifest = JSON.parse(await readFile('reports/route-manifest.json', 'utf8'));
const concurrency = 12;

function titleFromHtml(html) {
  return html.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1].trim() ?? null;
}

function canonicalFromHtml(html) {
  return html.match(/<link\s+rel=["']canonical["']\s+href=["']([^"']+)["']/i)?.[1] ?? null;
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

const routes = await pooled(manifest.routes, async (route) => {
  const source = new URL(route.url);
  const target = new URL(source.pathname, previewOrigin);
  try {
    const response = await fetch(target);
    const html = await response.text();
    const title = titleFromHtml(html);
    const canonical = canonicalFromHtml(html);
    const failure = !response.ok
      ? `HTTP ${response.status}`
      : title !== route.title
        ? `title differs: expected ${JSON.stringify(route.title)}, received ${JSON.stringify(title)}`
        : canonical !== route.url
          ? `canonical differs: expected ${route.url}, received ${canonical}`
          : null;
    return { url: route.url, previewUrl: target.href, status: response.status, failure };
  } catch (error) {
    return { url: route.url, previewUrl: target.href, failure: error instanceof Error ? error.message : String(error) };
  }
});

const required = await pooled(['/robots.txt', '/sitemap.xml', '/sitemap-paginas.xml', '/sitemap-posts.xml', '/sitemap-categorias.xml', '/sitemap-imagens.xml'], async (pathname) => {
  const response = await fetch(new URL(pathname, previewOrigin));
  return { pathname, status: response.status, failure: response.ok ? null : `HTTP ${response.status}` };
});

const assetIndexes = [...new Set([0, 17, 43, 89, 131, 181, 223, 271, 317, 359, 401, manifest.assets.length - 1])].filter((index) => index < manifest.assets.length);
const assets = await pooled(assetIndexes.map((index) => manifest.assets[index]), async (asset) => {
  const source = new URL(asset);
  const response = await fetch(new URL(source.pathname, previewOrigin));
  return { asset, status: response.status, failure: response.ok ? null : `HTTP ${response.status}` };
});

const result = {
  previewOrigin,
  checkedAt: new Date().toISOString(),
  routes: { checked: routes.length, failures: routes.filter((route) => route.failure) },
  required: { checked: required.length, failures: required.filter((entry) => entry.failure) },
  assets: { checked: assets.length, failures: assets.filter((asset) => asset.failure) },
};
await writeFile('reports/preview-validation.json', `${JSON.stringify(result, null, 2)}\n`);
console.log(JSON.stringify({
  previewOrigin,
  routesChecked: result.routes.checked,
  routeFailures: result.routes.failures.length,
  requiredChecked: result.required.checked,
  requiredFailures: result.required.failures.length,
  assetsChecked: result.assets.checked,
  assetFailures: result.assets.failures.length,
}, null, 2));
if (result.routes.failures.length || result.required.failures.length || result.assets.failures.length) process.exitCode = 1;
