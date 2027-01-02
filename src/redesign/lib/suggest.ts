import type { Vacancy } from '../../types/vacancy';
import { DIRECTIONS, VARIED_EXAMPLE_IDS, type Direction, type DirectionId, type RoleProfile } from '../data/directions';
import { entryRank } from '../data/entry';
import {
  ACTIVITY_SHORT,
  EDUCATION_SHORT,
  ENVIRONMENT_SHORT,
  INTEREST_SHORT,
  type ActivityId,
  type EnvironmentId,
  type InterestId,
} from '../data/explore';
import { fitsEducation } from './education';
import { countResults } from './search';
import { EMPTY_PRACTICAL, directionResultsState, hasPractical, type ExplorePrefs, type PracticalPrefs } from './state';
import { directionOf } from './vacancyInfo';

/**
 * Suggesties voor "Ontdek wat bij je past". Bewust eenvoudig en uitlegbaar:
 * elk vakgebied heeft een vaste lijst activiteiten, onderwerpen en werkplekken (`data/fields/`).
 * Score = 2 per gekozen activiteit + 3 per gekozen onderwerp + 1 per gekozen werkplek die bij
 * het vakgebied hoort. Bij gelijke score gaat een gekozen onderwerp voor. Opleiding verandert de volgorde alleen als er verder niets is gekozen.
 * Praktische voorkeuren veranderen de volgorde nooit; ze bepalen alleen hoeveel vacatures passen.
 * Dit is geen gevalideerde beroepskeuzetest.
 */

export const ACTIVITY_WEIGHT = 2;
export const INTEREST_WEIGHT = 3;
export const ENVIRONMENT_WEIGHT = 1;
export const MAX_SUGGESTIONS = 6;
export const EXAMPLE_ROLES = 3;

export interface DirectionSuggestion {
  direction: Direction;
  score: number;
  matchedActivities: ActivityId[];
  matchedInterests: InterestId[];
  matchedEnvironments: EnvironmentId[];
  /** Alle vacatures in dit vakgebied. */
  vacancyCount: number;
  /** Vacatures die ook aan de praktische voorkeuren voldoen (gelijk aan het aantal op de resultatenpagina). */
  practicalCount: number;
  /** Aantal vacatures zonder vereist hoger opleidingsniveau (alleen als opleiding is opgegeven). */
  educationFitCount?: number;
  /** Uitleg in gewone taal, elk gekoppeld aan een antwoord van de gebruiker. */
  reasons: string[];
  /** Eerlijke kanttekening als een antwoord juist niet past. */
  caution?: string;
  /** Voorbeeldfuncties; wat aansluit bij de antwoorden staat vooraan. */
  exampleRoles: RoleProfile[];
}

/** 'exhausted': er zijn antwoorden, maar alle passende vakgebieden zijn verborgen. */
export type SuggestionMode = 'personal' | 'education' | 'varied' | 'exhausted';

export interface SuggestionResult {
  mode: SuggestionMode;
  /** Voorgestelde vakgebieden, in volgorde. */
  suggestions: DirectionSuggestion[];
  /** Overige vakgebieden die ook bij de antwoorden passen, in volgorde. */
  more: DirectionSuggestion[];
}

/** ["a", "b", "c"] → "‘a’, ‘b’ en ‘c’" */
export function quoteList(items: string[]): string {
  const quoted = items.map((i) => `‘${i}’`);
  return quoted.length < 2 ? quoted.join('') : `${quoted.slice(0, -1).join(', ')} en ${quoted[quoted.length - 1]}`;
}

export function vacanciesInDirection(vacancies: Vacancy[], id: DirectionId): Vacancy[] {
  return vacancies.filter((v) => directionOf(v) === id);
}

/** Functies in een vaste, uitlegbare volgorde: eerst passend bij de antwoorden, dan makkelijk om te starten. */
export function rankRoles(direction: Direction, prefs: ExplorePrefs): RoleProfile[] {
  const fit = (r: RoleProfile) =>
    r.likes.filter((a) => prefs.activities.includes(a)).length +
    (r.topics ?? direction.interests).filter((i) => prefs.interests.includes(i)).length;
  return [...direction.roles].sort((a, b) => fit(b) - fit(a) || entryRank(a.entry) - entryRank(b.entry));
}

export function describeDirection(
  direction: Direction,
  prefs: ExplorePrefs,
  vacancies: Vacancy[],
  practical: PracticalPrefs = EMPTY_PRACTICAL,
): DirectionSuggestion {
  const matchedActivities = prefs.activities.filter((a) => direction.activities.includes(a));
  const matchedInterests = prefs.interests.filter((i) => direction.interests.includes(i));
  const matchedEnvironments = prefs.environments.filter((e) => direction.environments.includes(e));
  const inDirection = vacanciesInDirection(vacancies, direction.id);
  const educationFitCount = prefs.education
    ? inDirection.filter((v) => fitsEducation(v, prefs.education)).length
    : undefined;

  const reasons: string[] = [];
  if (matchedActivities.length > 0) {
    reasons.push(`Je doet graag ${quoteList(matchedActivities.map((a) => ACTIVITY_SHORT[a]))}. Dat komt in dit werk vaak terug.`);
  }
  if (matchedInterests.length > 0) {
    reasons.push(`Je koos ${matchedInterests.length === 1 ? 'het onderwerp' : 'de onderwerpen'} ${quoteList(matchedInterests.map((i) => INTEREST_SHORT[i]))}.`);
  }
  if (matchedEnvironments.length > 0) {
    reasons.push(`Je werkt graag ${quoteList(matchedEnvironments.map((e) => ENVIRONMENT_SHORT[e]))}. Dat kan hier vaak.`);
  }
  if (prefs.education && educationFitCount !== undefined) {
    reasons.push(
      `${educationFitCount} van de ${inDirection.length} vacatures vragen geen hoger niveau dan je opleiding (${EDUCATION_SHORT[prefs.education]}).`,
    );
  }

  const caution =
    prefs.environments.length > 0 && matchedEnvironments.length === 0
      ? `Je werkt liever ${quoteList(prefs.environments.map((e) => ENVIRONMENT_SHORT[e]))}. Dit werk doe je meestal ${ENVIRONMENT_SHORT[direction.environments[0]]}.`
      : undefined;

  return {
    direction,
    score:
      matchedActivities.length * ACTIVITY_WEIGHT +
      matchedInterests.length * INTEREST_WEIGHT +
      matchedEnvironments.length * ENVIRONMENT_WEIGHT,
    matchedActivities,
    matchedInterests,
    matchedEnvironments,
    vacancyCount: inDirection.length,
    practicalCount: hasPractical(practical)
      ? countResults(vacancies, directionResultsState(direction.id, { prefs, practical }))
      : inDirection.length,
    educationFitCount,
    reasons,
    caution,
    exampleRoles: rankRoles(direction, prefs).slice(0, EXAMPLE_ROLES),
  };
}

export function suggestDirections(
  prefs: ExplorePrefs,
  vacancies: Vacancy[],
  practical: PracticalPrefs = EMPTY_PRACTICAL,
): SuggestionResult {
  const all = DIRECTIONS.filter((d) => !prefs.rejected.includes(d.id)).map((d) => describeDirection(d, prefs, vacancies, practical));
  const byCount = (a: DirectionSuggestion, b: DirectionSuggestion) =>
    b.vacancyCount - a.vacancyCount || a.direction.name.localeCompare(b.direction.name, 'nl');
  const split = (mode: SuggestionMode, ranked: DirectionSuggestion[]): SuggestionResult => ({
    mode,
    suggestions: ranked.slice(0, MAX_SUGGESTIONS),
    more: ranked.slice(MAX_SUGGESTIONS),
  });

  const hasTaste = prefs.activities.length > 0 || prefs.interests.length > 0 || prefs.environments.length > 0;
  if (hasTaste) {
    const fit = (s: DirectionSuggestion) => s.educationFitCount ?? s.vacancyCount;
    const ranked = all
      .filter((s) => s.score > 0)
      .sort((a, b) => b.score - a.score || b.matchedInterests.length - a.matchedInterests.length || fit(b) - fit(a) || byCount(a, b));
    if (ranked.length > 0) return split('personal', ranked);
  } else if (prefs.education) {
    const ranked = all
      .filter((s) => (s.educationFitCount ?? 0) > 0)
      .sort((a, b) => (b.educationFitCount ?? 0) - (a.educationFitCount ?? 0) || byCount(a, b));
    if (ranked.length > 0) return split('education', ranked);
  }

  // Niets gekozen (of niets over): één voorbeeld uit elke groep, zonder te doen alsof het persoonlijk is.
  const varied = VARIED_EXAMPLE_IDS.map((id) => all.find((s) => s.direction.id === id)).filter(
    (s): s is DirectionSuggestion => s !== undefined,
  );
  return { mode: hasTaste || prefs.education ? 'exhausted' : 'varied', suggestions: varied, more: [] };
}
