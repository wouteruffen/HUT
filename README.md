# Indeed-prototype (HUT)

Frontend prototype of the current Indeed desktop job search experience (nl.indeed.com), built as the
baseline for a later redesign. All user-facing content is in Dutch; all vacancies are fictional.

Stack: React 19, Vite, TypeScript, React Router, CSS Modules, Vitest.

```bash
npm install
npm run dev        # http://localhost:5173
npm test           # search/filter/URL-state tests
npm run build      # type check + production build
```

## Original and redesign side by side

One dev server serves both versions:

- **Version choice**: `http://localhost:5173/` – always shown first (“Welke versie wil je bekijken?”). The screen is split
  into two equal halves (stacked on mobile), each one link that opens in the same tab: *Voor – Origineel* goes straight
  to the real https://nl.indeed.com/, *Na – Redesign* to the local redesign. No choice is remembered. Each half is filled
  with a real screenshot of its version (top-aligned, not stretched) under a dark overlay that lightens on hover or
  keyboard focus. Screenshots: `public/previews/origineel.jpg` and `public/previews/redesign.jpg` (about 1200 CSS px
  wide, taller than wide), set in `src/lib/versions.ts`. If a file is missing, that half stays dark and the dev console
  warns. nl.indeed.com blocks automated capture, so its screenshot is taken by hand.
  Every page of both versions has a floating *Terug naar versiekeuze* button (bottom right); the logo also leads
  back. The browser back button returns from a version to the choice screen and vice versa. The old
  `/vergelijk` URL redirects to `/`.
- **Original (baseline)**: `http://localhost:5173/origineel` – signed-out Indeed start page (“Je volgende baan begint hier”); the signed-in “Vacatures voor jou” page moved to `/voor-jou`.
- **Redesign**: `http://localhost:5173/redesign` – adds *Ontdek wat bij je past* (five optional questions, then
  suggested fields with reasons), *Kies direct een vakgebied* (25 fields and 126 example roles, `/redesign/vakgebieden`),
  visible filters (Locatie, Afstand, Uren per week, Dienstverband), active choices with a “what changed” note,
  comparable vacancy fields and a recovery panel for zero results. *Bedrijfsreviews* (`/redesign/bedrijfsreviews`)
  and *Salarischeck* (`/redesign/salarischeck`) are rebuilt from Indeed screenshots, not redesigned yet.

Each version keeps its own search, filters, selected vacancy and saved jobs. Redesign code lives in `src/redesign/`;
see [docs/redesign.md](docs/redesign.md) for requirements, decisions, added demo content and limitations, and
[docs/evaluatie.md](docs/evaluatie.md) for the evaluation checklist. The redesign adds 85 fictional vacancies of its own
(`src/redesign/data/extraVacancies.ts`) to the 67 shared ones.

## Page states

- **Signed-in homepage** (`/voor-jou`, reached via *Aan de slag* → `/inloggen`): "Welkom, Sam" (fictional demo account), preference chips and *Vacatures voor jou* next to the detail
  pane, aligned with the supplied Indeed screenshot. The signed-in look uses static demo data
  (`src/data/demoUser.ts`); there is no real login.
- **Search results** (`/jobs`) and **vacancy page** (`/viewjob`): fully functional, restyled with the same
  components. See [docs/visual-alignment.md](docs/visual-alignment.md) for the method, measurements,
  remaining differences and the screenshots still needed.

## Implemented flow

1. **Search** – home page (`/origineel`, location prefilled with the demo postcode 9712VG) or the search bar above the results: *Wat* (functie, trefwoorden of bedrijf) and
   *Waar* (plaats, provincie of ‘op afstand’).
2. **Browse results** (`/jobs`) – vacancy cards, sort by *relevantie* / *datum*, 15 results per page with pagination.
3. **Filters** – *Op afstand, Salarisindicatie, Afstand, Type dienstverband, Locatie, Bedrijf, Ervaringsniveau,
   Datum geplaatst*. Select an option, combine filters, remove one (click the selected option again or
   *Filter wissen*), or reset everything (*Alle filters wissen*). Each option shows how many results it would give.
4. **Vacancy details** – on desktop (≥ 900 px) a card opens in the sticky pane next to the list, like Indeed.
   The pane title opens the full vacancy page (`/viewjob?jk=…`). Below 900 px a card opens the full page directly.
5. **Return to results** – the full search state (query, location, radius, filters, sort, page, selected
   vacancy) lives in the URL. *Terug naar zoekresultaten*, the browser back button, reloading and shared links
   all restore it exactly, and the selected card is scrolled into view.

## Where to change things

| What | Where |
| --- | --- |
| Test data (67 vacancies; 12 in the Groningen region for the homepage feed) | `src/data/vacancies.ts`, places + coordinates in `src/data/locations.ts` |
| Filters: order, labels, options, URL params, single/multi-select | `src/config/filters.ts` |
| Page size, split-view breakpoint, location keywords | `src/config/search.ts` |
| Search, location radius, filter and count logic | `src/lib/search.ts` (pure functions, tested) |
| URL ⇄ state, navigation rules (e.g. new search clears filters) | `src/lib/searchState.ts` |
| Colours, typography, spacing, layout widths | `src/styles/tokens.css` (measured values) |
| Demo user, personalised feed | `src/data/demoUser.ts`; badges, insights, travel time in `src/lib/vacancy.ts` |
| Homepage | `src/pages/HomePage.tsx`, `src/components/home/` |
| Vacancy card | `src/components/vacancy/VacancyCard.tsx` |
| Detail information hierarchy (section order) | `src/components/vacancy/detail/VacancyDetail.tsx` + one component per section |
| Filter bar / filter button + dropdown | `src/components/filters/` |
| Header, footer, navigation, two-column layout | `src/components/layout/` |
| Results header, list, pagination, empty states, detail pane | `src/components/results/` |
| Dutch formatting (salary, dates, location line) | `src/lib/format.ts`, `src/lib/labels.ts` |

Components get their data through props, so they can be swapped or restyled independently; pages
(`src/pages/`) wire them to the URL state.

## Simplified or incomplete functionality

**Reference material.** The homepage has been aligned with an Indeed screenshot (branch `visual-alignment`).
Search results, filters and the vacancy page have no reference yet; their labels, filter order and filter
styling still come from the first version (see the list of screenshots needed in `docs/visual-alignment.md`).

**Not functional (shows a message *“Deze functie is niet beschikbaar in dit prototype.”*):** sign-in (always
signed in as the demo user), header account icons, employer link, *Bedrijfsreviews*, *Salarischeck*, company pages,
*Niet geïnteresseerd*, *Delen*, *Reistijd toevoegen*, the salary preference chip, *Vacature rapporteren*, footer links.
*Solliciteren* shows a message instead of an application flow.

**Simplified behaviour**
- Search is a simple keyword match: every word must occur in the title, company, keywords or vacancy text
  (case- and accent-insensitive, substring match). Relevance = weighted hits (title > keywords > company > text).
  No spelling correction, phrase search or boolean operators.
- No autocomplete in the *Wat*/*Waar* fields and no recent searches.
- Location: 26 places plus provinces, matched by name, alias (e.g. *Den Bosch*), unique prefix or postcode
  (only the first two digits are used, e.g. 9712VG → Groningen).
  Distance is straight-line between city centres. Fully remote vacancies have no place and only appear when the
  location is empty or ‘op afstand’.
- Filters are single-select per filter (as on Indeed); the code also supports multi-select (`selection: 'multi'`).
- *Salarisindicatie* compares the top of the salary range, converted to a full-time monthly amount
  (hourly × 173,3; yearly ÷ 12). Vacancies without a salary are excluded when this filter is active; Indeed uses
  estimated salaries for those.
- *Datum geplaatst* uses whole days (`postedDaysAgo`), stored relative so results don't change over time.
- A new search clears all filters (assumed Indeed behaviour – verify against the screenshots).
- Saving a vacancy (bookmark) only lasts for the current browser tab (sessionStorage); there is no
  *Mijn vacatures* page.
- Travel times are estimated from straight-line distance to the demo user's home (Groningen); "Reageert vaak
  binnen …", hires and *Advertentie* are fixed per vacancy in the test data.
- *Vacatures voor jou* is a fixed list, not a recommendation algorithm.
- Not built: hiding a vacancy via “Niet geïnteresseerd”, company banner images on cards, job alerts, similar vacancies, salary insights, company
  ratings/reviews beyond the number shown, the profile match block (“Zo sluiten de vacaturegegevens aan…”).
- Figtree (bundled, no external requests) stands in for Indeed Sans.
- The logo is a text placeholder, not the Indeed logo; the footer states that the vacancies are fictional.
