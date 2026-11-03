import type { ExperienceLevel, JobType, SalaryPeriod, Workplace } from '../types/vacancy';

export const JOB_TYPE_LABELS: Record<JobType, string> = {
  fulltime: 'Fulltime',
  parttime: 'Parttime',
  vast: 'Vast contract',
  tijdelijk: 'Tijdelijk',
  stage: 'Stage',
  freelance: 'Freelance',
  bijbaan: 'Bijbaan',
};

export const EXPERIENCE_LABELS: Record<ExperienceLevel, string> = {
  geen: 'Geen ervaring vereist',
  instap: 'Instapniveau',
  midden: 'Middenniveau',
  senior: 'Senior niveau',
};

export const WORKPLACE_LABELS: Record<Workplace, string> = {
  'op-locatie': 'Op locatie',
  hybride: 'Hybride werken',
  'op-afstand': 'Op afstand',
};

export const SALARY_PERIOD_LABELS: Record<SalaryPeriod, string> = {
  uur: 'per uur',
  maand: 'per maand',
  jaar: 'per jaar',
};
