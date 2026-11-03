import { useEffect } from 'react';

const SUFFIX = 'Indeed-prototype';

export function useDocumentTitle(title: string) {
  useEffect(() => {
    document.title = title ? `${title} | ${SUFFIX}` : SUFFIX;
  }, [title]);
}
