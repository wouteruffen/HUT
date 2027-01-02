import { Link } from 'react-router-dom';
import type { Vacancy } from '../../types/vacancy';
import { getDirection, getRole, type DirectionId } from '../data/directions';
import { getEntry } from '../data/entry';
import { findExactRole } from '../lib/catalog';
import { describeDirection } from '../lib/suggest';
import {
  directionUrl,
  exploreUrl,
  hasPrefs,
  practicalOf,
  resultsUrl,
  roleUrl,
  withRole,
  type RedesignState,
} from '../lib/state';
import { directionOf } from '../lib/vacancyInfo';
import styles from './DirectionContext.module.css';

interface DirectionContextProps {
  state: RedesignState;
  /** Alle vacatures (voor de uitleg) en de huidige basisresultaten (voor verwante vakgebieden). */
  vacancies: Vacancy[];
  base: Vacancy[];
  onSwitchDirection: (id: DirectionId | undefined) => void;
  onSearchTerm: (term: string) => void;
}

/**
 * Boven de resultaten: welk vakgebied of welke functie je bekijkt en waarom, plus alternatieven met
 * het verschil (R02, R03). Zonder vakgebied: uitleg over de gezochte functie of een uitnodiging om te verkennen.
 */
export function DirectionContext({ state, vacancies, base, onSwitchDirection, onSearchTerm }: DirectionContextProps) {
  const { prefs } = state;
  const journey = { prefs, practical: practicalOf(state) };
  const direction = getDirection(state.filters.direction?.[0]);
  const role = getRole(state.filters.role?.[0])?.role;

  if (!direction) {
    const searched = findExactRole(state.query);
    // Direct zoeken: toon vakgebieden die in de huidige resultaten voorkomen.
    const counts = new Map<string, number>();
    for (const v of base) {
      const id = directionOf(v);
      if (id) counts.set(id, (counts.get(id) ?? 0) + 1);
    }
    const top = [...counts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 4);
    return (
      <aside className={styles.box} aria-label="Verkennen">
        {searched ? (
          <p className={styles.lead}>
            <strong>{searched.role.name}:</strong> {searched.role.does}{' '}
            <Link to={roleUrl(searched.role.id, journey)} className={styles.strongLink}>
              Meer over deze functie
            </Link>
          </p>
        ) : (
          <p className={styles.lead}>
            Weet je nog niet precies welke functie je zoekt?{' '}
            <Link to={exploreUrl(prefs, journey.practical)} className={styles.strongLink}>
              Ontdek wat bij je past
            </Link>
          </p>
        )}
        {top.length > 1 && (
          <div className={styles.row}>
            <span className={styles.rowLabel}>Beperk tot een vakgebied:</span>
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
    <aside className={styles.box} aria-label={role ? `Functie ${role.name}` : `Vakgebied ${direction.name}`}>
      <div className={styles.headRow}>
        <div>
          <p className={styles.eyebrow}>{role ? `Functie in ${direction.name}` : 'Vakgebied'}</p>
          <h2 className={styles.name}>{role ? role.name : direction.name}</h2>
        </div>
        <div className={styles.links}>
          {role ? (
            <>
              <Link to={roleUrl(role.id, journey)}>Meer over deze functie</Link>
              <Link to={resultsUrl(withRole(state, undefined))}>Alle functies in dit vakgebied</Link>
            </>
          ) : (
            <Link to={directionUrl(direction.id, journey)}>Meer over dit vakgebied</Link>
          )}
          <Link to={exploreUrl(prefs, journey.practical)}>{hasPrefs(prefs) ? 'Terug naar je suggesties' : 'Ontdek wat bij je past'}</Link>
        </div>
      </div>
      <p className={styles.summary}>{role ? role.does : direction.summary}</p>
      {role && (
        <p className={styles.reasons}>
          <strong>{getEntry(role.entry).label}: </strong>
          {role.education}
        </p>
      )}
      {!role && suggestion.reasons.length > 0 && (
        <p className={styles.reasons}>
          <strong>Waarom je dit ziet: </strong>
          {suggestion.reasons.join(' ')}
        </p>
      )}

      <details className={styles.alternatives}>
        <summary>Past dit niet? Bekijk een ander vakgebied of een andere zoekterm</summary>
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
                  Bekijk vacatures<span className="visually-hidden"> in {other.name}</span>
                </button>
              </li>
            );
          })}
        </ul>
        <div className={styles.row}>
          <span className={styles.rowLabel}>Zoek in plaats daarvan op:</span>
          <ul className={styles.pills}>
            {(role ? role.terms : direction.searchTerms).map((t) => (
              <li key={t}>
                <button type="button" className={styles.pill} onClick={() => onSearchTerm(t)}>
                  {t}
                </button>
              </li>
            ))}
          </ul>
        </div>
        <button type="button" className={styles.linkButton} onClick={() => onSwitchDirection(undefined)}>
          Alle vakgebieden tonen
        </button>
      </details>
    </aside>
  );
}
