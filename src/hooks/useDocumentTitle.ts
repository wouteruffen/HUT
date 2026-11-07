import { useEffect } from 'react';

const SUFFIX = 'Indeed-prototype';

/** Het redesign geeft een eigen achtervoegsel mee, zodat de tabbladen te onderscheiden zijn. */
export function useDocumentTitle(title: string, suffix = SUFFIX) {
  useEffect(() => {
    document.title = title ? `${title} | ${suffix}` : suffix;
  }, [title, suffix]);
}
