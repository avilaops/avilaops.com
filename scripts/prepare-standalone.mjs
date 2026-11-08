import { cp, mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';

// Preserve public/ as the original CMS snapshot. Deploy only this derived copy.
const outputDirectory = 'standalone';
const contactHtml = await readFile('public/contato/index.html', 'utf8');
const whatsappUrl = contactHtml.match(/href="(https:\/\/wa\.me\/\d+)"/)?.[1];
if (!whatsappUrl) throw new Error('The exported contact page has no WhatsApp number.');

const manifest = JSON.parse(await readFile('reports/route-manifest.json', 'utf8'));
const replacements = [];
const pages = [];
for (const route of manifest.routes) {
  const relativePath = path.relative(path.resolve('public'), path.resolve(route.destination));
  if (relativePath.startsWith('..') || path.isAbsolute(relativePath)) {
    throw new Error(`Route outside public/: ${route.destination}`);
  }
  const original = await readFile(route.destination, 'utf8');
  const forms = original.match(/<form\b[^>]*>[\s\S]*?<\/form>/gi) ?? [];
  if (!forms.length) continue;
  if (!['/contato', '/mail'].includes(new URL(route.url).pathname.replace(/\/$/, ''))) {
    throw new Error(`Unexpected form requires review: ${route.url}`);
  }
  const html = original.replace(/<form\b[^>]*>[\s\S]*?<\/form>/gi,
    `<p>Converse com nossa equipe pelo WhatsApp para contar o que sua empresa precisa.</p><p><a class="botao" href="${whatsappUrl}">Conversar pelo WhatsApp</a></p>`);
  pages.push({ relativePath, html });
  replacements.push({ url: route.url, forms: forms.length, whatsappUrl });
}
if (replacements.length !== 2) throw new Error('Expected the contact and mail forms.');

await mkdir(outputDirectory, { recursive: true });
await cp('public', outputDirectory, { recursive: true });
for (const page of pages) {
  await writeFile(path.join(outputDirectory, page.relativePath), page.html);
}
await writeFile('reports/standalone-preparation.json', `${JSON.stringify({
  preparedAt: new Date().toISOString(), outputDirectory, replacements,
}, null, 2)}\n`);
console.log(JSON.stringify({ outputDirectory, replacements }, null, 2));
