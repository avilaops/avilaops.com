import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createMicrosoftUet } from '../src/lib/microsoft-uet.ts';

test('UET blocks before consent, grants before loading once, and supports withdrawal', () => {
  const calls: unknown[][] = [];
  const uet = createMicrosoftUet({ enabled: true, push: (...args) => calls.push(args), load: () => calls.push(['load']) });
  assert.deepEqual(calls, [['consent', 'default', { ad_storage: 'denied' }]]);
  uet.apply(false);
  assert.equal(calls.some(c => c[0] === 'load'), false);
  uet.apply(true);
  assert.deepEqual(calls.slice(-2), [['consent', 'update', { ad_storage: 'granted' }], ['load']]);
  uet.apply(true);
  uet.apply(false);
  assert.deepEqual(calls.at(-1), ['consent', 'update', { ad_storage: 'denied' }]);
  uet.apply(true);
  assert.equal(calls.filter(c => c[0] === 'load').length, 1);
});

test('UET never starts on other hosts or preview', () => {
  const calls: unknown[][] = [];
  const uet = createMicrosoftUet({ enabled: false, push: (...args) => calls.push(args), load: () => calls.push(['load']) });
  uet.apply(true);
  assert.deepEqual(calls, []);
});
