import { useEffect } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { R_SEARCH_SUGGESTIONS } from '../data/searchSuggestions';
import { R_VACANCIES } from '../data/vacancies';
import { useVacancyActions } from '../../hooks/useVacancyActions';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { SearchBar } from '../../components/search/SearchBar';
import { Icon } from '../../components/common/Icon';
import { RedesignLayout } from '../components/RedesignLayout';
import { RedesignDetail } from '../components/RedesignDetail';
import { REDESIGN_TITLE_SUFFIX } from '../hooks/useRedesignState';
import { getVacancyContext } from '../lib/vacancyInfo';
import {
  directionUrl,
  parseJourney,
  parseRedesignState,
  roleUrl,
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
  const vacancy = R_VACANCIES.find((v) => v.id === id);
  const journey = parseJourney(params);
  const context = vacancy && getVacancyContext(vacancy);
  // Geopend vanaf een vakgebied (van=vakgebied), een functie (van=functie) of vanuit de zoekresultaten.
  const from = params.get('van');
  const back =
    context && from === 'vakgebied'
      ? { to: directionUrl(context.direction.id, journey), label: `Terug naar ${context.direction.name}` }
      : context && from === 'functie'
        ? { to: roleUrl(context.role.id, journey), label: `Terug naar de functie ${context.role.name}` }
        : { to: resultsUrl(withSelected(state, vacancy?.id)), label: 'Terug naar zoekresultaten' };

  useDocumentTitle(vacancy ? `${vacancy.title} - ${vacancy.company}` : 'Vacature niet gevonden', REDESIGN_TITLE_SUFFIX);
  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [id]);

  return (
    <RedesignLayout>
      <div className={styles.searchArea}>
        <SearchBar
          suggestions={R_SEARCH_SUGGESTIONS}
          key={`${state.query}|${state.location}`}
          initialQuery={state.query}
          initialLocation={state.location}
          onSearch={(q, l) => navigate(resultsUrl(withQuery(state, q, l)))}
        />
      </div>
      <div className={styles.container}>
        <Link to={back.to} className={styles.back}>
          <Icon name="arrowBack" size={20} />
          {back.label}
        </Link>
        {vacancy ? (
          <RedesignDetail
            vacancy={vacancy}
            variant="page"
            saved={actions.isSaved(vacancy.id)}
            prefs={state.prefs}
            journey={journey}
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
