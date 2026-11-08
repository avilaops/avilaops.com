import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  languageForPath,
  languageLink,
  shouldSuggestEnglish,
} from '../lib/i18n';

function savePreference(language) {
  try {
    localStorage.setItem(
      'avila-language-choice',
      language === 'en-US' ? 'en' : 'pt',
    );
  } catch {}
  try {
    document.cookie = `avila-language-choice=${language}; Path=/; Max-Age=31536000; SameSite=Lax${location.protocol === 'https:' ? '; Secure' : ''}`;
  } catch {}
}
export default function LanguageChoice({ currentPath = '/' }) {
  const english = languageForPath(currentPath) === 'en-US';
  const targetLanguage = english ? 'pt-BR' : 'en-US';
  const target = languageLink(currentPath, targetLanguage);
  const [suggest, setSuggest] = useState(false);
  useEffect(() => {
    let preference = '';
    try {
      preference =
        document.cookie
          .split('; ')
          .find((part) => part.startsWith('avila-language-choice='))
          ?.split('=')[1] ?? '';
    } catch {}
    try {
      preference ||= localStorage.getItem('avila-language-choice') ?? '';
    } catch {}
    setSuggest(
      shouldSuggestEnglish(
        currentPath,
        navigator.languages?.length
          ? navigator.languages
          : [navigator.language],
        preference,
      ),
    );
  }, [currentPath]);
  return (
    <>
      <a
        className="language-link"
        href={target.href}
        lang={english ? 'pt-BR' : 'en-US'}
        hrefLang={targetLanguage}
        title={
          !target.translated
            ? english
              ? 'Página inicial em português'
              : 'English homepage'
            : undefined
        }
        onClick={() => savePreference(targetLanguage)}
      >
        {english ? 'Português' : 'English'}
      </a>
      {suggest &&
        createPortal(
          <aside
            className="language-suggestion"
            aria-label="Language suggestion"
            lang="en-US"
          >
            <p>Prefer this website in English?</p>
            <a href={target.href} onClick={() => savePreference('en-US')}>
              {target.translated
                ? 'View in English'
                : 'Visit the English homepage'}{' '}
              ↗
            </a>
            <button
              type="button"
              onClick={() => {
                savePreference('pt-BR');
                setSuggest(false);
              }}
              aria-label="Dismiss language suggestion"
            >
              ×
            </button>
          </aside>,
          document.body,
        )}
    </>
  );
}
