import { Link } from 'react-router-dom';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { RedesignLayout } from '../components/RedesignLayout';
import { REDESIGN_TITLE_SUFFIX } from '../hooks/useRedesignState';
import { R_ROUTES } from '../lib/state';
import styles from './explore.module.css';

export function RedesignNotFound() {
  useDocumentTitle('Pagina niet gevonden', REDESIGN_TITLE_SUFFIX);
  return (
    <RedesignLayout>
      <div className={styles.page}>
        <h1 className={styles.title}>Deze pagina bestaat niet.</h1>
        <p className={styles.lead}>
          <Link to={R_ROUTES.home}>Vacatures zoeken</Link> of <Link to={R_ROUTES.explore}>ontdek wat bij je past</Link>.
        </p>
      </div>
    </RedesignLayout>
  );
}
