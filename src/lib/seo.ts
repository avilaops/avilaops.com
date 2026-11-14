import { toPageHref } from './content.ts';

export function isIndexablePage(path: string): boolean {
  return (
    path !== '/404' &&
    !/^\/(en\/)?us\/demo\//.test(path) &&
    !/^\/(en\/)?exemplo-landing$/.test(path)
  );
}

export function canonicalPageUrl(value: string): string {
  const url = new URL(value);
  url.pathname = toPageHref(url.pathname);
  return url.href;
}
