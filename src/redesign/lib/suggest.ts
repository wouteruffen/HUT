import type { Vacancy } from '../../types/vacancy';
import { DIRECTIONS, VARIED_EXAMPLE_IDS, type Direction, type DirectionId } from '../data/directions';
import {
  ACTIVITY_SHORT,
  EDUCATION_SHORT,
  INTEREST_SHORT,
  type ActivityId,
  type InterestId,
} from '../data/explore';
import { fitsEducation } from './education';
import type { ExplorePrefs } from './state';
import { directionOf } from './vacancyInfo';

/**
 * Suggesties voor "Ontdek wat bij je past". Bewust eenvoudig en uitlegbaar:
 * elke richting heeft een vaste lijst activiteiten en onderwerpen (`directions.ts`).
 * Score = 2 per gekozen activiteit + 3 per gekozen onderwerp dat bij de richting hoort.
 * Opleiding verandert de volgorde alleen wanneer er geen activiteiten of onderwerpen
 * zijn gekozen, en wordt verder gebruikt om te tellen hoeveel vacatures haalbaar zijn.
 */

export const ACTIVITY_WEIGHT = 2;
export const INTEREST_WEIGHT = 3;
export const MAX_SUGGESTIONS = 6;

export interface DirectionSuggestion {
  direction: Direction;
  score: number;
  matchedActivities: ActivityId[];
  matchedInterests: InterestId[];
  vacancyCount: number;
  /** Aantal vacatures zonder vereist hoger opleidingsniveau (alleen als opleiding is opgegeven). */
  educationFitCount?: number;
  /** Uitleg in gewone taal waarom deze richting wordt getoond. */
  reasons: string[];
}

export type SuggestionMode = 'personal' | 'education' | 'varied';

export interface SuggestionResult {
  mode: SuggestionMode;
  /** Voorgestelde richtingen, in volgorde. */
  suggestions: DirectionSuggestion[];
  /** Overige richtingen (voor "Bekijk alle richtingen"). */
  others: DirectionSuggestion[];
}

const quote = (items: string[]) => items.map((i) => `‘${i}’`).join(' en ');

export function vacanciesInDirection(vacancies: Vacancy[], id: DirectionId): Vacancy[] {
  return vacancies.filter((v) => directionOf(v) === id);
}

export function describeDirection(direction: Direction, prefs: ExplorePrefs, vacancies: Vacancy[]): DirectionSuggestion {
  const matchedActivities = prefs.activities.filter((a) => direction.activities.includes(a));
  const matchedInterests = prefs.interests.filter((i) => direction.interests.includes(i));
  const inDirection = vacanciesInDirection(vacancies, direction.id);
  const educationFitCount = prefs.education
    ? inDirection.filter((v) => fitsEducation(v, prefs.education)).length
    : undefined;

  const reasons: string[] = [];
  if (matchedActivities.length > 0) {
    reasons.push(`Je doet graag: ${quote(matchedActivities.map((a) => ACTIVITY_SHORT[a]))}.`);
  }
  if (matchedInterests.length > 0) {
    reasons.push(`Je bent geïnteresseerd in ${quote(matchedInterests.map((i) => INTEREST_SHORT[i]))}.`);
  }
  if (prefs.education && educationFitCount !== undefined) {
    reasons.push(
      `${educationFitCount} van de ${inDirection.length} vacatures vragen geen hoger niveau dan je opleiding (${EDUCATION_SHORT[prefs.education]}).`,
    );
  }

  return {
    direction,
    score: matchedActivities.length * ACTIVITY_WEIGHT + matchedInterests.length * INTEREST_WEIGHT,
    matchedActivities,
    matchedInterests,
    vacancyCount: inDirection.length,
    educationFitCount,
    reasons,
  };
}

export function suggestDirections(
  prefs: ExplorePrefs,
  vacancies: Vacancy[],
  rejected: DirectionId[] = [],
): SuggestionResult {
  const all = DIRECTIONS.filter((d) => !rejected.includes(d.id)).map((d) => describeDirection(d, prefs, vacancies));
  const byCount = (a: DirectionSuggestion, b: DirectionSuggestion) =>
    b.vacancyCount - a.vacancyCount || a.direction.name.localeCompare(b.direction.name, 'nl');

  const split = (mode: SuggestionMode, ordered: DirectionSuggestion[], picked: DirectionSuggestion[]) => ({
    mode,
    suggestions: picked,
    others: ordered.filter((s) => !picked.includes(s)).sort(byCount),
  });

  if (prefs.activities.length > 0 || prefs.interests.length > 0) {
    const fit = (s: DirectionSuggestion) => s.educationFitCount ?? s.vacancyCount;
    const ranked = all
      .filter((s) => s.score > 0)
      .sort((a, b) => b.score - a.score || fit(b) - fit(a) || byCount(a, b));
    if (ranked.length > 0) return split('personal', all, ranked.slice(0, MAX_SUGGESTIONS));
  }

  if (prefs.education) {
    const ranked = [...all]
      .filter((s) => (s.educationFitCount ?? 0) > 0)
      .sort((a, b) => (b.educationFitCount ?? 0) - (a.educationFitCount ?? 0) || byCount(a, b));
    if (ranked.length > 0) return split('education', all, ranked.slice(0, MAX_SUGGESTIONS));
  }

  // Niets gekozen: gevarieerde voorbeelden uit heel verschillende werkvelden.
  const varied = VARIED_EXAMPLE_IDS.map((id) => all.find((s) => s.direction.id === id)).filter(
    (s): s is DirectionSuggestion => s !== undefined,
  );
  const fill = all.filter((s) => !varied.includes(s)).sort(byCount);
  return split('varied', all, [...varied, ...fill].slice(0, MAX_SUGGESTIONS));
}
