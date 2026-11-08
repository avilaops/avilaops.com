import { readFileSync, readdirSync, writeFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { businessFlowTopic } from '../src/lib/business-flows.ts';

const root = 'src/content/pages';
const entries = [];
for (const file of readdirSync(root, { recursive: true }).filter((file) =>
  file.endsWith('.mdx'),
)) {
  const text = readFileSync(join(root, file), 'utf8');
  const path = JSON.parse(text.match(/^path: (.*)$/m)[1]);
  const kind = JSON.parse(text.match(/^kind: (.*)$/m)[1]);
  const topic = businessFlowTopic(path, kind);
  if (topic) entries.push({ path, kind, topic });
}
mkdirSync('reports', { recursive: true });
writeFileSync(
  'reports/business-flow-coverage.json',
  JSON.stringify(entries, null, 2) + '\n',
);
console.log(
  JSON.stringify(
    {
      pages: entries.length,
      landings: entries.filter((page) => page.kind === 'landing').length,
      articles: entries.filter((page) => page.kind === 'article').length,
    },
    null,
    2,
  ),
);
