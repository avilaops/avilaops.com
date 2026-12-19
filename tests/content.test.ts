import assert from 'node:assert/strict';
import { test } from 'node:test';
import { toPageHref, toPageSlug, assertUniquePagePaths, createLibraryIndex, filterLibrary, relatedArticles } from '../src/lib/content.ts';

const page = (path: string, kind = 'article', category = 'Operação') => ({
  id: path,
  data: { path, kind, category, heading: `Guia ${path}`, description: 'Informações para a empresa' },
});

test('links e slugs preservam a raiz e normalizam somente a barra final', () => {
  assert.equal(toPageHref('/'), '/');
  assert.equal(toPageSlug('/'), undefined);
  assert.equal(toPageHref('/guias/ia'), '/guias/ia/');
  assert.equal(toPageHref('/guias/ia/'), '/guias/ia/');
  assert.equal(toPageSlug('/guias/ia/'), 'guias/ia');
});

test('o catálogo rejeita rotas duplicadas mesmo quando só muda a barra final', () => {
  assert.throws(() => assertUniquePagePaths([page('/crm'), page('/crm/')]), /duplicad.*crm/i);
  assert.doesNotThrow(() => assertUniquePagePaths([page('/'), page('/crm')]));
});

test('o catálogo impede paths que não representam páginas internas', () => {
  for (const path of ['https://example.com', '//outro-host', '/blog?query=1', '/blog#titulo', '/blog/../crm', '/blog//guia', 'blog/guia']) {
    assert.throws(() => assertUniquePagePaths([page(path)]), /inválid/i, path);
  }
});

test('o índice da biblioteca só transporta os campos necessários dos artigos', () => {
  const entries = createLibraryIndex([page('/blog/a'), page('/crm', 'landing'), page('/blog/pagina/2', 'listing')]);
  assert.deepEqual(entries, [{ path: '/blog/a', title: 'Guia /blog/a', description: 'Informações para a empresa', category: 'Operação' }]);
});

test('a busca ignora caixa e acentos, mantém a ordem e combina categoria e texto', () => {
  const entries = [
    { path: '/a', title: 'Automação no atendimento', description: 'WhatsApp', category: 'Operação' },
    { path: '/b', title: 'Automação comercial', description: 'Vendas', category: 'Vendas' },
  ];
  assert.deepEqual(filterLibrary(entries, 'AUTOMACAO', 'Todos').map(e => e.path), ['/a', '/b']);
  assert.deepEqual(filterLibrary(entries, 'automação', 'Vendas').map(e => e.path), ['/b']);
  assert.deepEqual(filterLibrary(entries, 'semresultado', 'Todos'), []);
  assert.deepEqual(filterLibrary(entries, '', 'Todos'), entries);
});

test('relacionados excluem a própria página e páginas que não são artigos', () => {
  const current = page('/blog/a');
  const pages = [current, page('/blog/b'), page('/crm', 'landing'), page('/blog/c', 'article', 'Vendas'), page('/blog/d')];
  assert.deepEqual(relatedArticles(pages, current, 1).map(p => p.data.path), ['/blog/b']);
  assert.deepEqual(relatedArticles(pages, current).map(p => p.data.path), ['/blog/b', '/blog/d']);
});

 test('biblioteca ordena por publicação, com desempate e datas ausentes no final, em ambos os idiomas', () => {
  for (const language of ['pt-BR', 'en-US']) {
    const dated = (path: string, published: string, modified = '') => {
      const base = page(path);
      return { ...base, data: { ...base.data, language, published, modified } };
    };
    const pages = [
      dated('/a-antigo', '2026-01-01', '2026-12-31'),
      dated('/z-novo', '2026-12-19T12:00:00Z'),
      dated('/b-novo', '2026-12-19T12:00:00Z'),
      dated('/sem-data', ''),
      dated('/invalido', 'invalid'),
    ];
    const entries = createLibraryIndex(pages, language);
    assert.deepEqual(entries.map(e => e.path), ['/b-novo', '/z-novo', '/a-antigo', '/invalido', '/sem-data']);
    assert.deepEqual(filterLibrary(entries, '', 'Operação'), entries);
  }
});
