import { SEARCH_SUGGESTIONS } from '../data/searchSuggestions';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { NOT_AVAILABLE_MESSAGE, useToast } from '../context/ToastContext';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { parseSearchState, resultsUrl, withQuery } from '../lib/searchState';
import { PageLayout } from '../components/layout/PageLayout';
import { SearchBar } from '../components/search/SearchBar';
import { Logo } from '../components/layout/Logo';
import { Icon } from '../components/common/Icon';
import { POPULAR_COLUMNS } from '../data/popular';
import styles from './LandingPage.module.css';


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
          <SearchBar suggestions={SEARCH_SUGGESTIONS} onSearch={search} />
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
            <div id="populair" className={styles.columns}>
              {POPULAR_COLUMNS.map((col) => (
                <section key={col.title} className={styles.column}>
                  <h2 className={styles.columnTitle}>{col.title}</h2>
                  <ul className={styles.popularList}>
                    {col.items.map((item) => (
                      <li key={item}>
                        <Link to={resultsUrl(withQuery(parseSearchState(new URLSearchParams()), col.kind === 'query' ? item : '', col.kind === 'location' ? item : ''))}>
                          {item}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </section>
              ))}
            </div>
          )}
        </div>
      </div>
    </PageLayout>
  );
}
