import { FILTERS, FILTER_IDS, RADIUS, type FilterId } from '../config/filters';
import { PAGE_SIZE } from '../config/search';
import type { ActiveFilters, SearchCriteria, SortOrder } from './search';

/**
 * De volledige zoekstatus staat in de URL (net als bij Indeed). Daardoor blijven
 * zoekopdracht en filters behouden bij het openen van een vacature, bij terugnavigeren
 * met de browser en bij het herladen of delen van een link.
 */
export interface SearchState extends SearchCriteria {
  /** 1-gebaseerd paginanummer. */
  page: number;
  /** Vacature die in het detailpaneel naast de lijst is geopend (`vjk`). */
  selectedId?: string;
}

export const ROUTES = {
  /** Uitgelogde startpagina van het origineel (`/` is de versiekeuze). */
  home: '/origineel',
  /** Ingelogde startpagina met "Vacatures voor jou" (vroegere startpagina). */
  feed: '/voor-jou',
  signIn: '/inloggen',
  results: '/jobs',
  vacancy: '/viewjob',
} as const;

export function parseSearchState(params: URLSearchParams): SearchState {
  const filters: ActiveFilters = {};
  for (const id of FILTER_IDS) {
    const def = FILTERS[id];
    const values = params
      .getAll(def.param)
      .map((v) => v.trim())
      .filter(Boolean);
    if (values.length > 0) filters[id] = def.selection === 'single' ? values.slice(0, 1) : [...new Set(values)];
  }

  const radiusParam = Number(params.get(RADIUS.param));
  const radius = (RADIUS.optionsKm as readonly number[]).includes(radiusParam) && params.has(RADIUS.param)
    ? radiusParam
    : RADIUS.defaultKm;

  const start = Math.max(0, Math.floor(Number(params.get('start')) || 0));

  return {
    query: params.get('q') ?? '',
    location: params.get('l') ?? '',
    radius,
    filters,
    sort: params.get('sort') === 'date' ? 'date' : 'relevance',
    page: Math.floor(start / PAGE_SIZE) + 1,
    selectedId: params.get('vjk') ?? undefined,
  };
}

export function serializeSearchState(state: SearchState): URLSearchParams {
  const params = new URLSearchParams();
  params.set('q', state.query);
  params.set('l', state.location);
  if (state.radius !== RADIUS.defaultKm) params.set(RADIUS.param, String(state.radius));
  for (const id of FILTER_IDS) {
    for (const value of state.filters[id] ?? []) params.append(FILTERS[id].param, value);
  }
  if (state.sort === 'date') params.set('sort', 'date');
  if (state.page > 1) params.set('start', String((state.page - 1) * PAGE_SIZE));
  if (state.selectedId) params.set('vjk', state.selectedId);
  return params;
}

export function resultsUrl(state: SearchState): string {
  return `${ROUTES.results}?${serializeSearchState(state)}`;
}

/** Volledige vacaturepagina; de zoekstatus reist mee zodat "terug" exact herstelt. */
export function vacancyUrl(state: SearchState, vacancyId: string): string {
  const params = serializeSearchState({ ...state, selectedId: undefined });
  params.set('jk', vacancyId);
  return `${ROUTES.vacancy}?${params}`;
}

/* ---------- Statusovergangen ---------- */

export function withQuery(state: SearchState, query: string, location: string): SearchState {
  // Een nieuwe zoekopdracht begint zonder filters, op pagina 1.
  return { ...state, query, location, filters: {}, radius: RADIUS.defaultKm, page: 1, selectedId: undefined };
}

export function withFilterValue(state: SearchState, id: FilterId, value: string): SearchState {
  const current = state.filters[id] ?? [];
  let next: string[];
  if (current.includes(value)) next = current.filter((v) => v !== value);
  else next = FILTERS[id].selection === 'single' ? [value] : [...current, value];
  return { ...state, filters: { ...state.filters, [id]: next }, page: 1, selectedId: undefined };
}

export function withoutFilter(state: SearchState, id: FilterId): SearchState {
  const filters = { ...state.filters };
  delete filters[id];
  return { ...state, filters, page: 1, selectedId: undefined };
}

export function withoutAllFilters(state: SearchState): SearchState {
  return { ...state, filters: {}, radius: RADIUS.defaultKm, page: 1, selectedId: undefined };
}

export function withRadius(state: SearchState, radius: number): SearchState {
  return { ...state, radius, page: 1, selectedId: undefined };
}

export function withSort(state: SearchState, sort: SortOrder): SearchState {
  return { ...state, sort, page: 1, selectedId: undefined };
}

export function withPage(state: SearchState, page: number): SearchState {
  return { ...state, page, selectedId: undefined };
}

export function withSelected(state: SearchState, selectedId: string | undefined): SearchState {
  return { ...state, selectedId };
}
