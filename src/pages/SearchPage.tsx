import { SEARCH_SUGGESTIONS } from '../data/searchSuggestions';
import { useEffect, useMemo, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import type { Vacancy } from '../types/vacancy';
import { VACANCIES } from '../data/vacancies';
import { FILTER_BAR_ORDER, RADIUS } from '../config/filters';
import { PAGE_SIZE, SPLIT_VIEW_MEDIA_QUERY } from '../config/search';
import { computeFacets, searchVacancies } from '../lib/search';
import {
  resultsUrl,
  vacancyUrl,
  withFilterValue,
  withPage,
  withQuery,
  withRadius,
  withSelected,
  withSort,
  withoutAllFilters,
  withoutFilter,
} from '../lib/searchState';
import { useSearchState } from '../hooks/useSearchState';
import { useMediaQuery } from '../hooks/useMediaQuery';
import { useVacancyActions } from '../hooks/useVacancyActions';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { PageLayout } from '../components/layout/PageLayout';
import { SearchBar } from '../components/search/SearchBar';
import { FilterBar, type FacetId } from '../components/filters/FilterBar';
import { ResultsHeader } from '../components/results/ResultsHeader';
import { ResultsList } from '../components/results/ResultsList';
import { Pagination } from '../components/results/Pagination';
import { EmptyState, type EmptyStateKind } from '../components/results/EmptyState';
import { VacancyPane } from '../components/results/VacancyPane';
import { SplitView } from '../components/layout/SplitView';
import { VacancyDetail } from '../components/vacancy/detail/VacancyDetail';
import styles from './SearchPage.module.css';

export function SearchPage() {
  const { state, apply } = useSearchState();
  const navigate = useNavigate();
  const splitView = useMediaQuery(SPLIT_VIEW_MEDIA_QUERY);
  const actions = useVacancyActions();

  const { results, base, location } = useMemo(() => searchVacancies(VACANCIES, state), [state]);
  const facets = useMemo(() => computeFacets(VACANCIES, state, base), [state, base]);

  const pageCount = Math.max(1, Math.ceil(results.length / PAGE_SIZE));
  const page = Math.min(state.page, pageCount);
  const pageItems = results.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  // Zoals bij Indeed toont het paneel standaard de eerste vacature.
  const selected = pageItems.find((v) => v.id === state.selectedId) ?? pageItems[0];

  useDocumentTitle(`${state.query ? `${state.query} vacatures` : 'Vacatures'}${state.location ? ` in ${state.location}` : ''}`);

  // Bij terugkeer van een vacaturepagina: scroll de gekozen kaart in beeld. Bij een andere pagina: naar boven.
  const firstRender = useRef(true);
  useEffect(() => {
    if (firstRender.current && state.selectedId) {
      document
        .querySelector(`[data-vacancy-id="${CSS.escape(state.selectedId)}"]`)
        ?.scrollIntoView({ block: 'center' });
    } else {
      window.scrollTo({ top: 0 });
    }
    firstRender.current = false;
  }, [page]);

  const activate = (v: Vacancy) => {
    if (splitView) apply(withSelected(state, v.id), { replace: true });
    else navigate(vacancyUrl(state, v.id));
  };

  const selectFilter = (id: FacetId, value: string) =>
    apply(id === 'radius' ? withRadius(state, Number(value)) : withFilterValue(state, id, value));

  const clearFilter = (id: FacetId) =>
    apply(id === 'radius' ? withRadius(state, RADIUS.defaultKm) : withoutFilter(state, id));

  const clearAllFilters = () => apply(withoutAllFilters(state));

  let emptyKind: EmptyStateKind | undefined;
  if (location.kind === 'unknown') emptyKind = 'unknown-location';
  else if (results.length === 0) emptyKind = base.length > 0 ? 'filtered-out' : 'no-results';

  return (
    <PageLayout>
      <div className={styles.searchArea}>
        <div className={styles.container}>
          <SearchBar
            suggestions={SEARCH_SUGGESTIONS}
            key={`${state.query}|${state.location}`}
            initialQuery={state.query}
            initialLocation={state.location}
            onSearch={(q, l) => apply(withQuery(state, q, l))}
          />
        </div>
      </div>

      <div className={styles.container}>
        <FilterBar
          facets={facets}
          order={FILTER_BAR_ORDER}
          onSelect={selectFilter}
          onClear={clearFilter}
          onClearAll={clearAllFilters}
        />

        <SplitView
          list={
          <section aria-label="Vacatures">
            <ResultsHeader
              query={state.query}
              location={state.location}
              total={results.length}
              sort={state.sort}
              onSortChange={(sort) => apply(withSort(state, sort))}
            />
            {emptyKind ? (
              <EmptyState
                kind={emptyKind}
                query={state.query}
                location={state.location}
                onClearFilters={clearAllFilters}
              />
            ) : (
              <>
                <ResultsList
                  vacancies={pageItems}
                  label="Zoekresultaten"
                  selectedId={splitView ? selected?.id : undefined}
                  getHref={(v) => vacancyUrl(state, v.id)}
                  isSaved={actions.isSaved}
                  onActivate={activate}
                  onToggleSave={actions.toggleSave}
                  onNotInterested={actions.notAvailable}
                />
                <Pagination
                  page={page}
                  pageCount={pageCount}
                  getHref={(p) => resultsUrl(withPage(state, p))}
                />
              </>
            )}
          </section>
          }
          pane={
            splitView && selected ? (
              <VacancyPane vacancyId={selected.id}>
                <VacancyDetail
                  vacancy={selected}
                  variant="pane"
                  titleHref={vacancyUrl(state, selected.id)}
                  saved={actions.isSaved(selected.id)}
                  onApply={actions.apply}
                  onToggleSave={actions.toggleSave}
                  onNotAvailable={actions.notAvailable}
                />
              </VacancyPane>
            ) : undefined
          }
        />
      </div>
    </PageLayout>
  );
}
