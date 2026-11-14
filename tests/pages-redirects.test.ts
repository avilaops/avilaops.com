import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

const script = fileURLToPath(new URL('../cloudflare/prepare-pages.mjs', import.meta.url));

function prepare(index = false) {
  const directory = mkdtempSync(path.join(os.tmpdir(), 'avila-pages-redirects-'));
  try {
    mkdirSync(path.join(directory, 'config'));
    mkdirSync(path.join(directory, 'dist'));
    writeFileSync(path.join(directory, 'config/redirects.json'), JSON.stringify({
      '/comparativos/site-profissional-vs-instagram': '/site-profissional-vs-instagram',
      '/guias': '/blog',
      '/guias/': '/blog',
      '/prompts': '/guias/ia/prompts-para-ia/',
      '/prompts/': '/guias/ia/prompts-para-ia/',
    }));
    writeFileSync(path.join(directory, 'dist/sitemap.xml'), `<?xml version="1.0"?>
      <urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
        <url><loc>https://avilaops.com/blog/</loc></url>
        <url><loc>https://avilaops.com/blog/como-automatizar-minha-empresa/</loc></url>
        <url><loc>https://avilaops.com/en/blog/como-automatizar-minha-empresa/</loc></url>
        <url><loc>https://avilaops.com/guias/ia/</loc></url>
        <url><loc>https://avilaops.com/guias/ia/prompts-para-ia/</loc></url>
      </urlset>`);
    if (index) {
      writeFileSync(path.join(directory, 'dist/sitemap-posts.xml'), readFileSync(path.join(directory, 'dist/sitemap.xml'), 'utf8'));
      writeFileSync(path.join(directory, 'dist/sitemap.xml'), '<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><sitemap><loc>https://avilaops.com/sitemap-posts.xml</loc></sitemap></sitemapindex>');
    }
    execFileSync(process.execPath, [script], { cwd: directory });
    return readFileSync(path.join(directory, 'dist/_redirects'), 'utf8').trim().split('\n');
  } finally {
    assert.equal(path.dirname(directory), path.resolve(os.tmpdir()));
    rmSync(directory, { recursive: true, force: true });
  }
}

test('Pages retorna 301 para aliases com e sem barra final', () => {
  const rules = prepare();
  assert.ok(rules.includes('/comparativos/site-profissional-vs-instagram /site-profissional-vs-instagram/ 301'));
  assert.ok(rules.includes('/comparativos/site-profissional-vs-instagram/ /site-profissional-vs-instagram/ 301'));
  assert.equal(new Set(rules.map((rule) => rule.split(' ')[0])).size, rules.length);
});

test('Pages restaura cada guia antigo para o artigo publicado no blog', () => {
  const rules = prepare();
  assert.ok(rules.includes('/guias/como-automatizar-minha-empresa /blog/como-automatizar-minha-empresa/ 301'));
  assert.ok(rules.includes('/guias/como-automatizar-minha-empresa/ /blog/como-automatizar-minha-empresa/ 301'));
});

test('a migração preserva os guias de IA e não cria redirecionamentos para páginas atuais', () => {
  const rules = prepare();
  assert.ok(rules.includes('/prompts/ /guias/ia/prompts-para-ia/ 301'));
  assert.ok(rules.includes('/guias/ /blog/ 301'));
  assert.ok(rules.every((rule) => !/^\/(blog|en|guias\/ia)(?:\/| )/.test(rule)));
});

test('o índice de sitemaps conserva os redirecionamentos dos artigos dos arquivos filhos', () => {
  const rules = prepare(true);
  assert.ok(rules.includes('/guias/como-automatizar-minha-empresa/ /blog/como-automatizar-minha-empresa/ 301'));
  assert.ok(rules.every((rule) => !rule.includes('sitemap-posts.xml')));
});
