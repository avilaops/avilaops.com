import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createConsentController } from '../src/lib/consent.ts';

function fixture(enabled = true) {
  const events: object[] = [];
  let starts = 0;
  let clears = 0;
  const controller = createConsentController({
    enabled,
    push: (event) => events.push(event),
    start: () => { starts += 1; events.push({ event: 'gtm.js' }); },
    clear: () => { clears += 1; },
  });
  return { controller, events, starts: () => starts, clears: () => clears };
}

test('sem escolha e com recusa não inicializa a medição', () => {
  const f = fixture();
  f.controller.apply({});
  f.controller.apply({ analytics: false, marketing: false });
  assert.equal(f.starts(), 0);
  assert.equal(f.clears(), 1);
  assert.deepEqual(f.events, [{ event: 'avila_consent_update', avila_consent_analytics: false, avila_consent_marketing: false }]);
});

test('o aceite atualiza consentimento antes da primeira visita e não duplica a inicialização', () => {
  const f = fixture();
  f.controller.apply({ analytics: false, marketing: false });
  f.controller.apply({ analytics: true, marketing: false });
  f.controller.apply({ analytics: true, marketing: false });
  assert.equal(f.starts(), 1);
  assert.deepEqual(f.events.slice(-2), [{ event: 'avila_consent_update', avila_consent_analytics: true, avila_consent_marketing: false }, { event: 'gtm.js' }]);
});

test('a preferência persistida permite inicializar uma vez e a revogação retira o consentimento', () => {
  const f = fixture();
  f.controller.apply({ analytics: true, marketing: true });
  f.controller.apply({ analytics: false, marketing: false });
  f.controller.apply({ analytics: true, marketing: false });
  assert.equal(f.starts(), 1);
  assert.ok(f.clears() >= 1);
  assert.deepEqual(f.events[2], { event: 'avila_consent_update', avila_consent_analytics: false, avila_consent_marketing: false });
});

test('publicidade isolada não concede analytics e preview não inicia coleta', () => {
  const f = fixture();
  f.controller.apply({ analytics: false, marketing: true });
  assert.equal(f.starts(), 0);
  assert.equal((f.events[0] as Record<string, unknown>).avila_consent_analytics, false);
  const preview = fixture(false);
  preview.controller.apply({ analytics: true, marketing: true });
  assert.equal(preview.starts(), 0);
  assert.equal(preview.events.length, 0);
});
