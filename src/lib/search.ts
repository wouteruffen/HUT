import type { Vacancy } from '../types/vacancy';
import { CITIES, PROVINCES, cityForPostcode, distanceKm, getCity, type City } from '../data/locations';
import { FILTERS, FILTER_IDS, RADIUS, type FilterId } from '../config/filters';
import { ANYWHERE_LOCATION_TERMS, REMOTE_LOCATION_TERMS } from '../config/search';
import { EXPERIENCE_LABELS, JOB_TYPE_LABELS, WORKPLACE_LABELS } from './labels';

export type SortOrder = 'relevance' | 'date';

/** Geselecteerde waarden per filter. Een ontbrekend of leeg filter is niet actief. */
export type ActiveFilters = Partial<Record<FilterId, string[]>>;

export interface SearchCriteria {
  query: string;
  location: string;
  radius: number;
  filters: ActiveFilters;
  sort: SortOrder;
}

export type ResolvedLocation =
  | { kind: 'anywhere' }
  | { kind: 'remote' }
  | { kind: 'city'; city: City }
  | { kind: 'province'; province: string }
  | { kind: 'unknown'; input: string };

/* ---------- Tekstnormalisatie ---------- */

/** Kleine letters, zonder accenten en leestekens: "Café/Bar" → "cafe bar". */
export function normalize(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

export function tokenize(query: string): string[] {
  const normalized = normalize(query);
  return normalized ? [...new Set(normalized.split(' '))] : [];
}

/* ---------- Locatie ---------- */

export function resolveLocation(input: string): ResolvedLocation {
  // Suggesties als "Groningen (stad)" en "Groningen (provincie)" maken onderscheid bij gelijke namen.
  const qualified = input.trim().match(/^(.*)\((stad|provincie)\)$/i);
  if (qualified) {
    const name = normalize(qualified[1]);
    if (qualified[2].toLowerCase() === 'provincie') {
      const province = PROVINCES.find((p) => normalize(p) === name);
      if (province) return { kind: 'province', province };
    } else {
      const city = CITIES.find((c) => normalize(c.name) === name);
      if (city) return { kind: 'city', city };
    }
  }
  const value = normalize(input);
  if (!value || ANYWHERE_LOCATION_TERMS.includes(value)) return { kind: 'anywhere' };
  if (REMOTE_LOCATION_TERMS.includes(value)) return { kind: 'remote' };

  const exact = CITIES.find(
    (c) => normalize(c.name) === value || c.aliases?.some((a) => normalize(a) === value),
  );
  if (exact) return { kind: 'city', city: exact };

  const byPostcode = cityForPostcode(input);
  if (byPostcode) return { kind: 'city', city: byPostcode };

  const province = PROVINCES.find((p) => normalize(p) === value);
  if (province) return { kind: 'province', province };

  const prefixMatches = CITIES.filter((c) => normalize(c.name).startsWith(value));
  if (prefixMatches.length === 1) return { kind: 'city', city: prefixMatches[0] };

  return { kind: 'unknown', input: input.trim() };
}

export function matchesLocation(v: Vacancy, location: ResolvedLocation, radiusKm: number): boolean {
  switch (location.kind) {
    case 'anywhere':
      return true;
    case 'remote':
      return v.workplace === 'op-afstand';
    case 'unknown':
      return false;
    case 'province': {
      const city = v.city ? getCity(v.city) : undefined;
      return city?.province === location.province;
    }
    case 'city': {
      const city = v.city ? getCity(v.city) : undefined;
      if (!city) return false;
      if (radiusKm <= 0) return city.name === location.city.name;
      return distanceKm(city, location.city) <= radiusKm;
    }
  }
}

/* ---------- Zoekterm ---------- */

interface SearchIndex {
  title: string;
  company: string;
  keywords: string;
  body: string;
}

const indexCache = new WeakMap<Vacancy, SearchIndex>();

function getIndex(v: Vacancy): SearchIndex {
  let index = indexCache.get(v);
  if (!index) {
    index = {
      title: normalize(v.title),
      company: normalize(v.company),
      keywords: normalize((v.keywords ?? []).join(' ')),
      body: normalize(
        [
          v.intro,
          ...v.tasks,
          ...v.profile,
          ...v.offer,
          ...v.benefits,
          ...v.schedule,
          ...v.jobTypes.map((t) => JOB_TYPE_LABELS[t]),
          EXPERIENCE_LABELS[v.experienceLevel],
          WORKPLACE_LABELS[v.workplace],
          v.experience ?? '',
          v.education ?? '',
        ].join(' '),
      ),
    };
    indexCache.set(v, index);
  }
  return index;
}

/**
 * Relevantiescore voor een zoekopdracht. Alle zoekwoorden moeten ergens voorkomen
 * (titel, bedrijf, trefwoorden of vacaturetekst); anders is de score 0.
 */
export function relevanceScore(v: Vacancy, tokens: string[]): number {
  if (tokens.length === 0) return 1;
  const index = getIndex(v);
  let score = 0;
  for (const token of tokens) {
    let tokenScore = 0;
    if (index.title.includes(token)) tokenScore += 10;
    if (index.company.includes(token)) tokenScore += 4;
    if (index.keywords.includes(token)) tokenScore += 5;
    if (index.body.includes(token)) tokenScore += 1;
    if (tokenScore === 0) return 0;
    score += tokenScore;
  }
  return score;
}

/* ---------- Filters ---------- */

export function isFilterActive(filters: ActiveFilters, id: FilterId): boolean {
  return (filters[id]?.length ?? 0) > 0;
}

export function countActiveFilters(filters: ActiveFilters): number {
  return FILTER_IDS.filter((id) => isFilterActive(filters, id)).length;
}

/** Filters worden onderling gecombineerd met EN; waarden binnen één filter met OF. */
export function matchesFilters(v: Vacancy, filters: ActiveFilters, except?: FilterId): boolean {
  return FILTER_IDS.every((id) => {
    if (id === except) return true;
    const values = filters[id];
    if (!values || values.length === 0) return true;
    return values.some((value) => FILTERS[id].matches(v, value));
  });
}

/* ---------- Zoeken ---------- */

export interface SearchResult {
  /** Vacatures die voldoen aan zoekterm, locatie en alle filters, gesorteerd. */
  results: Vacancy[];
  /** Vacatures die voldoen aan zoekterm en locatie (vóór filters). */
  base: Vacancy[];
  location: ResolvedLocation;
}

export function searchVacancies(vacancies: Vacancy[], criteria: SearchCriteria): SearchResult {
  const tokens = tokenize(criteria.query);
  const location = resolveLocation(criteria.location);

  const scored = vacancies
    .map((v) => ({ v, score: relevanceScore(v, tokens) }))
    .filter(({ v, score }) => score > 0 && matchesLocation(v, location, criteria.radius));

  const base = scored.map(({ v }) => v);
  const filtered = scored.filter(({ v }) => matchesFilters(v, criteria.filters));

  filtered.sort((a, b) => {
    if (criteria.sort === 'relevance' && b.score !== a.score) return b.score - a.score;
    if (a.v.postedDaysAgo !== b.v.postedDaysAgo) return a.v.postedDaysAgo - b.v.postedDaysAgo;
    return a.v.id.localeCompare(b.v.id);
  });

  return { results: filtered.map(({ v }) => v), base, location };
}

/* ---------- Facetten (opties + aantallen per filter) ---------- */

export interface FacetOption {
  value: string;
  label: string;
  count: number;
}

export interface Facet {
  id: FilterId | 'radius';
  label: string;
  selection: 'single' | 'multi';
  selected: string[];
  /** Waarde die geldt wanneer niets is geselecteerd (alleen bij Afstand: 25 km). */
  defaultValue?: string;
  options: FacetOption[];
}

/**
 * Aantal resultaten per optie, rekening houdend met alle andere actieve filters.
 * Het getal bij een optie is dus precies het aantal resultaten na het kiezen van die optie
 * (bij single-select). Opties zonder resultaten worden verborgen, tenzij ze geselecteerd zijn.
 */
export function computeFacets(
  vacancies: Vacancy[],
  criteria: SearchCriteria,
  base = searchVacancies(vacancies, criteria).base,
): Facet[] {
  const facets: Facet[] = FILTER_IDS.map((id) => {
    const def = FILTERS[id];
    const selected = criteria.filters[id] ?? [];
    const candidates = base.filter((v) => matchesFilters(v, criteria.filters, id));

    let options = def.getOptions(candidates).map((o) => ({
      ...o,
      count: candidates.filter((v) => def.matches(v, o.value)).length,
    }));
    for (const value of selected) {
      if (!options.some((o) => o.value === value)) options.push({ value, label: value, count: 0 });
    }
    options = options.filter((o) => o.count > 0 || selected.includes(o.value));
    if (def.sortOptionsByCount) {
      options.sort((a, b) => b.count - a.count || a.label.localeCompare(b.label, 'nl'));
    }
    return { id, label: def.label, selection: def.selection, selected, options };
  });

  const location = resolveLocation(criteria.location);
  if (location.kind === 'city') {
    const tokens = tokenize(criteria.query);
    const matching = vacancies.filter(
      (v) => relevanceScore(v, tokens) > 0 && matchesFilters(v, criteria.filters),
    );
    facets.push({
      id: 'radius',
      label: RADIUS.label,
      selection: 'single',
      selected: criteria.radius === RADIUS.defaultKm ? [] : [String(criteria.radius)],
      defaultValue: String(RADIUS.defaultKm),
      options: RADIUS.optionsKm.map((km) => ({
        value: String(km),
        label: RADIUS.optionLabel(km),
        count: matching.filter((v) => matchesLocation(v, location, km)).length,
      })),
    });
  }

  return facets;
}
