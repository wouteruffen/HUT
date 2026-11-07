import { Link } from 'react-router-dom';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { R_ROUTES } from '../redesign/lib/state';
import styles from './LauncherPage.module.css';

const VERSIONS = [
  {
    label: 'Originele versie openen',
    description: 'De echte Indeed-website (nl.indeed.com).',
    path: 'https://nl.indeed.com/',
  },
  {
    label: 'Redesign openen',
    description: 'Met "Ontdek wat bij je past", zichtbare filters en hulp bij nul resultaten.',
    path: R_ROUTES.home,
  },
];

/**
 * Startpunt voor de onderzoeksleider (geen onderdeel van de geteste schermen).
 * Elke link opent een eigen tabblad, zodat beide versies naast elkaar open blijven.
 */
export function LauncherPage() {
  useDocumentTitle('Versies vergelijken');
  const origin = window.location.origin;

  return (
    <main className={styles.page}>
      <h1 className={styles.title}>Indeed-prototype: versies vergelijken</h1>
      <p className={styles.lead}>
        Kies een versie. Wil je ze naast elkaar vergelijken, open ze dan elk in een nieuw tabblad. Zoekopdracht, filters, gekozen vacature en opgeslagen vacatures worden per
        versie apart bewaard.
      </p>
      <ul className={styles.list}>
        {VERSIONS.map((v) => (
          <li key={v.path} className={styles.item}>
            <div className={styles.actions}>
              {v.path.startsWith('http') ? (
                <a href={v.path} className={styles.link}>
                  {v.label}
                </a>
              ) : (
                <Link to={v.path} className={styles.link}>
                  {v.label}
                </Link>
              )}
              <a href={v.path} target="_blank" rel="noopener noreferrer" className={styles.newTab}>
                Open in nieuw tabblad
              </a>
            </div>
            <p className={styles.desc}>{v.description}</p>
            <code className={styles.url}>
              {v.path.startsWith('http') ? v.path : origin + v.path}
            </code>
          </li>
        ))}
      </ul>
      <p className={styles.note}>
        Via het Indeed-logo linksboven kom je altijd terug op deze pagina. Het tabblad van het redesign heeft
        “(redesign)” in de titel.
      </p>
    </main>
  );
}
