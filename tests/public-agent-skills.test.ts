import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

test('o índice público de skills verifica os bytes exatos de cada artefato publicado', () => {
  const root = new URL('../static/', import.meta.url);
  const index = JSON.parse(readFileSync(new URL('.well-known/agent-skills/index.json', root), 'utf8'));
  for (const skill of index.skills) {
    const url = new URL(skill.url, 'https://avilaops.com');
    assert.equal(url.origin, 'https://avilaops.com');
    assert.ok(url.pathname.startsWith('/.well-known/agent-skills/'));
    const bytes = readFileSync(new URL('.' + url.pathname, root));
    assert.equal(skill.digest, 'sha256:' + createHash('sha256').update(bytes).digest('hex'), skill.name);
    assert.match(bytes.toString('utf8'), new RegExp(`^---\\nname: ${skill.name}\\n`));
  }
});
