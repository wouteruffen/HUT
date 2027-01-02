import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import type { Vacancy } from '../../types/vacancy';
import { R_SEARCH_SUGGESTIONS } from '../data/searchSuggestions';
import { R_VACANCIES } from '../data/vacancies';
import { PAGE_SIZE, SPLIT_VIEW_MEDIA_QUERY } from '../../config/search';
import { useMediaQuery } from '../../hooks/useMediaQuery';
import { useVacancyActions } from '../../hooks/useVacancyActions';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { SearchBar } from '../../components/search/SearchBar';
import { SplitView } from '../../components/layout/SplitView';
import { VacancyPane } from '../../components/results/VacancyPane';
import { Pagination } from '../../components/results/Pagination';
import { getDirection, getRole, type DirectionId } from '../data/directions';
import { RedesignLayout } from '../components/RedesignLayout';
import { FilterPanel } from '../components/FilterPanel';
import { ResultsSummary } from '../components/ResultsSummary';
import { RecoveryPanel } from '../components/RecoveryPanel';
import { AlternativeTerms } from '../components/AlternativeTerms';
import { DirectionContext } from '../components/DirectionContext';
import { RedesignCard } from '../components/RedesignCard';
import { RedesignDetail } from '../components/RedesignDetail';
import { REDESIGN_TITLE_SUFFIX, useRedesignState } from '../hooks/useRedesignState';
import { R_FILTERS, type RFilterId } from '../lib/filters';
import {
  activeChoices,
  computeRFacets,
  criteriaKey,
  describeChanges,
  recoveryActions,
  searchRedesign,
  type ActiveChoice,
  type RecoveryAction,
  FEW_RESULTS,
  alternativeTerms,
} from '../lib/search';
import {
  countActiveChoices,
  practicalOf,
  resultsUrl,
  vacancyUrl,
  withDirection,
  withFilterToggled,
  withLocation,
  withPage,
  withQuery,
  withRadius,
  withSelected,
  withSort,
  withoutAllFilters,
  withoutFilter,
  type RedesignState,
} from '../lib/state';
import styles from './RedesignSearchPage.module.css';

const RESULTS_HEADING_ID = 'r-results-heading';

/** Na een actie waarbij de geklikte knop verdwijnt: focus naar het resultatenoverzicht. */
const focusResults = () =>
  requestAnimationFrame(() => document.getElementById(RESULTS_HEADING_ID)?.focus({ preventScroll: false }));

export function RedesignSearchPage() {
  const { state, apply } = useRedesignState();
  const navigate = useNavigate();
  const splitView = useMediaQuery(SPLIT_VIEW_MEDIA_QUERY);
  const actions = useVacancyActions();

  const { results, base, location } = useMemo(() => searchRedesign(R_VACANCIES, state), [state]);
  const facets = useMemo(() => computeRFacets(R_VACANCIES, state, base), [state, base]);
  const choices = useMemo(() => activeChoices(state), [state]);
  const direction = getDirection(state.filters.direction?.[0]);
  const role = getRole(state.filters.role?.[0])?.role;

  const pageCount = Math.max(1, Math.ceil(results.length / PAGE_SIZE));
  const page = Math.min(state.page, pageCount);
  const pageItems = results.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const selected = pageItems.find((v) => v.id === state.selectedId) ?? pageItems[0];
  const recovery = useMemo(() => (results.length === 0 ? recoveryActions(R_VACANCIES, state) : []), [results.length, state]);

  const altTerms = useMemo(
    () => (state.query && results.length <= FEW_RESULTS ? alternativeTerms(R_VACANCIES, state, results.length) : []),
    [state, results.length],
  );

  const heading = [
    state.query ? `voor ‘${state.query}’` : direction ? undefined : 'alle vakgebieden',
    role ? `voor de functie ${role.name}` : direction ? `in ${direction.name}` : undefined,
    state.location ? `in of rond ${state.location}` : undefined,
  ]
    .filter(Boolean)
    .join(' ');

  useDocumentTitle(`${state.query || role?.name || direction?.name || 'Vacatures'}${state.location ? ` in ${state.location}` : ''}`, REDESIGN_TITLE_SUFFIX);

  /* ----- R05: wat is er veranderd? ----- */
  const previous = useRef<{ key: string; state: RedesignState; total: number } | null>(null);
  const [changeNote, setChangeNote] = useState<string>();
  useEffect(() => {
    const key = criteriaKey(state);
    const prev = previous.current;
    if (prev && prev.key !== key) {
      const changes = describeChanges(prev.state, state);
      setChangeNote(
        changes.length > 0
          ? `${changes.join(' · ')}. Aantal vacatures: ${prev.total} → ${results.length}.`
          : undefined,
      );
    }
    previous.current = { key, state, total: results.length };
  }, [state, results.length]);

  /* ----- Scrollen bij terugkeer en paginawissel ----- */
  const previousPage = useRef<number | null>(null);
  useEffect(() => {
    if (previousPage.current === null && state.selectedId) {
      document.querySelector(`[data-vacancy-id="${CSS.escape(state.selectedId)}"]`)?.scrollIntoView({ block: 'center' });
    } else if (previousPage.current !== null && previousPage.current !== page) {
      window.scrollTo({ top: 0 });
    }
    previousPage.current = page;
  }, [page]);

  const activate = (v: Vacancy) => {
    if (splitView) apply(withSelected(state, v.id), { replace: true });
    else navigate(vacancyUrl(state, v.id));
  };

  const removeChoice = (choice: ActiveChoice) => {
    apply(choice.without);
    focusResults();
  };

  const clearAll = () => {
    apply(withoutAllFilters(state));
    focusResults();
  };

  const runRecovery = (action: RecoveryAction) => {
    apply(action.next);
    focusResults();
  };

  const setSingle = (id: RFilterId, value: string | undefined) => {
    if (!value) apply(withoutFilter(state, id));
    else if (R_FILTERS[id].selection === 'single') apply(withFilterToggled(withoutFilter(state, id), id, value));
  };

  const switchDirection = (id: DirectionId | undefined) => {
    apply(withDirection(state, id));
    focusResults();
  };

  return (
    <RedesignLayout>
      <div className={styles.searchArea}>
        <div className={styles.container}>
          <SearchBar
            suggestions={R_SEARCH_SUGGESTIONS}
            key={`${state.query}|${state.location}`}
            initialQuery={state.query}
            initialLocation={state.location}
            onSearch={(q, l) => apply(withQuery(state, q, l))}
          />
        </div>
      </div>

      <div className={styles.container}>
        <DirectionContext
          state={state}
          vacancies={R_VACANCIES}
          base={base}
          onSwitchDirection={switchDirection}
          onSearchTerm={(term) => apply(withQuery(withDirection(state, undefined), term, state.location))}
        />

        <FilterPanel
          state={state}
          facets={facets}
          activeCount={countActiveChoices(state)}
          onLocation={(l) => apply(withLocation(state, l))}
          onRadius={(km) => apply(withRadius(state, km))}
          onToggle={(id, value) => apply(withFilterToggled(state, id, value))}
          onSetSingle={setSingle}
        />

        <section aria-labelledby={RESULTS_HEADING_ID}>
          <div id={RESULTS_HEADING_ID} tabIndex={-1} className={styles.focusTarget}>
            <ResultsSummary
              heading={heading}
              total={results.length}
              choices={choices}
              changeNote={changeNote}
              sort={state.sort}
              onSortChange={(sort) => apply(withSort(state, sort))}
              onRemove={removeChoice}
              onClearAll={clearAll}
            />
          </div>

          <AlternativeTerms
            query={state.query}
            total={results.length}
            terms={altTerms}
            onChoose={(t) => {
              apply(t.next);
              focusResults();
            }}
          />

          {results.length === 0 ? (
            <RecoveryPanel
              location={location}
              summary={choices.map((c) => `${c.group}: ${c.label}`)}
              actions={recovery}
              onAction={runRecovery}
            />
          ) : (
            <SplitView
              list={
                <>
                  <ul className={styles.list} aria-label="Zoekresultaten">
                    {pageItems.map((v) => (
                      <li key={v.id}>
                        <RedesignCard
                          vacancy={v}
                          href={vacancyUrl(state, v.id)}
                          selected={splitView && v.id === selected?.id}
                          saved={actions.isSaved(v.id)}
                          onActivate={activate}
                          onToggleSave={actions.toggleSave}
                        />
                      </li>
                    ))}
                  </ul>
                  <Pagination page={page} pageCount={pageCount} getHref={(p) => resultsUrl(withPage(state, p))} />
                  {pageCount > 1 && (
                    <p className={styles.pageInfo}>
                      Pagina {page} van {pageCount}
                    </p>
                  )}
                </>
              }
              pane={
                splitView && selected ? (
                  <VacancyPane vacancyId={selected.id}>
                    <RedesignDetail
                      vacancy={selected}
                      variant="pane"
                      titleHref={vacancyUrl(state, selected.id)}
                      saved={actions.isSaved(selected.id)}
                      prefs={state.prefs}
                      journey={{ prefs: state.prefs, practical: practicalOf(state) }}
                      relatedHref={(id) => resultsUrl(withDirection(state, id))}
                      onApply={actions.apply}
                      onToggleSave={actions.toggleSave}
                    />
                  </VacancyPane>
                ) : undefined
              }
            />
          )}
        </section>
      </div>
    </RedesignLayout>
  );
}
