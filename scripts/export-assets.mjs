import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';

const origin = 'https://avilaops.com';
const outputDirectory = path.resolve('public');
const reportDirectory = path.resolve('reports');
const concurrency = 6;
const offset = Number.parseInt(process.env.ASSET_OFFSET ?? '0', 10);
const limit = Number.parseInt(process.env.ASSET_LIMIT ?? '100', 10);

function outputPath(url) {
  return path.join(outputDirectory, decodeURIComponent(url.pathname).replace(/^\/+/, ''));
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

const manifest = JSON.parse(await readFile(path.join(reportDirectory, 'route-manifest.json'), 'utf8'));
const selected = manifest.assets.slice(offset, offset + limit);
const results = await pooled(selected, async (value) => {
  try {
    const url = new URL(value);
    if (url.origin !== origin) throw new Error('Unexpected asset origin');
    const response = await fetch(url, { headers: { 'user-agent': 'AvilaOpsStaticMigration/1.0 (+https://avilaops.com)' } });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const destination = outputPath(url);
    const bytes = new Uint8Array(await response.arrayBuffer());
    await mkdir(path.dirname(destination), { recursive: true });
    await writeFile(destination, bytes);
    return { url: value, status: response.status, bytes: bytes.byteLength, destination: path.relative(process.cwd(), destination) };
  } catch (error) {
    return { url: value, error: error instanceof Error ? error.message : String(error) };
  }
});

await mkdir(reportDirectory, { recursive: true });
await writeFile(path.join(reportDirectory, `assets-${offset}.json`), `${JSON.stringify(results, null, 2)}\n`);
console.log(JSON.stringify({ offset, selected: selected.length, exported: results.filter((entry) => !entry.error).length, failures: results.filter((entry) => entry.error).length }, null, 2));
if (results.some((entry) => entry.error)) process.exitCode = 1;
