import test from 'node:test';
import assert from 'node:assert/strict';
import {
  languageForPath,
  languageLink,
  languageAlternates,
  shouldSuggestEnglish,
} from '../src/lib/i18n.ts';
import { createLibraryIndex, relatedArticles } from '../src/lib/content.ts';
import { briefingPreset, buildBriefingMessage } from '../src/lib/marketing.ts';

test('only English routes use the English interface', () => {
  assert.equal(languageForPath('/en/brand/'), 'en-US');
  assert.equal(languageForPath('/en'), 'en-US');
  assert.equal(languageForPath('/email-profissional'), 'pt-BR');
});
test('language links preserve only genuine translated counterparts', () => {
  assert.equal(languageLink('/marca/', 'en-US').href, '/en/brand/');
  assert.equal(languageLink('/en/brand', 'pt-BR').href, '/marca/');
  assert.equal(languageLink('/crm', 'en-US').href, '/en/crm/');
  assert.equal(languageLink('/crm', 'en-US').translated, true);
  assert.equal(languageAlternates('/crm').length, 3);
  assert.equal(languageLink('/unknown-page', 'en-US').translated, false);
  assert.equal(languageAlternates('/marca').length, 3);
});
test('language suggestion respects explicit preferences and never requires a redirect', () => {
  assert.equal(shouldSuggestEnglish('/crm', ['en-US'], ''), true);
  assert.equal(shouldSuggestEnglish('/', ['pt-BR', 'en-US'], ''), false);
  assert.equal(shouldSuggestEnglish('/', ['en-US'], 'pt-BR'), false);
  assert.equal(shouldSuggestEnglish('/en/', ['en-US'], ''), false);
});

test('library and related articles never mix languages', () => {
  const make = (id: string, language: string) => ({
    id,
    data: {
      path: '/' + id,
      kind: 'article',
      category: 'CRM',
      heading: id,
      description: id,
      language,
    },
  });
  const pages = [
    make('pt-one', 'pt-BR'),
    make('pt-two', 'pt-BR'),
    make('en-one', 'en-US'),
    make('en-two', 'en-US'),
  ];
  assert.deepEqual(
    createLibraryIndex(pages).map((entry) => entry.path),
    ['/pt-one', '/pt-two'],
  );
  assert.deepEqual(
    createLibraryIndex(pages, 'en-US').map((entry) => entry.path),
    ['/en-one', '/en-two'],
  );
  assert.deepEqual(
    relatedArticles(pages, pages[2]).map((entry) => entry.id),
    ['en-two'],
  );
});

test('English briefing keeps product presets and prepares an English message', () => {
  assert.equal(briefingPreset('', '/en/crm/'), 'crm');
  assert.equal(briefingPreset('?interesse=mail', '/en/contato/'), 'mail');
  assert.equal(
    buildBriefingMessage(
      { name: ' Taylor ', company: ' Example ', solution: 'CRM' },
      'en-US',
    ),
    "Hello! I'm Taylor from Example.\nI need: CRM",
  );
});
