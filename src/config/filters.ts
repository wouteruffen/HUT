import type { ExperienceLevel, JobType, Vacancy, Workplace } from '../types/vacancy';
import { EXPERIENCE_LABELS, JOB_TYPE_LABELS, WORKPLACE_LABELS } from '../lib/labels';
import { formatEuro } from '../lib/format';
import { monthlyUpperBound } from '../lib/salary';

/**
 * Configuratie van de filterbalk. Volgorde, labels, URL-parameters en
 * selectiegedrag van filters zijn hier aan te passen zonder de componenten te wijzigen.
 */

export type FilterId =
  | 'remote'
  | 'salary'
  | 'jobType'
  | 'location'
  | 'company'
  | 'experience'
  | 'datePosted';

export interface FilterOption {
  value: string;
  label: string;
}

export interface FilterDefinition {
  id: FilterId;
  /** Label op de filterknop wanneer er niets is geselecteerd. */
  label: string;
  /** Naam van de URL-parameter (zoals bij Indeed: jt, fromage, ...). */
  param: string;
  /** 'single': één waarde tegelijk (Indeed-gedrag). 'multi': meerdere waarden, gecombineerd met OF. */
  selection: 'single' | 'multi';
  /** Dynamische filters (plaats, bedrijf) sorteren hun opties op aantal resultaten. */
  sortOptionsByCount?: boolean;
  /** Beschikbare opties, eventueel afgeleid van de huidige resultaten. */
  getOptions: (candidates: Vacancy[]) => FilterOption[];
  matches: (vacancy: Vacancy, value: string) => boolean;
}

const staticOptions =
  (options: FilterOption[]) =>
  (): FilterOption[] =>
    options;

const uniqueOptions = (values: (string | undefined)[]): FilterOption[] =>
  [...new Set(values.filter((v): v is string => Boolean(v)))].map((v) => ({ value: v, label: v }));

export const SALARY_THRESHOLDS = [2500, 3000, 3500, 4000, 5000];
export const DATE_POSTED_DAYS = [1, 3, 7, 14];

const DATE_POSTED_LABELS: Record<number, string> = {
  1: 'Afgelopen 24 uur',
  3: 'Afgelopen 3 dagen',
  7: 'Afgelopen 7 dagen',
  14: 'Afgelopen 14 dagen',
};

const REMOTE_OPTIONS: Workplace[] = ['op-afstand', 'hybride'];
const JOB_TYPE_OPTIONS: JobType[] = ['fulltime', 'parttime', 'vast', 'tijdelijk', 'stage', 'freelance', 'bijbaan'];
const EXPERIENCE_OPTIONS: ExperienceLevel[] = ['geen', 'instap', 'midden', 'senior'];

export const FILTERS: Record<FilterId, FilterDefinition> = {
  remote: {
    id: 'remote',
    label: 'Op afstand',
    param: 'remote',
    selection: 'single',
    getOptions: staticOptions(REMOTE_OPTIONS.map((w) => ({ value: w, label: WORKPLACE_LABELS[w] }))),
    matches: (v, value) => v.workplace === value,
  },
  salary: {
    id: 'salary',
    label: 'Salarisindicatie',
    param: 'sal',
    selection: 'single',
    getOptions: staticOptions(
      SALARY_THRESHOLDS.map((t) => ({ value: String(t), label: `${formatEuro(t)}+ per maand` })),
    ),
    matches: (v, value) => v.salary !== undefined && monthlyUpperBound(v.salary) >= Number(value),
  },
  jobType: {
    id: 'jobType',
    label: 'Type dienstverband',
    param: 'jt',
    selection: 'single',
    getOptions: staticOptions(JOB_TYPE_OPTIONS.map((t) => ({ value: t, label: JOB_TYPE_LABELS[t] }))),
    matches: (v, value) => v.jobTypes.includes(value as JobType),
  },
  location: {
    id: 'location',
    label: 'Locatie',
    param: 'rbl',
    selection: 'single',
    sortOptionsByCount: true,
    getOptions: (candidates) => uniqueOptions(candidates.map((v) => v.city)),
    matches: (v, value) => v.city === value,
  },
  company: {
    id: 'company',
    label: 'Bedrijf',
    param: 'rbc',
    selection: 'single',
    sortOptionsByCount: true,
    getOptions: (candidates) => uniqueOptions(candidates.map((v) => v.company)),
    matches: (v, value) => v.company === value,
  },
  experience: {
    id: 'experience',
    label: 'Ervaringsniveau',
    param: 'explvl',
    selection: 'single',
    getOptions: staticOptions(EXPERIENCE_OPTIONS.map((e) => ({ value: e, label: EXPERIENCE_LABELS[e] }))),
    matches: (v, value) => v.experienceLevel === value,
  },
  datePosted: {
    id: 'datePosted',
    label: 'Datum geplaatst',
    param: 'fromage',
    selection: 'single',
    getOptions: staticOptions(DATE_POSTED_DAYS.map((d) => ({ value: String(d), label: DATE_POSTED_LABELS[d] }))),
    /** "Afgelopen N dagen": geplaatst minder dan N volle dagen geleden. */
    matches: (v, value) => v.postedDaysAgo < Number(value),
  },
};

export const FILTER_IDS = Object.keys(FILTERS) as FilterId[];

/** Afstand tot de ingevulde plaats. Alleen zichtbaar wanneer er op een plaats is gezocht. */
export const RADIUS = {
  label: 'Afstand',
  param: 'radius',
  defaultKm: 25,
  optionsKm: [0, 5, 10, 15, 25, 35, 50, 100],
  optionLabel: (km: number) => (km === 0 ? 'Exacte locatie' : `Binnen ${km} km`),
} as const;

/** Volgorde van de knoppen in de filterbalk. */
export const FILTER_BAR_ORDER: (FilterId | 'radius')[] = [
  'remote',
  'salary',
  'radius',
  'jobType',
  'location',
  'company',
  'experience',
  'datePosted',
];
