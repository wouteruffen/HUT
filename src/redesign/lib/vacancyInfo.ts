import type { JobType, Vacancy } from '../../types/vacancy';
import { formatLocation, formatSalary } from '../../lib/format';
import { EXPERIENCE_LABELS, JOB_TYPE_LABELS } from '../../lib/labels';
import { getRole, type Direction, type RoleProfile } from '../data/directions';
import { getSector, type Sector } from '../data/sectors';
import { VACANCY_EXPLORATION } from '../data/vacancies';

/** Tekst voor ontbrekende informatie (R06). */
export const NOT_MENTIONED = 'Niet vermeld';

/** Soorten contract. Fulltime/parttime vallen onder "Uren per week". */
export const CONTRACT_TYPES: JobType[] = ['vast', 'tijdelijk', 'stage', 'freelance', 'bijbaan'];

export function contractLabel(v: Vacancy): string {
  const types = v.jobTypes.filter((t) => CONTRACT_TYPES.includes(t));
  return types.length > 0 ? types.map((t) => JOB_TYPE_LABELS[t]).join(', ') : NOT_MENTIONED;
}

/** "36 – 40 uur · Fulltime" */
export function hoursLabel(v: Vacancy): string {
  const [min, max] = v.hours;
  const hours = min === max ? `${min} uur` : `${min} – ${max} uur`;
  const full = v.jobTypes.includes('fulltime');
  const part = v.jobTypes.includes('parttime');
  const kind = full && part ? 'Fulltime of parttime' : full ? 'Fulltime' : part ? 'Parttime' : '';
  return kind ? `${hours} · ${kind}` : hours;
}

export function salaryLabel(v: Vacancy): string {
  return v.salary ? formatSalary(v.salary) : NOT_MENTIONED;
}

export function locationLabel(v: Vacancy): string {
  return formatLocation(v);
}

export function educationLabel(v: Vacancy): string {
  return v.education ?? NOT_MENTIONED;
}

export function experienceLabel(v: Vacancy): string {
  return v.experience ?? EXPERIENCE_LABELS[v.experienceLevel];
}

/** Korte omschrijving van het werk: de eerste taak uit de vacature. */
export function workSummary(v: Vacancy): string {
  return v.tasks[0] ?? v.intro.split('. ')[0];
}

/** De vaste, vergelijkbare velden van kaart en detail (in deze volgorde). */
export function comparableFields(v: Vacancy): { label: string; value: string; missing: boolean }[] {
  const fields = [
    { label: 'Salaris', value: salaryLabel(v) },
    { label: 'Locatie', value: locationLabel(v) },
    { label: 'Uren per week', value: hoursLabel(v) },
    { label: 'Dienstverband', value: contractLabel(v) },
  ];
  return fields.map((f) => ({ ...f, missing: f.value === NOT_MENTIONED }));
}

export interface VacancyContext {
  direction: Direction;
  role: RoleProfile;
  sector: Sector;
}

export function getVacancyContext(v: Pick<Vacancy, 'id'>): VacancyContext | undefined {
  const meta = VACANCY_EXPLORATION[v.id];
  const entry = getRole(meta?.role);
  const sector = getSector(meta?.sector);
  if (!entry || !sector) return undefined;
  return { ...entry, sector };
}

export function directionOf(v: Pick<Vacancy, 'id'>): string | undefined {
  return getVacancyContext(v)?.direction.id;
}

export function roleOf(v: Pick<Vacancy, 'id'>): string | undefined {
  return VACANCY_EXPLORATION[v.id]?.role;
}

export function sectorOf(v: Pick<Vacancy, 'id'>): string | undefined {
  return VACANCY_EXPLORATION[v.id]?.sector;
}
