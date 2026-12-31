import { SEARCH_SUGGESTIONS } from '../../data/searchSuggestions';
import { Link, useNavigate } from 'react-router-dom';
import { VACANCIES } from '../../data/vacancies';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { SearchBar } from '../../components/search/SearchBar';
import { Icon } from '../../components/common/Icon';
import { NOT_AVAILABLE_MESSAGE, useToast } from '../../context/ToastContext';
import { DIRECTIONS } from '../data/directions';
import { HomeLogo } from '../components/HomeLogo';
import { RedesignLayout } from '../components/RedesignLayout';
import { REDESIGN_TITLE_SUFFIX } from '../hooks/useRedesignState';
import { vacanciesInDirection } from '../lib/suggest';
import { EMPTY_PREFS, EMPTY_STATE, directionUrl, exploreUrl, resultsUrl, withQuery } from '../lib/state';
import styles from './explore.module.css';

/** Startpagina van het redesign: direct zoeken of verkennen zonder functietitel. */
export function RedesignHome() {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const notAvailable = () => showToast(NOT_AVAILABLE_MESSAGE);
  useDocumentTitle('Vacatures zoeken', REDESIGN_TITLE_SUFFIX);

  return (
    <RedesignLayout decorated>
      <div className={styles.home}>
        <section className={styles.searchRoute} aria-label="Vacatures zoeken">
          <SearchBar suggestions={SEARCH_SUGGESTIONS} onSearch={(q, l) => navigate(resultsUrl(withQuery(EMPTY_STATE, q, l)))} />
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
              Geen idee welke baan of richting bij je past? Beantwoord een paar korte vragen of bekijk voorbeelden.
              Alle vragen zijn optioneel.
            </p>
          </div>
          <div className={styles.exploreActions}>
            {/* Volledige vragenroute vanaf vraag 1: wat je graag doet. */}
            <Link to={exploreUrl(EMPTY_PREFS, 1)} className={styles.primaryAction}>
              Begin bij wat je graag doet
            </Link>
            {/* Slaat vraag 1 over en begint bij vraag 2: onderwerpen. */}
            <Link to={exploreUrl(EMPTY_PREFS, 2)} className={styles.secondaryAction}>
              Begin bij onderwerpen die je interesseren
            </Link>
            {/* Geen vragen: direct de suggesties, zonder voorkeuren dus uiteenlopende richtingen. */}
            <Link to={exploreUrl(EMPTY_PREFS, 4)} className={styles.secondaryAction}>
              Bekijk direct voorbeelden, zonder vragen
            </Link>
          </div>
        </section>

        <section className={styles.panel} aria-labelledby="richtingen-titel">
          <div className={styles.panelHead}>
            <h2 id="richtingen-titel" className={styles.panelTitle}>
              Weet je al welk vakgebied je zoekt? Kies direct een vakgebied
            </h2>
            <p className={styles.panelLead}>
              Sla de vragen over en bekijk meteen welk werk er in een vakgebied is, met de bijbehorende vacatures.
            </p>
          </div>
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
