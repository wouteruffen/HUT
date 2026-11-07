/**
 * Vragen van de verkenroute "Ontdek wat bij je past" (alleen redesign).
 * Alle antwoorden zijn optioneel. De koppeling met richtingen staat in `directions.ts`.
 */

export type ActivityId =
  | 'helpen'
  | 'uitleggen'
  | 'maken'
  | 'bedenken'
  | 'organiseren'
  | 'oplossen'
  | 'cijfers'
  | 'computers'
  | 'praten'
  | 'bewegen';

export type InterestId =
  | 'gezondheid'
  | 'kinderen'
  | 'computers'
  | 'techniek'
  | 'gastvrijheid'
  | 'bedrijven'
  | 'media'
  | 'vervoer'
  | 'samenleving';

export type EducationId = 'basis' | 'mbo' | 'hbo' | 'wo';

export interface Choice<T extends string> {
  id: T;
  label: string;
  /** Concreet voorbeeld onder het label. */
  example: string;
}

export const ACTIVITIES: Choice<ActivityId>[] = [
  { id: 'helpen', label: 'Mensen helpen of verzorgen', example: 'Bijvoorbeeld iemand verzorgen of een klant verder helpen' },
  { id: 'uitleggen', label: 'Uitleggen en lesgeven', example: 'Bijvoorbeeld kinderen iets leren of een collega inwerken' },
  { id: 'maken', label: 'Met je handen iets maken of repareren', example: 'Bijvoorbeeld bouwen, installeren of koken' },
  { id: 'bedenken', label: 'Iets bedenken of ontwerpen', example: 'Bijvoorbeeld een poster, website of campagne' },
  { id: 'organiseren', label: 'Organiseren en plannen', example: 'Bijvoorbeeld een rooster, project of voorraad regelen' },
  { id: 'oplossen', label: 'Problemen oplossen en uitzoeken', example: 'Bijvoorbeeld uitzoeken waarom iets niet werkt' },
  { id: 'cijfers', label: 'Met cijfers en gegevens werken', example: 'Bijvoorbeeld rekenen, controleren of overzichten maken' },
  { id: 'computers', label: 'Met computers en technologie werken', example: 'Bijvoorbeeld software gebruiken, instellen of bouwen' },
  { id: 'praten', label: 'Praten, adviseren en overtuigen', example: 'Bijvoorbeeld verkopen, onderhandelen of advies geven' },
  { id: 'bewegen', label: 'Actief bezig zijn en in beweging', example: 'Bijvoorbeeld onderweg zijn of staand werk doen' },
];

export const INTERESTS: Choice<InterestId>[] = [
  { id: 'gezondheid', label: 'Gezondheid en zorg', example: 'Ziekenhuis, huisarts, apotheek, ouderenzorg' },
  { id: 'kinderen', label: 'Kinderen en onderwijs', example: 'School, kinderopvang' },
  { id: 'computers', label: 'Computers en internet', example: 'Software, apps, ICT-systemen' },
  { id: 'techniek', label: 'Techniek, bouw en energie', example: 'Installaties, zonnepanelen, machines' },
  { id: 'gastvrijheid', label: 'Eten, drinken en gastvrijheid', example: 'Horeca, hotel, winkel' },
  { id: 'bedrijven', label: 'Bedrijven, geld en handel', example: 'Administratie, verkoop, personeel' },
  { id: 'media', label: 'Media, taal en ontwerp', example: 'Marketing, sociale media, vormgeving' },
  { id: 'vervoer', label: 'Vervoer en logistiek', example: 'Magazijn, transport, bezorging' },
  { id: 'samenleving', label: 'Recht, overheid en veiligheid', example: 'Beleid, juridisch werk, beveiliging' },
];

export const EDUCATION_LEVELS: Choice<EducationId>[] = [
  { id: 'basis', label: 'Nog geen diploma, vmbo, havo of vwo', example: 'Je hebt (nog) geen mbo-, hbo- of wo-diploma' },
  { id: 'mbo', label: 'Mbo', example: 'Bijvoorbeeld mbo-2, mbo-3 of mbo-4' },
  { id: 'hbo', label: 'Hbo', example: 'Een bachelor aan een hogeschool' },
  { id: 'wo', label: 'Wo', example: 'Een bachelor of master aan een universiteit' },
];

/** Korte labels voor zinnen als "Je koos ‘mensen helpen’". */
export const ACTIVITY_SHORT: Record<ActivityId, string> = {
  helpen: 'mensen helpen',
  uitleggen: 'uitleggen en lesgeven',
  maken: 'iets maken of repareren',
  bedenken: 'iets bedenken of ontwerpen',
  organiseren: 'organiseren en plannen',
  oplossen: 'problemen oplossen',
  cijfers: 'met cijfers werken',
  computers: 'met computers werken',
  praten: 'praten en adviseren',
  bewegen: 'actief bezig zijn',
};

export const INTEREST_SHORT: Record<InterestId, string> = {
  gezondheid: 'gezondheid en zorg',
  kinderen: 'kinderen en onderwijs',
  computers: 'computers en internet',
  techniek: 'techniek, bouw en energie',
  gastvrijheid: 'eten, drinken en gastvrijheid',
  bedrijven: 'bedrijven, geld en handel',
  media: 'media, taal en ontwerp',
  vervoer: 'vervoer en logistiek',
  samenleving: 'recht, overheid en veiligheid',
};

export const EDUCATION_SHORT: Record<EducationId, string> = {
  basis: 'geen mbo-, hbo- of wo-diploma',
  mbo: 'mbo',
  hbo: 'hbo',
  wo: 'wo',
};

export const ACTIVITY_IDS = ACTIVITIES.map((a) => a.id);
export const INTEREST_IDS = INTERESTS.map((i) => i.id);
export const EDUCATION_IDS = EDUCATION_LEVELS.map((e) => e.id);
