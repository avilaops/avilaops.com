const header = document.querySelector<HTMLElement>('.site-header');
const backdrop = document.querySelector<HTMLElement>('.menu-backdrop');
const dialog = document.querySelector<HTMLElement>('#navigation-dialog');
const triggers =
  document.querySelectorAll<HTMLButtonElement>('[data-menu-open]');

if (header && backdrop && dialog) {
  let opener: HTMLButtonElement | undefined;
  let previousOverflow = '';
  const close = () => {
    if (backdrop.hidden) return;
    backdrop.hidden = true;
    document.body.style.overflow = previousOverflow;
    triggers.forEach((button) => button.setAttribute('aria-expanded', 'false'));
    opener?.focus({ preventScroll: true });
  };
  triggers.forEach((button) =>
    button.addEventListener('click', () => {
      if (!backdrop.hidden) return;
      opener = button;
      previousOverflow = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
      backdrop.hidden = false;
      dialog.scrollTop = 0;
      triggers.forEach((trigger) =>
        trigger.setAttribute('aria-expanded', 'true'),
      );
      dialog
        .querySelector<HTMLButtonElement>('button')
        ?.focus({ preventScroll: true });
    }),
  );
  dialog
    .querySelectorAll('[data-menu-close]')
    .forEach((button) => button.addEventListener('click', close));
  backdrop.addEventListener('click', (event) => {
    if (event.target === backdrop) close();
  });
  document.addEventListener('keydown', (event) => {
    if (backdrop.hidden) return;
    if (event.key === 'Escape') {
      event.preventDefault();
      close();
    }
    if (event.key !== 'Tab') return;
    const nodes = [...dialog.querySelectorAll<HTMLElement>('a[href],button')];
    const first = nodes[0],
      last = nodes.at(-1);
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last?.focus({ preventScroll: true });
      dialog.scrollTop = dialog.scrollHeight;
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first?.focus({ preventScroll: true });
      dialog.scrollTop = 0;
    }
  });
  const update = () =>
    header.classList.toggle('is-scrolled', window.scrollY > 12);
  update();
  window.addEventListener('scroll', update, { passive: true });
}

function savePreference(language: string) {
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
const suggestion = document.querySelector<HTMLTemplateElement>(
  'template[data-language-suggestion]',
);
if (suggestion) {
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
  if (
    !preference &&
    /^en(?:-|$)/i.test(navigator.languages?.[0] ?? navigator.language)
  ) {
    document.body.append(suggestion.content.cloneNode(true));
  }
}
document
  .querySelectorAll<HTMLAnchorElement>('[data-language-choice]')
  .forEach((link) => {
    link.addEventListener('click', () =>
      savePreference(link.dataset.languageChoice!),
    );
  });
document
  .querySelector('[data-language-dismiss]')
  ?.addEventListener('click', () => {
    savePreference('pt-BR');
    document.querySelector('.language-suggestion')?.remove();
  });
