import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { test } from 'node:test';
import ts from 'typescript';
import { createConsentController } from '../src/lib/consent.ts';
import { createMicrosoftUet, MICROSOFT_UET_ID } from '../src/lib/microsoft-uet.ts';

test('um GTM já inicializado não recebe uma segunda visita ao conectar a CMP', () => {
  const component = readFileSync(new URL('../src/components/layout/CookiePreferences.astro', import.meta.url), 'utf8');
  const source = component.split('<script>')[1].split('</script>')[0].replace(/^\s*import .*;\s*$/gm, '');
  const context = {
    exports: {},
    createConsentController,
    createMicrosoftUet,
    MICROSOFT_UET_ID,
    window: {
      dataLayer: [{ event: 'gtm.js' }],
      google_tag_manager: { 'GTM-MTG7CHVV': {} },
      zaraz: { consent: { APIReady: true, modal: false, getAll: () => ({ analytics: true, marketing: false }) } },
    },
    document: { scripts: [], cookie: '', addEventListener() {}, querySelectorAll: () => [], head: { append() { assert.fail('O contêiner já existe.'); } } },
    location: { hostname: 'avilaops.com', origin: 'https://avilaops.com', href: 'https://avilaops.com/' },
    URL,
  };
  const script = ts.transpileModule(source, { compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.CommonJS } }).outputText;
  runInNewContext(script, context);
  assert.equal(context.window.dataLayer.filter(event => event.event === 'gtm.js').length, 1);
});

test('o carregamento autorizado informa o próprio contêiner ao gateway sem depender de headers do browser', () => {
  const component = readFileSync(new URL('../src/components/layout/CookiePreferences.astro', import.meta.url), 'utf8');
  const source = component.split('<script>')[1].split('</script>')[0].replace(/^\s*import .*;\s*$/gm, '');
  const scripts: { src: string; async: boolean }[] = [];
  const context = {
    exports: {}, createConsentController, createMicrosoftUet, MICROSOFT_UET_ID,
    window: {
      dataLayer: [], google_tag_manager: {},
      zaraz: { consent: { APIReady: true, getAll: () => ({ analytics: true }) } },
    },
    document: {
      scripts, cookie: '', addEventListener() {}, querySelectorAll: () => [],
      createElement: () => ({ src: '', async: false }),
      head: { append(script: { src: string; async: boolean }) { scripts.push(script); } },
    },
    location: { hostname: 'avilaops.com', origin: 'https://avilaops.com', href: 'https://avilaops.com/' }, URL,
  };
  const script = ts.transpileModule(source, { compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.CommonJS } }).outputText;
  runInNewContext(script, context);
  assert.equal(scripts.length, 1);
  const url = new URL(scripts[0].src, context.location.origin);
  assert.equal(url.origin, context.location.origin);
  assert.equal(url.pathname, '/avmetrics/');
  assert.equal(url.searchParams.get('id'), 'GTM-MTG7CHVV');
  assert.equal(scripts[0].async, true);
});
