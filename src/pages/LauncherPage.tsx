import { Link } from 'react-router-dom';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { VERSIONS } from '../lib/versions';
import styles from './LauncherPage.module.css';

/**
 * Startscherm op `/`: altijd eerst kiezen, er wordt geen eerdere keuze onthouden.
 * Het scherm is in twee helften verdeeld, elk gevuld met een screenshot van die versie en de knop
 * in het midden. Elke helft is één gewone link (de "knop" is alleen opmaak) en opent de versie in
 * hetzelfde tabblad: "Voor – Origineel" gaat rechtstreeks naar nl.indeed.com, "Na – Redesign" naar `/redesign`.
 */
export function LauncherPage() {
  useDocumentTitle('Versiekeuze');

  return (
    <main className={styles.page}>
      <h1 className={styles.title}>Welke versie wil je bekijken?</h1>
      <ul className={styles.choices}>
        {VERSIONS.map((v, i) => {
          const noteId = `versie-toelichting-${i}`;
          const content = (
            <>
              {v.preview && (
                <img
                  className={styles.preview}
                  src={v.preview}
                  alt=""
                  draggable={false}
                  onError={(e) => {
                    // Geen kapot-plaatje-icoon: de helft houdt dan zijn effen achtergrond.
                    e.currentTarget.hidden = true;
                    if (import.meta.env.DEV) console.warn(`Screenshot ontbreekt of laadt niet: ${v.preview}`);
                  }}
                />
              )}
              <span className={styles.overlay} aria-hidden="true" />
              <span className={styles.label}>
                <span className={styles.button}>{v.label}</span>
                <span id={noteId} className={styles.note} aria-hidden="true">
                  {v.note}
                </span>
              </span>
            </>
          );
          return (
            <li key={v.label} className={styles.half}>
              {'href' in v ? (
                <a href={v.href} className={styles.link} aria-describedby={noteId}>
                  {content}
                </a>
              ) : (
                <Link to={v.path} className={styles.link} aria-describedby={noteId}>
                  {content}
                </Link>
              )}
            </li>
          );
        })}
      </ul>
    </main>
  );
}
