import { useEffect, useMemo, useRef, useState } from 'react';
import { Search, ArrowUpRight, X, ArrowRight } from 'lucide-react';
import { filterLibrary, toPageHref } from '../lib/content';
import {
  defaultLibraryState,
  readLibraryState,
  writeLibraryState,
} from '../lib/library-state';
export default function KnowledgeHub({ entries }) {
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
        <p className="eyebrow">Biblioteca B2B · Avila Ops</p>
        <h1>
          Mais clareza para
          <br />o seu próximo passo.
        </h1>
        <p>
          Vendas, atendimento, operação e tecnologia. Conhecimento prático para
          quem faz a empresa acontecer.
        </p>
      </header>
      <div className="search-box">
        <Search size={20} />
        <label className="sr-only" htmlFor="content-search">
          Buscar na biblioteca
        </label>
        <input
          id="content-search"
          ref={searchInput}
          type="search"
          maxLength={240}
          placeholder="O que você quer entender melhor?"
          value={query}
          onChange={(e) => {
            update({ query: e.target.value, limit: 12 });
          }}
        />
        {query && (
          <button
            aria-label="Limpar busca"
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
        aria-label="Filtrar por tema"
      >
        {categories.map((c) => (
          <button
            key={c}
            aria-pressed={category === c}
            onClick={() => {
              update({ category: c, limit: 12 }, true);
            }}
          >
            <span>{c}</span>
            <span className="filter-count" aria-hidden="true">
              {counts.get(c)}
            </span>
          </button>
        ))}
      </div>
      <div className="results-toolbar">
        <p className="results-count" aria-live="polite">
          {filtered.length}{' '}
          {filtered.length === 1 ? 'guia encontrado' : 'guias encontrados'}
          {query && ` para “${query}”`}
        </p>
        {(query || category !== 'Todos') && (
          <button className="clear-filters" onClick={clearFilters}>
            Limpar filtros <X size={14} />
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
              Ler o guia <ArrowUpRight size={16} />
            </span>
          </a>
        ))}
      </div>
      {!filtered.length && (
        <div className="empty-state">
          <h2>Vamos tentar por outro caminho?</h2>
          <p>Busque por uma palavra mais simples ou explore todos os temas.</p>
          <button className="button primary" onClick={clearFilters}>
            Mostrar todos os guias <ArrowRight size={16} />
          </button>
        </div>
      )}
      {filtered.length > limit && (
        <button
          className="button secondary load-more"
          onClick={() => update({ limit: Math.min(limit + 12, 1000) })}
        >
          Explorar mais guias <ArrowRight size={16} />
        </button>
      )}
    </div>
  );
}
