import type { ActivityId, EnvironmentId, InterestId } from './explore';

/**
 * Begrippen in de verkenroute:
 * - VAKGEBIED (`Direction`): het soort werk dat je doet, bijvoorbeeld softwareontwikkeling.
 * - SECTOR (`Sector`, zie `sectors.ts`): het soort organisatie waar je werkt, bijvoorbeeld de zorg.
 * - FUNCTIE (`RoleProfile`): een concrete baan, bijvoorbeeld frontend developer.
 * Een functie hoort bij één vakgebied, maar komt vaak in meerdere sectoren voor.
 */

export type DirectionGroupId =
  | 'ict-data'
  | 'creatief'
  | 'klanten'
  | 'kantoor'
  | 'mensen'
  | 'techniek-bouw'
  | 'vervoer-veiligheid'
  | 'natuur-onderzoek';

export type DirectionId =
  | 'ict-beheer'
  | 'software'
  | 'data'
  | 'ontwerp'
  | 'marketing'
  | 'cultuur'
  | 'verkoop'
  | 'klantcontact'
  | 'horeca'
  | 'administratie'
  | 'juridisch'
  | 'personeel'
  | 'projecten'
  | 'overheid'
  | 'zorg'
  | 'welzijn'
  | 'onderwijs'
  | 'techniek'
  | 'productie'
  | 'bouw'
  | 'energie'
  | 'logistiek'
  | 'facilitair-beveiliging'
  | 'natuur'
  | 'onderzoek';

export type SectorId =
  | 'zorg'
  | 'onderwijs'
  | 'overheid'
  | 'ict'
  | 'financieel'
  | 'zakelijk'
  | 'winkel'
  | 'horeca'
  | 'industrie'
  | 'bouw'
  | 'energie'
  | 'transport'
  | 'media'
  | 'groen'
  | 'sport'
  | 'onderzoek';

/** Hoe je meestal in een functie begint. Labels en uitleg staan in `entry.ts`. */
export type EntryLevel = 'starter' | 'opleiding' | 'verplicht' | 'registratie' | 'ervaring';

export interface RoleProfile {
  /** Uniek over alle vakgebieden heen. */
  id: string;
  /** Herkenbare Nederlandse functietitel. */
  name: string;
  /** Wat je in deze functie doet (één zin). */
  does: string;
  /** Typische taken. */
  tasks: string[];
  /** Past bij mensen die dit graag doen. */
  likes: ActivityId[];
  /** Onderwerpen, als die afwijken van het vakgebied. */
  topics?: InterestId[];
  entry: EntryLevel;
  /** Gebruikelijke route, opleiding of verplichte registratie (algemeen, niet per vacature). */
  education: string;
  /** Andere functietitels en zoektermen. */
  terms: string[];
  /** Sectoren waarin deze functie veel voorkomt. */
  sectors: SectorId[];
  /** Verschil met verwante functies. */
  differs?: string;
  /** Andere vakgebieden waar deze functie dicht tegenaan ligt. */
  alsoIn?: DirectionId[];
}

export interface RelatedDirection {
  id: DirectionId;
  /** Hoe dit andere vakgebied verschilt van het huidige. */
  difference: string;
}

export interface Direction {
  id: DirectionId;
  name: string;
  summary: string;
  /** Typische werkzaamheden op een gewone werkdag. */
  dailyActivities: string[];
  /** Gebruikelijke opleiding en ervaring binnen dit vakgebied. */
  education: string;
  activities: ActivityId[];
  interests: InterestId[];
  /** Werkplekken die in dit vakgebied veel voorkomen, de meest gebruikelijke eerst. */
  environments: EnvironmentId[];
  roles: RoleProfile[];
  related: RelatedDirection[];
  /** Zoektermen om verder te zoeken (werken met de gewone zoekfunctie). */
  searchTerms: string[];
}
