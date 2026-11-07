import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { ROUTES } from '../lib/searchState';
import { R_ROUTES } from '../redesign/lib/state';
import styles from './LauncherPage.module.css';

const VERSIONS = [
  {
    label: 'Originele versie openen',
    description: 'Huidige Indeed-ervaring (baseline), ongewijzigd.',
    path: ROUTES.home,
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
        Open elke versie in een eigen tabblad. Zoekopdracht, filters, gekozen vacature en opgeslagen vacatures worden per
        versie apart bewaard.
      </p>
      <ul className={styles.list}>
        {VERSIONS.map((v) => (
          <li key={v.path} className={styles.item}>
            <a href={v.path} target="_blank" rel="noopener noreferrer" className={styles.link}>
              {v.label}
              <span className="visually-hidden"> (opent in een nieuw tabblad)</span>
            </a>
            <p className={styles.desc}>{v.description}</p>
            <code className={styles.url}>
              {origin}
              {v.path}
            </code>
          </li>
        ))}
      </ul>
      <p className={styles.note}>
        Tip: open beide links één keer en wissel daarna met de tabbladen. Het tabblad van het redesign heeft
        “(redesign)” in de titel.
      </p>
    </main>
  );
}
