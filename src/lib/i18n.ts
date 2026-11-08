export type SiteLanguage = 'pt-BR' | 'en-US';
import translationMap from '../../config/translations.json' with { type: 'json' };
const clean = (path: string) => path.replace(/\/+$/, '') || '/';
const pairs = Object.entries(translationMap);
export function languageForPath(path: string): SiteLanguage {
  return /^\/en(?:\/|$)/.test(path) ? 'en-US' : 'pt-BR';
}
export function languageLink(path: string, language: SiteLanguage) {
  const pair = pairs.find((pair) =>
    pair.some((entry) => entry === clean(path)),
  );
  const target =
    pair?.[language === 'en-US' ? 1 : 0] ??
    (language === 'en-US' ? '/en' : '/');
  return { href: target === '/' ? '/' : target + '/', translated: !!pair };
}
export function languageAlternates(path: string) {
  if (!pairs.some((pair) => pair.some((entry) => entry === clean(path))))
    return [];
  return [
    { language: 'pt-BR', href: languageLink(path, 'pt-BR').href },
    { language: 'en-US', href: languageLink(path, 'en-US').href },
    { language: 'x-default', href: languageLink(path, 'pt-BR').href },
  ];
}
export function shouldSuggestEnglish(
  path: string,
  languages: readonly string[],
  preference: string,
) {
  return (
    languageForPath(path) === 'pt-BR' &&
    !preference &&
    /^en(?:-|$)/i.test(languages[0] ?? '')
  );
}
