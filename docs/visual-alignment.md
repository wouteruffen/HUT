# Visual alignment with the Indeed reference

Branch: `visual-alignment` (baseline stays at tag `baseline-v1` on `main`).

## Page states

| Reference screenshot | Prototype state | Route |
| --- | --- | --- |
| Signed-in personalised homepage ("Welkom, Sam" – fictional demo account, "Vacatures voor jou", detail pane) | **Implemented as a separate state**, with static demo data from `src/data/demoUser.ts` | `/voor-jou` (`?vjk=` = selected vacancy) |
| *(not supplied)* search results with filters | Kept functional; restyled with the same cards, pane and tokens, **not verified** against a reference | `/jobs?q=…&l=…` |
| *(not supplied)* full vacancy page | Restyled with the same detail components, **not verified** | `/viewjob?jk=…` |

The prototype always shows the signed-in header (demo user, no real login).

## Method

The screenshots had been resized, so no CSS sizes were taken directly from image pixels.

1. **Finding the scale.** The reference description text has a line pitch of 13.95 image px. Indeed's
   vacancy text is 16px with a 24px line height. Fitting the ink width of 10 reference strings in 9 open
   fonts gave a consistent set of whole CSS sizes (description 16, pane title 24, card title 18,
   "Welkom" 24, section headings 20, meta/nav 14). Figtree and Nunito Sans fit best, with a scale of
   **0.594 image px per CSS px**. That implies a reference viewport of **≈ 2490 CSS px wide at 100% zoom**.
   The header's left and right padding (25 CSS px each) and the centring of the search bar and content
   confirm this.
2. **Your screenshot of the earlier prototype** implies ≈ 3410 CSS px, which suggests 75% zoom on the
   same screen. It was therefore not used for measurements.
3. **Comparison.** The prototype is rendered in headless Chrome (`docs/visual-alignment/shoot.cjs`, Playwright
   with the installed Chrome) at a **2493 × 1108 CSS viewport** with a **device scale factor of 0.594**. Its output is
   exactly as wide as the reference image, so the two can be placed side by side or overlaid without
   any resizing. The viewport height of 1108 is an assumption, chosen so the sticky pane
   (`100vh − 32px`) gets the reference height of 1076 CSS px.
4. Colours were sampled from flat areas of the reference. Thin lines were corrected for blending
   (for example, the selected-card border reads `#7e9bc9` after downscaling, which is `#2557a7` at full scale).

## Measured specification (CSS px, reference viewport)

| Element | Value |
| --- | --- |
| Page background / decorative circle | `#f7f6f5` / circle Ø 1170, centre (320, −156), `#f8faff → #dce6ff` |
| Header | 70 high, transparent, 1px `#efeeec` bottom line, 25 side padding, 3px `#2557a7` active underline |
| Search bar | 814 × 61, centred, 1px `#767676` border, 14 radius, button 42 high, `#004fcb`, 8 radius |
| Content | 1362 wide, centred; list column 481, gap 26, pane 855 |
| Card | 1px `#d4d2d0`, 12 radius, padding 16, gap 12; selected `#2557a7`, hover `#2d2d2d` |
| Badges | 24 high, 12px bold; blue `#ecf2ff`, pink `#fceef4`, purple `#f2f1fe` |
| Chips | 22 high, 12px bold, `#f3f2f1`; salary match `#e4f7e6` + check |
| Pane | white, sticky, scrolls as a whole (including header), sections separated by a 6px `#f7f6f5` band |
| Primary button | "Snelsollicitatie", 44 high, `#004fcb`; icon buttons 44 × 44, `#f3f2f1` |
| Typography | Figtree (bundled) in place of Indeed Sans; sizes 12 / 14 / 16 / 18 / 20 / 24 |

## Result

See `docs/visual-alignment/`:

- `home-side-by-side.png`: reference (left) and prototype (right), same scale.
- `home-overlay.png`: 50/50 blend; matching edges show as single lines.
- `home-header-search.png`, `home-feed-pane.png`: same region, reference on top, prototype below.

Measured on the final capture, the header line, search bar edges, card column edges, first card top,
pane left/right/top edges and the headings "Vacatures voor jou", "Vacaturedetails" and
"Volledige vacaturetekst" are within about 1 image px (≈ 2 CSS px) of the reference.

### Known remaining differences

- **Font:** Figtree is an approximation of Indeed Sans; letter shapes and weights differ slightly.
- **Logo:** a text placeholder with an arc, not the official logo.
- **Content:** the vacancies are fictional and are not copies of the vacancies in the screenshot. As a result
  titles, line breaks and card heights differ (for example, there is no "9728 Corpus den Hoorn" address and no
  "Part-time mogelijk").
- **Not implemented:** company banner images on cards (such as the "DE LAWEI" banner) and the long
  address link in "Vacaturedetails". The location link shows "Hybride werken in Groningen".
- The pane scrollbar is visible in the reference but not in headless captures (overlay scrollbars).
- The card with the dark border in the reference is assumed to be a **hover** state.
- "Reageert vaak binnen …", "Solliciteer als een van de eersten", "Advertentie" and travel times are
  static demo data or simple rules (`src/lib/vacancy.ts`).

## Screenshots needed for the remaining states

Please capture these at the **same browser window and 100% zoom** as the homepage reference. Also run
`[innerWidth, innerHeight, devicePixelRatio]` in the console once and note the result, so the viewport
assumption (≈ 2490 × 1108) can be confirmed.

1. Search results without filters (for example "ict" in 9712VG), full page including pagination.
2. Search results with one or more active filters, plus a screenshot with a filter dropdown open
   (for example "Type dienstverband") so the pill, dropdown and counts are visible.
3. Empty results ("no matches") with and without filters.
4. Detail pane scrolled to the bottom, showing the end of the text, any benefits, and the report/share options.
5. Page scrolled halfway, to show the sticky pane behaviour and height.
6. Full vacancy page (`/viewjob`, opened in a new tab).
7. States: card hover, search field focused (with autocomplete), toast after "Opslaan" and
   after "Niet geïnteresseerd".
8. Narrow window or phone width (for example 390 px) of the homepage and results.
9. Header menus opened (profile, notifications), if they are part of the research.
