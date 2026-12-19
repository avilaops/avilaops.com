export interface ContentPage {
  id: string;
  data: {
    path: string;
    kind: string;
    category: string;
    heading: string;
    description: string;
    language?: string;
    published?: string;
  };
}

export interface LibraryEntry {
  path: string;
  title: string;
  description: string;
  category: string;
}

export function toPageHref(path: string): string {
  return path === '/' ? '/' : `${path.replace(/\/+$/, '')}/`;
}

export function toPageSlug(path: string): string | undefined {
  return path === '/' ? undefined : toPageHref(path).slice(1, -1);
}

export function isPagePath(path: string): boolean {
  try {
    const decoded = decodeURIComponent(path);
    return (
      decoded.startsWith('/') &&
      !decoded.includes('//') &&
      !/[?#\\]/.test(decoded) &&
      !decoded.split('/').some((segment) => segment === '.' || segment === '..')
    );
  } catch {
    return false;
  }
}

export function assertUniquePagePaths(pages: readonly ContentPage[]): void {
  const paths = new Set<string>();
  for (const { data } of pages) {
    if (!isPagePath(data.path))
      throw new Error(`Rota inválida no conteúdo MDX: ${data.path}`);
    const key = toPageHref(data.path);
    if (paths.has(key))
      throw new Error(`Rota duplicada no conteúdo MDX: ${key}`);
    paths.add(key);
  }
}

export function createLibraryIndex(
  pages: readonly ContentPage[],
  language = 'pt-BR',
): LibraryEntry[] {
  return pages
    .filter(
      (page) =>
        page.data.kind === 'article' &&
        (page.data.language ?? 'pt-BR') === language,
    )
    .sort((a, b) => {
      const date = (value?: string) => {
        const timestamp = Date.parse(value ?? '');
        return Number.isFinite(timestamp) ? timestamp : Number.NEGATIVE_INFINITY;
      };
      const first = date(a.data.published);
      const second = date(b.data.published);
      if (first !== second) return first > second ? -1 : 1;
      return a.data.heading.localeCompare(b.data.heading, language) ||
        a.data.path.localeCompare(b.data.path);
    })
    .map(({ data }) => ({
      path: data.path,
      title: data.heading,
      description: data.description,
      category: data.category,
    }));
}

const normalize = (text: string) =>
  text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();

export function filterLibrary(
  entries: readonly LibraryEntry[],
  query: string,
  category: string,
): LibraryEntry[] {
  const terms = normalize(query).trim().split(/\s+/).filter(Boolean);
  return entries.filter((entry) => {
    if (category !== 'Todos' && entry.category !== category) return false;
    const searchable = normalize(
      `${entry.title} ${entry.description} ${entry.category}`,
    );
    return terms.every((term) => searchable.includes(term));
  });
}

export function relatedArticles<T extends ContentPage>(
  pages: readonly T[],
  current: T,
  limit = 3,
): T[] {
  return pages
    .filter(
      (page) =>
        page.data.kind === 'article' &&
        (page.data.language ?? 'pt-BR') ===
          (current.data.language ?? 'pt-BR') &&
        page.id !== current.id &&
        page.data.category === current.data.category,
    )
    .slice(0, limit);
}
