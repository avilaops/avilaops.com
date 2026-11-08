import assert from 'node:assert/strict';
import { test } from 'node:test';
import { businessFlowTopic, getBusinessFlow } from '../src/lib/business-flows.ts';

test('produtos e traduções recebem fluxos correspondentes ao processo', () => {
  for (const [path, topic] of Object.entries({ '/crm': 'crm', '/erp': 'erp', '/lojas': 'commerce', '/mail': 'mail', '/cms': 'cms', '/tms': 'tms', '/engops': 'engineering', '/n8n': 'automation' })) {
    assert.equal(businessFlowTopic(path), topic);
    assert.equal(businessFlowTopic('/en' + path + '/'), topic);
  }
  assert.notDeepEqual(getBusinessFlow('crm').steps, getBusinessFlow('erp').steps);
});
test('conteúdo sem processo não recebe um diagrama comercial genérico', () => {
  assert.equal(businessFlowTopic('/politica-de-privacidade', 'legal'), null);
  assert.equal(businessFlowTopic('/blog', 'listing'), null);
  assert.equal(businessFlowTopic('/blog/novembro-azul', 'article'), null);
  assert.equal(businessFlowTopic('/exemplo-landing'), null);
  assert.equal(businessFlowTopic('/blog/como-escolher-um-crm', 'article'), 'crm');
  assert.equal(businessFlowTopic('/en/blog/configurar-dns', 'article'), 'infrastructure');
});
test('rótulos e explicações são localizados em todas as etapas', () => {
  const pt = getBusinessFlow('automation');
  const en = getBusinessFlow('automation', true);
  assert.equal(pt.steps.length, 5);
  assert.equal(en.steps.length, 5);
  assert.notEqual(pt.title, en.title);
  pt.steps.forEach((step, i) => {
    assert.equal(step.id, en.steps[i].id);
    assert.notEqual(step.label, en.steps[i].label);
    assert.notEqual(step.description, en.steps[i].description);
  });
});
