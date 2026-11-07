import { describe, expect, it } from 'vitest';
import { VACANCIES } from '../../data/vacancies';
import { DIRECTIONS, VARIED_EXAMPLE_IDS, getDirection } from '../data/directions';
import { VACANCY_EXPLORATION } from '../data/vacancyExploration';
import { ACTIVITY_IDS, INTEREST_IDS } from '../data/explore';
import { educationFit, parseEducation } from './education';
import { HOURS_BUCKETS, R_FILTERS, R_FILTER_IDS, matchesHours } from './filters';
import {
  activeChoices,
  computeRFacets,
  countResults,
  describeChanges,
  recoveryActions,
  searchRedesign,
  alternativeTerms,
} from './search';
import {
  EMPTY_STATE,
  parseExploreState,
  parseRedesignState,
  serializeExploreState,
  serializeRedesignState,
  withDirection,
  withFilterToggled,
  withLocation,
  withQuery,
  withRadius,
  withoutAllFilters,
  withoutFilterValue,
  type RedesignState,
} from './state';
import { MAX_SUGGESTIONS, suggestDirections } from './suggest';
import { NOT_MENTIONED, comparableFields, contractLabel, getVacancyContext, hoursLabel } from './vacancyInfo';

const state = (overrides: Partial<RedesignState> = {}): RedesignState => ({ ...EMPTY_STATE, ...overrides });
const results = (s: RedesignState) => searchRedesign(VACANCIES, s).results;

describe('verkenmetadata', () => {
  it('koppelt elke vacature aan een bestaande richting en functie', () => {
    for (const v of VACANCIES) {
      const ctx = getVacancyContext(v);
      expect(ctx, v.id).toBeDefined();
      expect(ctx!.role, `${v.id} → ${VACANCY_EXPLORATION[v.id].role}`).toBeDefined();
    }
    expect(Object.keys(VACANCY_EXPLORATION).every((id) => VACANCIES.some((v) => v.id === id))).toBe(true);
  });

  it('heeft voor elke richting vacatures, uitleg en geldige verwante richtingen', () => {
    for (const d of DIRECTIONS) {
      expect(VACANCIES.some((v) => VACANCY_EXPLORATION[v.id].direction === d.id), d.id).toBe(true);
      expect(d.dailyActivities.length, d.id).toBeGreaterThan(0);
      expect(d.related.length, d.id).toBeGreaterThan(0);
      for (const r of d.related) {
        expect(getDirection(r.id), `${d.id} → ${r.id}`).toBeDefined();
        expect(r.id).not.toBe(d.id);
      }
      for (const a of d.activities) expect(ACTIVITY_IDS).toContain(a);
      for (const i of d.interests) expect(INTEREST_IDS).toContain(i);
    }
  });

  it('dekt elke activiteit en elk onderwerp met minstens één richting', () => {
    for (const a of ACTIVITY_IDS) expect(DIRECTIONS.some((d) => d.activities.includes(a)), a).toBe(true);
    for (const i of INTEREST_IDS) expect(DIRECTIONS.some((d) => d.interests.includes(i)), i).toBe(true);
  });
});

describe('suggesties', () => {
  it('toont gevarieerde voorbeelden als alles is overgeslagen', () => {
    const result = suggestDirections({ activities: [], interests: [] }, VACANCIES);
    expect(result.mode).toBe('varied');
    expect(result.suggestions.map((s) => s.direction.id)).toEqual(VARIED_EXAMPLE_IDS);
    expect(result.suggestions.every((s) => s.reasons.length === 0)).toBe(true);
    expect(result.suggestions.length + result.others.length).toBe(DIRECTIONS.length);
  });

  it('rangschikt op gekozen activiteiten en onderwerpen en legt uit waarom', () => {
    const result = suggestDirections({ activities: ['helpen'], interests: ['gezondheid'] }, VACANCIES);
    expect(result.mode).toBe('personal');
    const [first] = result.suggestions;
    expect(first.direction.id).toBe('zorg');
    expect(first.matchedActivities).toEqual(['helpen']);
    expect(first.matchedInterests).toEqual(['gezondheid']);
    expect(first.reasons.join(' ')).toContain('mensen helpen');
    expect(first.reasons.join(' ')).toContain('gezondheid en zorg');
    expect(result.suggestions.every((s) => s.score > 0)).toBe(true);
    expect(result.suggestions.length).toBeLessThanOrEqual(MAX_SUGGESTIONS);
  });

  it('laat afgewezen richtingen weg', () => {
    const result = suggestDirections({ activities: ['helpen'], interests: ['gezondheid'] }, VACANCIES, ['zorg']);
    expect([...result.suggestions, ...result.others].some((s) => s.direction.id === 'zorg')).toBe(false);
  });

  it('gebruikt alleen opleiding als er verder niets is gekozen', () => {
    const result = suggestDirections({ activities: [], interests: [], education: 'basis' }, VACANCIES);
    expect(result.mode).toBe('education');
    expect(result.suggestions.every((s) => (s.educationFitCount ?? 0) > 0)).toBe(true);
    expect(result.suggestions[0].reasons[0]).toMatch(/vragen geen hoger niveau/);
  });
});

describe('opleiding', () => {
  it('leest het laagste niveau en of het vereist is', () => {
    expect(parseEducation({ education: 'MBO-4 of HBO (Gewenst)' })).toMatchObject({ kind: 'level', level: 'mbo', required: false });
    expect(parseEducation({ education: 'WO of HBO (Vereist)' })).toMatchObject({ level: 'hbo', required: true });
    expect(parseEducation({ education: 'Rijbewijs B (Vereist)' }).kind).toBe('certificate');
    expect(parseEducation({}).kind).toBe('none');
  });

  it('vergelijkt met het opgegeven niveau', () => {
    expect(educationFit({ education: 'HBO (Vereist)' }, 'mbo')).toBe('hoger');
    expect(educationFit({ education: 'HBO (Gewenst)' }, 'mbo')).toBe('gewenst');
    expect(educationFit({ education: 'MBO-4 (Vereist)' }, 'hbo')).toBe('past');
  });
});

describe('vergelijkbare velden', () => {
  it('toont altijd dezelfde velden en "Niet vermeld" bij ontbrekend salaris', () => {
    const noSalary = VACANCIES.find((v) => !v.salary)!;
    const fields = comparableFields(noSalary);
    expect(fields.map((f) => f.label)).toEqual(['Salaris', 'Locatie', 'Uren per week', 'Dienstverband']);
    expect(fields[0]).toMatchObject({ value: NOT_MENTIONED, missing: true });
  });

  it('scheidt contractsoort en uren', () => {
    const v = VACANCIES.find((x) => x.id === 'vac-009')!; // parttime, tijdelijk, 24-32
    expect(contractLabel(v)).toBe('Tijdelijk');
    expect(hoursLabel(v)).toBe('24 – 32 uur · Parttime');
  });
});

describe('uren per week', () => {
  const bucket = (value: string) => HOURS_BUCKETS.find((b) => b.value === value)!;

  it('plaatst vaste uren in precies één blok', () => {
    expect(HOURS_BUCKETS.filter((b) => matchesHours([40, 40], b)).map((b) => b.value)).toEqual(['32-plus']);
    expect(HOURS_BUCKETS.filter((b) => matchesHours([16, 16], b)).map((b) => b.value)).toEqual(['16-24']);
  });

  it('telt een bereik alleen mee in blokken die het echt overlapt', () => {
    expect(matchesHours([24, 32], bucket('16-24'))).toBe(false);
    expect(matchesHours([24, 32], bucket('24-32'))).toBe(true);
    expect(matchesHours([24, 32], bucket('32-plus'))).toBe(false);
    expect(matchesHours([12, 24], bucket('0-16'))).toBe(true);
    expect(matchesHours([12, 24], bucket('16-24'))).toBe(true);
  });

  it('heeft voor elke filteroptie minstens één vacature', () => {
    for (const id of R_FILTER_IDS) {
      for (const o of R_FILTERS[id].options) {
        expect(VACANCIES.some((v) => R_FILTERS[id].matches(v, o.value)), `${id}=${o.value}`).toBe(true);
      }
    }
  });
});

describe('filters combineren', () => {
  it('combineert verschillende filters met EN en waarden binnen een filter met OF', () => {
    const vast = results(withFilterToggled(state(), 'contract', 'vast'));
    const vastOfTijdelijk = results(withFilterToggled(withFilterToggled(state(), 'contract', 'vast'), 'contract', 'tijdelijk'));
    expect(vastOfTijdelijk.length).toBeGreaterThan(vast.length);
    expect(vastOfTijdelijk.every((v) => v.jobTypes.includes('vast') || v.jobTypes.includes('tijdelijk'))).toBe(true);

    const combined = withFilterToggled(withFilterToggled(withDirection(state(), 'zorg'), 'contract', 'vast'), 'hours', '24-32');
    const found = results(combined);
    expect(found.length).toBeGreaterThan(0);
    for (const v of found) {
      expect(VACANCY_EXPLORATION[v.id].direction).toBe('zorg');
      expect(v.jobTypes).toContain('vast');
      expect(matchesHours(v.hours, { min: 24, max: 32 })).toBe(true);
    }
  });

  it('geeft per optie precies het aantal resultaten na kiezen', () => {
    const s = withDirection(state({ location: 'Groningen' }), 'ict-beheer');
    const facets = computeRFacets(VACANCIES, s);
    for (const option of facets.contract) {
      expect(option.count, option.value).toBe(countResults(VACANCIES, withFilterToggled(s, 'contract', option.value)));
    }
    for (const option of facets.radius) {
      expect(option.count, option.value).toBe(countResults(VACANCIES, withRadius(s, Number(option.value))));
    }
  });

  it('kan keuzes los en allemaal tegelijk verwijderen', () => {
    const s = withFilterToggled(withFilterToggled(withDirection(state({ query: 'medewerker', location: 'Utrecht', radius: 50 }), 'zorg'), 'contract', 'vast'), 'hours', '0-16');
    const chips = activeChoices(s);
    expect(chips.map((c) => c.group)).toEqual(['Zoekterm', 'Richting', 'Locatie', 'Dienstverband', 'Uren per week']);
    const withoutVast = chips.find((c) => c.key === 'contract:vast')!.without;
    expect(withoutVast.filters.contract).toBeUndefined();
    expect(withoutVast.filters.hours).toEqual(['0-16']);

    const cleared = withoutAllFilters(s);
    expect(cleared.filters).toEqual({});
    expect(cleared.location).toBe('');
    expect(cleared.query).toBe('medewerker');
  });

  it('beschrijft wat er is veranderd', () => {
    const before = state({ location: 'Groningen' });
    const after = withRadius(withFilterToggled(before, 'contract', 'vast'), 50);
    expect(describeChanges(before, after)).toEqual([
      'Afstand gewijzigd van binnen 25 km naar binnen 50 km',
      'Dienstverband ‘Vast contract’ toegevoegd',
    ]);
    expect(describeChanges(after, withoutFilterValue(after, 'contract', 'vast'))).toEqual(['Dienstverband ‘Vast contract’ verwijderd']);
  });
});

describe('herstel bij nul resultaten', () => {
  it('biedt werkende stappen die elk resultaten opleveren', () => {
    const s = withFilterToggled(withDirection(state({ location: 'Groningen', radius: 5 }), 'zorg'), 'contract', 'stage');
    expect(countResults(VACANCIES, s)).toBe(0);
    const actions = recoveryActions(VACANCIES, s);
    expect(actions.length).toBeGreaterThan(0);
    for (const a of actions) {
      expect(a.count, a.label).toBe(countResults(VACANCIES, a.next));
      expect(a.count).toBeGreaterThan(0);
      expect(describeChanges(s, a.next).length, a.label).toBeGreaterThan(0);
    }
  });

  it('stelt een grotere afstand voor wanneer dat helpt', () => {
    const s = withDirection(state({ location: 'Zwolle', radius: 0 }), 'zorg');
    expect(countResults(VACANCIES, s)).toBe(0);
    const radius = recoveryActions(VACANCIES, s).find((a) => a.key.startsWith('radius:'));
    expect(radius).toBeDefined();
    expect(radius!.next.radius).toBeGreaterThan(0);
  });

  it('stelt verwante richtingen voor', () => {
    const s = withFilterToggled(withDirection(state(), 'onderwijs'), 'contract', 'freelance');
    expect(countResults(VACANCIES, s)).toBe(0);
    const keys = recoveryActions(VACANCIES, s, 10).map((a) => a.key);
    expect(keys.some((k) => k.startsWith('related:') || k.startsWith('contract:'))).toBe(true);
  });
});

describe('URL-status', () => {
  it('herstelt de volledige zoekstatus inclusief voorkeuren', () => {
    const s: RedesignState = {
      ...withFilterToggled(withFilterToggled(withDirection(state({ query: 'zorg', location: 'Arnhem', radius: 50 }), 'zorg'), 'hours', '24-32'), 'contract', 'vast'),
      sort: 'date',
      page: 2,
      selectedId: 'vac-011',
      prefs: { activities: ['helpen', 'bewegen'], interests: ['gezondheid'], education: 'mbo' },
    };
    expect(parseRedesignState(serializeRedesignState(s))).toEqual(s);
  });

  it('negeert onbekende waarden', () => {
    const parsed = parseRedesignState(new URLSearchParams('richting=bestaatniet&uren=99&doe=zingen&opleiding=x&radius=7'));
    expect(parsed.filters).toEqual({});
    expect(parsed.prefs).toEqual({ activities: [], interests: [], education: undefined });
    expect(parsed.radius).toBe(25);
  });

  it('herstelt de verkenstatus', () => {
    const e = { step: 4 as const, prefs: { activities: ['maken' as const], interests: [] }, rejected: ['zorg' as const], showAll: true };
    expect(parseExploreState(serializeExploreState(e))).toEqual({ ...e, prefs: { ...e.prefs, education: undefined } });
  });

  it('behoudt afstand en filters bij een nieuwe locatie of zoekterm', () => {
    const s = withFilterToggled(state({ location: 'Utrecht', radius: 50 }), 'contract', 'vast');
    expect(withLocation(s, 'Groningen')).toMatchObject({ radius: 50, filters: { contract: ['vast'] } });
    expect(withQuery(s, 'kok', 'Utrecht')).toMatchObject({ radius: 50, filters: { contract: ['vast'] } });
  });

  it('sluit stages uit zonder andere dienstverbanden te raken', () => {
    const s = withFilterToggled(state({}), 'internship', 'uitsluiten');
    const r = searchRedesign(VACANCIES, s).results;
    expect(r.length).toBeGreaterThan(0);
    expect(r.every((v) => !v.jobTypes.includes('stage'))).toBe(true);
  });

  it('biedt alternatieve zoektermen aan zonder de zoekopdracht te wijzigen', () => {
    const s = state({ query: 'programmeur' });
    const current = searchRedesign(VACANCIES, s).results.length;
    const alts = alternativeTerms(VACANCIES, s, current);
    expect(alts.length).toBeGreaterThan(0);
    expect(alts.every((a) => a.count > current && a.next.query === a.term)).toBe(true);
    expect(s.query).toBe('programmeur');
  });
});
