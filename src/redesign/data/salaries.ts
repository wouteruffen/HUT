/**
 * "Best betalende vacatures per branche bekijken" (Alle sectoren) op Salarischeck, overgenomen van
 * nl.indeed.com/career/salaries (december 2026). Indeed toont per sector de best betalende functie,
 * daarom komen sommige functies twee keer voor.
 */
export interface SalaryHighlight {
  title: string;
  /** Gemiddeld salaris per jaar in euro's. */
  yearly: number;
}

export const TOP_SALARIES: SalaryHighlight[] = [
  { title: 'Software Engineer (m/v)', yearly: 55445 },
  { title: 'Boekhouder (m/v)', yearly: 55587 },
  { title: 'Business Analist (m/v)', yearly: 78495 },
  { title: 'Account Executive (m/v)', yearly: 62100 },
  { title: 'Human Resources Medewerker (m/v)', yearly: 56058 },
  { title: 'Medewerker Klantenservice (m/v)', yearly: 26783 },
  { title: 'Assistent Bedrijfsleider (m/v)', yearly: 45440 },
  { title: 'Huishoudelijk Medewerker (m/v)', yearly: 40799 },
  { title: 'Human Resources Medewerker (m/v)', yearly: 54563 },
  { title: 'Schoonmaker (m/v)', yearly: 49534 },
  { title: 'Medewerker Klantenservice (m/v)', yearly: 44465 },
  { title: 'Chauffeur (m/v)', yearly: 45201 },
  { title: 'Secretaresse (m/v)', yearly: 50572 },
  { title: 'Pedagogisch Medewerker (m/v)', yearly: 44582 },
  { title: 'Administratief Medewerker (m/v)', yearly: 46018 },
  { title: 'Verzorgende (m/v)', yearly: 48084 },
];

/** Functietitel zonder "(m/v)", als zoekterm voor de vacatures. */
export function jobTitleQuery(title: string): string {
  return title.replace(/\s*\(m\/v\)\s*$/i, '');
}
