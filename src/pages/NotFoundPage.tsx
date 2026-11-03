import { Link } from 'react-router-dom';
import { PageLayout } from '../components/layout/PageLayout';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { ROUTES } from '../lib/searchState';

export function NotFoundPage() {
  useDocumentTitle('Pagina niet gevonden');
  return (
    <PageLayout>
      <div style={{ maxWidth: '40rem', margin: '3rem auto', padding: '0 1.5rem' }}>
        <h1>Deze pagina bestaat niet.</h1>
        <p style={{ marginTop: '0.5rem' }}>
          <Link to={ROUTES.home}>Ga naar de startpagina</Link> om vacatures te zoeken.
        </p>
      </div>
    </PageLayout>
  );
}
