import type { Vacancy } from '../../types/vacancy';
import { VACANCIES } from '../../data/vacancies';
import { getRole } from './directions';
import { EXTRA_EXPLORATION, EXTRA_VACANCIES } from './extraVacancies';
import { BASE_EXPLORATION, type VacancyExploration } from './vacancyExploration';

/** Functie en sector per vacature-id. */
export const VACANCY_EXPLORATION: Record<string, VacancyExploration> = { ...BASE_EXPLORATION, ...EXTRA_EXPLORATION };

/**
 * Alle (fictieve) vacatures van het redesign: de 67 gedeelde plus de extra vacatures.
 * De functienaam en verwante titels worden als zoekwoord toegevoegd, zodat zoeken op een
 * voorbeeldfunctie altijd de bijbehorende vacatures vindt. De gedeelde lijst zelf verandert niet.
 */
export const R_VACANCIES: Vacancy[] = [...VACANCIES, ...EXTRA_VACANCIES].map((v) => {
  const entry = getRole(VACANCY_EXPLORATION[v.id]?.role);
  if (!entry) return v;
  return { ...v, keywords: [...(v.keywords ?? []), entry.role.name, ...entry.role.terms] };
});
