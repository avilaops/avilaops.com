import assert from 'node:assert/strict';
import { test } from 'node:test';
import { filterLibrary } from '../src/lib/content.ts';
import { readLibraryState, writeLibraryState } from '../src/lib/library-state.ts';
import { readingProgress } from '../src/lib/reading.ts';

test('a busca combina palavras fora de ordem e desconsidera espaços adicionais', () => {
  const entries = [
    { path: '/a', title: 'Automação no WhatsApp', description: 'Organize o atendimento', category: 'Vendas' },
    { path: '/b', title: 'Automação da operação', description: 'Organize a rotina', category: 'Operação' },
  ];
  assert.deepEqual(filterLibrary(entries, '  ATENDIMENTO   automacao ', 'Todos').map(e => e.path), ['/a']);
  assert.deepEqual(filterLibrary(entries, 'vendas whatsapp', 'Todos').map(e => e.path), ['/a']);
  assert.equal(filterLibrary(entries, '   ', 'Todos').length, 2);
  assert.equal(filterLibrary(entries, 'whatsapp rotina', 'Todos').length, 0);
});

test('filtros e quantidade de guias podem ser recuperados de um link', () => {
  const state = { query: 'automação WhatsApp', category: 'Vendas', limit: 36 };
  const search = writeLibraryState('?utm_source=campanha', state);
  assert.deepEqual(readLibraryState(search, ['Vendas', 'Operação']), state);
  assert.equal(new URLSearchParams(search).get('utm_source'), 'campanha');
});

test('limpar a busca remove somente seus parâmetros e mantém o link limpo', () => {
  const state = { query: '', category: 'Todos', limit: 12 };
  assert.equal(writeLibraryState('?q=crm&tema=Vendas&mostrar=36', state), '');
  assert.equal(writeLibraryState('?q=crm&utm_source=email', state), '?utm_source=email');
});

test('parâmetros inválidos não criam filtros sem resultados artificiais', () => {
  assert.deepEqual(readLibraryState('?tema=Inexistente&mostrar=NaN', ['Vendas']), { query: '', category: 'Todos', limit: 12 });
  assert.equal(readLibraryState('?mostrar=-40', []).limit, 12);
  assert.equal(readLibraryState('?mostrar=9999999', []).limit, 1000);
  assert.equal(readLibraryState('?q=' + 'x'.repeat(400), []).query.length, 240);
});

test('o progresso considera apenas a área do artigo e fica entre zero e cem', () => {
  assert.equal(readingProgress(0, 100, 2000, 1000), 0);
  assert.equal(readingProgress(350, 100, 2000, 1000), 25);
  assert.equal(readingProgress(1100, 100, 2000, 1000), 100);
  assert.equal(readingProgress(2000, 100, 2000, 1000), 100);
  assert.equal(readingProgress(0, 100, 300, 800), 100);
  assert.equal(readingProgress(0, 100, 0, 800), 0);
});
