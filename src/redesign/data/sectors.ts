import type { SectorId } from './fieldTypes';

export interface Sector {
  id: SectorId;
  name: string;
  /** Voorbeelden van organisaties. */
  example: string;
}

/** Sectoren: bij wat voor organisatie je werkt (dus niet wat voor werk je doet). */
export const SECTORS: Sector[] = [
  { id: 'media', name: 'Media, cultuur en evenementen', example: 'theaters, musea, festivals en uitgevers' },
  { id: 'financieel', name: 'Banken en verzekeringen', example: 'banken, verzekeraars en betaalbedrijven' },
  { id: 'bouw', name: 'Bouw en vastgoed', example: 'bouwbedrijven, installateurs en woningcorporaties' },
  { id: 'energie', name: 'Energie en milieu', example: 'energiebedrijven, netbeheerders en afvalverwerkers' },
  { id: 'horeca', name: 'Horeca, hotels en reizen', example: 'cafés, restaurants, hotels en reisbureaus' },
  { id: 'ict', name: 'ICT en technologie', example: 'softwarebedrijven en ICT-dienstverleners' },
  { id: 'industrie', name: 'Industrie en productie', example: 'fabrieken en machinebouwers' },
  { id: 'groen', name: 'Landbouw, natuur en dieren', example: 'kwekerijen, natuurorganisaties en dierenklinieken' },
  { id: 'onderwijs', name: 'Onderwijs en kinderopvang', example: 'scholen, opleiders en kinderopvang' },
  { id: 'onderzoek', name: 'Onderzoek en wetenschap', example: 'universiteiten, laboratoria en onderzoeksbureaus' },
  { id: 'overheid', name: 'Overheid en publieke diensten', example: 'gemeenten, provincies, politie en rechtbanken' },
  { id: 'sport', name: 'Sport en recreatie', example: 'sportscholen, zwembaden en vakantieparken' },
  { id: 'transport', name: 'Vervoer en logistiek', example: 'transportbedrijven, magazijnen en openbaar vervoer' },
  { id: 'winkel', name: 'Winkels en webwinkels', example: 'supermarkten, bouwmarkten en webshops' },
  { id: 'zakelijk', name: 'Zakelijke dienstverlening', example: 'adviesbureaus, uitzendbureaus en schoonmaakbedrijven' },
  { id: 'zorg', name: 'Zorg en welzijn', example: 'ziekenhuizen, thuiszorg, apotheken en wijkteams' },
];

export const SECTOR_IDS = SECTORS.map((s) => s.id);

const byId = new Map(SECTORS.map((s) => [s.id, s]));

export function getSector(id: string | undefined): Sector | undefined {
  return id ? byId.get(id as SectorId) : undefined;
}

export function isSectorId(id: string | null | undefined): id is SectorId {
  return id != null && byId.has(id as SectorId);
}
