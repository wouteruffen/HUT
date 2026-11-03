export interface City {
  name: string;
  province: string;
  lat: number;
  lon: number;
  /** Alternatieve schrijfwijzen waarop ook gezocht kan worden. */
  aliases?: string[];
}

export const CITIES: City[] = [
  { name: 'Amsterdam', province: 'Noord-Holland', lat: 52.3676, lon: 4.9041 },
  { name: 'Haarlem', province: 'Noord-Holland', lat: 52.3874, lon: 4.6462 },
  { name: 'Hoofddorp', province: 'Noord-Holland', lat: 52.3061, lon: 4.6907, aliases: ['schiphol', 'haarlemmermeer'] },
  { name: 'Hilversum', province: 'Noord-Holland', lat: 52.2292, lon: 5.1669 },
  { name: 'Rotterdam', province: 'Zuid-Holland', lat: 51.9244, lon: 4.4777 },
  { name: 'Den Haag', province: 'Zuid-Holland', lat: 52.0705, lon: 4.3007, aliases: ["'s-Gravenhage", 'Scheveningen'] },
  { name: 'Leiden', province: 'Zuid-Holland', lat: 52.1601, lon: 4.497 },
  { name: 'Delft', province: 'Zuid-Holland', lat: 52.0116, lon: 4.3571 },
  { name: 'Utrecht', province: 'Utrecht', lat: 52.0907, lon: 5.1214 },
  { name: 'Amersfoort', province: 'Utrecht', lat: 52.1561, lon: 5.3878 },
  { name: 'Eindhoven', province: 'Noord-Brabant', lat: 51.4416, lon: 5.4697 },
  { name: 'Tilburg', province: 'Noord-Brabant', lat: 51.5555, lon: 5.0913 },
  { name: 'Breda', province: 'Noord-Brabant', lat: 51.5719, lon: 4.7683 },
  { name: "'s-Hertogenbosch", province: 'Noord-Brabant', lat: 51.6978, lon: 5.3037, aliases: ['Den Bosch'] },
  { name: 'Nijmegen', province: 'Gelderland', lat: 51.8126, lon: 5.8372 },
  { name: 'Arnhem', province: 'Gelderland', lat: 51.9851, lon: 5.8987 },
  { name: 'Apeldoorn', province: 'Gelderland', lat: 52.2112, lon: 5.9699 },
  { name: 'Zwolle', province: 'Overijssel', lat: 52.5168, lon: 6.083 },
  { name: 'Enschede', province: 'Overijssel', lat: 52.2215, lon: 6.8937 },
  { name: 'Groningen', province: 'Groningen', lat: 53.2194, lon: 6.5665 },
  { name: 'Maastricht', province: 'Limburg', lat: 50.8514, lon: 5.691 },
  { name: 'Venlo', province: 'Limburg', lat: 51.3704, lon: 6.1724 },
];

export const PROVINCES = [
  'Drenthe',
  'Flevoland',
  'Friesland',
  'Gelderland',
  'Groningen',
  'Limburg',
  'Noord-Brabant',
  'Noord-Holland',
  'Overijssel',
  'Utrecht',
  'Zeeland',
  'Zuid-Holland',
];

const cityByName = new Map(CITIES.map((c) => [c.name, c]));

export function getCity(name: string): City | undefined {
  return cityByName.get(name);
}

/** Hemelsbrede afstand in kilometers (haversine). */
export function distanceKm(a: City, b: City): number {
  const rad = (d: number) => (d * Math.PI) / 180;
  const dLat = rad(b.lat - a.lat);
  const dLon = rad(b.lon - a.lon);
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLon / 2) ** 2;
  return 2 * 6371 * Math.asin(Math.sqrt(h));
}
