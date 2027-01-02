import type { JobType, Vacancy } from '../../types/vacancy';
import { FILTERS, RADIUS, type FilterOption } from '../../config/filters';
import { JOB_TYPE_LABELS } from '../../lib/labels';
import { DIRECTIONS, ROLES } from '../data/directions';
import { SECTORS } from '../data/sectors';
import { CONTRACT_TYPES, directionOf, roleOf, sectorOf } from './vacancyInfo';

/**
 * Filters van het redesign. Hergebruikt de matchlogica van de originele filters
 * (salaris, werkplek, ervaring, datum) en voegt "Vakgebied", "Functie", "Sector" en "Uren per week" toe.
 * "Dienstverband" bevat alleen contractsoorten; fulltime/parttime valt onder uren.
 */
export type RFilterId =
  | 'direction'
  | 'role'
  | 'sector'
  | 'contract'
  | 'internship'
  | 'hours'
  | 'salary'
  | 'workplace'
  | 'experience'
  | 'datePosted';

export interface RFilterDef {
  id: RFilterId;
  label: string;
  param: string;
  selection: 'single' | 'multi';
  options: FilterOption[];
  matches: (v: Vacancy, value: string) => boolean;
}

export interface HoursBucket {
  value: string;
  label: string;
  /** Ondergrens (inclusief) en bovengrens (exclusief) in uren per week. */
  min: number;
  max: number;
}

export const HOURS_BUCKETS: HoursBucket[] = [
  { value: '0-16', label: 'Tot 16 uur', min: 0, max: 16 },
  { value: '16-24', label: '16 – 24 uur', min: 16, max: 24 },
  { value: '24-32', label: '24 – 32 uur', min: 24, max: 32 },
  { value: '32-plus', label: '32 uur of meer', min: 32, max: Infinity },
];

/**
 * Een vacature past bij een urenblok als de uren elkaar overlappen. Een vast aantal uur
 * (bijv. 40) valt in het blok waarin het ligt; een bereik (bijv. 24–32) in elk blok dat
 * het raakt, behalve wanneer het alleen de grens raakt (24–32 valt niet in 16–24).
 */
export function matchesHours(hours: [number, number], bucket: Pick<HoursBucket, 'min' | 'max'>): boolean {
  const [min, max] = hours;
  if (min === max) return min >= bucket.min && min < bucket.max;
  return max > bucket.min && min < bucket.max;
}

const bucketByValue = new Map(HOURS_BUCKETS.map((b) => [b.value, b]));

const fromOriginal = (id: keyof typeof FILTERS) => ({
  options: FILTERS[id].getOptions([]),
  matches: FILTERS[id].matches,
});

export const R_FILTERS: Record<RFilterId, RFilterDef> = {
  direction: {
    id: 'direction',
    label: 'Vakgebied',
    param: 'richting',
    selection: 'single',
    options: DIRECTIONS.map((d) => ({ value: d.id, label: d.name })),
    matches: (v, value) => directionOf(v) === value,
  },
  role: {
    id: 'role',
    label: 'Functie',
    param: 'functie',
    selection: 'single',
    options: ROLES.map(({ role }) => ({ value: role.id, label: role.name })),
    matches: (v, value) => roleOf(v) === value,
  },
  sector: {
    id: 'sector',
    label: 'Sector',
    param: 'sector',
    selection: 'single',
    options: SECTORS.map((s) => ({ value: s.id, label: s.name })),
    matches: (v, value) => sectorOf(v) === value,
  },
  contract: {
    id: 'contract',
    label: 'Dienstverband',
    param: 'dienstverband',
    selection: 'multi',
    options: CONTRACT_TYPES.map((t) => ({ value: t, label: JOB_TYPE_LABELS[t] })),
    matches: (v, value) => v.jobTypes.includes(value as JobType),
  },
  internship: {
    id: 'internship',
    label: 'Stages',
    param: 'stage',
    selection: 'single',
    options: [{ value: 'uitsluiten', label: 'uitgesloten' }],
    matches: (v, value) => value !== 'uitsluiten' || !v.jobTypes.includes('stage'),
  },
  hours: {
    id: 'hours',
    label: 'Uren per week',
    param: 'uren',
    selection: 'multi',
    options: HOURS_BUCKETS.map((b) => ({ value: b.value, label: b.label })),
    matches: (v, value) => {
      const bucket = bucketByValue.get(value);
      return bucket ? matchesHours(v.hours, bucket) : false;
    },
  },
  salary: { id: 'salary', label: 'Salaris', param: 'salaris', selection: 'single', ...fromOriginal('salary') },
  workplace: { id: 'workplace', label: 'Werkplek', param: 'werkplek', selection: 'single', ...fromOriginal('remote') },
  experience: { id: 'experience', label: 'Ervaring', param: 'ervaring', selection: 'single', ...fromOriginal('experience') },
  datePosted: { id: 'datePosted', label: 'Datum geplaatst', param: 'geplaatst', selection: 'single', ...fromOriginal('datePosted') },
};

export const R_FILTER_IDS = Object.keys(R_FILTERS) as RFilterId[];

/** Filters onder "Meer filters". */
export const MORE_FILTER_IDS: RFilterId[] = ['sector', 'salary', 'workplace', 'experience', 'datePosted'];

export function optionLabel(id: RFilterId, value: string): string {
  return R_FILTERS[id].options.find((o) => o.value === value)?.label ?? value;
}

export const R_RADIUS = {
  ...RADIUS,
  optionLabel: (km: number) => (km === 0 ? 'Alleen deze plaats' : `Binnen ${km} km`),
};
