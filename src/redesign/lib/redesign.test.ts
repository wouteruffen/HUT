import { describe, expect, it } from 'vitest';
import { VACANCIES as SHARED_VACANCIES } from '../../data/vacancies';
import { getCity } from '../../data/locations';
import { normalize } from '../../lib/search';
import { DIRECTIONS, DIRECTION_GROUPS, ROLES, VARIED_EXAMPLE_IDS, getDirection } from '../data/directions';
import { ENTRY_LEVELS } from '../data/entry';
import { SECTORS, SECTOR_IDS } from '../data/sectors';
import { R_VACANCIES as VACANCIES, VACANCY_EXPLORATION } from '../data/vacancies';
import { ACTIVITY_IDS, ENVIRONMENT_IDS, INTEREST_IDS } from '../data/explore';
import { findExactRole, groupsForSector, searchCatalog, sectorsForRole } from './catalog';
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
  EMPTY_JOURNEY,
  EMPTY_PRACTICAL,
  EMPTY_PREFS,
  EMPTY_STATE,
  RESULT_STEP,
  clearAnswer,
  directionResultsState,
  directionUrl,
  exploreUrl,
  isAnswered,
  originLink,
  parseExploreState,
  parseJourney,
  parseRedesignState,
  serializeExploreState,
  serializeRedesignState,
  roleResultsState,
  stateFrom,
  toggleUnsure,
  withDirection,
  withFilterToggled,
  withLocation,
  withQuery,
  withRadius,
  withRole,
  withoutAllFilters,
  withoutFilterValue,
  type ExplorePrefs,
  type ExploreState,
  type Journey,
  type RedesignState,
} from './state';
import { MAX_SUGGESTIONS, quoteList, suggestDirections } from './suggest';
import { NOT_MENTIONED, comparableFields, contractLabel, directionOf, getVacancyContext, hoursLabel, roleOf } from './vacancyInfo';

const state = (overrides: Partial<RedesignState> = {}): RedesignState => ({ ...EMPTY_STATE, ...overrides });
const prefs = (overrides: Partial<ExplorePrefs> = {}): ExplorePrefs => ({ ...EMPTY_PREFS, ...overrides });
const results = (s: RedesignState) => searchRedesign(VACANCIES, s).results;

describe('vakgebieden, functies en sectoren', () => {
  it('bevat 20–25 vakgebieden en minstens 100 verschillende functies', () => {
    expect(DIRECTIONS.length).toBeGreaterThanOrEqual(20);
    expect(DIRECTIONS.length).toBeLessThanOrEqual(25);
    expect(ROLES.length).toBeGreaterThanOrEqual(100);
    const unique = (list: string[]) => expect(new Set(list).size).toBe(list.length);
    unique(DIRECTIONS.map((d) => d.id));
    unique(DIRECTIONS.map((d) => normalize(d.name)));
    unique(ROLES.map((r) => r.role.id));
    unique(ROLES.map((r) => normalize(r.role.name)));
  });

  it('heeft voor elk vakgebied uitleg, verwante vakgebieden en geldige koppelingen', () => {
    for (const d of DIRECTIONS) {
      expect(d.dailyActivities.length, d.id).toBeGreaterThan(0);
      expect(d.roles.length, d.id).toBeGreaterThanOrEqual(3);
      expect(d.related.length, d.id).toBeGreaterThan(0);
      for (const r of d.related) {
        expect(getDirection(r.id), `${d.id} → ${r.id}`).toBeDefined();
        expect(r.id).not.toBe(d.id);
      }
      for (const a of d.activities) expect(ACTIVITY_IDS).toContain(a);
      for (const i of d.interests) expect(INTEREST_IDS).toContain(i);
      expect(d.environments.length, d.id).toBeGreaterThan(0);
    }
  });

  it('beschrijft elke functie volledig', () => {
    for (const { role, direction } of ROLES) {
      expect(role.does, role.id).not.toBe('');
      expect(role.tasks.length, role.id).toBeGreaterThanOrEqual(2);
      expect(role.likes.length, role.id).toBeGreaterThan(0);
      expect(role.education, role.id).not.toBe('');
      expect(role.terms.length, role.id).toBeGreaterThan(0);
      expect(role.sectors.length, role.id).toBeGreaterThan(0);
      for (const s of role.sectors) expect(SECTOR_IDS, role.id).toContain(s);
      for (const id of role.alsoIn ?? []) expect(id, role.id).not.toBe(direction.id);
    }
  });

  it('gebruikt elk instapniveau en heeft startersfuncties', () => {
    for (const e of ENTRY_LEVELS) expect(ROLES.some((r) => r.role.entry === e.id), e.id).toBe(true);
  });

  it('laat zien dat dezelfde functie in meerdere sectoren voorkomt', () => {
    expect(ROLES.filter((r) => r.role.sectors.length > 1).length).toBeGreaterThan(ROLES.length / 2);
    const withVacanciesInSeveral = ROLES.filter((r) => sectorsForRole(r, VACANCIES, EMPTY_JOURNEY).filter((s) => s.count > 0).length > 1);
    expect(withVacanciesInSeveral.length).toBeGreaterThanOrEqual(10);
  });

  it('dekt elke activiteit, elk onderwerp en elke werkplek met minstens één vakgebied', () => {
    for (const a of ACTIVITY_IDS) expect(DIRECTIONS.some((d) => d.activities.includes(a)), a).toBe(true);
    for (const i of INTEREST_IDS) expect(DIRECTIONS.some((d) => d.interests.includes(i)), i).toBe(true);
    for (const e of ENVIRONMENT_IDS) expect(DIRECTIONS.some((d) => d.environments.includes(e)), e).toBe(true);
  });
});

describe('vacatures van het redesign', () => {
  it('voegt vacatures toe zonder de gedeelde lijst van het origineel te veranderen', () => {
    expect(SHARED_VACANCIES).toHaveLength(67);
    expect(VACANCIES.slice(0, 67).map((v) => v.id)).toEqual(SHARED_VACANCIES.map((v) => v.id));
    expect(new Set(VACANCIES.map((v) => v.id)).size).toBe(VACANCIES.length);
    for (const v of SHARED_VACANCIES) expect(v.keywords ?? []).not.toBe(VACANCIES.find((x) => x.id === v.id)!.keywords);
  });

  it('koppelt elke vacature aan een functie en een sector die bij die functie hoort', () => {
    expect(Object.keys(VACANCY_EXPLORATION).sort()).toEqual(VACANCIES.map((v) => v.id).sort());
    for (const v of VACANCIES) {
      const ctx = getVacancyContext(v);
      expect(ctx, v.id).toBeDefined();
      expect(ctx!.role.sectors, `${v.id} ${ctx!.role.id}`).toContain(ctx!.sector.id);
      if (v.city) expect(getCity(v.city), `${v.id} ${v.city}`).toBeDefined();
    }
  });

  it('heeft voor elke functie een vacature die je ook met de functienaam en andere titels vindt', () => {
    for (const { role } of ROLES) {
      expect(countResults(VACANCIES, roleResultsState(role.id, EMPTY_JOURNEY)), role.id).toBeGreaterThan(0);
      const own = (q: string) => results(state({ query: q })).some((v) => roleOf(v) === role.id);
      for (const q of [role.name, ...role.terms]) expect(own(q), `${role.id}: ${q}`).toBe(true);
    }
  });

  it('heeft consistente extra vacatures', () => {
    for (const v of VACANCIES.slice(67)) {
      expect(v.tasks.length, v.id).toBeGreaterThan(0);
      expect(v.hours[0], v.id).toBeLessThanOrEqual(v.hours[1]);
      if (v.salary?.max) expect(v.salary.max, v.id).toBeGreaterThan(v.salary.min);
      expect(v.jobTypes.includes('fulltime') || v.jobTypes.includes('parttime'), v.id).toBe(true);
    }
  });
});

describe('zoeken in vakgebieden en functies', () => {
  it('vindt een functie op naam, op andere titel en op onderwerp', () => {
    expect(searchCatalog('kok').roles[0].role.id).toBe('kok');
    expect(searchCatalog('cybersecurity').roles.length).toBeGreaterThan(0);
    expect(searchCatalog('dieren').roles.map((r) => r.role.id)).toContain('dierverzorger');
    for (const { role } of ROLES) expect(searchCatalog(role.name).roles[0]?.role.id, role.name).toBe(role.id);
  });

  it('geeft niets bij onzin of een lege zoekterm', () => {
    expect(searchCatalog('xqzxqz')).toEqual({ directions: [], roles: [] });
    expect(searchCatalog('  ')).toEqual({ directions: [], roles: [] });
  });

  it('herkent een exacte functie en filtert groepen op sector', () => {
    expect(findExactRole('Verpleegkundige')?.role.id).toBe('verpleegkundige');
    expect(findExactRole('iets anders')).toBeUndefined();
    expect(groupsForSector(undefined)).toEqual(DIRECTION_GROUPS);
    for (const s of SECTORS) expect(groupsForSector(s.id).length, s.id).toBeGreaterThan(0);
  });
});

describe('suggesties', () => {
  it('toont uiteenlopende voorbeelden zonder persoonlijke redenen als alles is overgeslagen', () => {
    const result = suggestDirections(EMPTY_PREFS, VACANCIES);
    expect(result.mode).toBe('varied');
    expect(result.suggestions.map((s) => s.direction.id)).toEqual(VARIED_EXAMPLE_IDS);
    expect(result.suggestions.every((s) => s.reasons.length === 0 && !s.caution)).toBe(true);
    // Eén uit elke groep.
    const groups = VARIED_EXAMPLE_IDS.map((id) => DIRECTION_GROUPS.find((g) => g.directions.some((d) => d.id === id))!.id);
    expect(new Set(groups).size).toBe(DIRECTION_GROUPS.length);
  });

  it('behandelt "Weet ik nog niet" en alleen praktische voorkeuren niet als persoonlijke voorkeur', () => {
    expect(suggestDirections(prefs({ unsure: ['activities', 'interests'] }), VACANCIES).mode).toBe('varied');
    expect(suggestDirections(EMPTY_PREFS, VACANCIES, { ...EMPTY_PRACTICAL, location: 'Zwolle' }).mode).toBe('varied');
  });

  it('rangschikt op gekozen activiteiten en onderwerpen en legt uit waarom', () => {
    const result = suggestDirections(prefs({ activities: ['helpen'], interests: ['gezondheid'] }), VACANCIES);
    expect(result.mode).toBe('personal');
    const [first] = result.suggestions;
    expect(first.direction.id).toBe('zorg');
    expect(first.matchedActivities).toEqual(['helpen']);
    expect(first.matchedInterests).toEqual(['gezondheid']);
    expect(first.reasons.join(' ')).toContain('mensen helpen');
    expect(first.reasons.join(' ')).toContain('gezondheid en zorg');
    expect(first.exampleRoles).toHaveLength(3);
    expect(result.suggestions.length).toBeGreaterThan(1);
    expect(result.suggestions.length).toBeLessThanOrEqual(MAX_SUGGESTIONS);
    for (const s of [...result.suggestions, ...result.more]) {
      expect(s.score, s.direction.id).toBeGreaterThan(0);
      expect(s.reasons.length, s.direction.id).toBeGreaterThan(0);
    }
  });

  it('geeft bij elk antwoord meerdere mogelijkheden', () => {
    for (const a of ACTIVITY_IDS) expect(suggestDirections(prefs({ activities: [a] }), VACANCIES).suggestions.length, a).toBeGreaterThan(1);
    for (const i of INTEREST_IDS) expect(suggestDirections(prefs({ interests: [i] }), VACANCIES).suggestions.length, i).toBeGreaterThan(1);
  });

  it('laat bij een gelijke score een gekozen onderwerp voorgaan', () => {
    const p = prefs({ activities: ['helpen', 'organiseren'], interests: ['gezondheid'], environments: ['buiten'], education: 'mbo' });
    expect(suggestDirections(p, VACANCIES).suggestions[0].matchedInterests).toEqual(['gezondheid']);
  });

  it('zegt het eerlijk als de gekozen werkplek niet past', () => {
    const result = suggestDirections(prefs({ interests: ['gezondheid'], environments: ['buiten'] }), VACANCIES);
    const zorg = [...result.suggestions, ...result.more].find((s) => s.direction.id === 'zorg')!;
    expect(zorg.caution).toMatch(/Je werkt liever ‘buiten’/);
  });

  it('laat verborgen vakgebieden weg en meldt wanneer alles is verborgen', () => {
    const base = { activities: ['helpen' as const], interests: ['gezondheid' as const] };
    const all = suggestDirections(prefs(base), VACANCIES);
    const shown = suggestDirections(prefs({ ...base, rejected: ['zorg'] }), VACANCIES);
    expect([...shown.suggestions, ...shown.more].some((s) => s.direction.id === 'zorg')).toBe(false);
    const everything = [...all.suggestions, ...all.more].map((s) => s.direction.id);
    expect(suggestDirections(prefs({ ...base, rejected: everything }), VACANCIES).mode).toBe('exhausted');
  });

  it('gebruikt alleen opleiding als er verder niets is gekozen', () => {
    const result = suggestDirections(prefs({ education: 'basis' }), VACANCIES);
    expect(result.mode).toBe('education');
    expect(result.suggestions.every((s) => (s.educationFitCount ?? 0) > 0)).toBe(true);
    expect(result.suggestions[0].reasons[0]).toMatch(/vragen geen hoger niveau/);
  });

  it('telt vacatures precies zoals de resultatenpagina', () => {
    const p = prefs({ activities: ['maken'] });
    const practical = { location: 'Utrecht', radius: 50, hours: ['32-plus'], contract: ['vast'] };
    for (const s of suggestDirections(p, VACANCIES, practical).suggestions) {
      expect(s.practicalCount).toBe(countResults(VACANCIES, directionResultsState(s.direction.id, { prefs: p, practical })));
      expect(s.practicalCount).toBeLessThanOrEqual(s.vacancyCount);
    }
  });

  it('maakt leesbare opsommingen', () => {
    expect(quoteList(['a'])).toBe('‘a’');
    expect(quoteList(['a', 'b', 'c'])).toBe('‘a’, ‘b’ en ‘c’');
  });
});

describe('antwoorden in de keuzehulp', () => {
  it('maakt "Weet ik nog niet" en een keuze elkaars tegenpool', () => {
    const chosen = prefs({ activities: ['helpen'], interests: ['media'] });
    const unsure = toggleUnsure('activities', chosen, EMPTY_PRACTICAL).prefs;
    expect(unsure).toMatchObject({ activities: [], interests: ['media'], unsure: ['activities'] });
    expect(isAnswered('activities', unsure, EMPTY_PRACTICAL)).toBe(true);
    expect(toggleUnsure('activities', unsure, EMPTY_PRACTICAL).prefs.unsure).toEqual([]);
  });

  it('wist één antwoord en laat de rest staan', () => {
    const practical = { ...EMPTY_PRACTICAL, location: 'Zwolle' };
    const p = prefs({ activities: ['helpen'], education: 'mbo' });
    expect(clearAnswer('education', p, practical)).toEqual({ prefs: { ...p, education: undefined }, practical });
    expect(clearAnswer('practical', p, practical)).toEqual({ prefs: p, practical: EMPTY_PRACTICAL });
  });

  it('neemt praktische voorkeuren mee als gewone, aanpasbare filters', () => {
    const s = stateFrom(EMPTY_PREFS, { location: 'Zwolle', radius: 50, hours: ['24-32'], contract: ['vast'] });
    expect(activeChoices(s).map((c) => c.group)).toEqual(['Locatie', 'Dienstverband', 'Uren per week']);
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
      expect(directionOf(v)).toBe('zorg');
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
    expect(chips.map((c) => c.group)).toEqual(['Zoekterm', 'Vakgebied', 'Locatie', 'Dienstverband', 'Uren per week']);
    const withoutVast = chips.find((c) => c.key === 'contract:vast')!.without;
    expect(withoutVast.filters.contract).toBeUndefined();
    expect(withoutVast.filters.hours).toEqual(['0-16']);

    const cleared = withoutAllFilters(s);
    expect(cleared.filters).toEqual({});
    expect(cleared.location).toBe('');
    expect(cleared.query).toBe('medewerker');
  });

  it('koppelt een functie altijd aan het eigen vakgebied', () => {
    const s = withRole(state(), 'kok');
    expect(s.filters).toEqual({ direction: ['horeca'], role: ['kok'] });
    expect(results(s).every((v) => roleOf(v) === 'kok')).toBe(true);
    expect(withDirection(s, 'zorg').filters).toEqual({ direction: ['zorg'] });
    expect(withDirection(s, undefined).filters).toEqual({});
    expect(withRole(s, undefined).filters).toEqual({ direction: ['horeca'] });
    // Een losse functie in de URL krijgt het juiste vakgebied.
    expect(parseRedesignState(new URLSearchParams('functie=kok&richting=zorg')).filters).toEqual({ direction: ['horeca'], role: ['kok'] });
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

  it('stelt verwante vakgebieden voor', () => {
    const s = withFilterToggled(withDirection(state(), 'onderwijs'), 'contract', 'freelance');
    expect(countResults(VACANCIES, s)).toBe(0);
    const keys = recoveryActions(VACANCIES, s, 10).map((a) => a.key);
    expect(keys.some((k) => k.startsWith('related:') || k.startsWith('contract:'))).toBe(true);
  });
});

describe('herstel vanaf een functie', () => {
  it('biedt vanuit elke functie zonder resultaat een werkende uitweg', () => {
    for (const { role } of ROLES) {
      const s = roleResultsState(role.id, { prefs: EMPTY_PREFS, practical: { location: 'Maastricht', radius: 0, hours: ['0-16'], contract: ['stage'] } });
      if (countResults(VACANCIES, s) > 0) continue;
      const actions = recoveryActions(VACANCIES, s);
      expect(actions.length, role.id).toBeGreaterThan(0);
      for (const a of actions) expect(a.count, `${role.id}: ${a.label}`).toBeGreaterThan(0);
    }
  });
});

describe('verkenroute in de URL', () => {
  const journey: Journey = {
    prefs: prefs({ activities: ['helpen'], unsure: ['education'], rejected: ['horeca'] }),
    practical: { location: 'Zwolle', radius: 50, hours: ['24-32'], contract: ['vast'] },
    origin: { via: 'vakgebieden', search: 'dieren', sector: 'groen' },
  };

  it('bewaart antwoorden, voorkeuren en herkomst op een vakgebiedpagina', () => {
    const url = directionUrl('natuur', journey);
    const back = parseJourney(new URLSearchParams(url.split('?')[1]));
    expect(back).toEqual({ ...journey, prefs: { ...journey.prefs, education: undefined } });
    expect(originLink(back)).toEqual({ to: expect.stringContaining('zoek=dieren'), label: 'Alle vakgebieden' });
    expect(originLink(back).to).toContain('insector=groen');
  });

  it('gaat terug naar waar je vandaan kwam', () => {
    expect(originLink({ ...journey, origin: { via: 'start', search: 'kok' } }).to).toBe('/redesign?zoek=kok');
    expect(originLink({ ...journey, origin: { via: 'ontdek', search: '' } }).to).toContain('stap=6');
    expect(originLink(EMPTY_JOURNEY).label).toBe('Alle vakgebieden');
  });

  it('opent de keuzehulp bij de suggesties als er antwoorden zijn, anders bij vraag 1', () => {
    expect(exploreUrl(journey.prefs, journey.practical)).toContain(`stap=${RESULT_STEP}`);
    expect(exploreUrl(EMPTY_PREFS)).toContain('stap=1');
    // Alleen praktische voorkeuren of alles overgeslagen is geen antwoord op "wat past bij je".
    expect(exploreUrl(prefs({ unsure: ['activities'] }))).toContain('stap=1');
  });
});

describe('URL-status', () => {
  it('herstelt de volledige zoekstatus inclusief voorkeuren', () => {
    const s: RedesignState = {
      ...withFilterToggled(withFilterToggled(withDirection(state({ query: 'zorg', location: 'Arnhem', radius: 50 }), 'zorg'), 'hours', '24-32'), 'contract', 'vast'),
      sort: 'date',
      page: 2,
      selectedId: 'vac-011',
      prefs: prefs({ activities: ['helpen', 'bewegen'], interests: ['gezondheid'], environments: ['publiek'], education: 'mbo' }),
    };
    expect(parseRedesignState(serializeRedesignState(s))).toEqual(s);
  });

  it('negeert onbekende waarden', () => {
    const parsed = parseRedesignState(new URLSearchParams('richting=bestaatniet&functie=onbekend&sector=x&uren=99&doe=zingen&opleiding=x&radius=7'));
    expect(parsed.filters).toEqual({});
    expect(parsed.prefs).toEqual({ ...EMPTY_PREFS, education: undefined });
    expect(parsed.radius).toBe(25);
  });

  it('herstelt de verkenstatus', () => {
    const e: ExploreState = {
      step: 6,
      prefs: prefs({ activities: ['maken'], environments: ['buiten'], education: 'mbo', unsure: ['interests'], rejected: ['zorg'] }),
      practical: { location: 'Zwolle', radius: 50, hours: ['24-32'], contract: ['vast', 'tijdelijk'] },
      editing: true,
      showAll: true,
    };
    expect(parseExploreState(serializeExploreState(e))).toEqual(e);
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
