import { useNavigate } from 'react-router-dom';
import { PageLayout } from '../components/layout/PageLayout';
import { SearchBar } from '../components/search/SearchBar';
import { NOT_AVAILABLE_MESSAGE, useToast } from '../context/ToastContext';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { parseSearchState, resultsUrl, withQuery } from '../lib/searchState';
import styles from './HomePage.module.css';

export function HomePage() {
  const navigate = useNavigate();
  const { showToast } = useToast();
  useDocumentTitle('Vacatures zoeken');

  const search = (query: string, location: string) =>
    navigate(resultsUrl(withQuery(parseSearchState(new URLSearchParams()), query, location)));

  return (
    <PageLayout>
      <div className={styles.hero}>
        <SearchBar size="large" onSearch={search} />
        <div className={styles.links}>
          <button type="button" onClick={() => showToast(NOT_AVAILABLE_MESSAGE)}>
            Werkgevers: plaats je vacature
          </button>
          <span aria-hidden="true">–</span>
          <span>Je volgende medewerker staat te wachten</span>
        </div>
      </div>

      <section className={styles.intro}>
        <h1 className={styles.title}>Je volgende baan begint hier</h1>
        <p className={styles.text}>Maak een account aan of log in om te zien wat je volgende baan zou kunnen zijn.</p>
        <button type="button" className={styles.cta} onClick={() => showToast(NOT_AVAILABLE_MESSAGE)}>
          Aan de slag
        </button>
      </section>
    </PageLayout>
  );
}
