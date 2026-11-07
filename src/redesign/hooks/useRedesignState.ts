import { useCallback, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { parseRedesignState, serializeRedesignState, type RedesignState } from '../lib/state';

/** Leest de zoekstatus van het redesign uit de URL en schrijft wijzigingen terug. */
export function useRedesignState() {
  const [params, setParams] = useSearchParams();
  const state = useMemo(() => parseRedesignState(params), [params]);
  const apply = useCallback(
    (next: RedesignState, options?: { replace?: boolean }) => setParams(serializeRedesignState(next), options),
    [setParams],
  );
  return { state, apply };
}

export const REDESIGN_TITLE_SUFFIX = 'Indeed-prototype (redesign)';
