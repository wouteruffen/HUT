export type JobType =
  | 'fulltime'
  | 'parttime'
  | 'vast'
  | 'tijdelijk'
  | 'stage'
  | 'freelance'
  | 'bijbaan';

export type ExperienceLevel = 'geen' | 'instap' | 'midden' | 'senior';

export type Workplace = 'op-locatie' | 'hybride' | 'op-afstand';

export type SalaryPeriod = 'uur' | 'maand' | 'jaar';

export interface Salary {
  min: number;
  /** Ontbreekt bij een vast bedrag ("€ 14,50 per uur"). */
  max?: number;
  period: SalaryPeriod;
}

export interface Vacancy {
  id: string;
  title: string;
  company: string;
  companyRating?: number;
  /** Plaatsnaam uit `src/data/locations.ts`. Ontbreekt bij volledig thuiswerken. */
  city?: string;
  workplace: Workplace;
  /** Ontbreekt wanneer de werkgever geen salaris vermeldt. */
  salary?: Salary;
  jobTypes: JobType[];
  /** Verwacht aantal uur per week: [minimum, maximum]. */
  hours: [number, number];
  schedule: string[];
  experienceLevel: ExperienceLevel;
  /** Ervaringseis zoals Indeed die onder de vacaturetekst toont. */
  experience?: string;
  education?: string;
  /** Aantal volle dagen sinds plaatsing (0 = vandaag). */
  postedDaysAgo: number;
  easyApply: boolean;
  urgent?: boolean;
  /** Werkgever reageert doorgaans binnen dit aantal dagen ("Reageert vaak binnen 1 dag"). */
  respondsWithinDays?: number;
  /** Aantal mensen dat in de afgelopen 30 dagen via Indeed is aangenomen. */
  hiresLast30Days?: number;
  /** Gesponsorde vacature: toont "Advertentie" op de kaart. */
  sponsored?: boolean;
  intro: string;
  tasks: string[];
  profile: string[];
  offer: string[];
  benefits: string[];
  /** Extra zoektermen (synoniemen) die niet letterlijk in de tekst staan. */
  keywords?: string[];
}
