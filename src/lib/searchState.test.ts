import { describe, expect, it } from 'vitest';
import { RADIUS } from '../config/filters';
import {
  parseSearchState,
  resultsUrl,
  serializeSearchState,
  vacancyUrl,
  withFilterValue,
  withPage,
  withQuery,
  withSelected,
  withoutAllFilters,
  withoutFilter,
  type SearchState,
} from './searchState';

const state = (overrides: Partial<SearchState> = {}): SearchState => ({
  query: 'developer',
  location: 'Utrecht',
  radius: RADIUS.defaultKm,
  filters: {},
  sort: 'relevance',
  page: 1,
  ...overrides,
});

describe('URL-status', () => {
  it('blijft gelijk na serialiseren en parsen', () => {
    const original = state({
      radius: 10,
      filters: { jobType: ['fulltime'], salary: ['3500'], remote: ['hybride'] },
      sort: 'date',
      page: 2,
      selectedId: 'vac-001',
    });
    expect(parseSearchState(serializeSearchState(original))).toEqual(original);
  });

  it('gebruikt Indeed-achtige parameters', () => {
    const params = serializeSearchState(state({ filters: { jobType: ['parttime'], datePosted: ['3'] }, page: 3 }));
    expect(params.get('q')).toBe('developer');
    expect(params.get('l')).toBe('Utrecht');
    expect(params.get('jt')).toBe('parttime');
    expect(params.get('fromage')).toBe('3');
    expect(params.get('start')).toBe('30');
  });

  it('negeert ongeldige waarden', () => {
    const parsed = parseSearchState(new URLSearchParams('q=x&radius=7&start=-5&sort=gek'));
    expect(parsed.radius).toBe(RADIUS.defaultKm);
    expect(parsed.page).toBe(1);
    expect(parsed.sort).toBe('relevance');
  });
});

describe('statusovergangen', () => {
  it('filter kiezen, wisselen en opnieuw klikken (verwijderen)', () => {
    let s = withFilterValue(state(), 'jobType', 'fulltime');
    expect(s.filters.jobType).toEqual(['fulltime']);
    s = withFilterValue(s, 'jobType', 'parttime');
    expect(s.filters.jobType).toEqual(['parttime']);
    s = withFilterValue(s, 'jobType', 'parttime');
    expect(s.filters.jobType).toEqual([]);
  });

  it('filters wijzigen zet de pagina terug naar 1', () => {
    expect(withFilterValue(state({ page: 3 }), 'remote', 'hybride').page).toBe(1);
    expect(withoutFilter(state({ page: 3, filters: { remote: ['hybride'] } }), 'remote').page).toBe(1);
  });

  it('alles wissen behoudt zoekterm en locatie', () => {
    const s = withoutAllFilters(state({ radius: 50, filters: { jobType: ['vast'], salary: ['3000'] } }));
    expect(s.filters).toEqual({});
    expect(s.radius).toBe(RADIUS.defaultKm);
    expect(s.query).toBe('developer');
    expect(s.location).toBe('Utrecht');
  });

  it('een nieuwe zoekopdracht begint zonder filters', () => {
    const s = withQuery(state({ filters: { jobType: ['vast'] }, page: 2 }), 'kok', 'Maastricht');
    expect(s).toMatchObject({ query: 'kok', location: 'Maastricht', filters: {}, page: 1 });
  });

  it('terug vanaf een vacature herstelt zoekopdracht, filters, pagina en selectie', () => {
    const search = withPage(state({ filters: { jobType: ['fulltime'] }, sort: 'date' }), 2);
    const detail = new URL(vacancyUrl(search, 'vac-003'), 'http://localhost');
    expect(detail.pathname).toBe('/viewjob');
    expect(detail.searchParams.get('jk')).toBe('vac-003');

    const back = resultsUrl(withSelected(parseSearchState(detail.searchParams), 'vac-003'));
    const restored = parseSearchState(new URL(back, 'http://localhost').searchParams);
    expect(restored).toEqual({ ...search, selectedId: 'vac-003' });
  });
});
