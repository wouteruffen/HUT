import { PAGE_SIZE } from '../../config/search';
import type { SortOrder } from '../../lib/search';
import {
  ACTIVITY_IDS,
  EDUCATION_IDS,
  ENVIRONMENT_IDS,
  INTEREST_IDS,
  QUESTION_IDS,
  type ActivityId,
  type EducationId,
  type EnvironmentId,
  type InterestId,
  type QuestionId,
} from '../data/explore';
import { getRole, isDirectionId, type DirectionId } from '../data/directions';
import { isSectorId } from '../data/sectors';
import type { SectorId } from '../data/fieldTypes';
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
  role: '/redesign/ontdek/functie',
  catalog: '/redesign/vakgebieden',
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
  environments: EnvironmentId[];
  education?: EducationId;
  /** Vragen waarop de gebruiker "Weet ik nog niet" koos. */
  unsure: QuestionId[];
  /** Vakgebieden die de gebruiker met "Past niet bij mij" heeft verborgen. */
  rejected: DirectionId[];
}

/**
 * Praktische voorkeuren uit de keuzehulp. Dezelfde URL-parameters als de filters op de
 * resultatenpagina, zodat ze overal hetzelfde betekenen en daar aan te passen zijn.
 */
export interface PracticalPrefs {
  location: string;
  radius: number;
  hours: string[];
  contract: string[];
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

export const EMPTY_PREFS: ExplorePrefs = { activities: [], interests: [], environments: [], unsure: [], rejected: [] };

export const EMPTY_PRACTICAL: PracticalPrefs = { location: '', radius: R_RADIUS.defaultKm, hours: [], contract: [] };

export const EMPTY_STATE: RedesignState = {
  query: '',
  location: '',
  radius: R_RADIUS.defaultKm,
  filters: {},
  sort: 'relevance',
  page: 1,
  prefs: EMPTY_PREFS,
};

const PREF_PARAMS = {
  activities: 'doe',
  interests: 'interesse',
  environments: 'plek',
  education: 'opleiding',
  unsure: 'weetniet',
  rejected: 'niet',
} as const;

/* ---------- Voorkeuren ---------- */

export function parsePrefs(params: URLSearchParams): ExplorePrefs {
  const pick = <T extends string>(param: string, allowed: readonly T[]) =>
    [...new Set(params.getAll(param))].filter((v): v is T => (allowed as readonly string[]).includes(v));
  const education = params.get(PREF_PARAMS.education);
  return {
    activities: pick(PREF_PARAMS.activities, ACTIVITY_IDS),
    interests: pick(PREF_PARAMS.interests, INTEREST_IDS),
    environments: pick(PREF_PARAMS.environments, ENVIRONMENT_IDS),
    education: education && (EDUCATION_IDS as string[]).includes(education) ? (education as EducationId) : undefined,
    unsure: pick(PREF_PARAMS.unsure, QUESTION_IDS),
    rejected: [...new Set(params.getAll(PREF_PARAMS.rejected))].filter(isDirectionId),
  };
}

export function appendPrefs(params: URLSearchParams, prefs: ExplorePrefs): URLSearchParams {
  for (const a of prefs.activities) params.append(PREF_PARAMS.activities, a);
  for (const i of prefs.interests) params.append(PREF_PARAMS.interests, i);
  for (const e of prefs.environments) params.append(PREF_PARAMS.environments, e);
  if (prefs.education) params.set(PREF_PARAMS.education, prefs.education);
  for (const q of prefs.unsure) params.append(PREF_PARAMS.unsure, q);
  for (const id of prefs.rejected) params.append(PREF_PARAMS.rejected, id);
  return params;
}

/** Of er inhoudelijke antwoorden zijn waarop suggesties gebaseerd kunnen worden. */
export function hasPrefs(prefs: ExplorePrefs): boolean {
  return (
    prefs.activities.length > 0 ||
    prefs.interests.length > 0 ||
    prefs.environments.length > 0 ||
    prefs.education !== undefined
  );
}

export function hasPractical(p: PracticalPrefs): boolean {
  return p.location !== '' || p.hours.length > 0 || p.contract.length > 0;
}

/** Of een vraag is beantwoord; "Weet ik nog niet" telt ook als antwoord. */
export function isAnswered(id: QuestionId, prefs: ExplorePrefs, practical: PracticalPrefs): boolean {
  if (prefs.unsure.includes(id)) return true;
  if (id === 'practical') return hasPractical(practical);
  if (id === 'education') return prefs.education !== undefined;
  return prefs[id].length > 0;
}

/** Wist het antwoord op één vraag. De andere antwoorden blijven staan. */
export function clearAnswer(id: QuestionId, prefs: ExplorePrefs, practical: PracticalPrefs) {
  const unsure = prefs.unsure.filter((q) => q !== id);
  if (id === 'practical') return { prefs: { ...prefs, unsure }, practical: EMPTY_PRACTICAL };
  return { prefs: { ...prefs, unsure, [id]: id === 'education' ? undefined : [] } as ExplorePrefs, practical };
}

/** "Weet ik nog niet" aan- of uitzetten. Aanzetten wist eerdere keuzes bij die vraag. */
export function toggleUnsure(id: QuestionId, prefs: ExplorePrefs, practical: PracticalPrefs) {
  const wasUnsure = prefs.unsure.includes(id);
  const cleared = clearAnswer(id, prefs, practical);
  if (wasUnsure) return cleared;
  return { ...cleared, prefs: { ...cleared.prefs, unsure: [...cleared.prefs.unsure, id] } };
}

export function practicalOf(state: RedesignState): PracticalPrefs {
  return {
    location: state.location,
    radius: state.radius,
    hours: state.filters.hours ?? [],
    contract: state.filters.contract ?? [],
  };
}

/** Zoekstatus met alleen de praktische voorkeuren (en de antwoorden, voor de weg terug). */
export function stateFrom(prefs: ExplorePrefs, practical: PracticalPrefs): RedesignState {
  const filters: RFilters = {};
  if (practical.hours.length > 0) filters.hours = practical.hours;
  if (practical.contract.length > 0) filters.contract = practical.contract;
  return { ...EMPTY_STATE, location: practical.location, radius: practical.radius, filters, prefs };
}

function appendPractical(params: URLSearchParams, p: PracticalPrefs): URLSearchParams {
  if (p.location) params.set('l', p.location);
  if (p.radius !== R_RADIUS.defaultKm) params.set(R_RADIUS.param, String(p.radius));
  for (const v of p.hours) params.append(R_FILTERS.hours.param, v);
  for (const v of p.contract) params.append(R_FILTERS.contract.param, v);
  return params;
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
  // Een losse of niet-passende functie in de URL: neem het vakgebied van die functie over.
  const role = getRole(filters.role?.[0]);
  if (role) filters.direction = [role.direction.id];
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

/** Stap 1–5 zijn de vragen; stap 6 toont de suggesties. */
export type ExploreStep = 1 | 2 | 3 | 4 | 5 | 6;
export const RESULT_STEP = 6;

export interface ExploreState {
  step: ExploreStep;
  prefs: ExplorePrefs;
  practical: PracticalPrefs;
  /** De gebruiker past vanaf de suggesties één antwoord aan en gaat daarna direct terug. */
  editing: boolean;
  /** Ook de overige passende vakgebieden tonen. */
  showAll: boolean;
}

export function parseExploreState(params: URLSearchParams): ExploreState {
  const step = Number(params.get('stap'));
  return {
    step: Number.isInteger(step) && step >= 1 && step <= RESULT_STEP ? (step as ExploreStep) : 1,
    prefs: parsePrefs(params),
    practical: practicalOf(parseRedesignState(params)),
    editing: params.get('wijzig') === '1',
    showAll: params.get('alle') === '1',
  };
}

export function serializeExploreState(state: ExploreState): URLSearchParams {
  const params = new URLSearchParams();
  params.set('stap', String(state.step));
  appendPrefs(params, state.prefs);
  appendPractical(params, state.practical);
  if (state.editing) params.set('wijzig', '1');
  if (state.showAll) params.set('alle', '1');
  return params;
}

export function exploreUrl(
  prefs: ExplorePrefs,
  practical: PracticalPrefs = EMPTY_PRACTICAL,
  step: ExploreStep = hasPrefs(prefs) ? RESULT_STEP : 1,
): string {
  return `${R_ROUTES.explore}?${serializeExploreState({ step, prefs, practical, editing: false, showAll: false })}`;
}

/** Vanwaar iemand een vakgebied of functie opende, zodat "Terug" daar precies op uitkomt. */
export interface Origin {
  via: 'start' | 'vakgebieden' | 'ontdek';
  /** Zoekterm en sector op de startpagina of het overzicht van vakgebieden. */
  search: string;
  sector?: SectorId;
}

/** Alles wat meereist tijdens het verkennen. */
export interface Journey {
  prefs: ExplorePrefs;
  practical: PracticalPrefs;
  origin?: Origin;
}

export const EMPTY_JOURNEY: Journey = { prefs: EMPTY_PREFS, practical: EMPTY_PRACTICAL };

export function parseCatalogState(params: URLSearchParams): { search: string; sector?: SectorId } {
  const sector = params.get('insector');
  return { search: params.get('zoek') ?? '', sector: isSectorId(sector) ? sector : undefined };
}

export function parseJourney(params: URLSearchParams): Journey {
  const via = params.get('via');
  return {
    prefs: parsePrefs(params),
    practical: practicalOf(parseRedesignState(params)),
    origin: via === 'start' || via === 'vakgebieden' || via === 'ontdek' ? { via, ...parseCatalogState(params) } : undefined,
  };
}

export function appendJourney(params: URLSearchParams, { prefs, practical, origin }: Journey): URLSearchParams {
  appendPrefs(params, prefs);
  appendPractical(params, practical);
  if (origin) {
    params.set('via', origin.via);
    if (origin.search) params.set('zoek', origin.search);
    if (origin.sector) params.set('insector', origin.sector);
  }
  return params;
}

/** Overzicht van alle vakgebieden. */
export function catalogUrl(search = '', sector?: SectorId, journey: Journey = EMPTY_JOURNEY): string {
  const params = appendJourney(new URLSearchParams(), { ...journey, origin: undefined });
  if (search) params.set('zoek', search);
  if (sector) params.set('insector', sector);
  return withQueryString(R_ROUTES.catalog, params);
}

/** Startpagina, met de zoekterm onder "Kies direct een vakgebied" ingevuld. */
export function homeUrl(search = ''): string {
  return withQueryString(R_ROUTES.home, new URLSearchParams(search ? { zoek: search } : {}));
}

/** Waar "Terug" vanaf een vakgebied naartoe gaat. */
export function originLink({ prefs, practical, origin }: Journey): { to: string; label: string } {
  if (origin?.via === 'start') return { to: homeUrl(origin.search), label: 'Startpagina' };
  if (origin?.via === 'vakgebieden') {
    return { to: catalogUrl(origin.search, origin.sector, { prefs, practical }), label: 'Alle vakgebieden' };
  }
  if (origin?.via === 'ontdek' || hasPrefs(prefs)) return { to: exploreUrl(prefs, practical, RESULT_STEP), label: 'Je suggesties' };
  return { to: catalogUrl('', undefined, { prefs, practical }), label: 'Alle vakgebieden' };
}

export function directionUrl(id: DirectionId, journey: Journey): string {
  return `${R_ROUTES.direction}?${appendJourney(new URLSearchParams({ id }), journey)}`;
}

export function roleUrl(id: string, journey: Journey): string {
  return `${R_ROUTES.role}?${appendJourney(new URLSearchParams({ id }), journey)}`;
}

/** Voorbeeldvacature vanaf een vakgebied of functie; "Terug" op de vacaturepagina gaat daar weer naartoe. */
export function exampleVacancyUrl(vacancyId: string, journey: Journey, from: 'vakgebied' | 'functie'): string {
  return `${R_ROUTES.vacancy}?${appendJourney(new URLSearchParams({ jk: vacancyId, van: from }), journey)}`;
}

/** Vacatures binnen een vakgebied, met de praktische voorkeuren als zichtbare, aanpasbare filters. */
export function directionResultsState(id: DirectionId, { prefs, practical }: Journey, sector?: SectorId): RedesignState {
  const state = withDirection(stateFrom(prefs, practical), id);
  return sector ? withFilterToggled(state, 'sector', sector) : state;
}

/** Vacatures voor één functie (het vakgebied staat er ook bij, zodat je makkelijk kunt verbreden). */
export function roleResultsState(roleId: string, journey: Journey, sector?: SectorId): RedesignState {
  const entry = getRole(roleId);
  if (!entry) return stateFrom(journey.prefs, journey.practical);
  return withRole(directionResultsState(entry.direction.id, journey, sector), roleId);
}

/* ---------- Statusovergangen (resultatenpagina) ---------- */

const reset = { page: 1, selectedId: undefined } as const;

/** Nieuwe zoekopdracht. Praktische filters en vakgebied blijven staan; de gebruiker ziet en beheert ze zelf. */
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

/** Beperkt tot één functie, inclusief het bijbehorende vakgebied. */
export function withRole(state: RedesignState, id: string | undefined): RedesignState {
  const direction = getRole(id)?.direction.id;
  return setFilter(direction ? withDirection(state, direction) : state, 'role', id && direction ? [id] : []);
}

/** "Alle filters wissen": vakgebied, functie, locatie, afstand en filters. De zoekterm blijft staan. */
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
  // Een functie hoort bij één vakgebied: bij een ander (of geen) vakgebied vervalt de functie.
  if (id === 'direction' && filters.role && getRole(filters.role[0])?.direction.id !== values[0]) delete filters.role;
  return { ...state, filters, ...reset };
}

export function countActiveChoices(state: RedesignState): number {
  const filterCount = R_FILTER_IDS.reduce((n, id) => n + (state.filters[id]?.length ?? 0), 0);
  return filterCount + (state.location ? 1 : 0) + (state.radius !== R_RADIUS.defaultKm ? 1 : 0);
}
