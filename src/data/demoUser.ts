/**
 * Statische demogegevens voor de ingelogde weergave (zoals in de referentiescreenshot).
 * Er is geen echte login: het prototype toont altijd deze gebruiker.
 */
export const DEMO_USER = {
  /** Fictief demo-account (geen echte persoon). */
  firstName: 'Sam',
  /** Fictief e-mailadres, getoond op de inlogpagina. */
  email: 'sam.demo@voorbeeld.nl',
  /** Thuispostcode; vult het locatieveld op de startpagina en is het vertrekpunt voor reistijden. */
  postcode: '9712VG',
  homeCity: 'Groningen',
  /** Gewenst minimumsalaris per maand (chip "€ 700 / mnd" en groene salarischips). */
  minimumMonthlyPay: 700,
  /** Volgorde van "Vacatures voor jou" op de startpagina. */
  recommendedIds: [
    'vac-056',
    'vac-057',
    'vac-058',
    'vac-059',
    'vac-060',
    'vac-061',
    'vac-062',
    'vac-063',
    'vac-064',
    'vac-065',
    'vac-066',
    'vac-037',
    'vac-009',
    'vac-067',
  ],
};
