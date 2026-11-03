import type { Vacancy } from '../types/vacancy';
import { DEMO_USER } from '../data/demoUser';
import { distanceKm, getCity } from '../data/locations';
import { monthlyUpperBound } from './salary';

/** Vacatures die maximaal zoveel dagen oud zijn krijgen het label "nieuw". */
export const NEW_LABEL_MAX_DAYS = 2;

export function isNew(v: Vacancy): boolean {
  return v.postedDaysAgo <= NEW_LABEL_MAX_DAYS;
}

/**
 * Geschatte reistijd met de auto vanaf de thuisplaats van de demogebruiker (vereenvoudigd:
 * 10 minuten + 0,9 minuut per hemelsbrede kilometer, afgerond op 5 minuten).
 * Binnen dezelfde plaats varieert de reistijd per vacature tussen 10 en 20 minuten.
 */
export function travelMinutes(v: Vacancy, homeCityName = DEMO_USER.homeCity): number | undefined {
  const home = getCity(homeCityName);
  const city = v.city ? getCity(v.city) : undefined;
  if (!home || !city) return undefined;
  if (home.name === city.name) {
    const hash = [...v.id].reduce((sum, ch) => sum + ch.charCodeAt(0), 0);
    return [10, 15, 20][hash % 3];
  }
  return Math.round((10 + distanceKm(home, city) * 0.9) / 5) * 5;
}

/** Salaris voldoet aan het gewenste minimum van de gebruiker (groene chip met vinkje). */
export function meetsPayPreference(v: Vacancy, minimumMonthly = DEMO_USER.minimumMonthlyPay): boolean {
  return v.salary !== undefined && monthlyUpperBound(v.salary) >= minimumMonthly;
}

export function responseLabel(days: number): string {
  return `Reageert vaak binnen ${days} ${days === 1 ? 'dag' : 'dagen'}`;
}

export type InsightKind = 'response' | 'early' | 'hires';

export interface Insight {
  kind: InsightKind;
  text: string;
}

/**
 * Het grijze inzichtenblok op de kaart. Wordt getoond als er naast de reactiesnelheid
 * nog een tweede inzicht is; anders verschijnt de reactiesnelheid als badge bovenaan.
 */
export function getInsights(v: Vacancy): Insight[] {
  if (v.respondsWithinDays === undefined) return [];
  const extra: Insight[] = [];
  if (v.hiresLast30Days) {
    const n = v.hiresLast30Days;
    extra.push({ kind: 'hires', text: `${n} ${n === 1 ? 'persoon' : 'personen'} aangenomen in de afgelopen 30 dagen` });
  } else if (isNew(v) && v.postedDaysAgo === 0) {
    extra.push({ kind: 'early', text: 'Solliciteer als een van de eersten' });
  }
  if (extra.length === 0) return [];
  return [{ kind: 'response', text: responseLabel(v.respondsWithinDays) }, ...extra];
}
