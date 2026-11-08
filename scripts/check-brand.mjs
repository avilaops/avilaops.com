import { readFile, readdir } from 'node:fs/promises';
import path from 'node:path';
import { normalizeBrandText } from './lib/brand.mjs';

const extensions = new Set(['.mdx', '.astro', '.jsx', '.tsx', '.ts', '.js', '.json', '.html', '.svg', '.xml', '.txt']);
async function files(directory) {
  const result = [];
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const filename = path.join(directory, entry.name);
    if (entry.isDirectory()) result.push(...await files(filename));
    else if (extensions.has(path.extname(entry.name))) result.push(filename);
  }
  return result;
}
const targets = [...await files('src'), ...await files('config'), ...await files('static')];
const failures = [];
for (const filename of targets) {
  const text = await readFile(filename, 'utf8');
  if (normalizeBrandText(text) !== text) failures.push(filename);
}
if (failures.length) {
  console.error('Use Avila sem acento, nomes de aplicações sem prefixo e textos sem travessões:\n' + failures.join('\n'));
  process.exitCode = 1;
} else console.log(`Padrão da marca verificado em ${targets.length} arquivos.`);
