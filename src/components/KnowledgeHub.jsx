import { useEffect, useMemo, useRef, useState } from 'react';
import { Search, ArrowUpRight, X, ArrowRight } from 'lucide-react';
import { filterLibrary, toPageHref } from '../lib/content';
import {
  defaultLibraryState,
  readLibraryState,
  writeLibraryState,
} from '../lib/library-state';
export default function KnowledgeHub({ entries, language = 'pt-BR' }) {
  const english = language === 'en-US';
  const text = (pt, en) => (english ? en : pt);
  const [state, setState] = useState(defaultLibraryState);
  const { query, category, limit } = state;
  const searchInput = useRef(null);
  const categories = useMemo(
    () => ['Todos', ...new Set(entries.map((e) => e.category))],
    [entries],
  );
  const counts = useMemo(() => {
    const result = new Map([['Todos', entries.length]]);
    for (const entry of entries)
      result.set(entry.category, (result.get(entry.category) ?? 0) + 1);
    return result;
  }, [entries]);
  useEffect(() => {
    const restore = () =>
      setState(readLibraryState(window.location.search, categories));
    restore();
    window.addEventListener('popstate', restore);
    return () => window.removeEventListener('popstate', restore);
  }, [categories]);
  const update = (patch, push = false) => {
    const next = { ...state, ...patch };
    setState(next);
    const search = writeLibraryState(window.location.search, next);
    const nextUrl = window.location.pathname + search + window.location.hash;
    if (
      nextUrl !==
      window.location.pathname + window.location.search + window.location.hash
    ) {
      window.history[push ? 'pushState' : 'replaceState'](
        window.history.state,
        '',
        nextUrl,
      );
    }
  };
  const clearFilters = () => {
    update(defaultLibraryState);
    searchInput.current?.focus();
  };
  const filtered = useMemo(
    () => filterLibrary(entries, query, category),
    [query, category, entries],
  );
  return (
    <div className="knowledge-hub">
      <header>
        <p className="eyebrow">
          {text('Biblioteca B2B', 'B2B library')} · Avila Ops
        </p>
        <h1>
          {text('Mais clareza para', 'More clarity for')}
          <br />
          {text('o seu próximo passo.', 'your next step.')}
        </h1>
        <p>
          {text(
            'Vendas, atendimento, operação e tecnologia. Conhecimento prático para quem faz a empresa acontecer.',
            'Sales, customer service, operations and technology. Practical knowledge for the people who make business happen.',
          )}
        </p>
      </header>
      <div className="search-box">
        <Search size={20} />
        <label className="sr-only" htmlFor="content-search">
          {text('Buscar na biblioteca', 'Search the library')}
        </label>
        <input
          id="content-search"
          ref={searchInput}
          type="search"
          maxLength={240}
          placeholder={text(
            'O que você quer entender melhor?',
            'What would you like to understand better?',
          )}
          value={query}
          onChange={(e) => {
            update({ query: e.target.value, limit: 12 });
          }}
        />
        {query && (
          <button
            aria-label={text('Limpar busca', 'Clear search')}
            onClick={() => {
              update({ query: '', limit: 12 });
              searchInput.current?.focus();
            }}
          >
            <X size={18} />
          </button>
        )}
      </div>
      <div
        className="category-filters"
        role="group"
        aria-label={text('Filtrar por tema', 'Filter by topic')}
      >
        {categories.map((c) => (
          <button
            key={c}
            aria-pressed={category === c}
            onClick={() => {
              update({ category: c, limit: 12 }, true);
            }}
          >
            <span>{c === 'Todos' ? text('Todos', 'All') : c}</span>
            <span className="filter-count" aria-hidden="true">
              {counts.get(c)}
            </span>
          </button>
        ))}
      </div>
      <div className="results-toolbar">
        <p className="results-count" aria-live="polite">
          {filtered.length}{' '}
          {filtered.length === 1
            ? text('guia encontrado', 'guide found')
            : text('guias encontrados', 'guides found')}
          {query && ` ${text('para', 'for')} “${query}”`}
        </p>
        {(query || category !== 'Todos') && (
          <button className="clear-filters" onClick={clearFilters}>
            {text('Limpar filtros', 'Clear filters')} <X size={14} />
          </button>
        )}
      </div>
      <div className="resource-grid">
        {filtered.slice(0, limit).map((e) => (
          <a key={e.path} className="resource-card" href={toPageHref(e.path)}>
            <small>{e.category}</small>
            <h2>{e.title}</h2>
            <p>{e.description}</p>
            <span>
              {text('Ler o guia', 'Read guide')} <ArrowUpRight size={16} />
            </span>
          </a>
        ))}
      </div>
      {!filtered.length && (
        <div className="empty-state">
          <h2>
            {text('Vamos tentar por outro caminho?', 'Try another search?')}
          </h2>
          <p>
            {text(
              'Busque por uma palavra mais simples ou explore todos os temas.',
              'Try a simpler keyword or explore all topics.',
            )}
          </p>
          <button className="button primary" onClick={clearFilters}>
            {text('Mostrar todos os guias', 'Show all guides')}{' '}
            <ArrowRight size={16} />
          </button>
        </div>
      )}
      {filtered.length > limit && (
        <button
          className="button secondary load-more"
          onClick={() => update({ limit: Math.min(limit + 12, 1000) })}
        >
          {text('Explorar mais guias', 'Explore more guides')}{' '}
          <ArrowRight size={16} />
        </button>
      )}
    </div>
  );
}
