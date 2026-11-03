export interface City {
  name: string;
  province: string;
  lat: number;
  lon: number;
  /** Alternatieve schrijfwijzen waarop ook gezocht kan worden. */
  aliases?: string[];
  /** Eerste twee cijfers van postcodes in deze plaats (vereenvoudigd). */
  postcodePrefixes?: string[];
}

export const CITIES: City[] = [
  { name: 'Amsterdam', province: 'Noord-Holland', lat: 52.3676, lon: 4.9041, postcodePrefixes: ['10', '11'] },
  { name: 'Haarlem', province: 'Noord-Holland', lat: 52.3874, lon: 4.6462, postcodePrefixes: ['20'] },
  { name: 'Hoofddorp', province: 'Noord-Holland', lat: 52.3061, lon: 4.6907, aliases: ['schiphol', 'haarlemmermeer'], postcodePrefixes: ['21'] },
  { name: 'Hilversum', province: 'Noord-Holland', lat: 52.2292, lon: 5.1669, postcodePrefixes: ['12'] },
  { name: 'Rotterdam', province: 'Zuid-Holland', lat: 51.9244, lon: 4.4777, postcodePrefixes: ['30', '31'] },
  { name: 'Den Haag', province: 'Zuid-Holland', lat: 52.0705, lon: 4.3007, aliases: ["'s-Gravenhage", 'Scheveningen'], postcodePrefixes: ['25'] },
  { name: 'Leiden', province: 'Zuid-Holland', lat: 52.1601, lon: 4.497, postcodePrefixes: ['23'] },
  { name: 'Delft', province: 'Zuid-Holland', lat: 52.0116, lon: 4.3571, postcodePrefixes: ['26'] },
  { name: 'Utrecht', province: 'Utrecht', lat: 52.0907, lon: 5.1214, postcodePrefixes: ['35'] },
  { name: 'Amersfoort', province: 'Utrecht', lat: 52.1561, lon: 5.3878, postcodePrefixes: ['38'] },
  { name: 'Eindhoven', province: 'Noord-Brabant', lat: 51.4416, lon: 5.4697, postcodePrefixes: ['56'] },
  { name: 'Tilburg', province: 'Noord-Brabant', lat: 51.5555, lon: 5.0913, postcodePrefixes: ['50'] },
  { name: 'Breda', province: 'Noord-Brabant', lat: 51.5719, lon: 4.7683, postcodePrefixes: ['48'] },
  { name: "'s-Hertogenbosch", province: 'Noord-Brabant', lat: 51.6978, lon: 5.3037, aliases: ['Den Bosch'], postcodePrefixes: ['52'] },
  { name: 'Nijmegen', province: 'Gelderland', lat: 51.8126, lon: 5.8372, postcodePrefixes: ['65'] },
  { name: 'Arnhem', province: 'Gelderland', lat: 51.9851, lon: 5.8987, postcodePrefixes: ['68'] },
  { name: 'Apeldoorn', province: 'Gelderland', lat: 52.2112, lon: 5.9699, postcodePrefixes: ['73'] },
  { name: 'Zwolle', province: 'Overijssel', lat: 52.5168, lon: 6.083, postcodePrefixes: ['80'] },
  { name: 'Enschede', province: 'Overijssel', lat: 52.2215, lon: 6.8937, postcodePrefixes: ['75'] },
  { name: 'Groningen', province: 'Groningen', lat: 53.2194, lon: 6.5665, postcodePrefixes: ['97'] },
  { name: 'Assen', province: 'Drenthe', lat: 52.9925, lon: 6.5649, postcodePrefixes: ['94'] },
  { name: 'Hoogeveen', province: 'Drenthe', lat: 52.7225, lon: 6.4764, postcodePrefixes: ['79'] },
  { name: 'Leeuwarden', province: 'Friesland', lat: 53.2012, lon: 5.7999, postcodePrefixes: ['89'] },
  { name: 'Drachten', province: 'Friesland', lat: 53.1023, lon: 6.0981, aliases: ['Smallingerland'], postcodePrefixes: ['92'] },
  { name: 'Maastricht', province: 'Limburg', lat: 50.8514, lon: 5.691, postcodePrefixes: ['62'] },
  { name: 'Venlo', province: 'Limburg', lat: 51.3704, lon: 6.1724, postcodePrefixes: ['59'] },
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

/** Plaats bij een postcode als "9712VG", "9712 VG" of "9712" (op basis van de eerste twee cijfers). */
export function cityForPostcode(input: string): City | undefined {
  const match = /^(\d{4})\s*([a-z]{2})?$/i.exec(input.trim());
  if (!match) return undefined;
  const prefix = match[1].slice(0, 2);
  return CITIES.find((c) => c.postcodePrefixes?.includes(prefix));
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
