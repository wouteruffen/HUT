/**
 * "Populaire bedrijven" op Bedrijfsreviews, overgenomen van nl.indeed.com/companies (december 2026).
 * Scores zijn afgelezen van de sterren (Indeed vult sterren naar rato). Logo's zijn eenvoudige
 * plaatsvervangers in de huisstijlkleur, geen echte bedrijfslogo's.
 */
export type CompanyLogo =
  | { initials: string; color: string; background: string }
  /** Indeeds standaardafbeelding voor bedrijven zonder logo (grijs gebouw). */
  | 'placeholder';

export interface PopularCompany {
  name: string;
  rating: number;
  reviews: number;
  logo: CompanyLogo;
}

const WHITE = '#ffffff';

export const POPULAR_COMPANIES: PopularCompany[] = [
  { name: 'Eaton', rating: 3.7, reviews: 5780, logo: { initials: 'E', color: '#0b5ca8', background: WHITE } },
  { name: "Domino's", rating: 3.4, reviews: 35083, logo: { initials: 'D', color: '#006491', background: WHITE } },
  { name: 'PostNL', rating: 3.5, reviews: 1913, logo: 'placeholder' },
  { name: 'Tzorg', rating: 3.0, reviews: 427, logo: { initials: 'T', color: '#6c3e8f', background: WHITE } },
  { name: 'UNIQLO', rating: 3.1, reviews: 3587, logo: { initials: 'U', color: WHITE, background: '#ee1c2e' } },
  { name: 'Maandag', rating: 3.9, reviews: 179, logo: { initials: 'm', color: WHITE, background: '#00892f' } },
  { name: 'PLUS', rating: 3.5, reviews: 453, logo: { initials: 'P', color: WHITE, background: '#81bb28' } },
  { name: 'Fletcher Hotels', rating: 4.0, reviews: 800, logo: { initials: 'F', color: WHITE, background: '#4090cf' } },
  { name: 'NEW YORKER', rating: 3.0, reviews: 551, logo: { initials: 'NY', color: '#e30613', background: WHITE } },
];
