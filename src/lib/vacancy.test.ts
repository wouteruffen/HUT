import { describe, expect, it } from 'vitest';
import { VACANCIES } from '../data/vacancies';
import { DEMO_USER } from '../data/demoUser';
import { cityForPostcode } from '../data/locations';
import { RADIUS } from '../config/filters';
import { resolveLocation, searchVacancies } from './search';
import { getInsights, isNew, meetsPayPreference, travelMinutes } from './vacancy';

const byId = (id: string) => VACANCIES.find((v) => v.id === id)!;

describe('demogebruiker', () => {
  it('verwijst alleen naar bestaande vacatures, zonder dubbelingen', () => {
    expect(new Set(DEMO_USER.recommendedIds).size).toBe(DEMO_USER.recommendedIds.length);
    for (const id of DEMO_USER.recommendedIds) expect(VACANCIES.some((v) => v.id === id), id).toBe(true);
  });
});

describe('postcode', () => {
  it('herkent de thuispostcode als Groningen, met of zonder spatie', () => {
    expect(cityForPostcode('9712VG')?.name).toBe('Groningen');
    expect(cityForPostcode('9712 vg')?.name).toBe('Groningen');
    expect(resolveLocation('9712VG')).toMatchObject({ kind: 'city', city: { name: 'Groningen' } });
  });

  it('zoeken op postcode geeft vacatures in en rond Groningen', () => {
    const { results } = searchVacancies(VACANCIES, {
      query: '',
      location: DEMO_USER.postcode,
      radius: RADIUS.defaultKm,
      filters: {},
      sort: 'relevance',
    });
    expect(results.length).toBeGreaterThan(0);
    expect(results.some((v) => v.city === 'Groningen')).toBe(true);
    expect(results.every((v) => v.city === 'Groningen' || v.city === 'Assen')).toBe(true);
  });
});

describe('kaartgegevens', () => {
  it('reistijd: binnen de stad 10–20 min, verder weg langer, thuiswerk zonder reistijd', () => {
    const local = travelMinutes(byId('vac-056'))!;
    expect([10, 15, 20]).toContain(local);
    expect(travelMinutes(byId('vac-059'))).toBe(60); // Hoogeveen
    expect(travelMinutes(byId('vac-038'))).toBeUndefined(); // volledig op afstand
  });

  it('salarischip is groen als het salaris boven het gewenste minimum ligt', () => {
    expect(meetsPayPreference(byId('vac-056'))).toBe(true);
    expect(meetsPayPreference(byId('vac-032'))).toBe(false); // stage € 500
    expect(meetsPayPreference(byId('vac-004'))).toBe(false); // geen salaris
  });

  it('inzichtenblok alleen bij reactiesnelheid plus een tweede inzicht', () => {
    expect(getInsights(byId('vac-057'))).toEqual([]); // alleen badge
    expect(getInsights(byId('vac-060')).map((i) => i.kind)).toEqual(['response', 'early']);
    expect(getInsights(byId('vac-064')).map((i) => i.kind)).toEqual(['response', 'hires']);
    expect(isNew(byId('vac-056'))).toBe(true);
  });
});
