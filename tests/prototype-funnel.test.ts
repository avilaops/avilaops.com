import { test } from 'node:test';
import assert from 'node:assert/strict';
import { briefingPreset } from '../src/lib/marketing.ts';
// @ts-ignore JS measurement module has no declarations.
import { sanitizeEvent } from '../static/measurement/core.mjs';

test('prototype campaign aliases and legacy links', () => {
  assert.equal(briefingPreset('?solucao=erp'), 'erp');
  assert.equal(briefingPreset('?solucao=e-commerce-b2b'), 'e-commerce');
  assert.equal(briefingPreset('?interesse=crm'), 'crm');
  assert.equal(briefingPreset('?solucao=invalid'), '');
});
test('prototype funnel events allow only approved parameters', () => {
  for (const name of ['form_start', 'solution_selected', 'form_submit', 'whatsapp_click']) {
    const event = sanitizeEvent(name, { form_type: 'prototype', feature_name: 'erp', email: 'person@example.com', message: 'private' });
    assert.deepEqual(event, { name, parameters: { form_type: 'prototype', feature_name: 'erp' } });
  }
});
