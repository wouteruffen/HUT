# Evaluatie: keuzehulp en vakgebieden

Hulpmiddel om het redesign te beoordelen. **Er is nog niet met gebruikers getest.** Alles hieronder is een
ontwerpkeuze met een verwachting; of het werkt, moet uit de evaluatie blijken. Deze uitleg staat bewust alleen hier
en niet in de interface.

## Testopdrachten

Laat de deelnemer hardop denken. Help niet, behalve als iemand echt vastloopt.

| | Situatie | Opdracht | Start |
| --- | --- | --- | --- |
| A | Weet niet wat hij/zij wil | “Je zoekt werk, maar weet niet wat. Zoek iets dat je wilt onderzoeken en vertel waarom.” | `/redesign` |
| B | Weet ongeveer de richting | “Je wilt iets met dieren of met techniek. Zoek een functie waarmee je zonder diploma kunt beginnen.” | `/redesign` |
| C | Weet precies welke functie | “Zoek een baan als verpleegkundige, 24 tot 32 uur, in de buurt van Arnhem.” | `/redesign` |
| D | Twijfelt en past aan | “Je hebt een antwoord gegeven waar je niet meer achter staat. Verander het.” | suggesties van A |
| E | Vindt niets | “Zoek een stage als kok in Maastricht. Wat doe je nu?” | `/redesign` |

Vraag vooraf en achteraf dezelfde vraag, op een schaal van 1 tot 7: *“Hoe zeker voel je je over welk werk je wilt
bekijken?”* Doe opdracht A ook met het origineel, met een wisselende volgorde, als je de versies wilt vergelijken.

## Schermen om te beoordelen

| Scherm | URL |
| --- | --- |
| Startpagina | `/redesign` |
| Vraag 1 t/m 5 | `/redesign/ontdek?stap=1` … `stap=5` |
| Suggesties met antwoorden | `/redesign/ontdek?stap=6&doe=helpen&doe=organiseren&interesse=gezondheid&plek=buiten&opleiding=mbo&l=Zwolle&radius=50` |
| Alles overgeslagen | `/redesign/ontdek?stap=6` |
| Alle vakgebieden | `/redesign/vakgebieden` |
| Vakgebied | `/redesign/ontdek/richting?id=zorg&doe=helpen` |
| Functie | `/redesign/ontdek/functie?id=kok` |
| Vacatures | `/redesign/vacatures?functie=kok` |
| Geen resultaten | `/redesign/vacatures?functie=kok&l=Maastricht&radius=0&dienstverband=stage` |

## Checklist per lens

Noteer per punt: ja / deels / nee, plus wat je zag.

### Informatieverwerking

- [ ] Begrijpt de deelnemer zonder uitleg wat elke vraag bedoelt? Helpen de voorbeelden?
- [ ] Is het aantal keuzes per scherm te overzien (10 activiteiten, 12 onderwerpen, 8 vakgebieden op de startpagina)?
      Let op stilvallen, terugscrollen en willekeurig kiezen (wet van Hick).
- [ ] Kan de deelnemer het verschil tussen vakgebied, functie en sector in eigen woorden uitleggen?
- [ ] Worden de groepen op “Alle vakgebieden” gezien en gebruikt (nabijheid, gelijkenis, gemeenschappelijk gebied)?
- [ ] Leest de deelnemer “Waarom je dit ziet”, en klopt wat hij/zij ervan onthoudt?
- [ ] Is een suggestiekaart niet te vol, vooral op mobiel?

### Interaction Design

- [ ] Vindt de deelnemer in elke situatie (A, B, C) de passende route zonder hulp? Hoeveel misklikken?
- [ ] Is duidelijk dat overslaan, teruggaan en “Weet ik nog niet” mogen, en wat het verschil is?
- [ ] Verwacht de deelnemer dat antwoorden bewaard blijven, en klopt dat (terugknop, Wijzig, kruimelpad)?
- [ ] Zijn knoppen en kaarten makkelijk te raken op een telefoon (wet van Fitts)? Zit de knop
      “Terug naar versiekeuze” niet in de weg? Die hoort bij het prototype, niet bij het ontwerp.
- [ ] Werken zoekbalk, filters en kruimelpad zoals de deelnemer van andere sites gewend is (wet van Jakob)?
- [ ] Begrijpt de deelnemer bij geen resultaten wat er gebeurde, en kiest hij/zij een voorgestelde stap?
- [ ] Lukt opdracht A met alleen het toetsenbord?

### Emotional Design

- [ ] **Visceraal:** voelt het scherm rustig en vertrouwd als Indeed? Vraag naar de eerste indruk na vijf seconden.
- [ ] **Gedragsmatig:** voelt de deelnemer zich in controle tijdens de vragen? Waar ontstaat twijfel of haast?
- [ ] **Reflectief:** kan de deelnemer uitleggen waarom een vakgebied wel of niet past, met eigen argumenten?
- [ ] Ziet de deelnemer de suggesties als mogelijkheden en niet als uitslag of advies?
- [ ] Is de toon geruststellend zonder kinderachtig te worden (“Prima, dat hoef je nu niet te weten”)?
- [ ] Verandert de zekerheidsscore tussen voor en na? Vraag waardoor, ook als hij daalt.

### Visual Design

- [ ] Is per scherm direct duidelijk wat de belangrijkste actie is? Doe een kniptest: vijf seconden kijken, dan aanwijzen.
- [ ] Wordt blauw herkend als “hier kan ik klikken” of “dit is gekozen”, en nergens anders voor gebruikt?
- [ ] Zijn koppen, uitleg en knoppen goed uit elkaar te houden?
- [ ] Krijgen de keuzehulp en “Kies direct een vakgebied” evenveel aandacht?
- [ ] Zijn de labels voor hoe je begint (bijvoorbeeld “Registratie verplicht”) duidelijk zonder op kleur te letten?
- [ ] Past het geheel bij de rest van Indeed, naast een echte Indeed-pagina gelegd?

## Laat een expert controleren

- **Loopbaanbegeleider:** kloppen de koppelingen tussen antwoorden en vakgebieden (`data/fields/`, `lib/suggest.ts`)?
- **Beroepsinformatie:** kloppen opleidingen, registraties en instaproutes? De teksten zijn vereenvoudigd en niet
  nagekeken door een officiële bron.
- **Toegankelijkheid:** test met een schermlezer. De automatische controle vindt maar een deel van de problemen.
