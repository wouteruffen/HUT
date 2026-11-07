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
          <SearchBar onSearch={(q, l) => navigate(resultsUrl(withQuery(EMPTY_STATE, q, l)))} />
          <p className={styles.homeAll}>
            <Link to={resultsUrl(EMPTY_STATE)}>Of bekijk alle {VACANCIES.length} vacatures</Link>
          </p>
        </section>

        <section className={styles.exploreRoute} aria-labelledby="ontdek-titel">
          <div className={styles.exploreText}>
            <h2 id="ontdek-titel" className={styles.exploreTitle}>
              Ontdek wat bij je past
            </h2>
            <p>
              Weet je nog niet welke functie je zoekt? Beantwoord drie korte vragen over wat je graag doet. Alle vragen
              zijn optioneel en je kunt je antwoorden altijd aanpassen.
            </p>
          </div>
          <div className={styles.exploreActions}>
            <Link to={exploreUrl(EMPTY_PREFS, 1)} className={styles.next}>
              Start met ontdekken
            </Link>
            <Link to={exploreUrl(EMPTY_PREFS, 4)} className={styles.back}>
              Sla de vragen over en bekijk voorbeelden
            </Link>
          </div>
        </section>

        <section className={styles.block} aria-labelledby="richtingen-titel">
          <h2 id="richtingen-titel" className={styles.blockTitle}>
            Of kies direct een richting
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
