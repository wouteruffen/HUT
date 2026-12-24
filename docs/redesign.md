# Redesign (HUT): verkennen, filteren en vergelijken

Het redesign draait in dezelfde app als het origineel, op eigen routes. Beide versies zijn tegelijk te openen
vanuit één `npm run dev`.

| Wat | URL |
| --- | --- |
| Versiekeuze (altijd eerst; scherm in twee helften, elk gevuld met een screenshot: *Voor – Origineel* opent de echte https://nl.indeed.com/, *Na – Redesign* het lokale redesign, beide in hetzelfde tabblad) | `http://localhost:5173/` |
| Origineel (baseline, ongewijzigd) | `http://localhost:5173/origineel` (+ `/voor-jou`, `/inloggen`, `/jobs`, `/viewjob`) |
| Redesign | `http://localhost:5173/redesign` |
| Redesign – Ontdek wat bij je past | `/redesign/ontdek` (stap 1–3 vragen, stap 4 suggesties) |
| Redesign – uitleg bij een richting | `/redesign/ontdek/richting?id=zorg` |
| Redesign – resultaten / vacature | `/redesign/vacatures`, `/redesign/vacature?jk=…` |
| Redesign – Bedrijfsreviews / Salarischeck (nagebouwd van Indeed, nog niet herontworpen) | `/redesign/bedrijfsreviews`, `/redesign/salarischeck` |

## Scheiding tussen de versies

- **Eigen code**: alles van het redesign staat in `src/redesign/` (pagina's, componenten, filters, URL-status).
  Hergebruikt zonder wijziging: vacaturedata, zoekterm- en locatielogica (`src/lib/search.ts`), `SearchBar`,
  `SplitView`, `VacancyPane`, `Pagination`, `Logo`, `Footer`, `Badge`, `DetailSection`, `VacancyDescription`,
  opmaakfuncties en design tokens.
- **Gedeelde code, alleen uitgebreid** (gedrag van het origineel blijft gelijk): `SavedJobsProvider` kreeg een optionele
  `storageKey`, `useDocumentTitle` een optioneel achtervoegsel. `App.tsx` registreert de extra routes.
- **Status per versie**: zoekterm, filters, pagina en geselecteerde vacature staan in de URL van elke versie
  (andere routes en parameternamen). Opgeslagen vacatures gebruiken per versie een eigen sessionStorage-sleutel.
  Het tabblad van het redesign heeft “(redesign)” in de titel.

## Requirements

| | Waar |
| --- | --- |
| **R01** Verkennen zonder functietitel | Blok “Ontdek wat bij je past” op de startpagina en in het hoofdmenu. Drie optionele vragen (activiteiten, onderwerpen, opleiding), elk met “Weet ik nog niet”; “Sla de vragen over” toont gevarieerde voorbeelden. `pages/ExplorePage.tsx`, `lib/suggest.ts` |
| **R02** Uitleg over functies | Per richting: werkdag, opleiding, functies met verschillen (`pages/DirectionPage.tsx`). Per vacature: “Wat houdt deze functie in?” met werkdag, wat je nodig hebt en verschil met verwante functies (`components/RedesignDetail.tsx`) |
| **R03** Van richting wisselen | “Past niet bij mij” verbergt een suggestie en toont verwante richtingen met het verschil (+ ongedaan maken). Op de resultaten: “Past dit niet?” met alternatieven en zoektermen; in de details “Liever iets anders?”. “Pas je voorkeuren aan” gaat terug met de antwoorden ingevuld. |
| **R04** Filters vindbaar | Paneel “Praktische voorkeuren” met vier gelabelde besturingselementen: Locatie, Afstand, Uren per week, Dienstverband (gemarkeerd). Opties tonen het aantal resultaten. Overige filters onder “Meer filters”. `components/FilterPanel.tsx` |
| **R05** Effect zichtbaar | Groot resultaataantal, melding “wat is er veranderd” (bijv. *Dienstverband ‘Stage’ toegevoegd. Aantal vacatures: 4 → 0*), chips “Je zoekt met:” met losse verwijderknop en “Alle filters wissen”. `components/ResultsSummary.tsx`, `describeChanges()` |
| **R06** Vergelijkbare informatie | Kaart en detail tonen dezelfde velden in dezelfde volgorde: titel, werkgever, korte omschrijving, Salaris, Locatie, Uren per week, Dienstverband. Ontbrekend = “Niet vermeld”. `components/VacancyFields.tsx` |
| **R07** Nul resultaten | Uitleg + huidige keuzes + werkende vervolgstappen met het aantal resultaten (afstand vergroten, filter of richting verwijderen, verwante richting, zoekterm weg). `recoveryActions()`, `components/RecoveryPanel.tsx` |
| **R08** Duidelijkheid en vertrouwen | Indeed-kop en -kleuren behouden, werkgever prominent (“Werkgever …”), zichtbare focus, echte checkboxes/radio's/selects met labels, focus naar de kop bij een nieuwe stap en naar de resultaten na verwijderen/herstellen, “Direct naar de inhoud”-link, menu ook zichtbaar op smalle schermen. |

## Keuzes en aannames

- **Dienstverband vs. uren.** In het origineel staan fulltime/parttime en contractsoort samen onder “Type dienstverband”.
  In het redesign bevat *Dienstverband* alleen de contractsoort (vast, tijdelijk, stage, freelance, bijbaan) en valt
  fulltime/parttime onder *Uren per week* (blokken: tot 16, 16–24, 24–32, 32 of meer). Een vacature hoort bij een urenblok
  als de uren overlappen; alleen de grens raken telt niet (24–32 valt niet in 16–24).
- **Meerdere waarden** binnen Dienstverband en Uren combineren met OF; verschillende filters met EN.
- **Nieuwe zoekterm** wist filters en richting niet (in het origineel wel): de gebruiker ziet ze als chips en houdt de controle.
  Bij een nieuwe locatie gaat de afstand terug naar 25 km.
- **“Alle filters wissen”** wist richting, locatie, afstand en filters; de zoekterm blijft staan (wis die met de chip).
- **Suggesties** zijn een transparante koppeling, geen algoritme: score = 2 per gekozen activiteit + 3 per gekozen onderwerp
  dat bij de richting hoort (`data/directions.ts`). Opleiding bepaalt alleen de volgorde als er niets anders is gekozen,
  en wordt verder gebruikt om te tellen hoeveel vacatures geen hoger niveau vragen.
- **Opleiding vergelijken** leest het laagste genoemde niveau uit de vacaturetekst (“MBO-4 of HBO” → mbo) en of het
  *Vereist* of *Gewenst* is. Rijbewijzen en certificaten worden apart benoemd.

## Toegevoegde demonstratie-inhoud (fictief)

- `src/redesign/data/explore.ts`: vragen en antwoordopties.
- `src/redesign/data/directions.ts`: 15 richtingen met werkdag, opleiding, functies, verschillen, verwante richtingen en
  zoektermen. **Algemene, vereenvoudigde teksten, geschreven voor dit prototype**; geen officiële beroepsinformatie.
  De interface vermeldt dit onderaan de verkenpagina's.
- `src/redesign/data/vacancyExploration.ts`: koppelt elk van de 67 bestaande vacatures aan één richting en functie.
  De vacaturedata zelf is niet gewijzigd; beide versies gebruiken exact dezelfde vacatures.

## Tests

`src/redesign/lib/redesign.test.ts` (25 tests): volledigheid van de koppeling, suggesties (gevarieerd, persoonlijk,
afgewezen, alleen opleiding), opleidingsvergelijking, vaste velden en “Niet vermeld”, urenblokken, combineren van
filters, aantallen per optie, verwijderen van keuzes, wijzigingsbeschrijving, herstelstappen bij nul resultaten en
URL-status (heen en terug, ongeldige waarden).

## Beperkingen

- Geen echte aanbevelingslogica of beroepsdatabase; richtingen en verschillen zijn handmatig geschreven.
- Eén richting per vacature; vacatures die in meerdere richtingen passen staan er maar in één.
- De verkenantwoorden worden alleen in de URL bewaard (geen account/profiel).
- Afstand blijft hemelsbreed tussen plaatscentra (zoals in het origineel); een “op afstand”-vacature heeft geen plaats.
- Solliciteren, bedrijfspagina's en accountfuncties tonen een melding (zoals in het origineel).
- *Bedrijfsreviews* en *Salarischeck* zijn nagebouwd van schermafbeeldingen van nl.indeed.com (december 2026), nog
  zonder herontwerp. Bedrijfsnamen, scores, aantallen reviews en salarissen komen van die schermafbeeldingen
  (`src/redesign/data/companies.ts`, `src/redesign/data/salaries.ts`); de bedrijfslogo's zijn plaatsvervangers
  (letter in de huisstijlkleur). Zoeken, bedrijfspagina's, beoordelen, de sectorkeuze en salarispagina's tonen een
  melding; *Vacatures* op Salarischeck opent de zoekresultaten van het redesign voor die functie.
- Het origineel kent geen “Ontdek”-route; in de vergelijking gaat het dus om het hele redesign tegenover de baseline.
