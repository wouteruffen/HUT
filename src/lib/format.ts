import type { Salary, Vacancy } from '../types/vacancy';
import { SALARY_PERIOD_LABELS, WORKPLACE_LABELS } from './labels';

const euroWhole = new Intl.NumberFormat('nl-NL', {
  style: 'currency',
  currency: 'EUR',
  maximumFractionDigits: 0,
});
const euroCents = new Intl.NumberFormat('nl-NL', {
  style: 'currency',
  currency: 'EUR',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});
const number = new Intl.NumberFormat('nl-NL');

export function formatNumber(n: number): string {
  return number.format(n);
}

export function formatEuro(amount: number): string {
  return Number.isInteger(amount) ? euroWhole.format(amount) : euroCents.format(amount);
}

/** "€ 3.200 - € 4.100 per maand", "€ 14,50 per uur" */
export function formatSalary(salary: Salary): string {
  const period = SALARY_PERIOD_LABELS[salary.period];
  if (salary.max === undefined || salary.max === salary.min) {
    return `${formatEuro(salary.min)} ${period}`;
  }
  return `${formatEuro(salary.min)} - ${formatEuro(salary.max)} ${period}`;
}

/** "Hybride werken in Utrecht", "Amsterdam", "Op afstand" */
export function formatLocation(v: Pick<Vacancy, 'city' | 'workplace'>): string {
  if (!v.city) return WORKPLACE_LABELS['op-afstand'];
  if (v.workplace === 'op-locatie') return v.city;
  return `${WORKPLACE_LABELS[v.workplace]} in ${v.city}`;
}

export function formatPosted(daysAgo: number): string {
  if (daysAgo <= 0) return 'Vandaag geplaatst';
  if (daysAgo === 1) return '1 dag geleden geplaatst';
  if (daysAgo > 30) return 'Meer dan 30 dagen geleden geplaatst';
  return `${daysAgo} dagen geleden geplaatst`;
}

export function formatHours([min, max]: [number, number]): string {
  return min === max ? `${min} per week` : `${min} – ${max} per week`;
}

export function formatCount(n: number, singular: string, plural: string): string {
  return `${formatNumber(n)} ${n === 1 ? singular : plural}`;
}
