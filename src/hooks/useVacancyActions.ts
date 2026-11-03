import { useCallback } from 'react';
import type { Vacancy } from '../types/vacancy';
import { useSavedJobs } from '../context/SavedJobsContext';
import { NOT_AVAILABLE_MESSAGE, useToast } from '../context/ToastContext';

/** Acties op een vacature (opslaan, solliciteren, rapporteren) met bijbehorende feedback. */
export function useVacancyActions() {
  const { isSaved, toggleSaved } = useSavedJobs();
  const { showToast } = useToast();

  const toggleSave = useCallback(
    (v: Vacancy) => {
      const nowSaved = toggleSaved(v.id);
      showToast(nowSaved ? 'Vacature opgeslagen in Mijn vacatures.' : 'Vacature verwijderd uit Mijn vacatures.');
    },
    [toggleSaved, showToast],
  );

  const apply = useCallback(
    (v: Vacancy) => {
      showToast(
        v.easyApply
          ? 'Solliciteren is niet mogelijk in dit prototype.'
          : 'In dit prototype word je niet doorgestuurd naar de website van het bedrijf.',
      );
    },
    [showToast],
  );

  const notAvailable = useCallback(() => showToast(NOT_AVAILABLE_MESSAGE), [showToast]);

  return { isSaved, toggleSave, apply, notAvailable };
}
