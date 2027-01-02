# Redesign (HUT): verkennen, filteren en vergelijken

Het redesign draait in dezelfde app als het origineel, op eigen routes. Beide versies zijn tegelijk te openen
vanuit één `npm run dev`.

| Wat | URL |
| --- | --- |
| Versiekeuze (altijd eerst; scherm in twee helften, elk gevuld met een screenshot: *Voor – Origineel* opent de echte https://nl.indeed.com/, *Na – Redesign* het lokale redesign, beide in hetzelfde tabblad) | `http://localhost:5173/` |
| Origineel (baseline, ongewijzigd) | `http://localhost:5173/origineel` (+ `/voor-jou`, `/inloggen`, `/jobs`, `/viewjob`) |
| Redesign | `http://localhost:5173/redesign` |
| Redesign – Ontdek wat bij je past | `/redesign/ontdek` (stap 1–5 vragen, stap 6 suggesties) |
| Redesign – alle vakgebieden | `/redesign/vakgebieden` |
| Redesign – uitleg bij een vakgebied / functie | `/redesign/ontdek/richting?id=zorg`, `/redesign/ontdek/functie?id=kok` |
| Redesign – resultaten / vacature | `/redesign/vacatures`, `/redesign/vacature?jk=…` |
| Redesign – Bedrijfsreviews / Salarischeck (nagebouwd van Indeed, nog niet herontworpen) | `/redesign/bedrijfsreviews`, `/redesign/salarischeck` |

Checklist en testopdrachten voor de evaluatie: [evaluatie.md](evaluatie.md).

## Scheiding tussen de versies

- **Eigen code**: alles van het redesign staat in `src/redesign/` (pagina's, componenten, filters, URL-status).
  Hergebruikt zonder wijziging: vacaturedata, zoekterm- en locatielogica (`src/lib/search.ts`), `SearchBar`,
  `SplitView`, `VacancyPane`, `Pagination`, `Logo`, `Footer`, `Badge`, `DetailSection`, `VacancyDescription`,
  opmaakfuncties en design tokens.
- **Gedeelde code, alleen uitgebreid** (gedrag van het origineel blijft gelijk): `SavedJobsProvider` kreeg een optionele
  `storageKey`, `useDocumentTitle` een optioneel achtervoegsel. `App.tsx` registreert de extra routes en laat de router
  URL-wijzigingen direct verwerken (`useTransitions={false}`), omdat antwoorden in de URL staan.
- **Status per versie**: zoekterm, filters, pagina en geselecteerde vacature staan in de URL van elke versie
  (andere routes en parameternamen). Opgeslagen vacatures gebruiken per versie een eigen sessionStorage-sleutel.
  Het tabblad van het redesign heeft “(redesign)” in de titel.

## Requirements

| | Waar |
| --- | --- |
| **R01** Verkennen zonder functietitel | Blok “Ontdek wat bij je past” op de startpagina en in het hoofdmenu. Vijf optionele vragen (activiteiten, onderwerpen, werkplek, opleiding, praktisch), elk met “Weet ik nog niet”, overslaan, terug en wissen; alles overslaan toont voor iedereen dezelfde gevarieerde voorbeelden. Of direct via “Kies direct een vakgebied”: zoeken, 8 kaarten, alle 25 op een eigen pagina. `pages/ExplorePage.tsx`, `lib/suggest.ts` |
| **R02** Uitleg over functies | Per vakgebied: werkdag, opleiding, functies, sectoren, vacatures (`pages/DirectionPage.tsx`). Per functie: taken, hoe je begint, sectoren, andere titels, vergelijkbare functies (`pages/RolePage.tsx`). Per vacature: “Wat houdt deze functie in?” met werkdag, wat je nodig hebt en verschil met verwante functies (`components/RedesignDetail.tsx`) |
| **R03** Van vakgebied wisselen | “Past niet bij mij” verbergt een suggestie en toont verwante vakgebieden met het verschil (+ ongedaan maken). Op de resultaten: “Past dit niet?” met alternatieven en zoektermen; in de details “Liever iets anders?”. De suggesties tonen alle antwoorden met per vraag “Wijzig”. |
| **R04** Filters vindbaar | Paneel “Praktische voorkeuren” met vier gelabelde besturingselementen: Locatie, Afstand, Uren per week, Dienstverband (gemarkeerd). Opties tonen het aantal resultaten. Praktische antwoorden uit de keuzehulp staan hier al ingevuld. Vakgebied, functie, sector en overige filters onder “Meer filters”. `components/FilterPanel.tsx` |
| **R05** Effect zichtbaar | Groot resultaataantal, melding “wat is er veranderd” (bijv. *Dienstverband ‘Stage’ toegevoegd. Aantal vacatures: 4 → 0*), chips “Je zoekt met:” met losse verwijderknop en “Alle filters wissen”. `components/ResultsSummary.tsx`, `describeChanges()` |
| **R06** Vergelijkbare informatie | Kaart en detail tonen dezelfde velden in dezelfde volgorde: titel, werkgever, korte omschrijving, Salaris, Locatie, Uren per week, Dienstverband. Ontbrekend = “Niet vermeld”. `components/VacancyFields.tsx` |
| **R07** Nul resultaten | Uitleg + huidige keuzes + werkende vervolgstappen met het aantal resultaten (afstand vergroten, filter, functie of vakgebied verwijderen, verwant vakgebied, zoekterm weg). `recoveryActions()`, `components/RecoveryPanel.tsx` |
| **R08** Duidelijkheid en vertrouwen | Indeed-kop en -kleuren behouden, werkgever prominent (“Werkgever …”), zichtbare focus, echte checkboxes/radio's/selects met labels, focus naar de kop bij een nieuwe stap en naar de resultaten na verwijderen/herstellen, “Direct naar de inhoud”-link, menu ook zichtbaar op smalle schermen. |

## Keuzes en aannames

- **Dienstverband vs. uren.** In het origineel staan fulltime/parttime en contractsoort samen onder “Type dienstverband”.
  In het redesign bevat *Dienstverband* alleen de contractsoort (vast, tijdelijk, stage, freelance, bijbaan) en valt
  fulltime/parttime onder *Uren per week* (blokken: tot 16, 16–24, 24–32, 32 of meer). Een vacature hoort bij een urenblok
  als de uren overlappen; alleen de grens raken telt niet (24–32 valt niet in 16–24).
- **Meerdere waarden** binnen Dienstverband en Uren combineren met OF; verschillende filters met EN.
- **Nieuwe zoekterm** wist filters en vakgebied niet (in het origineel wel): de gebruiker ziet ze als chips en houdt de controle.
  Ook de afstand blijft staan bij een nieuwe locatie.
- **“Alle filters wissen”** wist vakgebied, functie, locatie, afstand en filters; de zoekterm blijft staan (wis die met de chip).
- **Vakgebied, functie, sector.** Vakgebied = soort werk, functie = beroep, sector = soort organisatie. Een functie hoort bij
  één vakgebied maar kan in meerdere sectoren voorkomen. In code en URL heet een vakgebied nog `direction`/`richting`.
- **Suggesties** zijn een transparante koppeling, geen algoritme: score = 2 per gekozen activiteit + 3 per gekozen onderwerp
  + 1 per gekozen werkplek die bij het vakgebied hoort (`data/fields/`). Bij gelijke score gaat een gekozen onderwerp voor.
  Opleiding bepaalt alleen de volgorde als er niets anders is gekozen. Praktische voorkeuren veranderen de volgorde niet,
  alleen het aantal passende vacatures. Past de werkplek niet, dan staat dat er eerlijk bij.
- **Terug en bewaren.** Antwoorden, voorkeuren en herkomst (`via`, `zoek`, `insector`) reizen mee in de URL. De laatste
  antwoorden staan ook in sessionStorage voor “Ga verder met je antwoorden” (`lib/savedJourney.ts`); niets gaat naar een server.
- **Hoe je begint** heeft vijf niveaus (`data/entry.ts`): geschikt om te starten, opleiding gebruikelijk, diploma of certificaat
  verplicht, registratie verplicht, werkervaring nodig.
- **Opleiding vergelijken** leest het laagste genoemde niveau uit de vacaturetekst (“MBO-4 of HBO” → mbo) en of het
  *Vereist* of *Gewenst* is. Rijbewijzen en certificaten worden apart benoemd.

## Toegevoegde demonstratie-inhoud (fictief)

- `src/redesign/data/explore.ts`: vragen en antwoordopties.
- `src/redesign/data/fields/`: 25 vakgebieden in 8 groepen met samen 126 functies. **Algemene, vereenvoudigde teksten,
  geschreven voor dit prototype**; geen officiële beroepsinformatie. De interface vermeldt dit onderaan de verkenpagina's.
- `src/redesign/data/sectors.ts`: 16 sectoren.
- `src/redesign/data/vacancyExploration.ts`: koppelt elk van de 67 gedeelde vacatures aan een functie en sector.
- `src/redesign/data/extraVacancies.ts`: 85 extra fictieve vacatures, zodat elke functie er minstens één heeft.
  **Alleen het redesign gebruikt deze.** De twee versies tonen dus niet meer precies dezelfde vacatures; houd daar
  rekening mee als je aantallen of zoektijden vergelijkt.

## Tests

`src/redesign/lib/redesign.test.ts`: volledigheid van vakgebieden, functies, sectoren en vacatures (elke functie heeft een
vacature en is vindbaar op naam en op elke andere titel), zoeken in vakgebieden, suggesties, antwoorden wijzigen en wissen,
filters en aantallen, herstelstappen vanaf elke functie, en URL-status inclusief de weg terug.

## Beperkingen

- Geen echte aanbevelingslogica of beroepsdatabase; vakgebieden, functies en verschillen zijn handmatig geschreven.
- Eén functie per vacature. Veel functies hebben maar één vacature, dus combinaties van filters geven snel nul resultaten.
- De verkenantwoorden blijven alleen in de URL en het huidige tabblad bewaard (geen account/profiel).
- Het effect op zekerheid en gebruiksgemak is nog niet met gebruikers onderzocht.
- Afstand blijft hemelsbreed tussen plaatscentra (zoals in het origineel); een “op afstand”-vacature heeft geen plaats.
- Solliciteren, bedrijfspagina's en accountfuncties tonen een melding (zoals in het origineel).
- *Bedrijfsreviews* en *Salarischeck* zijn nagebouwd van schermafbeeldingen van nl.indeed.com (december 2026), nog
  zonder herontwerp. Bedrijfsnamen, scores, aantallen reviews en salarissen komen van die schermafbeeldingen
  (`src/redesign/data/companies.ts`, `src/redesign/data/salaries.ts`); de bedrijfslogo's zijn plaatsvervangers
  (letter in de huisstijlkleur). Zoeken, bedrijfspagina's, beoordelen, de sectorkeuze en salarispagina's tonen een
  melding; *Vacatures* op Salarischeck opent de zoekresultaten van het redesign voor die functie.
- Het origineel kent geen “Ontdek”-route; in de vergelijking gaat het dus om het hele redesign tegenover de baseline.
