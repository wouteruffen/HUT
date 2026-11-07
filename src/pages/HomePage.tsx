import { SEARCH_SUGGESTIONS } from '../data/searchSuggestions';
import { useNavigate, useSearchParams } from 'react-router-dom';
import type { Vacancy } from '../types/vacancy';
import { DEMO_USER } from '../data/demoUser';
import { VACANCIES } from '../data/vacancies';
import { SPLIT_VIEW_MEDIA_QUERY } from '../config/search';
import { parseSearchState, resultsUrl, withQuery, ROUTES } from '../lib/searchState';
import { NOT_AVAILABLE_MESSAGE, useToast } from '../context/ToastContext';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { useMediaQuery } from '../hooks/useMediaQuery';
import { useVacancyActions } from '../hooks/useVacancyActions';
import { PageLayout } from '../components/layout/PageLayout';
import { SplitView } from '../components/layout/SplitView';
import { SearchBar } from '../components/search/SearchBar';
import { WelcomeHeader } from '../components/home/WelcomeHeader';
import { ResultsList } from '../components/results/ResultsList';
import { VacancyPane } from '../components/results/VacancyPane';
import { VacancyDetail } from '../components/vacancy/detail/VacancyDetail';
import styles from './HomePage.module.css';

const byId = new Map(VACANCIES.map((v) => [v.id, v]));
/** "Vacatures voor jou": statische, gepersonaliseerde selectie voor de demogebruiker. */
const RECOMMENDED = DEMO_USER.recommendedIds.map((id) => byId.get(id)).filter((v): v is Vacancy => Boolean(v));

/** Ingelogde startpagina met persoonlijke aanbevelingen en het vacaturepaneel. */
export function HomePage() {
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const { showToast } = useToast();
  const splitView = useMediaQuery(SPLIT_VIEW_MEDIA_QUERY);
  const actions = useVacancyActions();
  useDocumentTitle('Vacatures voor jou');

  const selected = RECOMMENDED.find((v) => v.id === params.get('vjk')) ?? RECOMMENDED[0];

  const search = (query: string, location: string) =>
    navigate(resultsUrl(withQuery(parseSearchState(new URLSearchParams()), query, location)));

  const vacancyHref = (v: Vacancy) => `${ROUTES.vacancy}?jk=${encodeURIComponent(v.id)}&src=home`;

  const activate = (v: Vacancy) => {
    if (splitView) setParams({ vjk: v.id }, { replace: true });
    else navigate(vacancyHref(v));
  };

  const notAvailable = () => showToast(NOT_AVAILABLE_MESSAGE);

  return (
    <PageLayout decorated>
      <div className={styles.searchArea}>
        <SearchBar suggestions={SEARCH_SUGGESTIONS} initialLocation={DEMO_USER.postcode} onSearch={search} />
      </div>

      <div className={styles.container}>
        <SplitView
          list={
            <>
              <WelcomeHeader
                firstName={DEMO_USER.firstName}
                minimumMonthlyPay={DEMO_USER.minimumMonthlyPay}
                onPayClick={notAvailable}
                onAddTravelTime={notAvailable}
              />
              <h2 className={styles.feedTitle}>Vacatures voor jou</h2>
              <ResultsList
                vacancies={RECOMMENDED}
                label="Vacatures voor jou"
                selectedId={splitView ? selected?.id : undefined}
                getHref={vacancyHref}
                isSaved={actions.isSaved}
                onActivate={activate}
                onToggleSave={actions.toggleSave}
                onNotInterested={actions.notAvailable}
              />
            </>
          }
          pane={
            splitView && selected ? (
              <VacancyPane vacancyId={selected.id}>
                <VacancyDetail
                  vacancy={selected}
                  variant="pane"
                  titleHref={vacancyHref(selected)}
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
