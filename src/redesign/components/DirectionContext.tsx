import { Link } from 'react-router-dom';
import type { Vacancy } from '../../types/vacancy';
import { getDirection, type Direction, type DirectionId } from '../data/directions';
import { describeDirection } from '../lib/suggest';
import { directionUrl, exploreUrl, hasPrefs, type ExplorePrefs } from '../lib/state';
import { directionOf } from '../lib/vacancyInfo';
import styles from './DirectionContext.module.css';

interface DirectionContextProps {
  direction?: Direction;
  prefs: ExplorePrefs;
  /** Alle vacatures (voor de uitleg) en de huidige basisresultaten (voor verwante richtingen). */
  vacancies: Vacancy[];
  base: Vacancy[];
  onSwitchDirection: (id: DirectionId | undefined) => void;
  onSearchTerm: (term: string) => void;
}

/**
 * Boven de resultaten: welke richting je bekijkt en waarom, plus alternatieven met het
 * verschil (R02, R03). Zonder richting: een uitnodiging om te verkennen.
 */
export function DirectionContext({ direction, prefs, vacancies, base, onSwitchDirection, onSearchTerm }: DirectionContextProps) {
  if (!direction) {
    // Direct zoeken: toon richtingen die in de huidige resultaten voorkomen.
    const counts = new Map<string, number>();
    for (const v of base) {
      const id = directionOf(v);
      if (id) counts.set(id, (counts.get(id) ?? 0) + 1);
    }
    const top = [...counts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 4);
    return (
      <aside className={styles.box} aria-label="Verkennen">
        <p className={styles.lead}>
          Weet je nog niet precies welke functie je zoekt?{' '}
          <Link to={exploreUrl(prefs)} className={styles.strongLink}>
            Ontdek wat bij je past
          </Link>
        </p>
        {top.length > 1 && (
          <div className={styles.row}>
            <span className={styles.rowLabel}>Of beperk tot een richting:</span>
            <ul className={styles.pills}>
              {top.map(([id, n]) => (
                <li key={id}>
                  <button type="button" className={styles.pill} onClick={() => onSwitchDirection(id as DirectionId)}>
                    {getDirection(id)?.name} ({n})
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}
      </aside>
    );
  }

  const suggestion = describeDirection(direction, prefs, vacancies);
  return (
    <aside className={`${styles.box} ${styles.active}`} aria-label={`Richting ${direction.name}`}>
      <div className={styles.headRow}>
        <div>
          <p className={styles.eyebrow}>Je bekijkt de richting</p>
          <h2 className={styles.name}>{direction.name}</h2>
        </div>
        <div className={styles.links}>
          <Link to={directionUrl(direction.id, prefs)}>Wat houdt deze richting in?</Link>
          <Link to={exploreUrl(prefs)}>{hasPrefs(prefs) ? 'Pas je voorkeuren aan' : 'Ontdek wat bij je past'}</Link>
        </div>
      </div>
      <p className={styles.summary}>{direction.summary}</p>
      {suggestion.reasons.length > 0 && (
        <p className={styles.reasons}>
          <strong>Waarom deze richting: </strong>
          {suggestion.reasons.join(' ')}
        </p>
      )}

      <details className={styles.alternatives}>
        <summary>Past dit niet? Bekijk een andere richting of zoekterm</summary>
        <ul className={styles.related}>
          {direction.related.map((r) => {
            const other = getDirection(r.id);
            if (!other) return null;
            return (
              <li key={r.id} className={styles.relatedItem}>
                <div>
                  <span className={styles.relatedName}>{other.name}</span>
                  <span className={styles.relatedDiff}>Verschil: {r.difference}</span>
                </div>
                <button type="button" className={styles.switch} onClick={() => onSwitchDirection(r.id)}>
                  Bekijk vacatures
                </button>
              </li>
            );
          })}
        </ul>
        <div className={styles.row}>
          <span className={styles.rowLabel}>Zoek in plaats daarvan op:</span>
          <ul className={styles.pills}>
            {direction.searchTerms.map((t) => (
              <li key={t}>
                <button type="button" className={styles.pill} onClick={() => onSearchTerm(t)}>
                  {t}
                </button>
              </li>
            ))}
          </ul>
        </div>
        <button type="button" className={styles.linkButton} onClick={() => onSwitchDirection(undefined)}>
          Richting loslaten en alle vacatures tonen
        </button>
      </details>
    </aside>
  );
}
