import { Link } from 'react-router-dom';
import { formatCount } from '../../lib/format';
import type { DirectionSuggestion } from '../lib/suggest';
import { directionResultsUrl, directionUrl, type ExplorePrefs } from '../lib/state';
import styles from './DirectionCard.module.css';

interface DirectionCardProps {
  suggestion: DirectionSuggestion;
  prefs: ExplorePrefs;
  onReject: () => void;
}

/** Suggestie in "Ontdek wat bij je past": wat je doet, wat je nodig hebt en waarom hij wordt getoond (R01, R02). */
export function DirectionCard({ suggestion, prefs, onReject }: DirectionCardProps) {
  const { direction, reasons, vacancyCount } = suggestion;
  const headingId = `richting-${direction.id}`;
  return (
    <article className={styles.card} aria-labelledby={headingId}>
      <h2 className={styles.name} id={headingId}>
        {direction.name}
      </h2>
      <p className={styles.summary}>{direction.summary}</p>

      {reasons.length > 0 && (
        <div className={styles.why}>
          <h3 className={styles.label}>Waarom deze suggestie?</h3>
          <ul>
            {reasons.map((r) => (
              <li key={r}>{r}</li>
            ))}
          </ul>
        </div>
      )}

      <h3 className={styles.label}>Wat doe je op een werkdag?</h3>
      <ul className={styles.list}>
        {direction.dailyActivities.slice(0, 3).map((a) => (
          <li key={a}>{a}</li>
        ))}
      </ul>

      <h3 className={styles.label}>Opleiding</h3>
      <p className={styles.text}>{direction.education}</p>

      <h3 className={styles.label}>Bijvoorbeeld</h3>
      <p className={styles.text}>{direction.roles.map((r) => r.name).join(' · ')}</p>

      <div className={styles.actions}>
        <Link to={directionUrl(direction.id, prefs)} className={styles.primary}>
          Bekijk deze richting
        </Link>
        <Link to={directionResultsUrl(direction.id, prefs)} className={styles.secondary}>
          Bekijk vacatures ({formatCount(vacancyCount, 'vacature', 'vacatures')})
        </Link>
        <button type="button" className={styles.reject} onClick={onReject}>
          Past niet bij mij
        </button>
      </div>
    </article>
  );
}
