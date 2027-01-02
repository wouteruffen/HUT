import type { SectorId } from './fieldTypes';

/**
 * Verkenmetadata bij de 67 gedeelde vacatures (alleen gebruikt door het redesign).
 * De vacaturedata zelf (`src/data/vacancies.ts`) is ongewijzigd. Elke vacature hoort bij
 * precies één functie (`role`, zie `directions.ts`) en één sector (`sectors.ts`); het
 * vakgebied volgt uit de functie. De extra vacatures van het redesign staan in
 * `vacancies.ts` en voegen zichzelf hier toe.
 */
export interface VacancyExploration {
  role: string;
  sector: SectorId;
}

export const BASE_EXPLORATION: Record<string, VacancyExploration> = {
  'vac-001': { role: 'frontend', sector: 'ict' },
  'vac-002': { role: 'frontend', sector: 'ict' },
  'vac-003': { role: 'fullstack', sector: 'ict' },
  'vac-004': { role: 'backend', sector: 'financieel' },
  'vac-005': { role: 'ux', sector: 'zakelijk' },
  'vac-006': { role: 'ux', sector: 'ict' },
  'vac-007': { role: 'analist', sector: 'financieel' },
  'vac-008': { role: 'analist', sector: 'winkel' },
  'vac-009': { role: 'klantenservice', sector: 'energie' },
  'vac-010': { role: 'klantenservice', sector: 'ict' },
  'vac-011': { role: 'verpleegkundige', sector: 'zorg' },
  'vac-012': { role: 'verzorgende', sector: 'zorg' },
  'vac-013': { role: 'doktersassistent', sector: 'zorg' },
  'vac-014': { role: 'magazijn', sector: 'transport' },
  'vac-015': { role: 'magazijn', sector: 'transport' },
  'vac-016': { role: 'heftruck', sector: 'transport' },
  'vac-017': { role: 'vrachtwagen', sector: 'transport' },
  'vac-018': { role: 'bezorger', sector: 'transport' },
  'vac-019': { role: 'bediening', sector: 'horeca' },
  'vac-020': { role: 'kok', sector: 'horeca' },
  'vac-021': { role: 'keukenhulp', sector: 'horeca' },
  'vac-022': { role: 'docent', sector: 'onderwijs' },
  'vac-023': { role: 'onderwijsassistent', sector: 'onderwijs' },
  'vac-024': { role: 'accountmanager', sector: 'zakelijk' },
  'vac-025': { role: 'binnendienst', sector: 'industrie' },
  'vac-026': { role: 'administratief', sector: 'zakelijk' },
  'vac-027': { role: 'controller', sector: 'bouw' },
  'vac-028': { role: 'hr-adviseur', sector: 'overheid' },
  'vac-029': { role: 'recruiter', sector: 'zakelijk' },
  'vac-030': { role: 'marketeer', sector: 'winkel' },
  'vac-031': { role: 'content', sector: 'media' },
  'vac-032': { role: 'socialmedia', sector: 'media' },
  'vac-033': { role: 'projectmanager', sector: 'bouw' },
  'vac-034': { role: 'elektromonteur', sector: 'bouw' },
  'vac-035': { role: 'timmerman', sector: 'bouw' },
  'vac-036': { role: 'zonnepanelen', sector: 'energie' },
  'vac-037': { role: 'servicedesk', sector: 'ict' },
  'vac-038': { role: 'devops', sector: 'ict' },
  'vac-039': { role: 'frontend', sector: 'ict' },
  'vac-040': { role: 'tester', sector: 'ict' },
  'vac-041': { role: 'product-owner', sector: 'financieel' },
  'vac-042': { role: 'receptionist', sector: 'horeca' },
  'vac-043': { role: 'schoonmaak', sector: 'zakelijk' },
  'vac-044': { role: 'beveiliger', sector: 'zakelijk' },
  'vac-045': { role: 'apothekersassistent', sector: 'zorg' },
  'vac-046': { role: 'fysiotherapeut', sector: 'zorg' },
  'vac-047': { role: 'juridisch-medewerker', sector: 'zakelijk' },
  'vac-048': { role: 'beleidsadviseur', sector: 'overheid' },
  'vac-049': { role: 'winkelmedewerker', sector: 'winkel' },
  'vac-050': { role: 'winkelmedewerker', sector: 'winkel' },
  'vac-051': { role: 'teamleider-logistiek', sector: 'transport' },
  'vac-052': { role: 'data-engineer', sector: 'financieel' },
  'vac-053': { role: 'fullstack', sector: 'ict' },
  'vac-054': { role: 'pedagogisch', sector: 'onderwijs' },
  'vac-055': { role: 'customer-success', sector: 'ict' },
  'vac-056': { role: 'servicedesk', sector: 'onderwijs' },
  'vac-057': { role: 'applicatiebeheer', sector: 'ict' },
  'vac-058': { role: 'systeembeheer', sector: 'overheid' },
  'vac-059': { role: 'servicedesk', sector: 'ict' },
  'vac-060': { role: 'theatertechnicus', sector: 'media' },
  'vac-061': { role: 'applicatiebeheer', sector: 'ict' },
  'vac-062': { role: 'security', sector: 'energie' },
  'vac-063': { role: 'software-consultant', sector: 'ict' },
  'vac-064': { role: 'servicetechnicus', sector: 'industrie' },
  'vac-065': { role: 'servicetechnicus', sector: 'ict' },
  'vac-066': { role: 'servicedesk', sector: 'zorg' },
  'vac-067': { role: 'systeembeheer', sector: 'ict' },
};
