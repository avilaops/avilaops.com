import fs from 'node:fs';
import path from 'node:path';

const redirects = JSON.parse(fs.readFileSync('config/redirects.json', 'utf8'));
const rules = new Map();

function addRedirect(source, target) {
  const pathname = source.replace(/\/$/, '');
  const destination = `${String(target).replace(/\/$/, '')}/`;
  rules.set(pathname, destination);
  rules.set(`${pathname}/`, destination);
}

for (const [source, target] of Object.entries(redirects)) {
  addRedirect(source, target);
}

// Static Pages deployments do not execute the Astro redirect middleware.
// Register only legacy guides whose destinations exist in the built sitemap.
const output = path.resolve('dist');
const visited = new Set();
function pageLocations(file) {
  if (!file.startsWith(output + path.sep)) throw new Error('Sitemap outside dist');
  if (visited.has(file)) return [];
  visited.add(file);
  const xml = fs.readFileSync(file, 'utf8');
  const locations = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1]);
  if (/<sitemapindex(?:\s|>)/.test(xml)) {
    return locations.flatMap((location) => {
      const relative = new URL(location).pathname.replace(/^\/+/, '');
      return pageLocations(path.resolve(output, relative));
    });
  }
  return locations;
}
for (const location of pageLocations(path.join(output, 'sitemap.xml'))) {
  const { pathname } = new URL(location);
  if (pathname.startsWith('/blog/')) {
    addRedirect(`/guias/${pathname.slice('/blog/'.length)}`, pathname);
  }
}

fs.writeFileSync(
  'dist/_redirects',
  [...rules].map(([source, target]) => `${source} ${target} 301`).join('\n') + '\n',
);
