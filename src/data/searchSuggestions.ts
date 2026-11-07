import type { SearchSuggestions } from '../components/search/SearchBar';
import { CITIES, PROVINCES } from './locations';

/** Suggesties onder de zoekvelden van het origineel (zoals Indeed ze toont). */
const TOP_LOCATIONS = [
  'Groningen (stad)',
  'Groningen',
  'Groningen (provincie)',
  'Amsterdam',
  'Rotterdam',
  'Assen',
  'Leeuwarden',
  'Den Haag',
  'Friesland',
  'Zwolle',
];

export const SEARCH_SUGGESTIONS: SearchSuggestions = {
  query: [
    'parttime',
    'bijbaan',
    'administratief medewerker',
    'thuiswerk',
    'schoonmaak',
    'receptioniste',
    'english speaking',
    'horeca',
    'marketing',
    'hr',
    'klantenservice',
    'magazijnmedewerker',
    'developer',
    'verpleegkundige',
    'chauffeur',
    'docent',
    'stage',
    'op afstand',
  ],
  // Eerst de vaste lijst; bij typen ook de overige plaatsen en provincies.
  location: [
    ...new Set([
      ...TOP_LOCATIONS,
      ...CITIES.map((c) => c.name),
      ...PROVINCES.filter((p) => !CITIES.some((c) => c.name === p)),
      'Op afstand',
    ]),
  ],
};
