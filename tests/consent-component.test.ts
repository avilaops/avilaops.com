import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { test } from 'node:test';
import ts from 'typescript';
import { createConsentController } from '../src/lib/consent.ts';
import { createMicrosoftUet, MICROSOFT_UET_ID } from '../src/lib/microsoft-uet.ts';

test('o runtime existente é reutilizado sem criar outra inicialização do GTM', () => {
  const component = readFileSync(new URL('../src/components/layout/CookiePreferences.astro', import.meta.url), 'utf8');
  const source = component.split('<script>')[1].split('</script>')[0].replace(/^\s*import .*;\s*$/gm, '');
  const context = {
    exports: {},
    createConsentController,
    createMicrosoftUet,
    MICROSOFT_UET_ID,
    window: {
      dataLayer: [{ event: 'gtm.js' }],
      google_tag_manager: { 'GTM-MMTBHNRN': {} },
      zaraz: { consent: { APIReady: true, modal: false, getAll: () => ({ analytics: true, marketing: false }) } },
    },
    document: { scripts: [{ src: 'https://avilaops.com/measurement/entry.mjs' }], cookie: '', addEventListener() {}, querySelectorAll: () => [], head: { append() { assert.fail('O runtime já existe.'); } } },
    location: { hostname: 'avilaops.com', origin: 'https://avilaops.com', href: 'https://avilaops.com/' },
    URL,
  };
  const script = ts.transpileModule(source, { compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.CommonJS } }).outputText;
  runInNewContext(script, context);
  assert.equal(context.window.dataLayer.filter(event => event.event === 'gtm.js').length, 1);
});

test('o aceite carrega somente o runtime first-party, que selecionará o GA4 da rota', () => {
  const component = readFileSync(new URL('../src/components/layout/CookiePreferences.astro', import.meta.url), 'utf8');
  const source = component.split('<script>')[1].split('</script>')[0].replace(/^\s*import .*;\s*$/gm, '');
  const scripts: { src: string; async: boolean; type?: string }[] = [];
  const context = {
    exports: {}, createConsentController, createMicrosoftUet, MICROSOFT_UET_ID,
    window: {
      dataLayer: [], google_tag_manager: {},
      zaraz: { consent: { APIReady: true, getAll: () => ({ analytics: true }) } },
    },
    document: {
      scripts, cookie: '', addEventListener() {}, querySelectorAll: () => [],
      createElement: () => ({ src: '', async: false, type: '' }),
      head: { append(script: { src: string; async: boolean }) { scripts.push(script); } },
    },
    location: { hostname: 'avilaops.com', origin: 'https://avilaops.com', href: 'https://avilaops.com/' }, URL,
  };
  const script = ts.transpileModule(source, { compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.CommonJS } }).outputText;
  runInNewContext(script, context);
  assert.equal(scripts.length, 1);
  const url = new URL(scripts[0].src, context.location.origin);
  assert.equal(url.origin, context.location.origin);
  assert.equal(url.pathname, '/measurement/entry.mjs');
  assert.equal(url.searchParams.get('id'), null);
  assert.equal(scripts[0].type, 'module');
  assert.equal(context.window.dataLayer.filter((event: Record<string, unknown>) => event.event === 'gtm.js').length, 0);
});
