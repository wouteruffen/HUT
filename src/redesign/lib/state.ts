import { PAGE_SIZE } from '../../config/search';
import type { SortOrder } from '../../lib/search';
import {
  ACTIVITY_IDS,
  EDUCATION_IDS,
  INTEREST_IDS,
  type ActivityId,
  type EducationId,
  type InterestId,
} from '../data/explore';
import { isDirectionId, type DirectionId } from '../data/directions';
import { R_FILTERS, R_FILTER_IDS, R_RADIUS, type RFilterId } from './filters';

/**
 * Zoek- en verkenstatus van het redesign. Net als in het origineel staat alles in de
 * URL, zodat terugnavigeren, herladen en delen de status exact herstelt. De routes
 * en parameters zijn gescheiden van het origineel, dus beide versies beïnvloeden
 * elkaar niet.
 */
export const R_ROUTES = {
  home: '/redesign',
  explore: '/redesign/ontdek',
  direction: '/redesign/ontdek/richting',
  results: '/redesign/vacatures',
  vacancy: '/redesign/vacature',
  /** Nagebouwd van Indeed, nog niet herontworpen. */
  companies: '/redesign/bedrijfsreviews',
  salaries: '/redesign/salarischeck',
} as const;

export type RFilters = Partial<Record<RFilterId, string[]>>;

/** Optionele antwoorden uit "Ontdek wat bij je past". */
export interface ExplorePrefs {
  activities: ActivityId[];
  interests: InterestId[];
  education?: EducationId;
}

export interface RedesignState {
  query: string;
  location: string;
  radius: number;
  filters: RFilters;
  sort: SortOrder;
  page: number;
  selectedId?: string;
  prefs: ExplorePrefs;
}

export const EMPTY_PREFS: ExplorePrefs = { activities: [], interests: [] };

export const EMPTY_STATE: RedesignState = {
  query: '',
  location: '',
  radius: R_RADIUS.defaultKm,
  filters: {},
  sort: 'relevance',
  page: 1,
  prefs: EMPTY_PREFS,
};

const PREF_PARAMS = { activities: 'doe', interests: 'interesse', education: 'opleiding' } as const;

/* ---------- Voorkeuren ---------- */

export function parsePrefs(params: URLSearchParams): ExplorePrefs {
  const pick = <T extends string>(param: string, allowed: readonly T[]) =>
    [...new Set(params.getAll(param))].filter((v): v is T => (allowed as readonly string[]).includes(v));
  const education = params.get(PREF_PARAMS.education);
  return {
    activities: pick(PREF_PARAMS.activities, ACTIVITY_IDS),
    interests: pick(PREF_PARAMS.interests, INTEREST_IDS),
    education: education && (EDUCATION_IDS as string[]).includes(education) ? (education as EducationId) : undefined,
  };
}

export function appendPrefs(params: URLSearchParams, prefs: ExplorePrefs): URLSearchParams {
  for (const a of prefs.activities) params.append(PREF_PARAMS.activities, a);
  for (const i of prefs.interests) params.append(PREF_PARAMS.interests, i);
  if (prefs.education) params.set(PREF_PARAMS.education, prefs.education);
  return params;
}

export function hasPrefs(prefs: ExplorePrefs): boolean {
  return prefs.activities.length > 0 || prefs.interests.length > 0 || prefs.education !== undefined;
}

/* ---------- Zoekstatus ⇄ URL ---------- */

export function parseRedesignState(params: URLSearchParams): RedesignState {
  const filters: RFilters = {};
  for (const id of R_FILTER_IDS) {
    const def = R_FILTERS[id];
    const allowed = new Set(def.options.map((o) => o.value));
    const values = [...new Set(params.getAll(def.param))].filter((v) => allowed.has(v));
    if (values.length > 0) filters[id] = def.selection === 'single' ? values.slice(0, 1) : values;
  }
  const radiusParam = Number(params.get(R_RADIUS.param));
  const radius =
    params.has(R_RADIUS.param) && (R_RADIUS.optionsKm as readonly number[]).includes(radiusParam)
      ? radiusParam
      : R_RADIUS.defaultKm;
  const start = Math.max(0, Math.floor(Number(params.get('start')) || 0));
  return {
    query: params.get('q') ?? '',
    location: params.get('l') ?? '',
    radius,
    filters,
    sort: params.get('sort') === 'date' ? 'date' : 'relevance',
    page: Math.floor(start / PAGE_SIZE) + 1,
    selectedId: params.get('vjk') ?? undefined,
    prefs: parsePrefs(params),
  };
}

export function serializeRedesignState(state: RedesignState): URLSearchParams {
  const params = new URLSearchParams();
  if (state.query) params.set('q', state.query);
  if (state.location) params.set('l', state.location);
  if (state.radius !== R_RADIUS.defaultKm) params.set(R_RADIUS.param, String(state.radius));
  for (const id of R_FILTER_IDS) {
    for (const value of state.filters[id] ?? []) params.append(R_FILTERS[id].param, value);
  }
  if (state.sort === 'date') params.set('sort', 'date');
  if (state.page > 1) params.set('start', String((state.page - 1) * PAGE_SIZE));
  if (state.selectedId) params.set('vjk', state.selectedId);
  appendPrefs(params, state.prefs);
  return params;
}

const withQueryString = (path: string, params: URLSearchParams) => {
  const qs = params.toString();
  return qs ? `${path}?${qs}` : path;
};

export function resultsUrl(state: RedesignState): string {
  return withQueryString(R_ROUTES.results, serializeRedesignState(state));
}

export function vacancyUrl(state: RedesignState, vacancyId: string): string {
  const params = serializeRedesignState({ ...state, selectedId: undefined });
  params.set('jk', vacancyId);
  return `${R_ROUTES.vacancy}?${params}`;
}

/* ---------- Verkenroute ⇄ URL ---------- */

/** Stap 1–3 zijn de vragen; stap 4 toont de suggesties. */
export type ExploreStep = 1 | 2 | 3 | 4;

export interface ExploreState {
  step: ExploreStep;
  prefs: ExplorePrefs;
  /** Richtingen die de gebruiker met "Past niet bij mij" heeft verborgen. */
  rejected: DirectionId[];
  showAll: boolean;
}

export function parseExploreState(params: URLSearchParams): ExploreState {
  const step = Number(params.get('stap'));
  return {
    step: step >= 1 && step <= 4 ? (step as ExploreStep) : 1,
    prefs: parsePrefs(params),
    rejected: [...new Set(params.getAll('niet'))].filter(isDirectionId),
    showAll: params.get('alle') === '1',
  };
}

export function serializeExploreState(state: ExploreState): URLSearchParams {
  const params = new URLSearchParams();
  params.set('stap', String(state.step));
  appendPrefs(params, state.prefs);
  for (const id of state.rejected) params.append('niet', id);
  if (state.showAll) params.set('alle', '1');
  return params;
}

export function exploreUrl(prefs: ExplorePrefs, step: ExploreStep = hasPrefs(prefs) ? 4 : 1): string {
  return `${R_ROUTES.explore}?${serializeExploreState({ step, prefs, rejected: [], showAll: false })}`;
}

export function directionUrl(id: DirectionId, prefs: ExplorePrefs): string {
  const params = appendPrefs(new URLSearchParams({ id }), prefs);
  return `${R_ROUTES.direction}?${params}`;
}

/** Vacatures binnen een richting, met de voorkeuren erbij (voor "Pas je voorkeuren aan"). */
export function directionResultsUrl(id: DirectionId, prefs: ExplorePrefs, base: RedesignState = EMPTY_STATE): string {
  return resultsUrl(withDirection({ ...base, prefs }, id));
}

/* ---------- Statusovergangen (resultatenpagina) ---------- */

const reset = { page: 1, selectedId: undefined } as const;

/** Nieuwe zoekopdracht. Praktische filters en richting blijven staan; de gebruiker ziet en beheert ze zelf. */
export function withQuery(state: RedesignState, query: string, location: string): RedesignState {
  // Afstand en alle andere voorkeuren blijven staan, ook als de locatie verandert.
  return { ...state, query, location, ...reset };
}

export function withLocation(state: RedesignState, location: string): RedesignState {
  return withQuery(state, state.query, location);
}

export function withRadius(state: RedesignState, radius: number): RedesignState {
  return { ...state, radius, ...reset };
}

export function withFilterToggled(state: RedesignState, id: RFilterId, value: string): RedesignState {
  const current = state.filters[id] ?? [];
  const next = current.includes(value)
    ? current.filter((v) => v !== value)
    : R_FILTERS[id].selection === 'single'
      ? [value]
      : [...current, value];
  return setFilter(state, id, next);
}

export function withoutFilterValue(state: RedesignState, id: RFilterId, value: string): RedesignState {
  return setFilter(state, id, (state.filters[id] ?? []).filter((v) => v !== value));
}

export function withoutFilter(state: RedesignState, id: RFilterId): RedesignState {
  return setFilter(state, id, []);
}

export function withDirection(state: RedesignState, id: DirectionId | undefined): RedesignState {
  return setFilter(state, 'direction', id ? [id] : []);
}

/** "Alle filters wissen": richting, locatie, afstand en filters. De zoekterm blijft staan. */
export function withoutAllFilters(state: RedesignState): RedesignState {
  return { ...state, filters: {}, location: '', radius: R_RADIUS.defaultKm, ...reset };
}

export function withSort(state: RedesignState, sort: SortOrder): RedesignState {
  return { ...state, sort, ...reset };
}

export function withPage(state: RedesignState, page: number): RedesignState {
  return { ...state, page, selectedId: undefined };
}

export function withSelected(state: RedesignState, selectedId: string | undefined): RedesignState {
  return { ...state, selectedId };
}

function setFilter(state: RedesignState, id: RFilterId, values: string[]): RedesignState {
  const filters = { ...state.filters };
  if (values.length > 0) filters[id] = values;
  else delete filters[id];
  return { ...state, filters, ...reset };
}

export function countActiveChoices(state: RedesignState): number {
  const filterCount = R_FILTER_IDS.reduce((n, id) => n + (state.filters[id]?.length ?? 0), 0);
  return filterCount + (state.location ? 1 : 0) + (state.radius !== R_RADIUS.defaultKm ? 1 : 0);
}
