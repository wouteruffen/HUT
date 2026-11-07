import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';

interface SavedJobsApi {
  isSaved: (id: string) => boolean;
  toggleSaved: (id: string) => boolean;
}

const SavedJobsContext = createContext<SavedJobsApi | null>(null);

const DEFAULT_STORAGE_KEY = 'hut-prototype:saved-jobs';

function readStorage(key: string): Set<string> {
  try {
    const raw = window.sessionStorage.getItem(key);
    return new Set(raw ? (JSON.parse(raw) as string[]) : []);
  } catch {
    return new Set();
  }
}

function writeStorage(key: string, ids: Set<string>) {
  try {
    window.sessionStorage.setItem(key, JSON.stringify([...ids]));
  } catch {
    // Opslag niet beschikbaar: de status blijft alleen in het geheugen.
  }
}

interface SavedJobsProviderProps {
  children: ReactNode;
  /** Het redesign gebruikt een eigen sleutel, zodat beide versies los van elkaar blijven. */
  storageKey?: string;
}

/** Opgeslagen vacatures (bladwijzer). Blijft bewaard zolang het tabblad open is. */
export function SavedJobsProvider({ children, storageKey = DEFAULT_STORAGE_KEY }: SavedJobsProviderProps) {
  const [saved, setSaved] = useState<Set<string>>(() => readStorage(storageKey));

  const toggleSaved = useCallback(
    (id: string) => {
      const willSave = !saved.has(id);
      const next = new Set(saved);
      if (willSave) next.add(id);
      else next.delete(id);
      writeStorage(storageKey, next);
      setSaved(next);
      return willSave;
    },
    [saved, storageKey],
  );

  const api = useMemo<SavedJobsApi>(() => ({ isSaved: (id) => saved.has(id), toggleSaved }), [saved, toggleSaved]);

  return <SavedJobsContext.Provider value={api}>{children}</SavedJobsContext.Provider>;
}

export function useSavedJobs(): SavedJobsApi {
  const api = useContext(SavedJobsContext);
  if (!api) throw new Error('useSavedJobs moet binnen een SavedJobsProvider worden gebruikt');
  return api;
}
