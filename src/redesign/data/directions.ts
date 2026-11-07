import type { ActivityId, InterestId } from './explore';

/**
 * Richtingen (beroepsgroepen) voor "Ontdek wat bij je past".
 *
 * FICTIEVE DEMONSTRATIE-INHOUD: de beschrijvingen van richtingen en functies zijn
 * algemene, vereenvoudigde teksten die voor dit prototype zijn geschreven. Ze zijn
 * geen officiële beroepsinformatie. De koppeling met vacatures staat in
 * `vacancyExploration.ts`; welke richting bij welke keuzes past staat hieronder in
 * `activities` en `interests` (transparante, handmatige koppeling).
 */

export type DirectionId =
  | 'zorg'
  | 'onderwijs'
  | 'klantcontact'
  | 'ict-beheer'
  | 'software'
  | 'data'
  | 'techniek'
  | 'logistiek'
  | 'horeca-winkel'
  | 'ontwerp-marketing'
  | 'administratie-recht'
  | 'verkoop'
  | 'personeel'
  | 'projecten-beleid'
  | 'facilitair-beveiliging';

export interface RoleProfile {
  id: string;
  name: string;
  /** Wat je in deze functie doet (één zin). */
  does: string;
  /** Gebruikelijke opleiding of ervaring (algemeen, niet per vacature). */
  education: string;
  /** Verschil met verwante functies. */
  differs: string;
}

export interface RelatedDirection {
  id: DirectionId;
  /** Hoe deze andere richting verschilt van de huidige. */
  difference: string;
}

export interface Direction {
  id: DirectionId;
  name: string;
  summary: string;
  /** Typische werkzaamheden op een gewone werkdag. */
  dailyActivities: string[];
  /** Gebruikelijke opleiding en ervaring binnen deze richting. */
  education: string;
  activities: ActivityId[];
  interests: InterestId[];
  roles: RoleProfile[];
  related: RelatedDirection[];
  /** Zoektermen om verder te zoeken (werken met de gewone zoekfunctie). */
  searchTerms: string[];
}

export const DIRECTIONS: Direction[] = [
  {
    id: 'zorg',
    name: 'Zorg en welzijn',
    summary: 'Je zorgt voor de gezondheid van mensen, in een ziekenhuis, verpleeghuis, praktijk of apotheek.',
    dailyActivities: [
      'Patiënten of cliënten verzorgen en begeleiden',
      'Gezondheid in de gaten houden en veranderingen doorgeven',
      'Overleggen met collega’s zoals artsen en verpleegkundigen',
      'Gegevens bijhouden in een (digitaal) dossier',
    ],
    education: 'Meestal een mbo-zorgopleiding (niveau 3 of 4). Voor sommige functies hbo, zoals fysiotherapie of hbo-verpleegkunde.',
    activities: ['helpen', 'bewegen', 'uitleggen'],
    interests: ['gezondheid'],
    roles: [
      {
        id: 'verpleegkundige',
        name: 'Verpleegkundige',
        does: 'Je verzorgt patiënten, deelt medicijnen uit, voert medische handelingen uit en overlegt met artsen.',
        education: 'Mbo-4 of hbo Verpleegkunde, met BIG-registratie.',
        differs: 'Meer medische verantwoordelijkheid dan een verzorgende IG: je voert ook verpleegtechnische handelingen uit, zoals infusen aansluiten.',
      },
      {
        id: 'verzorgende',
        name: 'Verzorgende IG',
        does: 'Je helpt cliënten met wassen, aankleden en eten, en let op veranderingen in hun gezondheid.',
        education: 'Mbo-3 Verzorgende IG.',
        differs: 'Meer persoonlijke verzorging en minder medisch-technisch werk dan een verpleegkundige.',
      },
      {
        id: 'zorgassistent',
        name: 'Doktersassistent of apothekersassistent',
        does: 'Je staat patiënten te woord aan de balie en telefoon, doet eenvoudige medische handelingen of geeft medicijnen mee met uitleg.',
        education: 'Mbo-4 Doktersassistent of Apothekersassistent.',
        differs: 'Meer balie- en telefoonwerk en minder lichamelijke verzorging dan een verzorgende of verpleegkundige.',
      },
      {
        id: 'fysiotherapeut',
        name: 'Fysiotherapeut',
        does: 'Je onderzoekt klachten aan spieren en gewrichten en begeleidt patiënten met oefeningen.',
        education: 'Hbo Fysiotherapie.',
        differs: 'Je werkt met afspraken en behandelplannen, meestal overdag, in plaats van in diensten op een afdeling.',
      },
    ],
    related: [
      { id: 'onderwijs', difference: 'Ook met mensen werken, maar je begeleidt kinderen bij leren en spelen in plaats van zorg te verlenen.' },
      { id: 'klantcontact', difference: 'Ook mensen helpen, maar zonder lichamelijke verzorging en vaak vanaf kantoor of thuis.' },
      { id: 'facilitair-beveiliging', difference: 'Actief en met mensen bezig, maar gericht op veiligheid en een schone omgeving in plaats van zorg.' },
    ],
    searchTerms: ['zorg', 'verzorgende', 'verpleegkundige', 'assistent'],
  },
  {
    id: 'onderwijs',
    name: 'Onderwijs en kinderopvang',
    summary: 'Je helpt kinderen en jongeren om te leren en zich te ontwikkelen, op school of in de opvang.',
    dailyActivities: [
      'Lessen of activiteiten voorbereiden',
      'Kinderen of leerlingen begeleiden, alleen of in groepjes',
      'Contact hebben met ouders en collega’s',
      'Bijhouden hoe het met kinderen gaat',
    ],
    education: 'Mbo-3 of mbo-4 voor kinderopvang en onderwijsassistent; een lerarenopleiding (hbo of wo) om zelf les te geven.',
    activities: ['uitleggen', 'helpen', 'organiseren'],
    interests: ['kinderen'],
    roles: [
      {
        id: 'docent',
        name: 'Docent',
        does: 'Je bereidt lessen voor, geeft les aan klassen en beoordeelt toetsen.',
        education: 'Een lerarenopleiding (hbo of wo) of een onderwijsbevoegdheid.',
        differs: 'Je bent zelf verantwoordelijk voor de les; een onderwijsassistent ondersteunt daarbij.',
      },
      {
        id: 'onderwijsassistent',
        name: 'Onderwijsassistent',
        does: 'Je begeleidt kleine groepjes leerlingen en helpt de leerkracht in de klas.',
        education: 'Mbo-4 Onderwijsassistent.',
        differs: 'Minder lesvoorbereiding en beoordelen dan een docent; meer begeleiding van individuele kinderen.',
      },
      {
        id: 'pedagogisch',
        name: 'Pedagogisch medewerker',
        does: 'Je zorgt voor kinderen van 0 tot 12 jaar in de opvang: spelen, eten, rusten en ontwikkelen.',
        education: 'Mbo-3 Pedagogisch Werk.',
        differs: 'Je werkt met jongere kinderen en doet meer verzorging; er is geen lesprogramma zoals op school.',
      },
    ],
    related: [
      { id: 'zorg', difference: 'Ook mensen helpen, maar gericht op gezondheid en verzorging in plaats van leren.' },
      { id: 'personeel', difference: 'Ook mensen begeleiden in hun ontwikkeling, maar dan volwassen medewerkers binnen een organisatie.' },
    ],
    searchTerms: ['onderwijs', 'kinderopvang', 'docent', 'school'],
  },
  {
    id: 'klantcontact',
    name: 'Klantcontact en service',
    summary: 'Je helpt klanten en gasten verder met vragen, via telefoon, chat of aan de balie.',
    dailyActivities: [
      'Vragen beantwoorden via telefoon, chat, e-mail of aan de balie',
      'Problemen van klanten uitzoeken en oplossen',
      'Afspraken en gegevens vastleggen in het systeem',
    ],
    education: 'Vaak geen specifieke opleiding nodig; mbo is soms gewenst. Je leert veel tijdens het werk.',
    activities: ['helpen', 'praten', 'oplossen'],
    interests: ['bedrijven', 'gastvrijheid'],
    roles: [
      {
        id: 'klantenservice',
        name: 'Klantenservicemedewerker',
        does: 'Je beantwoordt vragen van klanten via telefoon, chat en e-mail en lost problemen op.',
        education: 'Geen specifieke opleiding; mbo gewenst. Je krijgt meestal een interne training.',
        differs: 'Meer contact via telefoon en chat dan een receptionist, die gasten persoonlijk ontvangt.',
      },
      {
        id: 'receptionist',
        name: 'Receptionist',
        does: 'Je ontvangt gasten, checkt ze in en beantwoordt vragen aan de balie.',
        education: 'Mbo Hospitality is gewenst, maar niet altijd nodig.',
        differs: 'Persoonlijk contact aan de balie in plaats van via telefoon of chat.',
      },
      {
        id: 'customer-success',
        name: 'Customer success manager',
        does: 'Je helpt vaste zakelijke klanten om het meeste uit een product te halen.',
        education: 'Hbo, vaak met enkele jaren ervaring.',
        differs: 'Meer advies en langdurige klantrelaties dan losse vragen beantwoorden.',
      },
    ],
    related: [
      { id: 'verkoop', difference: 'Ook veel klantcontact, maar je doel is iets verkopen in plaats van vragen oplossen.' },
      { id: 'ict-beheer', difference: 'Ook mensen helpen met problemen, maar dan met computers en software.' },
      { id: 'horeca-winkel', difference: 'Ook gastvrij en met klanten bezig, maar staand werk in een winkel of horecazaak.' },
    ],
    searchTerms: ['klantenservice', 'klantcontact', 'receptionist', 'thuiswerken'],
  },
  {
    id: 'ict-beheer',
    name: 'ICT-ondersteuning en beheer',
    summary: 'Je zorgt dat computers, netwerken en programma’s goed werken en helpt gebruikers bij problemen.',
    dailyActivities: [
      'Meldingen van gebruikers oppakken en oplossen',
      'Computers, accounts en programma’s instellen',
      'Updates en beveiliging bijhouden',
      'Uitleg geven aan collega’s of klanten',
    ],
    education: 'Meestal mbo-4 ICT; voor beheer van software of beveiliging vaak hbo.',
    activities: ['oplossen', 'computers', 'helpen'],
    interests: ['computers'],
    roles: [
      {
        id: 'servicedesk',
        name: 'Servicedeskmedewerker',
        does: 'Je helpt collega’s of klanten met computerproblemen via telefoon, chat of op locatie.',
        education: 'Mbo-4 ICT.',
        differs: 'Je lost vooral losse meldingen op; een systeembeheerder richt de systemen zelf in.',
      },
      {
        id: 'applicatiebeheer',
        name: 'Applicatiebeheerder',
        does: 'Je zorgt dat een softwarepakket goed werkt voor gebruikers: instellingen, tests en uitleg.',
        education: 'Hbo of mbo-4 met ervaring.',
        differs: 'Je richt je op één of enkele programma’s in plaats van op alle computers en netwerken.',
      },
      {
        id: 'systeembeheer',
        name: 'Systeembeheerder',
        does: 'Je beheert computers, servers en netwerken en voert updates en beveiliging uit.',
        education: 'Mbo-4 of hbo ICT.',
        differs: 'Technischer en meer achter de schermen dan servicedeskwerk.',
      },
      {
        id: 'security',
        name: 'Securityspecialist',
        does: 'Je beschermt systemen tegen misbruik door rechten en beveiliging in te richten.',
        education: 'Hbo of wo, meestal met jaren ervaring.',
        differs: 'Een specialistische functie; geen startersfunctie zoals servicedeskmedewerker.',
      },
    ],
    related: [
      { id: 'software', difference: 'Ook met computers, maar je bouwt nieuwe software in plaats van bestaande systemen te beheren.' },
      { id: 'klantcontact', difference: 'Ook mensen helpen, maar met algemene vragen in plaats van technische problemen.' },
      { id: 'techniek', difference: 'Ook problemen oplossen, maar met je handen aan apparaten en installaties.' },
    ],
    searchTerms: ['servicedesk', 'helpdesk', 'systeembeheer', 'applicatiebeheer'],
  },
  {
    id: 'software',
    name: 'Softwareontwikkeling',
    summary: 'Je bouwt en verbetert websites, apps en software.',
    dailyActivities: [
      'Code schrijven en verbeteren',
      'Samen met ontwerpers en collega’s bepalen wat er gebouwd wordt',
      'Testen of alles goed werkt en fouten oplossen',
    ],
    education: 'Meestal hbo (bijvoorbeeld informatica) of een bootcamp. Voor medior- en seniorfuncties wordt ervaring gevraagd.',
    activities: ['computers', 'oplossen', 'maken'],
    interests: ['computers'],
    roles: [
      {
        id: 'developer',
        name: 'Developer (ontwikkelaar)',
        does: 'Je schrijft code voor websites, apps of systemen achter de schermen.',
        education: 'Hbo Informatica, een vergelijkbare opleiding of bootcamp.',
        differs: 'Je bouwt nieuwe functies; een tester controleert of ze goed werken.',
      },
      {
        id: 'tester',
        name: 'Software tester',
        does: 'Je bedenkt testscenario’s en zoekt fouten voordat gebruikers ze vinden.',
        education: 'Hbo, of mbo met ervaring.',
        differs: 'Je schrijft minder nieuwe code dan een developer en bewaakt meer de kwaliteit.',
      },
      {
        id: 'devops',
        name: 'DevOps engineer',
        does: 'Je zorgt dat software automatisch en betrouwbaar online komt en blijft.',
        education: 'Hbo met meerdere jaren ervaring.',
        differs: 'Meer gericht op servers en automatisering dan op schermen voor gebruikers.',
      },
    ],
    related: [
      { id: 'data', difference: 'Ook met computers en programmeren, maar je zoekt antwoorden in gegevens in plaats van software te bouwen.' },
      { id: 'ict-beheer', difference: 'Je beheert en ondersteunt bestaande systemen in plaats van nieuwe te bouwen; vaker mbo-niveau.' },
      { id: 'ontwerp-marketing', difference: 'Je ontwerpt hoe een app eruitziet en werkt, in plaats van de code te schrijven.' },
    ],
    searchTerms: ['developer', 'ontwikkelaar', 'programmeur', 'tester'],
  },
  {
    id: 'data',
    name: 'Data en analyse',
    summary: 'Je zoekt patronen in gegevens en helpt organisaties betere keuzes te maken.',
    dailyActivities: [
      'Gegevens verzamelen en controleren',
      'Rapporten en dashboards maken',
      'Uitleggen wat de cijfers betekenen',
    ],
    education: 'Meestal hbo of wo, bijvoorbeeld in bedrijfskunde, informatica of een exacte richting.',
    activities: ['cijfers', 'oplossen', 'computers'],
    interests: ['computers', 'bedrijven'],
    roles: [
      {
        id: 'analist',
        name: 'Data-analist',
        does: 'Je beantwoordt vragen met data en maakt rapporten en dashboards.',
        education: 'Hbo.',
        differs: 'Je analyseert en legt uit; een data engineer zorgt dat de data beschikbaar is.',
      },
      {
        id: 'data-engineer',
        name: 'Data engineer',
        does: 'Je bouwt de systemen die gegevens verzamelen en klaarzetten.',
        education: 'Hbo of wo, meestal met ervaring.',
        differs: 'Technischer en meer programmeren dan een data-analist.',
      },
    ],
    related: [
      { id: 'administratie-recht', difference: 'Ook met cijfers, maar je verwerkt facturen en betalingen in plaats van analyses te maken.' },
      { id: 'software', difference: 'Meer bouwen en programmeren, minder rapporteren.' },
    ],
    searchTerms: ['data', 'analist', 'business intelligence'],
  },
  {
    id: 'techniek',
    name: 'Techniek en installatie',
    summary: 'Je installeert, onderhoudt en repareert met je handen: van elektra en zonnepanelen tot robots.',
    dailyActivities: [
      'Installaties aanleggen of apparaten afstellen',
      'Storingen opsporen en repareren',
      'Op locatie bij klanten of in een werkplaats werken',
    ],
    education: 'Vaak mbo (niveau 2 tot 4) in de techniek; voor sommige functies leer je het in de praktijk.',
    activities: ['maken', 'oplossen', 'bewegen'],
    interests: ['techniek'],
    roles: [
      {
        id: 'monteur',
        name: 'Monteur',
        does: 'Je installeert en repareert elektrische installaties of zonnepanelen bij klanten.',
        education: 'Mbo Elektrotechniek, of je wordt opgeleid tijdens het werk.',
        differs: 'Meer op locatie en buiten dan een technicus in een werkplaats of theater.',
      },
      {
        id: 'timmerman',
        name: 'Timmerman',
        does: 'Je bouwt en herstelt kozijnen, wanden en daken.',
        education: 'Mbo Timmeren (gewenst).',
        differs: 'Je werkt vooral met hout en bouwmaterialen, niet met elektra of elektronica.',
      },
      {
        id: 'technicus',
        name: 'Technicus',
        does: 'Je stelt apparatuur af, onderhoudt en repareert: van theaterlicht tot robots en laptops.',
        education: 'Mbo in een technische richting; soms geen diploma nodig.',
        differs: 'Meer binnen en met apparaten en elektronica dan in de bouw.',
      },
    ],
    related: [
      { id: 'ict-beheer', difference: 'Ook storingen oplossen, maar vooral achter een computer in plaats van met gereedschap.' },
      { id: 'logistiek', difference: 'Ook praktisch en actief, maar je verplaatst goederen in plaats van iets te bouwen.' },
      { id: 'projecten-beleid', difference: 'Je plant en coördineert technische projecten in plaats van ze zelf uit te voeren; vaak hbo of wo.' },
    ],
    searchTerms: ['monteur', 'techniek', 'installateur', 'timmerman'],
  },
  {
    id: 'logistiek',
    name: 'Logistiek en transport',
    summary: 'Je zorgt dat goederen en pakketten op de juiste plek komen, in het magazijn of onderweg.',
    dailyActivities: [
      'Bestellingen verzamelen, inpakken en scannen',
      'Goederen laden, lossen of rijden',
      'Werken volgens een planning en in diensten',
    ],
    education: 'Vaak geen diploma nodig. Voor rijden of heftruckwerk heb je een rijbewijs of certificaat nodig.',
    activities: ['bewegen', 'organiseren'],
    interests: ['vervoer'],
    roles: [
      {
        id: 'magazijn',
        name: 'Magazijnmedewerker of orderpicker',
        does: 'Je verzamelt en verpakt bestellingen, scant goederen en houdt het magazijn op orde.',
        education: 'Geen diploma nodig; voor heftruckwerk een certificaat.',
        differs: 'Je werkt in één gebouw met een team; een chauffeur is veel alleen onderweg.',
      },
      {
        id: 'chauffeur',
        name: 'Chauffeur of bezorger',
        does: 'Je vervoert goederen of pakketten en levert ze af bij klanten.',
        education: 'Een rijbewijs (B, of C/CE voor vrachtwagens).',
        differs: 'Je bent zelfstandig onderweg in plaats van in een magazijn.',
      },
      {
        id: 'teamleider-logistiek',
        name: 'Teamleider logistiek',
        does: 'Je verdeelt het werk, plant diensten en begeleidt een team.',
        education: 'Mbo-4 met ervaring in de logistiek.',
        differs: 'Je stuurt anderen aan in plaats van zelf orders te verwerken.',
      },
    ],
    related: [
      { id: 'horeca-winkel', difference: 'Ook actief en staand werk, maar met meer klantcontact.' },
      { id: 'techniek', difference: 'Ook praktisch, maar je bouwt of repareert in plaats van goederen te verplaatsen.' },
      { id: 'facilitair-beveiliging', difference: 'Ook zelfstandig en in beweging, maar je zorgt voor een veilige of schone omgeving.' },
    ],
    searchTerms: ['magazijn', 'logistiek', 'chauffeur', 'orderpicker'],
  },
  {
    id: 'horeca-winkel',
    name: 'Horeca en winkel',
    summary: 'Je zorgt dat gasten en klanten zich welkom voelen, in een café, restaurant, keuken of winkel.',
    dailyActivities: [
      'Gasten bedienen of klanten helpen',
      'Eten en drinken bereiden of schappen vullen',
      'Afrekenen en de zaak netjes houden',
    ],
    education: 'Voor veel functies geen diploma nodig. Voor kok is een mbo-koksopleiding gewenst.',
    activities: ['helpen', 'bewegen', 'maken'],
    interests: ['gastvrijheid'],
    roles: [
      {
        id: 'bediening',
        name: 'Barista of bediening',
        does: 'Je maakt koffie en drankjes, bedient gasten en houdt de bar schoon.',
        education: 'Geen diploma nodig; je leert het op de werkvloer.',
        differs: 'Meer contact met gasten dan in de keuken.',
      },
      {
        id: 'keuken',
        name: 'Kok of keukenhulp',
        does: 'Je bereidt gerechten of helpt in de keuken met voorbereiden en afwassen.',
        education: 'Mbo Kok gewenst voor kok; geen diploma nodig voor keukenhulp.',
        differs: 'Je werkt achter de schermen, met weinig contact met gasten.',
      },
      {
        id: 'winkel',
        name: 'Winkelmedewerker',
        does: 'Je vult schappen, helpt klanten en rekent af aan de kassa.',
        education: 'Geen diploma nodig.',
        differs: 'Vaste taken in een winkel; vaak goed te combineren met school.',
      },
    ],
    related: [
      { id: 'klantcontact', difference: 'Ook klanten helpen, maar zittend werk via telefoon, chat of balie.' },
      { id: 'logistiek', difference: 'Ook actief, maar met minder klantcontact en meer werk in een magazijn.' },
    ],
    searchTerms: ['horeca', 'winkel', 'barista', 'kok'],
  },
  {
    id: 'ontwerp-marketing',
    name: 'Ontwerp, marketing en communicatie',
    summary: 'Je bedenkt en maakt ontwerpen, teksten en campagnes.',
    dailyActivities: [
      'Ideeën bedenken en uitwerken',
      'Teksten, beelden of schermontwerpen maken',
      'Onderzoeken wat gebruikers of klanten willen',
    ],
    education: 'Meestal hbo (bijvoorbeeld communicatie of design); stages zijn er ook voor mbo-studenten.',
    activities: ['bedenken', 'computers', 'praten'],
    interests: ['media'],
    roles: [
      {
        id: 'ux',
        name: 'UX-designer',
        does: 'Je onderzoekt hoe mensen een website of app gebruiken en ontwerpt de schermen.',
        education: 'Hbo, bijvoorbeeld Communication & Multimedia Design.',
        differs: 'Meer onderzoek en ontwerp, en minder tekst schrijven dan een marketeer.',
      },
      {
        id: 'marketeer',
        name: 'Marketeer of contentmaker',
        does: 'Je bedenkt campagnes, schrijft teksten en plaatst berichten op sociale media.',
        education: 'Hbo (soms mbo), bijvoorbeeld Communicatie of Marketing.',
        differs: 'Meer gericht op klanten bereiken dan op het ontwerp van een product.',
      },
    ],
    related: [
      { id: 'software', difference: 'Je bouwt de software zelf met code in plaats van het ontwerp te maken.' },
      { id: 'verkoop', difference: 'Ook klanten overtuigen, maar in persoonlijk contact in plaats van met campagnes.' },
    ],
    searchTerms: ['marketing', 'designer', 'communicatie', 'social media'],
  },
  {
    id: 'administratie-recht',
    name: 'Administratie, financiën en juridisch',
    summary: 'Je zorgt dat cijfers, documenten en afspraken kloppen.',
    dailyActivities: [
      'Facturen, betalingen of dossiers verwerken',
      'Controleren of gegevens en documenten kloppen',
      'Overzichten en rapportages maken',
    ],
    education: 'Mbo-4 voor administratief werk; hbo of wo voor controller- en juridische functies.',
    activities: ['cijfers', 'organiseren', 'oplossen'],
    interests: ['bedrijven', 'samenleving'],
    roles: [
      {
        id: 'administratief',
        name: 'Administratief medewerker',
        does: 'Je verwerkt facturen, boekt betalingen en houdt de administratie bij.',
        education: 'Mbo-4 Financiële administratie.',
        differs: 'Uitvoerend werk; een controller analyseert de cijfers en adviseert.',
      },
      {
        id: 'controller',
        name: 'Controller',
        does: 'Je bewaakt budgetten en adviseert de directie over de financiën.',
        education: 'Hbo of wo, met jaren ervaring.',
        differs: 'Meer verantwoordelijkheid en advies dan administratief werk.',
      },
      {
        id: 'juridisch',
        name: 'Juridisch medewerker',
        does: 'Je zoekt wetten en uitspraken uit en bereidt juridische documenten voor.',
        education: 'Hbo Rechten.',
        differs: 'Je werkt met wetteksten in plaats van met cijfers.',
      },
      {
        id: 'software-consultant',
        name: 'Consultant administratiesoftware',
        does: 'Je helpt klanten online met hun boekhoudsoftware.',
        education: 'Hbo, of mbo met kennis van administratie.',
        differs: 'Een combinatie van administratiekennis en klantcontact.',
      },
    ],
    related: [
      { id: 'data', difference: 'Ook met cijfers, maar je analyseert grote hoeveelheden gegevens met software.' },
      { id: 'projecten-beleid', difference: 'Meer plannen en adviseren, minder verwerken en controleren.' },
      { id: 'personeel', difference: 'Ook kantoorwerk, maar gericht op mensen in plaats van cijfers.' },
    ],
    searchTerms: ['administratie', 'financieel', 'juridisch', 'boekhouding'],
  },
  {
    id: 'verkoop',
    name: 'Verkoop en advies',
    summary: 'Je adviseert klanten en verkoopt producten of diensten.',
    dailyActivities: [
      'Klanten bellen of bezoeken',
      'Offertes maken en bestellingen verwerken',
      'Uitzoeken wat een klant nodig heeft',
    ],
    education: 'Mbo-4 voor binnendienst; hbo voor accountmanager. Ervaring en communicatieve vaardigheden tellen zwaar.',
    activities: ['praten', 'organiseren'],
    interests: ['bedrijven'],
    roles: [
      {
        id: 'accountmanager',
        name: 'Accountmanager',
        does: 'Je bezoekt zakelijke klanten, maakt offertes en sluit deals.',
        education: 'Hbo gewenst.',
        differs: 'Veel onderweg en buiten de deur; de binnendienst werkt vanaf kantoor.',
      },
      {
        id: 'binnendienst',
        name: 'Binnendienstmedewerker sales',
        does: 'Je verwerkt bestellingen, belt klanten en maakt offertes vanaf kantoor.',
        education: 'Mbo-4.',
        differs: 'Meer kantoorwerk en telefonisch contact dan een accountmanager.',
      },
    ],
    related: [
      { id: 'klantcontact', difference: 'Ook klantcontact, maar je helpt met vragen in plaats van te verkopen.' },
      { id: 'personeel', difference: 'Ook overtuigen en netwerken, maar je zoekt mensen voor vacatures in plaats van klanten.' },
    ],
    searchTerms: ['sales', 'verkoop', 'accountmanager', 'commercieel'],
  },
  {
    id: 'personeel',
    name: 'Personeel en werving',
    summary: 'Je helpt organisaties aan goede medewerkers en zorgt dat zij goed kunnen werken.',
    dailyActivities: [
      'Gesprekken voeren met kandidaten of medewerkers',
      'Leidinggevenden adviseren over personeel',
      'Vacatures, contracten en dossiers bijhouden',
    ],
    education: 'Meestal hbo, bijvoorbeeld Human Resource Management.',
    activities: ['praten', 'helpen', 'organiseren'],
    interests: ['bedrijven'],
    roles: [
      {
        id: 'hr-adviseur',
        name: 'HR-adviseur',
        does: 'Je adviseert leidinggevenden over verzuim, contracten en ontwikkeling van medewerkers.',
        education: 'Hbo Personeel en Arbeid of HRM.',
        differs: 'Je werkt voor de mensen binnen een organisatie; een recruiter zoekt nieuwe mensen.',
      },
      {
        id: 'recruiter',
        name: 'Recruiter',
        does: 'Je zoekt kandidaten, voert gesprekken en koppelt mensen aan vacatures.',
        education: 'Hbo gewenst; starters zijn vaak welkom.',
        differs: 'Meer bellen en netwerken, met snel zichtbaar resultaat.',
      },
    ],
    related: [
      { id: 'verkoop', difference: 'Ook veel praten en overtuigen, maar je verkoopt producten in plaats van mensen te koppelen.' },
      { id: 'onderwijs', difference: 'Ook mensen begeleiden, maar dan kinderen en jongeren.' },
    ],
    searchTerms: ['hr', 'recruiter', 'personeel', 'werving'],
  },
  {
    id: 'projecten-beleid',
    name: 'Projecten en beleid',
    summary: 'Je plant en coördineert projecten of schrijft plannen en adviezen.',
    dailyActivities: [
      'Overleggen met veel verschillende partijen',
      'Plannen, budgetten en voortgang bewaken',
      'Adviezen of plannen schrijven',
    ],
    education: 'Meestal hbo of wo, vaak met meerdere jaren ervaring.',
    activities: ['organiseren', 'oplossen', 'praten'],
    interests: ['samenleving', 'techniek'],
    roles: [
      {
        id: 'projectmanager',
        name: 'Projectmanager',
        does: 'Je plant projecten, bewaakt geld en tijd en stemt af met alle betrokkenen.',
        education: 'Hbo of wo, met ervaring.',
        differs: 'Je stuurt een tijdelijk project aan in plaats van een vast team.',
      },
      {
        id: 'product-owner',
        name: 'Product owner',
        does: 'Je bepaalt welke functies een softwareteam als eerste bouwt.',
        education: 'Hbo of wo, met ervaring in IT.',
        differs: 'Je bouwt zelf niets, maar kiest en legt uit wat het team gaat maken.',
      },
      {
        id: 'beleidsadviseur',
        name: 'Beleidsadviseur',
        does: 'Je schrijft adviezen en plannen voor bijvoorbeeld de overheid.',
        education: 'Wo.',
        differs: 'Meer schrijven en onderzoeken dan een projectmanager, die vooral uitvoert.',
      },
    ],
    related: [
      { id: 'administratie-recht', difference: 'Ook kantoorwerk, maar meer verwerken en controleren dan plannen.' },
      { id: 'techniek', difference: 'Je voert het technische werk zelf uit in plaats van het te plannen.' },
    ],
    searchTerms: ['projectmanager', 'beleid', 'product owner', 'adviseur'],
  },
  {
    id: 'facilitair-beveiliging',
    name: 'Facilitair en beveiliging',
    summary: 'Je zorgt voor een schone en veilige omgeving, vaak zelfstandig en op vaste tijden.',
    dailyActivities: [
      'Rondes lopen en toezicht houden, of ruimtes schoonmaken',
      'Toegang controleren en mensen de weg wijzen',
      'Bijzonderheden melden',
    ],
    education: 'Voor schoonmaak geen diploma nodig; voor beveiliging het diploma Beveiliger 2.',
    activities: ['bewegen', 'helpen'],
    interests: ['samenleving'],
    roles: [
      {
        id: 'schoonmaak',
        name: 'Schoonmaker',
        does: 'Je maakt kantoren of gebouwen schoon, vaak in de avond.',
        education: 'Geen diploma nodig.',
        differs: 'Zelfstandig werk op vaste tijden met weinig contact met anderen.',
      },
      {
        id: 'beveiliger',
        name: 'Beveiliger',
        does: 'Je houdt toezicht, controleert toegang en grijpt in bij incidenten.',
        education: 'Diploma Beveiliger 2 (je kunt het vaak via de werkgever halen).',
        differs: 'Meer contact met mensen en verantwoordelijkheid voor veiligheid dan schoonmaakwerk.',
      },
    ],
    related: [
      { id: 'logistiek', difference: 'Ook actief en zelfstandig, maar je verplaatst goederen.' },
      { id: 'zorg', difference: 'Ook verantwoordelijkheid voor anderen, maar gericht op gezondheid en verzorging.' },
    ],
    searchTerms: ['beveiliger', 'schoonmaak', 'facilitair'],
  },
];

const byId = new Map(DIRECTIONS.map((d) => [d.id, d]));

export function getDirection(id: string | undefined): Direction | undefined {
  return id ? byId.get(id as DirectionId) : undefined;
}

export function isDirectionId(id: string): id is DirectionId {
  return byId.has(id as DirectionId);
}

/**
 * Gevarieerde voorbeelden wanneer iemand alle vragen overslaat: richtingen met
 * uiteenlopend werk (zorg, techniek, kantoor, ICT, horeca, creatief).
 */
export const VARIED_EXAMPLE_IDS: DirectionId[] = [
  'zorg',
  'techniek',
  'ict-beheer',
  'horeca-winkel',
  'ontwerp-marketing',
  'logistiek',
];
