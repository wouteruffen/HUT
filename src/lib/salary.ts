import type { Salary } from '../types/vacancy';

/** Fulltime uren per maand (40 uur × 52 weken / 12 maanden). */
export const FULLTIME_HOURS_PER_MONTH = (40 * 52) / 12;

function toMonthly(amount: number, period: Salary['period']): number {
  switch (period) {
    case 'uur':
      return amount * FULLTIME_HOURS_PER_MONTH;
    case 'jaar':
      return amount / 12;
    case 'maand':
      return amount;
  }
}

/**
 * Hoogste bedrag uit de salarisrange, omgerekend naar een fulltime maandsalaris.
 * Wordt gebruikt door het filter "Salarisindicatie".
 */
export function monthlyUpperBound(salary: Salary): number {
  return toMonthly(salary.max ?? salary.min, salary.period);
}
