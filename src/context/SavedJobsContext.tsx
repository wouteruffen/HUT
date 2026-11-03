import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';

interface SavedJobsApi {
  isSaved: (id: string) => boolean;
  toggleSaved: (id: string) => boolean;
}

const SavedJobsContext = createContext<SavedJobsApi | null>(null);

const STORAGE_KEY = 'hut-prototype:saved-jobs';

function readStorage(): Set<string> {
  try {
    const raw = window.sessionStorage.getItem(STORAGE_KEY);
    return new Set(raw ? (JSON.parse(raw) as string[]) : []);
  } catch {
    return new Set();
  }
}

function writeStorage(ids: Set<string>) {
  try {
    window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify([...ids]));
  } catch {
    // Opslag niet beschikbaar: de status blijft alleen in het geheugen.
  }
}

/** Opgeslagen vacatures (bladwijzer). Blijft bewaard zolang het tabblad open is. */
export function SavedJobsProvider({ children }: { children: ReactNode }) {
  const [saved, setSaved] = useState<Set<string>>(readStorage);

  const toggleSaved = useCallback(
    (id: string) => {
      const willSave = !saved.has(id);
      const next = new Set(saved);
      if (willSave) next.add(id);
      else next.delete(id);
      writeStorage(next);
      setSaved(next);
      return willSave;
    },
    [saved],
  );

  const api = useMemo<SavedJobsApi>(() => ({ isSaved: (id) => saved.has(id), toggleSaved }), [saved, toggleSaved]);

  return <SavedJobsContext.Provider value={api}>{children}</SavedJobsContext.Provider>;
}

export function useSavedJobs(): SavedJobsApi {
  const api = useContext(SavedJobsContext);
  if (!api) throw new Error('useSavedJobs moet binnen een SavedJobsProvider worden gebruikt');
  return api;
}
