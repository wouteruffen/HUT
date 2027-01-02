/**
 * Vragen van de keuzehulp "Ontdek wat bij je past" (alleen redesign).
 * Alle antwoorden zijn optioneel. De koppeling met vakgebieden staat in `fields/`.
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
  | 'cultuur'
  | 'vervoer'
  | 'samenleving'
  | 'natuur'
  | 'wetenschap';

export type EnvironmentId = 'kantoor' | 'thuis' | 'publiek' | 'werkplaats' | 'buiten' | 'onderweg';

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
  { id: 'gezondheid', label: 'Gezondheid, zorg en welzijn', example: 'Ziekenhuis, apotheek, ouderenzorg, jeugdhulp' },
  { id: 'kinderen', label: 'Kinderen en onderwijs', example: 'School, kinderopvang, jongeren begeleiden' },
  { id: 'computers', label: 'Computers en internet', example: 'Software, apps, ICT-systemen, veiligheid online' },
  { id: 'techniek', label: 'Techniek, bouw en energie', example: 'Installaties, zonnepanelen, machines, huizen' },
  { id: 'gastvrijheid', label: 'Eten, reizen en gastvrijheid', example: 'Restaurant, hotel, reisbureau, winkel' },
  { id: 'bedrijven', label: 'Bedrijven, geld en handel', example: 'Administratie, verkoop, personeel' },
  { id: 'media', label: 'Media, taal en ontwerp', example: 'Sociale media, vormgeving, video, schrijven' },
  { id: 'cultuur', label: 'Cultuur, sport en evenementen', example: 'Theater, museum, festival, sportschool' },
  { id: 'vervoer', label: 'Vervoer en logistiek', example: 'Magazijn, transport, bus, bezorging' },
  { id: 'samenleving', label: 'Recht, overheid en veiligheid', example: 'Gemeente, juridisch werk, politie, beveiliging' },
  { id: 'natuur', label: 'Natuur, dieren en duurzaamheid', example: 'Groen, landbouw, dierenkliniek, schone energie' },
  { id: 'wetenschap', label: 'Wetenschap en onderzoek', example: 'Laboratorium, metingen, dingen uitzoeken' },
];

export const ENVIRONMENTS: Choice<EnvironmentId>[] = [
  { id: 'kantoor', label: 'Op kantoor', example: 'Een vaste plek achter een computer, met collega’s in de buurt' },
  { id: 'thuis', label: 'Thuis of deels thuis', example: 'Bijvoorbeeld een paar dagen per week' },
  { id: 'publiek', label: 'Tussen klanten, patiënten of leerlingen', example: 'Bijvoorbeeld in een winkel, ziekenhuis, school of restaurant' },
  { id: 'werkplaats', label: 'In een werkplaats, magazijn, fabriek of lab', example: 'Werken met gereedschap, machines of apparatuur' },
  { id: 'buiten', label: 'Buiten', example: 'Bijvoorbeeld in het groen of op een bouwplaats' },
  { id: 'onderweg', label: 'Onderweg of op wisselende plekken', example: 'Bijvoorbeeld rijden, bezorgen of klanten bezoeken' },
];

export const EDUCATION_LEVELS: Choice<EducationId>[] = [
  { id: 'basis', label: 'Nog geen diploma, vmbo, havo of vwo', example: 'Je hebt (nog) geen mbo-, hbo- of wo-diploma' },
  { id: 'mbo', label: 'Mbo', example: 'Bijvoorbeeld mbo-2, mbo-3 of mbo-4' },
  { id: 'hbo', label: 'Hbo', example: 'Een bachelor aan een hogeschool' },
  { id: 'wo', label: 'Wo', example: 'Een bachelor of master aan een universiteit' },
];

/** De vragen, in volgorde. `id` wordt gebruikt voor "Weet ik nog niet". */
export type QuestionId = 'activities' | 'interests' | 'environments' | 'education' | 'practical';

export interface Question {
  id: QuestionId;
  /** Korte naam in de voortgang en in het overzicht van antwoorden. */
  short: string;
  title: string;
  help: string;
}

export const QUESTIONS: Question[] = [
  {
    id: 'activities',
    short: 'Activiteiten',
    title: 'Wat doe je graag?',
    help: 'Kies zoveel als je wilt. Denk ook aan hobby’s, school of een bijbaan. Je hoeft nog geen functie te weten.',
  },
  {
    id: 'interests',
    short: 'Onderwerpen',
    title: 'Welke onderwerpen spreken je aan?',
    help: 'Kies zoveel als je wilt. Het gaat om wat je interessant vindt, niet om wat je al kunt.',
  },
  {
    id: 'environments',
    short: 'Werkplek',
    title: 'Waar zou je graag werken?',
    help: 'Kies alle plekken die je prettig lijken.',
  },
  {
    id: 'education',
    short: 'Opleiding',
    title: 'Wat is je hoogste opleiding?',
    help: 'Afgerond of bijna klaar. Je antwoord sluit niets uit. We laten er alleen mee zien welke vacatures geen hoger niveau vragen.',
  },
  {
    id: 'practical',
    short: 'Praktisch',
    title: 'Wat is praktisch belangrijk voor je?',
    help: 'Vul alleen in wat je al weet. Je kunt dit later bij de vacatures altijd aanpassen.',
  },
];

export const QUESTION_IDS = QUESTIONS.map((q) => q.id);

/** Korte labels voor zinnen als "Je doet graag ‘mensen helpen’". */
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
  gastvrijheid: 'eten, reizen en gastvrijheid',
  bedrijven: 'bedrijven, geld en handel',
  media: 'media, taal en ontwerp',
  cultuur: 'cultuur, sport en evenementen',
  vervoer: 'vervoer en logistiek',
  samenleving: 'recht, overheid en veiligheid',
  natuur: 'natuur, dieren en duurzaamheid',
  wetenschap: 'wetenschap en onderzoek',
};

export const ENVIRONMENT_SHORT: Record<EnvironmentId, string> = {
  kantoor: 'op kantoor',
  thuis: '(deels) thuis',
  publiek: 'tussen klanten, patiënten of leerlingen',
  werkplaats: 'in een werkplaats, magazijn, fabriek of lab',
  buiten: 'buiten',
  onderweg: 'onderweg of op wisselende plekken',
};

export const EDUCATION_SHORT: Record<EducationId, string> = {
  basis: 'geen mbo-, hbo- of wo-diploma',
  mbo: 'mbo',
  hbo: 'hbo',
  wo: 'wo',
};

export const ACTIVITY_IDS = ACTIVITIES.map((a) => a.id);
export const INTEREST_IDS = INTERESTS.map((i) => i.id);
export const ENVIRONMENT_IDS = ENVIRONMENTS.map((e) => e.id);
export const EDUCATION_IDS = EDUCATION_LEVELS.map((e) => e.id);
