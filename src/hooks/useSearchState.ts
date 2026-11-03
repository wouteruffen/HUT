import { useCallback, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { parseSearchState, serializeSearchState, type SearchState } from '../lib/searchState';

/** Leest de zoekstatus uit de URL en schrijft wijzigingen terug naar de URL. */
export function useSearchState() {
  const [params, setParams] = useSearchParams();
  const state = useMemo(() => parseSearchState(params), [params]);

  const apply = useCallback(
    (next: SearchState, options?: { replace?: boolean }) => setParams(serializeSearchState(next), options),
    [setParams],
  );

  return { state, apply };
}
