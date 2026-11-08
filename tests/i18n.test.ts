import test from 'node:test';
import assert from 'node:assert/strict';
import { languageForPath, languageLink, languageAlternates, shouldSuggestEnglish } from '../src/lib/i18n.ts';

test('only English routes use the English interface', () => {
  assert.equal(languageForPath('/en/brand/'), 'en-US');
  assert.equal(languageForPath('/en'), 'en-US');
  assert.equal(languageForPath('/email-profissional'), 'pt-BR');
});
test('language links preserve only genuine translated counterparts', () => {
  assert.equal(languageLink('/marca/', 'en-US').href, '/en/brand/');
  assert.equal(languageLink('/en/brand', 'pt-BR').href, '/marca/');
  assert.equal(languageLink('/crm', 'en-US').href, '/en/');
  assert.equal(languageLink('/crm', 'en-US').translated, false);
  assert.equal(languageAlternates('/crm').length, 0);
  assert.equal(languageAlternates('/marca').length, 3);
});
test('language suggestion respects explicit preferences and never requires a redirect', () => {
  assert.equal(shouldSuggestEnglish('/crm', ['en-US'], ''), true);
  assert.equal(shouldSuggestEnglish('/', ['pt-BR', 'en-US'], ''), false);
  assert.equal(shouldSuggestEnglish('/', ['en-US'], 'pt-BR'), false);
  assert.equal(shouldSuggestEnglish('/en/', ['en-US'], ''), false);
});
