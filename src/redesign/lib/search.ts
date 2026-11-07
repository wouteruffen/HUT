import type { Vacancy } from '../../types/vacancy';
import {
  matchesLocation,
  relevanceScore,
  resolveLocation,
  tokenize,
  type FacetOption,
  type ResolvedLocation,
} from '../../lib/search';
import { DIRECTIONS, getDirection, type DirectionId } from '../data/directions';
import { R_FILTERS, R_FILTER_IDS, R_RADIUS, optionLabel, type RFilterId } from './filters';
import {
  withDirection,
  withLocation,
  withQuery,
  withRadius,
  withoutAllFilters,
  withoutFilterValue,
  type RFilters,
  type RedesignState,
} from './state';

/**
 * Zoeken in het redesign. Hergebruikt zoekterm- en locatielogica van het origineel
 * (`src/lib/search.ts`); alleen de filterset is anders.
 */

export function matchesRFilters(v: Vacancy, filters: RFilters, except?: RFilterId): boolean {
  return R_FILTER_IDS.every((id) => {
    if (id === except) return true;
    const values = filters[id];
    if (!values || values.length === 0) return true;
    return values.some((value) => R_FILTERS[id].matches(v, value));
  });
}

export interface RSearchResult {
  results: Vacancy[];
  /** Na zoekterm en locatie, vóór filters. */
  base: Vacancy[];
  location: ResolvedLocation;
}

type Criteria = Pick<RedesignState, 'query' | 'location' | 'radius' | 'filters' | 'sort'>;

export function searchRedesign(vacancies: Vacancy[], criteria: Criteria): RSearchResult {
  const tokens = tokenize(criteria.query);
  const location = resolveLocation(criteria.location);
  const scored = vacancies
    .map((v) => ({ v, score: relevanceScore(v, tokens) }))
    .filter(({ v, score }) => score > 0 && matchesLocation(v, location, criteria.radius));
  const base = scored.map(({ v }) => v);
  const filtered = scored.filter(({ v }) => matchesRFilters(v, criteria.filters));
  filtered.sort((a, b) => {
    if (criteria.sort === 'relevance' && b.score !== a.score) return b.score - a.score;
    if (a.v.postedDaysAgo !== b.v.postedDaysAgo) return a.v.postedDaysAgo - b.v.postedDaysAgo;
    return a.v.id.localeCompare(b.v.id);
  });
  return { results: filtered.map(({ v }) => v), base, location };
}

export function countResults(vacancies: Vacancy[], criteria: Criteria): number {
  return searchRedesign(vacancies, criteria).results.length;
}

export type RFacets = Record<RFilterId, FacetOption[]> & { radius: FacetOption[] };

/**
 * Opties met het aantal resultaten dat je krijgt als je die optie (erbij) kiest,
 * rekening houdend met alle andere filters. Alle opties blijven zichtbaar, ook met 0,
 * zodat de bediening niet verspringt.
 */
export function computeRFacets(vacancies: Vacancy[], criteria: Criteria, base?: Vacancy[]): RFacets {
  const pool = base ?? searchRedesign(vacancies, criteria).base;
  const facets = {} as RFacets;
  for (const id of R_FILTER_IDS) {
    const def = R_FILTERS[id];
    const selected = criteria.filters[id] ?? [];
    const candidates = pool.filter((v) => matchesRFilters(v, criteria.filters, id));
    facets[id] = def.options.map((o) => {
      // Bij multi-select toont het getal het totaal na toevoegen van deze optie (OF).
      const values = def.selection === 'multi' && !selected.includes(o.value) ? [...selected, o.value] : [o.value];
      return { ...o, count: candidates.filter((v) => values.some((value) => def.matches(v, value))).length };
    });
  }

  const location = resolveLocation(criteria.location);
  const tokens = tokenize(criteria.query);
  const matching = vacancies.filter((v) => relevanceScore(v, tokens) > 0 && matchesRFilters(v, criteria.filters));
  facets.radius = R_RADIUS.optionsKm.map((km) => ({
    value: String(km),
    label: R_RADIUS.optionLabel(km),
    count: location.kind === 'city' ? matching.filter((v) => matchesLocation(v, location, km)).length : 0,
  }));
  return facets;
}

/* ---------- Actieve keuzes (R05) ---------- */

export interface ActiveChoice {
  key: string;
  group: string;
  label: string;
  /** Status na verwijderen van deze keuze. */
  without: RedesignState;
}

export function activeChoices(state: RedesignState): ActiveChoice[] {
  const choices: ActiveChoice[] = [];
  if (state.query) {
    choices.push({ key: 'q', group: 'Zoekterm', label: `‘${state.query}’`, without: withQuery(state, '', state.location) });
  }
  for (const value of state.filters.direction ?? []) {
    choices.push({
      key: `direction:${value}`,
      group: 'Richting',
      label: getDirection(value)?.name ?? value,
      without: withoutFilterValue(state, 'direction', value),
    });
  }
  if (state.location) {
    const city = resolveLocation(state.location).kind === 'city';
    choices.push({
      key: 'l',
      group: 'Locatie',
      label: city ? `${state.location} (${R_RADIUS.optionLabel(state.radius).toLowerCase()})` : state.location,
      without: withLocation(state, ''),
    });
  }
  for (const id of R_FILTER_IDS) {
    if (id === 'direction') continue;
    for (const value of state.filters[id] ?? []) {
      choices.push({
        key: `${id}:${value}`,
        group: R_FILTERS[id].label,
        label: optionLabel(id, value),
        without: withoutFilterValue(state, id, value),
      });
    }
  }
  return choices;
}

/* ---------- Wat is er veranderd? (R05) ---------- */

/** Beschrijft in gewone taal wat er tussen twee zoekstatussen is veranderd. */
export function describeChanges(prev: RedesignState, next: RedesignState): string[] {
  const changes: string[] = [];
  if (prev.query !== next.query) {
    if (!next.query) changes.push(`Zoekterm ‘${prev.query}’ verwijderd`);
    else if (!prev.query) changes.push(`Zoekterm ‘${next.query}’ toegevoegd`);
    else changes.push(`Zoekterm gewijzigd in ‘${next.query}’`);
  }
  if (prev.location !== next.location) {
    if (!next.location) changes.push(`Locatie ‘${prev.location}’ verwijderd`);
    else changes.push(`Locatie ingesteld op ‘${next.location}’`);
  } else if (prev.radius !== next.radius) {
    changes.push(`Afstand gewijzigd van ${R_RADIUS.optionLabel(prev.radius).toLowerCase()} naar ${R_RADIUS.optionLabel(next.radius).toLowerCase()}`);
  }
  for (const id of R_FILTER_IDS) {
    const before = prev.filters[id] ?? [];
    const after = next.filters[id] ?? [];
    const label = R_FILTERS[id].label;
    for (const value of after.filter((v) => !before.includes(v))) {
      changes.push(`${label} ‘${optionLabel(id, value)}’ toegevoegd`);
    }
    for (const value of before.filter((v) => !after.includes(v))) {
      changes.push(`${label} ‘${optionLabel(id, value)}’ verwijderd`);
    }
  }
  return changes;
}

/** Of twee statussen andere resultaten opleveren (pagina, sortering en selectie tellen niet mee). */
export function criteriaKey(state: Criteria): string {
  return JSON.stringify([state.query, state.location, state.radius, R_FILTER_IDS.map((id) => state.filters[id] ?? [])]);
}

/* ---------- Herstel bij nul resultaten (R07) ---------- */

export interface RecoveryAction {
  key: string;
  /** Knoptekst, bijvoorbeeld "Vergroot de afstand naar binnen 50 km". */
  label: string;
  /** Welke voorkeur verandert. */
  change: string;
  count: number;
  next: RedesignState;
}

/**
 * Concrete vervolgstappen met het aantal resultaten dat ze opleveren. Alleen stappen
 * die minstens één vacature opleveren worden getoond. Volgorde: eerst kleine
 * aanpassingen (afstand, één filter), daarna grotere (andere richting, zoekterm weg).
 */
export function recoveryActions(vacancies: Vacancy[], state: RedesignState, max = 5): RecoveryAction[] {
  const actions: RecoveryAction[] = [];
  const add = (key: string, label: string, change: string, next: RedesignState) => {
    const count = countResults(vacancies, next);
    if (count > 0) actions.push({ key, label, change, count, next });
  };

  const location = resolveLocation(state.location);
  if (location.kind === 'city') {
    const larger = R_RADIUS.optionsKm.filter((km) => km > state.radius);
    for (const km of larger) {
      const next = withRadius(state, km);
      if (countResults(vacancies, next) > 0) {
        add(`radius:${km}`, `Vergroot de afstand naar ${R_RADIUS.optionLabel(km).toLowerCase()}`, 'Afstand', next);
        break;
      }
    }
  }
  for (const id of R_FILTER_IDS) {
    for (const value of state.filters[id] ?? []) {
      const label = id === 'direction' ? getDirection(value)?.name ?? value : optionLabel(id, value);
      add(`${id}:${value}`, `Verwijder ${R_FILTERS[id].label.toLowerCase()} ‘${label}’`, R_FILTERS[id].label, withoutFilterValue(state, id, value));
    }
  }

  if (state.location) {
    add('location', `Zoek in heel Nederland in plaats van ‘${state.location}’`, 'Locatie', withLocation(state, ''));
  }

  const direction = getDirection(state.filters.direction?.[0]);
  if (direction) {
    for (const related of direction.related) {
      const name = getDirection(related.id)?.name ?? related.id;
      add(`related:${related.id}`, `Bekijk de richting ‘${name}’`, 'Richting', withDirection(state, related.id as DirectionId));
    }
  }

  if (state.query) {
    add('query', `Zoek zonder de zoekterm ‘${state.query}’`, 'Zoekterm', withQuery(state, '', state.location));
  }

  // Helpt geen enkele losse stap, bied dan grotere stappen aan die altijd iets opleveren.
  if (actions.length < 2) {
    const cleared = withoutAllFilters(state);
    if (direction) {
      add(
        'keep-direction',
        `Behoud alleen de richting ‘${direction.name}’ en wis de overige filters en locatie`,
        'Filters en locatie',
        withDirection(cleared, direction.id),
      );
    }
    add('clear-all', 'Wis alle filters en de locatie', 'Filters en locatie', cleared);
    if (state.query) add('restart', 'Bekijk alle vacatures', 'Zoekterm, filters en locatie', withQuery(cleared, '', ''));
  }

  const seen = new Set<string>([criteriaKey(state)]);
  return actions
    .filter((a) => {
      const k = criteriaKey(a.next);
      if (seen.has(k)) return false;
      seen.add(k);
      return true;
    })
    .slice(0, max);
}

/* ---------- Alternatieve zoektermen (weinig of geen resultaten) ---------- */

/** Handmatige lijst verwante zoektermen (begrijpelijke synoniemen en bredere termen). */
const RELATED_TERMS: Record<string, string[]> = {
  developer: ['ontwikkelaar', 'programmeur', 'software'],
  ontwikkelaar: ['developer', 'programmeur', 'software'],
  programmeur: ['developer', 'ontwikkelaar', 'software'],
  leraar: ['docent', 'onderwijs', 'leerkracht'],
  leerkracht: ['docent', 'leraar', 'onderwijs'],
  docent: ['leraar', 'onderwijs', 'trainer'],
  verpleegkundige: ['zorg', 'verzorgende', 'zorgmedewerker'],
  verzorgende: ['zorg', 'verpleegkundige', 'zorgmedewerker'],
  zorgmedewerker: ['zorg', 'verzorgende', 'verpleegkundige'],
  kok: ['keuken', 'horeca', 'bediening'],
  ober: ['bediening', 'horeca', 'gastheer'],
  chauffeur: ['bezorger', 'logistiek', 'transport'],
  bezorger: ['chauffeur', 'logistiek', 'magazijn'],
  magazijn: ['logistiek', 'orderpicker', 'magazijnmedewerker'],
  monteur: ['technicus', 'installateur', 'techniek'],
  technicus: ['monteur', 'techniek', 'onderhoud'],
  receptionist: ['klantenservice', 'baliemedewerker', 'secretaresse'],
  klantenservice: ['klantcontact', 'callcenter', 'servicedesk'],
  helpdesk: ['servicedesk', 'ict', 'support'],
  administratief: ['administratie', 'boekhouding', 'office'],
  boekhouder: ['administratie', 'financieel', 'boekhouding'],
  marketing: ['communicatie', 'content', 'social media'],
  designer: ['ontwerper', 'vormgever', 'grafisch'],
  ontwerper: ['designer', 'vormgever', 'grafisch'],
  verkoper: ['verkoop', 'sales', 'winkel'],
  sales: ['verkoop', 'accountmanager', 'verkoper'],
  hr: ['personeel', 'recruiter', 'p&o'],
  recruiter: ['werving', 'hr', 'personeel'],
  beveiliger: ['beveiliging', 'toezicht', 'facilitair'],
  data: ['analist', 'data-analist', 'bi'],
  analist: ['data', 'onderzoek', 'data-analist'],
  stage: ['stagiair', 'afstudeerstage', 'junior'],
  bijbaan: ['parttime', 'student', 'weekend'],
};

export interface AlternativeTerm {
  term: string;
  count: number;
  next: RedesignState;
}

/** Drempel waaronder we alternatieve zoektermen aanbieden. */
export const FEW_RESULTS = 3;

/**
 * Verwante zoektermen die met de huidige locatie en filters méér vacatures opleveren.
 * Ze worden alleen aangeboden: de zoekopdracht verandert pas als de gebruiker er één kiest.
 */
export function alternativeTerms(vacancies: Vacancy[], state: RedesignState, current: number, max = 5): AlternativeTerm[] {
  const query = state.query.trim().toLowerCase();
  if (!query) return [];
  const tokens = tokenize(query);
  const candidates = new Set<string>();
  for (const t of tokens) for (const r of RELATED_TERMS[t] ?? []) candidates.add(r);
  for (const [key, related] of Object.entries(RELATED_TERMS)) {
    if (related.some((r) => tokens.includes(r))) candidates.add(key);
  }
  // Zoektermen van richtingen waarvan een functienaam of zoekterm op de zoekopdracht lijkt.
  for (const d of DIRECTIONS) {
    const words = [d.name, ...d.searchTerms, ...d.roles.map((r) => r.name)].join(' ').toLowerCase();
    if (tokens.some((t) => t.length >= 3 && words.includes(t))) d.searchTerms.forEach((s) => candidates.add(s));
  }
  // Langere zoekopdracht: probeer ook de losse woorden.
  if (tokens.length > 1) tokens.filter((t) => t.length >= 3).forEach((t) => candidates.add(t));

  return [...candidates]
    .filter((term) => term !== query)
    .map((term) => {
      const next = withQuery(state, term, state.location);
      return { term, count: countResults(vacancies, next), next };
    })
    .filter((a) => a.count > current)
    .sort((a, b) => b.count - a.count || a.term.localeCompare(b.term))
    .slice(0, max);
}
