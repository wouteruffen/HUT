import type { Vacancy } from '../types/vacancy';

/** Vacatures die maximaal zoveel dagen oud zijn krijgen het label "Nieuw". */
export const NEW_LABEL_MAX_DAYS = 2;

export function isNew(v: Vacancy): boolean {
  return v.postedDaysAgo <= NEW_LABEL_MAX_DAYS;
}

/** De twee regels uit de vacaturetekst die op de kaart worden getoond. */
export function getSnippet(v: Vacancy): string[] {
  return v.tasks.slice(0, 2);
}
