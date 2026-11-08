import { readdir, readFile, stat } from 'node:fs/promises';
import path from 'node:path';

const manifest = JSON.parse(await readFile('reports/route-manifest.json', 'utf8'));
const { summary } = manifest;

if (summary.routesDiscovered === 0) throw new Error('No public routes were discovered.');
if (summary.routesExported !== summary.routesDiscovered) throw new Error(`${summary.routeFailures} route(s) failed to export.`);

for (const route of manifest.routes) {
  if (route.error) throw new Error(`Route export failed: ${route.url}`);
  await stat(route.destination);
}

for (const required of ['public/robots.txt', 'public/sitemap.xml', 'public/sitemap-paginas.xml', 'public/sitemap-posts.xml', 'public/sitemap-categorias.xml', 'public/sitemap-imagens.xml']) {
  await stat(required);
}

const assetReportFiles = (await readdir('reports')).filter((file) => /^assets-\d+\.json$/.test(file));
const exportedAssets = new Set();
for (const file of assetReportFiles) {
  const report = JSON.parse(await readFile(path.join('reports', file), 'utf8'));
  for (const asset of report) {
    if (asset.error) throw new Error(`Asset export failed: ${asset.url}: ${asset.error}`);
    exportedAssets.add(asset.url);
    await stat(asset.destination);
  }
}

if (exportedAssets.size !== summary.assetsDiscovered) {
  throw new Error(`Expected ${summary.assetsDiscovered} assets, found ${exportedAssets.size}.`);
}

console.log(JSON.stringify({ ...summary, assetsExported: exportedAssets.size }, null, 2));
