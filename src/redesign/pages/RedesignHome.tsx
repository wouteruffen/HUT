import { Link, useNavigate } from 'react-router-dom';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { SearchBar } from '../../components/search/SearchBar';
import { Icon } from '../../components/common/Icon';
import { NOT_AVAILABLE_MESSAGE, useToast } from '../../context/ToastContext';
import { DIRECTIONS, VARIED_EXAMPLE_IDS, getDirection } from '../data/directions';
import { QUESTIONS } from '../data/explore';
import { R_SEARCH_SUGGESTIONS } from '../data/searchSuggestions';
import { FieldCard } from '../components/FieldCard';
import { FieldSearch } from '../components/FieldSearch';
import { HomeLogo } from '../components/HomeLogo';
import { RedesignLayout } from '../components/RedesignLayout';
import { REDESIGN_TITLE_SUFFIX } from '../hooks/useRedesignState';
import { useUrlSearch } from '../hooks/useUrlSearch';
import {
  EMPTY_JOURNEY,
  EMPTY_PRACTICAL,
  EMPTY_PREFS,
  EMPTY_STATE,
  RESULT_STEP,
  catalogUrl,
  exploreUrl,
  resultsUrl,
  withQuery,
  type Journey,
} from '../lib/state';
import { Resume } from './ExplorePage';
import styles from './explore.module.css';

const HOME_FIELDS = VARIED_EXAMPLE_IDS.map((id) => getDirection(id)!);
const HOME_ROLE_RESULTS = 6;

/** Startpagina van het redesign: direct zoeken, hulp bij kiezen of meteen een vakgebied openen. */
export function RedesignHome() {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const notAvailable = () => showToast(NOT_AVAILABLE_MESSAGE);
  const [search, setSearch] = useUrlSearch();
  const journey: Journey = { ...EMPTY_JOURNEY, origin: { via: 'start', search } };
  useDocumentTitle('Vacatures zoeken', REDESIGN_TITLE_SUFFIX);

  return (
    <RedesignLayout decorated>
      <div className={styles.home}>
        <section className={styles.searchRoute} aria-label="Vacatures zoeken">
          <SearchBar suggestions={R_SEARCH_SUGGESTIONS} onSearch={(q, l) => navigate(resultsUrl(withQuery(EMPTY_STATE, q, l)))} />
        </section>

        {/* Zelfde opbouw als de uitgelogde startpagina van nl.indeed.com. */}
        <section className={styles.hero}>
          <HomeLogo />
          <h1 className={styles.heroTitle}>Je volgende baan begint hier</h1>
          <p className={styles.heroText}>Maak een account aan of log in om gepersonaliseerde vacatureaanbevelingen te zien.</p>
          <button type="button" className={styles.heroCta} onClick={notAvailable}>
            Aan de slag <Icon name="arrowBack" size={20} className={styles.heroArrow} />
          </button>
          <p className={styles.employer}>
            Personeel nodig?{' '}
            <button type="button" className={styles.employerLink} onClick={notAvailable}>
              Een vacature plaatsen <Icon name="arrowBack" size={20} className={styles.heroArrow} />
            </button>
          </p>
        </section>

        <section className={styles.panel} aria-labelledby="ontdek-titel">
          <div className={styles.panelHead}>
            <h2 id="ontdek-titel" className={styles.panelTitle}>
              Weet je nog niet wat je wilt doen? Ontdek wat bij je past!
            </h2>
            <p className={styles.panelLead}>
              Je hoeft nog geen functie te weten. Beantwoord {QUESTIONS.length} korte vragen en bekijk welke vakgebieden bij je antwoorden
              aansluiten, met uitleg waarom.
            </p>
          </div>
          <div className={styles.exploreActions}>
            {/* Volledige vragenroute vanaf vraag 1: wat je graag doet. */}
            <Link to={exploreUrl(EMPTY_PREFS, EMPTY_PRACTICAL, 1)} className={styles.primaryAction}>
              Begin bij wat je graag doet
            </Link>
            {/* Begint bij vraag 2: onderwerpen. Vraag 1 blijft bereikbaar via de voortgang. */}
            <Link to={exploreUrl(EMPTY_PREFS, EMPTY_PRACTICAL, 2)} className={styles.secondaryAction}>
              Begin bij onderwerpen die je interesseren
            </Link>
            {/* Geen vragen: direct uiteenlopende voorbeelden. */}
            <Link to={exploreUrl(EMPTY_PREFS, EMPTY_PRACTICAL, RESULT_STEP)} className={styles.secondaryAction}>
              Bekijk voorbeelden, zonder vragen
            </Link>
          </div>
          <p className={styles.panelNote}>Je mag elke vraag overslaan en antwoorden later aanpassen. Geen account nodig.</p>
          <Resume />
        </section>

        <section className={styles.panel} aria-labelledby="vakgebieden-titel">
          <div className={styles.panelHead}>
            <h2 id="vakgebieden-titel" className={styles.panelTitle}>
              Weet je ongeveer wat je zoekt? Kies direct een vakgebied
            </h2>
            <p className={styles.panelLead}>
              Bekijk per vakgebied wat je doet, welke functies er zijn, hoe je kunt beginnen en welke vacatures erbij horen.
            </p>
          </div>
          <FieldSearch
            value={search}
            onChange={setSearch}
            journey={journey}
            maxRoles={HOME_ROLE_RESULTS}
            moreHref={catalogUrl(search.trim())}
          >
            <ul className={styles.fieldGrid}>
              {HOME_FIELDS.map((d) => (
                <li key={d.id}>
                  <FieldCard direction={d} journey={journey} />
                </li>
              ))}
            </ul>
            <div className={styles.panelMore}>
              <Link to={catalogUrl()} className={styles.secondaryAction}>
                Bekijk alle {DIRECTIONS.length} vakgebieden
              </Link>
            </div>
          </FieldSearch>
        </section>
      </div>
    </RedesignLayout>
  );
}
