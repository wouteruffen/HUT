import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { NOT_AVAILABLE_MESSAGE, useToast } from '../context/ToastContext';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { parseSearchState, resultsUrl, withQuery } from '../lib/searchState';
import { PageLayout } from '../components/layout/PageLayout';
import { SearchBar } from '../components/search/SearchBar';
import { Logo } from '../components/layout/Logo';
import { Icon } from '../components/common/Icon';
import styles from './LandingPage.module.css';

const POPULAR_SEARCHES = ['Klantenservice', 'Magazijnmedewerker', 'Verpleegkundige', 'Developer', 'Thuiswerken', 'Bijbaan'];

/** Uitgelogde startpagina van het origineel, zoals nl.indeed.com die toont. */
export function LandingPage() {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [popularOpen, setPopularOpen] = useState(false);
  useDocumentTitle('Vacatures zoeken');

  const search = (query: string, location: string) =>
    navigate(resultsUrl(withQuery(parseSearchState(new URLSearchParams()), query, location)));

  return (
    <PageLayout signedOut>
      <div className={styles.page} data-landing>
        <div className={styles.search}>
          <SearchBar onSearch={search} />
        </div>

        <section className={styles.hero}>
          <div className={styles.logo}>
            <Logo />
          </div>
          <h1 className={styles.title}>Je volgende baan begint hier</h1>
          <p className={styles.text}>Maak een account aan of log in om gepersonaliseerde vacatureaanbevelingen te zien.</p>
          <button type="button" className={styles.cta} onClick={() => showToast(NOT_AVAILABLE_MESSAGE)}>
            Aan de slag <Icon name="arrowBack" size={20} className={styles.arrow} />
          </button>
        </section>

        <div className={styles.popular}>
          <button
            type="button"
            className={styles.popularToggle}
            aria-expanded={popularOpen}
            aria-controls="populair"
            onClick={() => setPopularOpen((o) => !o)}
          >
            Wat is populair op Indeed?
            <Icon name="chevronDown" size={20} className={popularOpen ? styles.open : undefined} />
          </button>
          {popularOpen && (
            <ul id="populair" className={styles.popularList}>
              {POPULAR_SEARCHES.map((q) => (
                <li key={q}>
                  <Link to={resultsUrl(withQuery(parseSearchState(new URLSearchParams()), q, ''))}>{q}</Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </PageLayout>
  );
}
