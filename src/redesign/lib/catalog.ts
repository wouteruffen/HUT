import type { Vacancy } from '../../types/vacancy';
import { normalize, tokenize } from '../../lib/search';
import { DIRECTIONS, DIRECTION_GROUPS, ROLES, type Direction, type DirectionGroup, type RoleEntry } from '../data/directions';
import type { SectorId } from '../data/fieldTypes';
import { SECTORS, type Sector } from '../data/sectors';
import { countResults } from './search';
import { directionResultsState, roleResultsState, type Journey } from './state';

/** Zoeken en filteren in de vakgebieden en voorbeeldfuncties (niet in de vacatures). */

export interface CatalogResult {
  directions: Direction[];
  roles: RoleEntry[];
}

/** Woorden die in zoveel functietitels voorkomen dat ze niets onderscheiden. */
const GENERIC = new Set(['medewerker', 'junior', 'senior', 'medior', 'werk', 'baan', 'vacature', 'vacatures', 'en', 'of', 'in', 'de', 'het', 'een']);

export function meaningfulTokens(query: string): string[] {
  const tokens = tokenize(query);
  const useful = tokens.filter((t) => !GENERIC.has(t));
  return useful.length > 0 ? useful : tokens;
}

/** Korte zoekwoorden alleen aan het begin van een woord ("it" ≠ "kwaliteit"), langere ook middenin ("elektromonteur"). */
export function matchesWord(text: string, token: string): boolean {
  if (token.length >= 4) return text.includes(token);
  return ` ${text}`.includes(` ${token}`);
}

/** Alle zoekwoorden moeten voorkomen; een treffer in de naam telt zwaarder dan in de uitleg. 0 = geen treffer. */
function score(tokens: string[], name: string, terms: string, body: string): number {
  let total = 0;
  for (const t of tokens) {
    const s = (matchesWord(name, t) ? 10 : 0) + (matchesWord(terms, t) ? 5 : 0) + (matchesWord(body, t) ? 1 : 0);
    if (s === 0) return 0;
    total += s;
  }
  return total;
}

const directionIndex = DIRECTIONS.map((d) => ({
  item: d,
  name: normalize(d.name),
  terms: normalize(d.searchTerms.join(' ')),
  body: normalize([d.summary, ...d.dailyActivities].join(' ')),
}));

const roleIndex = ROLES.map((entry) => ({
  item: entry,
  name: normalize(entry.role.name),
  terms: normalize(entry.role.terms.join(' ')),
  body: normalize([entry.role.does, ...entry.role.tasks].join(' ')),
}));

export function searchCatalog(query: string): CatalogResult {
  const tokens = meaningfulTokens(query);
  if (tokens.length === 0) return { directions: [], roles: [] };
  const phrase = normalize(query);
  const run = <T,>(index: { item: T; name: string; terms: string; body: string }[]) =>
    index
      .map((x) => ({ x, s: score(tokens, x.name, x.terms, x.body) + (x.name === phrase ? 100 : x.name.startsWith(phrase) ? 20 : 0) }))
      .filter(({ x, s }) => s > 0 && score(tokens, x.name, x.terms, x.body) > 0)
      .sort((a, b) => b.s - a.s || a.x.name.localeCompare(b.x.name, 'nl'))
      .map(({ x }) => x.item);
  return { directions: run(directionIndex), roles: run(roleIndex) };
}

/** Functie waarvan de naam of een verwante titel precies overeenkomt met de zoekterm. */
export function findExactRole(query: string): RoleEntry | undefined {
  const phrase = normalize(query);
  if (!phrase) return undefined;
  return (
    ROLES.find((r) => normalize(r.role.name) === phrase) ??
    ROLES.find((r) => r.role.terms.some((t) => normalize(t) === phrase))
  );
}

/** Groepen met alleen de vakgebieden waarin de gekozen sector voorkomt. */
export function groupsForSector(sector: SectorId | undefined): DirectionGroup[] {
  if (!sector) return DIRECTION_GROUPS;
  return DIRECTION_GROUPS.map((g) => ({
    ...g,
    directions: g.directions.filter((d) => d.roles.some((r) => r.sectors.includes(sector))),
  })).filter((g) => g.directions.length > 0);
}

export interface SectorCount {
  sector: Sector;
  /** Vacatures in deze sector, met de praktische voorkeuren meegerekend. */
  count: number;
}

const sortSectors = (list: SectorCount[]) => list.sort((a, b) => b.count - a.count || a.sector.name.localeCompare(b.sector.name, 'nl'));

/** Sectoren waarin een functie voorkomt, met het aantal vacatures. */
export function sectorsForRole({ role }: RoleEntry, vacancies: Vacancy[], journey: Journey): SectorCount[] {
  return sortSectors(
    SECTORS.filter((s) => role.sectors.includes(s.id)).map((sector) => ({
      sector,
      count: countResults(vacancies, roleResultsState(role.id, journey, sector.id)),
    })),
  );
}

/** Sectoren waarin de functies van een vakgebied voorkomen, met het aantal vacatures. */
export function sectorsForDirection(direction: Direction, vacancies: Vacancy[], journey: Journey): SectorCount[] {
  return sortSectors(
    SECTORS.filter((s) => direction.roles.some((r) => r.sectors.includes(s.id))).map((sector) => ({
      sector,
      count: countResults(vacancies, directionResultsState(direction.id, journey, sector.id)),
    })),
  );
}
