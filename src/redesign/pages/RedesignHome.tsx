import { SEARCH_SUGGESTIONS } from '../../data/searchSuggestions';
import { Link, useNavigate } from 'react-router-dom';
import { VACANCIES } from '../../data/vacancies';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { SearchBar } from '../../components/search/SearchBar';
import { DIRECTIONS } from '../data/directions';
import { RedesignLayout } from '../components/RedesignLayout';
import { REDESIGN_TITLE_SUFFIX } from '../hooks/useRedesignState';
import { vacanciesInDirection } from '../lib/suggest';
import { EMPTY_PREFS, EMPTY_STATE, directionUrl, exploreUrl, resultsUrl, withQuery } from '../lib/state';
import styles from './explore.module.css';

/** Startpagina van het redesign: direct zoeken of verkennen zonder functietitel. */
export function RedesignHome() {
  const navigate = useNavigate();
  useDocumentTitle('Vacatures zoeken', REDESIGN_TITLE_SUFFIX);

  return (
    <RedesignLayout decorated>
      <div className={styles.home}>
        <section className={styles.searchRoute} aria-labelledby="zoeken-titel">
          <h1 id="zoeken-titel" className={styles.homeTitle}>
            Vacatures zoeken
          </h1>
          <p className={styles.homeLead}>Weet je welke functie of welk bedrijf je zoekt? Zoek direct.</p>
          <SearchBar suggestions={SEARCH_SUGGESTIONS} onSearch={(q, l) => navigate(resultsUrl(withQuery(EMPTY_STATE, q, l)))} />
        </section>

        <section className={styles.exploreRoute} aria-labelledby="ontdek-titel">
          <div className={styles.exploreText}>
            <h2 id="ontdek-titel" className={styles.exploreTitle}>
              Ontdek wat bij je past
            </h2>
            <p>
              Weet je nog niet welke functie je zoekt? Begin waar je wilt: bij wat je graag doet, bij onderwerpen die je
              aanspreken of bij een vakgebied. Alle vragen zijn optioneel en je kunt je antwoorden altijd aanpassen.
            </p>
          </div>
          <div className={styles.exploreActions}>
            <Link to={exploreUrl(EMPTY_PREFS, 1)} className={styles.next}>
              Begin bij wat je graag doet
            </Link>
            <Link to={exploreUrl(EMPTY_PREFS, 2)} className={styles.back}>
              Begin bij onderwerpen die je interesseren
            </Link>
            <a href="#richtingen-titel" className={styles.back}>
              Begin bij een vakgebied
            </a>
            <Link to={exploreUrl(EMPTY_PREFS, 4)} className={styles.back}>
              Bekijk direct voorbeelden, zonder vragen
            </Link>
          </div>
        </section>

        <section className={styles.block} aria-labelledby="richtingen-titel">
          <h2 id="richtingen-titel" className={styles.blockTitle}>
            Of kies direct een vakgebied
          </h2>
          <ul className={styles.directionGrid}>
            {DIRECTIONS.map((d) => (
              <li key={d.id}>
                <Link to={directionUrl(d.id, EMPTY_PREFS)} className={styles.directionTile}>
                  <span className={styles.altName}>{d.name}</span>
                  <span className={styles.altDiff}>{vacanciesInDirection(VACANCIES, d.id).length} vacatures</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </RedesignLayout>
  );
}
