export interface LibraryState {
  query: string;
  category: string;
  limit: number;
}

export const defaultLibraryState: LibraryState = {
  query: '',
  category: 'Todos',
  limit: 12,
};

export function readLibraryState(
  search: string,
  categories: readonly string[],
): LibraryState {
  const params = new URLSearchParams(search);
  const category = params.get('tema') ?? 'Todos';
  const requestedLimit = Number(params.get('mostrar'));
  return {
    query: (params.get('q') ?? '').slice(0, 240),
    category: categories.includes(category) ? category : 'Todos',
    limit:
      Number.isSafeInteger(requestedLimit) && requestedLimit >= 12
        ? Math.min(requestedLimit, 1000)
        : 12,
  };
}

export function writeLibraryState(search: string, state: LibraryState): string {
  const params = new URLSearchParams(search);
  if (state.query) params.set('q', state.query);
  else params.delete('q');
  if (state.category !== 'Todos') params.set('tema', state.category);
  else params.delete('tema');
  if (state.limit > 12) params.set('mostrar', String(state.limit));
  else params.delete('mostrar');
  const result = params.toString();
  return result ? `?${result}` : '';
}
