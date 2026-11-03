import { useEffect } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { VACANCIES } from '../data/vacancies';
import { parseSearchState, resultsUrl, withQuery, withSelected } from '../lib/searchState';
import { useVacancyActions } from '../hooks/useVacancyActions';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { PageLayout } from '../components/layout/PageLayout';
import { SearchBar } from '../components/search/SearchBar';
import { Icon } from '../components/common/Icon';
import { VacancyDetail } from '../components/vacancy/detail/VacancyDetail';
import styles from './VacancyPage.module.css';

/** Volledige vacaturepagina (/viewjob?jk=...). De zoekstatus staat in dezelfde URL. */
export function VacancyPage() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const actions = useVacancyActions();

  const id = params.get('jk') ?? '';
  const searchState = parseSearchState(params);
  const vacancy = VACANCIES.find((v) => v.id === id);
  const backHref = resultsUrl(withSelected(searchState, vacancy?.id));

  useDocumentTitle(vacancy ? `${vacancy.title} - ${vacancy.company}` : 'Vacature niet gevonden');
  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [id]);

  return (
    <PageLayout>
      <div className={styles.searchArea}>
        <div className={styles.searchContainer}>
          <SearchBar
            key={`${searchState.query}|${searchState.location}`}
            initialQuery={searchState.query}
            initialLocation={searchState.location}
            onSearch={(q, l) => navigate(resultsUrl(withQuery(searchState, q, l)))}
          />
        </div>
      </div>

      <div className={styles.container}>
        <Link to={backHref} className={styles.back}>
          <Icon name="arrowBack" size={20} />
          Terug naar zoekresultaten
        </Link>

        {vacancy ? (
          <VacancyDetail
            vacancy={vacancy}
            variant="page"
            saved={actions.isSaved(vacancy.id)}
            onApply={actions.apply}
            onToggleSave={actions.toggleSave}
            onNotAvailable={actions.notAvailable}
          />
        ) : (
          <div className={styles.notFound}>
            <h1>Deze vacature is niet meer beschikbaar.</h1>
            <p>De werkgever heeft de vacature mogelijk verwijderd. Bekijk andere vacatures via de zoekresultaten.</p>
          </div>
        )}
      </div>
    </PageLayout>
  );
}
