'use client';

import { useCallback, useMemo, useSyncExternalStore } from 'react';

// ---------------------------------------------------------------------------
// The page's query string as state, so filters survive a reload, can be shared
// as a link, and the Back button undoes them. Read through useSyncExternalStore:
// the server (and hydration) sees no parameters, then the browser's are applied,
// so the page can stay statically rendered.
// ---------------------------------------------------------------------------

const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  window.addEventListener('popstate', listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener('popstate', listener);
  };
}

const getSnapshot = () => window.location.search;
const getServerSnapshot = () => '';

export type ParamChanges = Record<string, string | null>;

/**
 * The current query parameters, and a function to change them. A null or empty
 * value removes the parameter. `push` adds a history entry (for steps worth
 * going Back to); otherwise the current entry is replaced (e.g. while typing).
 */
export function useQueryParams() {
  const search = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const params = useMemo(() => new URLSearchParams(search), [search]);

  const setParams = useCallback((changes: ParamChanges, { push = false }: { push?: boolean } = {}) => {
    const next = new URLSearchParams(window.location.search);
    for (const [key, value] of Object.entries(changes)) {
      if (value) next.set(key, value);
      else next.delete(key);
    }
    const query = next.toString();
    if (`?${query}` === window.location.search || (!query && !window.location.search)) return;

    const url = `${window.location.pathname}${query ? `?${query}` : ''}${window.location.hash}`;
    // Next.js keeps its router in step with direct history calls.
    if (push) window.history.pushState(null, '', url);
    else window.history.replaceState(null, '', url);
    listeners.forEach((listener) => listener());
  }, []);

  return [params, setParams] as const;
}
