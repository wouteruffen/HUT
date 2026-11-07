import { SEARCH_SUGGESTIONS } from '../../data/searchSuggestions';
import { useEffect } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { VACANCIES } from '../../data/vacancies';
import { useVacancyActions } from '../../hooks/useVacancyActions';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { SearchBar } from '../../components/search/SearchBar';
import { Icon } from '../../components/common/Icon';
import { RedesignLayout } from '../components/RedesignLayout';
import { RedesignDetail } from '../components/RedesignDetail';
import { REDESIGN_TITLE_SUFFIX } from '../hooks/useRedesignState';
import { directionOf } from '../lib/vacancyInfo';
import { isDirectionId } from '../data/directions';
import {
  directionUrl,
  parseRedesignState,
  resultsUrl,
  withDirection,
  withQuery,
  withSelected,
} from '../lib/state';
import styles from './RedesignVacancyPage.module.css';

/** Volledige vacaturepagina van het redesign. De zoekstatus reist mee in de URL. */
export function RedesignVacancyPage() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const actions = useVacancyActions();
  const id = params.get('jk') ?? '';
  const state = parseRedesignState(params);
  const vacancy = VACANCIES.find((v) => v.id === id);
  // Geopend vanaf een richtingpagina (van=richting) of vanuit de zoekresultaten.
  const fromDirection = params.get('van') === 'richting';
  const dir = vacancy ? directionOf(vacancy) : undefined;
  const backHref =
    fromDirection && dir && isDirectionId(dir) ? directionUrl(dir, state.prefs) : resultsUrl(withSelected(state, vacancy?.id));
  const backLabel = fromDirection ? 'Terug naar de richting' : 'Terug naar zoekresultaten';

  useDocumentTitle(vacancy ? `${vacancy.title} - ${vacancy.company}` : 'Vacature niet gevonden', REDESIGN_TITLE_SUFFIX);
  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [id]);

  return (
    <RedesignLayout>
      <div className={styles.searchArea}>
        <SearchBar
          suggestions={SEARCH_SUGGESTIONS}
          key={`${state.query}|${state.location}`}
          initialQuery={state.query}
          initialLocation={state.location}
          onSearch={(q, l) => navigate(resultsUrl(withQuery(state, q, l)))}
        />
      </div>
      <div className={styles.container}>
        <Link to={backHref} className={styles.back}>
          <Icon name="arrowBack" size={20} />
          {backLabel}
        </Link>
        {vacancy ? (
          <RedesignDetail
            vacancy={vacancy}
            variant="page"
            saved={actions.isSaved(vacancy.id)}
            prefs={state.prefs}
            relatedHref={(d) => resultsUrl(withDirection(state, d))}
            onApply={actions.apply}
            onToggleSave={actions.toggleSave}
          />
        ) : (
          <div className={styles.notFound}>
            <h1>Deze vacature is niet meer beschikbaar.</h1>
            <p>Bekijk andere vacatures via de zoekresultaten.</p>
          </div>
        )}
      </div>
    </RedesignLayout>
  );
}
