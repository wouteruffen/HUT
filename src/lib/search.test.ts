import { describe, expect, it } from 'vitest';
import { VACANCIES } from '../data/vacancies';
import { getCity } from '../data/locations';
import { FILTERS, FILTER_IDS, RADIUS } from '../config/filters';
import { monthlyUpperBound } from './salary';
import {
  computeFacets,
  normalize,
  resolveLocation,
  searchVacancies,
  type SearchCriteria,
} from './search';

const criteria = (overrides: Partial<SearchCriteria> = {}): SearchCriteria => ({
  query: '',
  location: '',
  radius: RADIUS.defaultKm,
  filters: {},
  sort: 'relevance',
  ...overrides,
});

const search = (overrides: Partial<SearchCriteria> = {}) => searchVacancies(VACANCIES, criteria(overrides));

describe('dataset', () => {
  it('heeft unieke ids', () => {
    expect(new Set(VACANCIES.map((v) => v.id)).size).toBe(VACANCIES.length);
  });

  it('gebruikt alleen bekende plaatsen; alleen volledig thuiswerk mag zonder plaats', () => {
    for (const v of VACANCIES) {
      if (v.city) expect(getCity(v.city), v.id).toBeDefined();
      else expect(v.workplace, v.id).toBe('op-afstand');
    }
  });

  it('heeft geldige salarissen en uren', () => {
    for (const v of VACANCIES) {
      if (v.salary?.max !== undefined) expect(v.salary.max, v.id).toBeGreaterThanOrEqual(v.salary.min);
      expect(v.hours[0], v.id).toBeLessThanOrEqual(v.hours[1]);
      expect(v.jobTypes.length, v.id).toBeGreaterThan(0);
    }
  });

  it('is gevarieerd genoeg voor alle filteropties', () => {
    for (const id of FILTER_IDS) {
      const options = FILTERS[id].getOptions(VACANCIES);
      for (const option of options) {
        const matches = VACANCIES.filter((v) => FILTERS[id].matches(v, option.value));
        expect(matches.length, `${id}=${option.value}`).toBeGreaterThan(0);
      }
    }
  });
});

describe('zoekterm', () => {
  it('toont alle vacatures zonder zoekterm, nieuwste eerst', () => {
    const { results } = search();
    expect(results).toHaveLength(VACANCIES.length);
    const days = results.map((v) => v.postedDaysAgo);
    expect(days).toEqual([...days].sort((a, b) => a - b));
  });

  it('is ongevoelig voor hoofdletters en accenten', () => {
    expect(search({ query: 'DEVELOPER' }).results).toEqual(search({ query: 'developer' }).results);
    expect(normalize('Café Patiënt')).toBe('cafe patient');
  });

  it('vereist dat alle zoekwoorden voorkomen', () => {
    const both = search({ query: 'frontend developer' }).results;
    expect(both.length).toBeGreaterThan(0);
    for (const v of both) expect(normalize(v.title)).toContain('frontend');
  });

  it('vindt vacatures via synoniemen (trefwoorden)', () => {
    const ids = search({ query: 'ontwikkelaar' }).results.map((v) => v.id);
    expect(ids).toContain('vac-001');
  });

  it('zoekt ook op bedrijfsnaam', () => {
    const results = search({ query: 'Lumen Digital' }).results;
    expect(results.map((v) => v.company)).toEqual(['Lumen Digital', 'Lumen Digital']);
  });

  it('zet titelovereenkomsten bovenaan bij sorteren op relevantie', () => {
    const [first] = search({ query: 'data' }).results;
    expect(normalize(first.title)).toContain('data');
  });

  it('geeft geen resultaten bij een onbekende zoekterm', () => {
    expect(search({ query: 'astronaut' }).results).toHaveLength(0);
  });
});

describe('locatie', () => {
  it('herkent plaatsen, aliassen, provincies en op afstand', () => {
    expect(resolveLocation('utrecht')).toMatchObject({ kind: 'city' });
    expect(resolveLocation('Den Bosch')).toMatchObject({ kind: 'city', city: { name: "'s-Hertogenbosch" } });
    expect(resolveLocation('Noord-Brabant')).toEqual({ kind: 'province', province: 'Noord-Brabant' });
    expect(resolveLocation("op afstand")).toEqual({ kind: 'remote' });
    expect(resolveLocation('Atlantis')).toMatchObject({ kind: 'unknown' });
  });

  it('neemt plaatsen binnen de straal mee (standaard 25 km)', () => {
    const cities = new Set(search({ location: 'Utrecht' }).results.map((v) => v.city));
    expect(cities).toContain('Utrecht');
    expect(cities).toContain('Amersfoort');
    expect(cities).not.toContain('Rotterdam');
  });

  it('beperkt tot de plaats zelf bij "Exacte locatie"', () => {
    const results = search({ location: 'Utrecht', radius: 0 }).results;
    expect(results.length).toBeGreaterThan(0);
    expect(results.every((v) => v.city === 'Utrecht')).toBe(true);
  });

  it('filtert op provincie', () => {
    const results = search({ location: 'Noord-Brabant' }).results;
    expect(results.length).toBeGreaterThan(0);
    expect(results.every((v) => getCity(v.city!)?.province === 'Noord-Brabant')).toBe(true);
  });

  it('toont bij "op afstand" alleen thuiswerkvacatures', () => {
    const results = search({ location: 'op afstand' }).results;
    expect(results.length).toBeGreaterThan(0);
    expect(results.every((v) => v.workplace === 'op-afstand')).toBe(true);
  });

  it('geeft geen resultaten bij een onbekende plaats', () => {
    expect(search({ location: 'Atlantis' }).results).toHaveLength(0);
  });
});

describe('filters', () => {
  it('filtert op type dienstverband', () => {
    const results = search({ filters: { jobType: ['parttime'] } }).results;
    expect(results.length).toBeGreaterThan(0);
    expect(results.every((v) => v.jobTypes.includes('parttime'))).toBe(true);
  });

  it('combineert filters met EN', () => {
    const parttime = search({ filters: { jobType: ['parttime'] } }).results;
    const combined = search({ filters: { jobType: ['parttime'], experience: ['geen'] } }).results;
    expect(combined.length).toBeGreaterThan(0);
    expect(combined.length).toBeLessThan(parttime.length);
    expect(combined.every((v) => v.jobTypes.includes('parttime') && v.experienceLevel === 'geen')).toBe(true);
  });

  it('salarisindicatie gebruikt het fulltime maandbedrag', () => {
    const results = search({ filters: { salary: ['4000'] } }).results;
    expect(results.length).toBeGreaterThan(0);
    expect(results.every((v) => v.salary && monthlyUpperBound(v.salary) >= 4000)).toBe(true);
    expect(results.some((v) => v.salary === undefined)).toBe(false);
  });

  it('datum geplaatst telt volle dagen', () => {
    const today = search({ filters: { datePosted: ['1'] } }).results;
    expect(today.length).toBeGreaterThan(0);
    expect(today.every((v) => v.postedDaysAgo === 0)).toBe(true);
    const week = search({ filters: { datePosted: ['7'] } }).results;
    expect(week.every((v) => v.postedDaysAgo < 7)).toBe(true);
  });

  it('combineert zoekterm, locatie en filters', () => {
    const results = search({ query: 'developer', location: 'Amsterdam', filters: { remote: ['hybride'] } }).results;
    expect(results.length).toBeGreaterThan(0);
    expect(results.every((v) => v.workplace === 'hybride')).toBe(true);
  });

  it('geeft een lege lijst als filters elkaar uitsluiten', () => {
    const { results, base } = search({ filters: { jobType: ['stage'], experience: ['senior'] } });
    expect(results).toHaveLength(0);
    expect(base.length).toBeGreaterThan(0);
  });
});

describe('facetten', () => {
  const scenarios: Partial<SearchCriteria>[] = [
    {},
    { query: 'developer' },
    { location: 'Rotterdam' },
    { query: 'zorg', filters: { jobType: ['parttime'] } },
    { location: 'Utrecht', radius: 50, filters: { remote: ['hybride'], salary: ['3000'] } },
    { filters: { experience: ['geen'], datePosted: ['7'] } },
  ];

  it.each(scenarios)('aantal bij elke optie is gelijk aan het resultaat na kiezen (%o)', (overrides) => {
    const base = criteria(overrides);
    for (const facet of computeFacets(VACANCIES, base)) {
      for (const option of facet.options) {
        const next =
          facet.id === 'radius'
            ? { ...base, radius: Number(option.value) }
            : { ...base, filters: { ...base.filters, [facet.id]: [option.value] } };
        expect(searchVacancies(VACANCIES, next).results.length, `${facet.id}=${option.value}`).toBe(option.count);
      }
    }
  });

  it('toont geen opties zonder resultaten, behalve geselecteerde', () => {
    const facets = computeFacets(VACANCIES, criteria({ query: 'developer' }));
    for (const facet of facets) {
      for (const option of facet.options) expect(option.count > 0 || facet.selected.includes(option.value)).toBe(true);
    }
  });

  it('toont het afstandsfilter alleen bij een plaats', () => {
    expect(computeFacets(VACANCIES, criteria()).some((f) => f.id === 'radius')).toBe(false);
    expect(computeFacets(VACANCIES, criteria({ location: 'Zwolle' })).some((f) => f.id === 'radius')).toBe(true);
  });
});

describe('locatiesuggesties met (stad)/(provincie)', () => {
  it('onderscheidt stad en provincie bij dezelfde naam', () => {
    expect(resolveLocation('Groningen (stad)')).toMatchObject({ kind: 'city' });
    expect(resolveLocation('Groningen (provincie)')).toEqual({ kind: 'province', province: 'Groningen' });
  });
});
